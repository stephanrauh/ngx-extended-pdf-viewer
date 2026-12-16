import { CSP_NONCE, Inject, Injectable, effect, inject, signal } from '@angular/core';
import { getVersionSuffix, pdfDefaultOptions } from './options/pdf-default-options';
import { IPDFViewerApplication } from './options/pdf-viewer-application';
import { IPDFViewerApplicationOptions } from './options/pdf-viewer-application-options';
import { PdfCspPolicyService } from './pdf-csp-policy.service';
import { PdfJsModuleCopy, PdfJsModulePool } from './pdfjs-module-pool.service';

@Injectable({
  providedIn: 'root',
})
export class PDFScriptLoaderService {
  /** how long a loaded viewer module may take to announce itself (see loadViewer()) */
  public static ANNOUNCE_GRACE_MS = 3000;

  private _forceUsingLegacyES5 = false;
  public get forceUsingLegacyES5() {
    return this._forceUsingLegacyES5;
  }
  public set forceUsingLegacyES5(value) {
    console.log('Please use the attribute `[forceUsingLegacyES5]` instead of setting the property in the service.');
    this._forceUsingLegacyES5 = value;
  }

  // this event is fired when the pdf.js library has been loaded and objects like PDFApplication are available
  public onPDFJSInitSignal = signal<IPDFViewerApplication | undefined>(undefined);

  public pdfjsVersion = getVersionSuffix(pdfDefaultOptions.assetsFolder);

  private _needsES5: boolean | undefined = undefined;

  public PDFViewerApplication!: IPDFViewerApplication;
  public PDFViewerApplicationOptions!: IPDFViewerApplicationOptions;
  // private PDFViewerApplicationConstants: any;
  public webViewerLoad!: (cspPolicyService: PdfCspPolicyService, options?: { root?: HTMLElement }) => void;

  public ngxExtendedPdfViewerIncompletelyInitialized = true;

  // #3306 Each <ngx-extended-pdf-viewer> provides its own instance of this service.
  // The module copies themselves live in the page-wide pool.
  private readonly modulePool = inject(PdfJsModulePool);

  private moduleCopy: PdfJsModuleCopy | undefined;

  /** #3306 counts the loads and releases: a load that finds a newer number was cancelled while it waited */
  private loadGeneration = 0;

  public constructor(
    private readonly pdfCspPolicyService: PdfCspPolicyService,
    @Inject(CSP_NONCE) private readonly csp_nonce: string,
  ) {
    effect(() => {
      if (this.onPDFJSInitSignal()) {
        this.pdfjsVersion = getVersionSuffix(pdfDefaultOptions.assetsFolder);
      }
    });
  }

  private addScriptOpChainingSupport(useInlineScripts: boolean): Promise<boolean> {
    if (!useInlineScripts || this.isCSPApplied()) {
      return this.loadProbeFromFile();
    } else {
      const code = `
new (function () {
  class BrowserCompatibilityTester {
    // Does your browser doesn't support private fields?
    #privateField;

    constructor() {
      // Does your browser support the logical assignment operators?
      let x = false;
      x ||= true;

      this.#privateMethod();
    }

    // Does your browser doesn't support private methods?
    #privateMethod() {
      // check the the browser supports string.at()
      return 'hello'.at(4);
    }

    supportsOptionalChaining() {
      const optionalChaining = {
        support: true,
      };
      return optionalChaining?.support;
    }
  }

  // #2687 #3273 The discriminator: the newest built-ins the modern bundle calls.
  // The modern bundle ships no core-js polyfills, and pdf.js calls these without
  // feature detection, many of them in the worker. A browser missing any of them
  // gets the legacy bundle, which polyfills them all. Extend the list whenever
  // pdf.js starts using a newer built-in. The checks run in a fresh iframe because
  // zone.js drops the newer Promise statics from the page's own Promise.
  function supportsModernBuiltIns() {
    const iframe = document.createElement('iframe');
    document.firstElementChild.append(iframe);
    try {
      const w = iframe.contentWindow;
      return (
        typeof w.Promise.withResolvers === 'function' &&
        typeof w.Promise.try === 'function' &&
        typeof w.Iterator === 'function' &&
        typeof w.Iterator.prototype.toArray === 'function' &&
        typeof w.Set.prototype.difference === 'function' &&
        typeof w.Map.prototype.getOrInsertComputed === 'function' &&
        typeof w.Math.sumPrecise === 'function' &&
        typeof w.Uint8Array.prototype.toHex === 'function' &&
        typeof w.Uint8Array.fromBase64 === 'function' &&
        typeof w.RegExp.escape === 'function' &&
        typeof w.URL.parse === 'function' &&
        typeof w.Response.prototype.bytes === 'function'
      );
    } catch (e) {
      return false;
    } finally {
      iframe.remove();
    }
  }

  const supportsOptionalChaining = new BrowserCompatibilityTester().supportsOptionalChaining();
  window.ngxExtendedPdfViewerCanRunModernJSCode = supportsOptionalChaining && supportsModernBuiltIns();

  // #1321 AbortSignal.any() polyfill for the modern build's main thread.
  // pdf.js v6 calls AbortSignal.any() directly; Safari 17.4 shipped
  // Promise.withResolvers (our "modern" gate) before AbortSignal.any was
  // added in 17.5. Shimming it here keeps that thin window on the modern
  // build instead of forcing a fallback to viewer-es5.mjs. The legacy
  // build gets the same polyfill via core-js + Babel.
  if (typeof AbortSignal !== 'undefined' && typeof AbortSignal.any !== 'function') {
    AbortSignal.any = function (signals) {
      const controller = new AbortController();
      for (const signal of signals) {
        if (signal.aborted) {
          controller.abort(signal.reason);
          return controller.signal;
        }
        signal.addEventListener(
          'abort',
          () => controller.abort(signal.reason),
          { once: true }
        );
      }
      return controller.signal;
    };
  }
})();
`;
      const script = this.createInlineScript(code);
      return new Promise((resolve) => {
        let settled = false;
        let interval: ReturnType<typeof setInterval>;

        const settle = (result: boolean | Promise<boolean>) => {
          if (settled) {
            return;
          }
          settled = true;
          clearInterval(interval);
          document.removeEventListener('securitypolicyviolation', onViolation);
          Promise.resolve(result).then(resolve);
        };

        // #3264 modified by ngx-extended-pdf-viewer
        // A CSP that arrives as an HTTP header is invisible to `isCSPApplied()`, which
        // can only see a <meta> tag. The inline probe is then blocked, nothing sets the
        // global, the deadline below expires and *every* browser - however modern - is
        // sent to the legacy ES5 bundle without a word. The violation event is the only
        // way to learn that this happened, so we load the identical probe from a file
        // instead. `useInlineScripts` stays a pure optimisation this way.
        const onViolation = (event: SecurityPolicyViolationEvent) => {
          const directive = event.effectiveDirective || event.violatedDirective || '';
          if (event.blockedURI === 'inline' && directive.startsWith('script-src')) {
            script.remove();
            settle(this.loadProbeFromFile());
          }
        };
        document.addEventListener('securitypolicyviolation', onViolation);
        // #3264 end of modification by ngx-extended-pdf-viewer

        // #2687 modified by ngx-extended-pdf-viewer
        // The probe uses modern syntax on purpose, so an old browser fails to parse
        // it and never sets the global. Without a deadline this promise stays pending
        // and the viewer never starts - on exactly the browsers the legacy bundle
        // exists for. Anything that hasn't answered in time counts as "not modern".
        const deadline = Date.now() + 500;
        interval = setInterval(() => {
          const canRunModernJSCode = (globalThis as any).ngxExtendedPdfViewerCanRunModernJSCode;
          if (canRunModernJSCode !== undefined) {
            settle(canRunModernJSCode);
          } else if (Date.now() > deadline) {
            settle(false);
          }
        }, 1);
        // #2687 end of modification by ngx-extended-pdf-viewer

        document.getElementsByTagName('head')[0].appendChild(script);
      });
    }
  }

  /**
   * Loads the browser-capability probe as a file (`assets/op-chaining-support.js`).
   * Same code as the inline probe, but it needs no `'unsafe-inline'` in the CSP.
   */
  private loadProbeFromFile(): Promise<boolean> {
    return new Promise((resolve) => {
      // #3319 modified by ngx-extended-pdf-viewer
      // Unlike the bundles, the probe has no version in its file name, so a browser,
      // CDN or service-worker cache can keep serving the copy of an older release.
      // Until 29.x it only checked Promise.withResolvers, which lets Chrome 119-121
      // pass and load the modern bundle, which then dies on the missing `Iterator`.
      // The version parameter makes every release fetch its own probe.
      const assets = pdfDefaultOptions.assetsFolder;
      const script = this.createScriptElement(`${assets}/op-chaining-support.js?v=${getVersionSuffix(assets)}`);
      // #3319 end of modification by ngx-extended-pdf-viewer
      script.onload = () => {
        script.remove();
        script.onload = null;
        resolve((<any>globalThis).ngxExtendedPdfViewerCanRunModernJSCode as boolean);
      };
      script.onerror = () => {
        script.remove();
        (<any>globalThis).ngxExtendedPdfViewerCanRunModernJSCode = false;
        resolve(false);
        script.onerror = null;
      };

      document.body.appendChild(script);
    });
  }

  private createInlineScript(code: string): HTMLScriptElement {
    const script = document.createElement('script');
    script.async = true;
    script.type = 'module';
    script.className = `ngx-extended-pdf-viewer-script`;
    script.text = code;
    if (this.csp_nonce) {
      // assigning null to script.nonce results in a string "null", so let's add a null check
      script.nonce = this.csp_nonce;
    }
    return script;
  }

  private isCSPAppliedViaMetaTag(): boolean {
    const metaTags = document.getElementsByTagName('meta');
    for (let i = 0; i < metaTags.length; i++) {
      if (metaTags[i].getAttribute('http-equiv') === 'Content-Security-Policy') {
        return true;
      }
    }
    return false;
  }

  private isCSPApplied() {
    if (this.isCSPAppliedViaMetaTag()) {
      return true;
    }
    return false;
  }

  private createScriptElement(sourcePath: string): HTMLScriptElement {
    const script = document.createElement('script');
    script.async = true;
    script.type = sourcePath.includes('.mjs') ? 'module' : 'text/javascript';
    script.className = `ngx-extended-pdf-viewer-script`;
    this.pdfCspPolicyService.addTrustedJavaScript(script, sourcePath);
    return script;
  }

  private getPdfJsPath(artifact: 'pdf' | 'viewer') {
    let suffix = pdfDefaultOptions._internalFilenameSuffix;
    if (this._needsES5) {
      suffix = ''; // we don't publish minified ES5 files
    }
    suffix += '.mjs';
    const assets = pdfDefaultOptions.assetsFolder;
    const versionSuffix = getVersionSuffix(assets);
    const artifactPath = `/${artifact}-`;
    const es5 = this._needsES5 ? '-es5' : '';

    return assets + artifactPath + versionSuffix + es5 + suffix;
  }

  /**
   * Loads a copy of the viewer module. It resolves when the module announces itself, and rejects
   * when the script can't be loaded, or when it has been loaded but doesn't announce itself (the
   * browser evaluates a module only once per URL). Every viewer after this one waits for the load
   * (see PdfJsModulePool), so the promise must never stay pending.
   */
  private loadViewer(viewerUrl: string): Promise<PdfJsModuleCopy> {
    return new Promise((resolve, reject) => {
      const script = this.createScriptElement(viewerUrl);
      let announceTimeout: ReturnType<typeof setTimeout> | undefined;
      const cleanUp = () => {
        document.removeEventListener('ngxViewerFileHasBeenLoaded', listener);
        script.removeEventListener('load', onLoad);
        script.removeEventListener('error', onError);
        clearTimeout(announceTimeout);
      };
      const listener = (event: Event) => {
        cleanUp();
        const { PDFViewerApplication, PDFViewerApplicationOptions, webViewerLoad } = (event as CustomEvent).detail;
        resolve({ PDFViewerApplication, PDFViewerApplicationOptions, webViewerLoad });
      };
      const onError = () => {
        cleanUp();
        script.remove();
        reject(new Error(`ngx-extended-pdf-viewer couldn't load ${viewerUrl}. Check the network tab and the assets folder of your application.`));
      };
      // A module announces itself while it's evaluated, and the load event fires after that.
      // The grace period only guards against browsers that fire the load event early.
      const onLoad = () => {
        announceTimeout = setTimeout(() => {
          cleanUp();
          reject(new Error(`${viewerUrl} has been loaded, but it hasn't initialized. Maybe the browser had already evaluated it before.`));
        }, PDFScriptLoaderService.ANNOUNCE_GRACE_MS);
      };
      document.addEventListener('ngxViewerFileHasBeenLoaded', listener, { once: true });
      script.addEventListener('load', onLoad);
      script.addEventListener('error', onError);
      document.getElementsByTagName('head')[0].appendChild(script);
    });
  }

  public async ensurePdfJsHasBeenLoaded(useInlineScripts: boolean, forceUsingLegacyES5: boolean, forceReload: boolean): Promise<boolean> {
    if (this.PDFViewerApplication) {
      return true;
    }
    const generation = ++this.loadGeneration;
    this._needsES5 = forceUsingLegacyES5 || (await this.needsES5(useInlineScripts));
    if (generation !== this.loadGeneration) {
      // the viewer was destroyed while the capability probe ran
      return false;
    }
    // #3273 modified by ngx-extended-pdf-viewer
    // workerSrc() and sandboxBundleSrc() read the global flag, not this._needsES5.
    // Syncing it only when the legacy bundle was forced sent every browser that the
    // probe routed to the ES5 viewer the modern worker, which it can't run.
    pdfDefaultOptions.needsES5 = this._needsES5;
    // #3273 end of modification by ngx-extended-pdf-viewer
    // #3306 every viewer gets its own copy of the viewer module (see PdfJsModulePool)
    const moduleCopy = await this.modulePool.acquire(this.getPdfJsPath('viewer'), forceReload, (url) => this.loadViewer(url));
    if (generation !== this.loadGeneration) {
      // the viewer was destroyed while it waited for its copy
      this.modulePool.release(moduleCopy);
      return false;
    }
    this.moduleCopy = moduleCopy;
    this.PDFViewerApplication = this.moduleCopy.PDFViewerApplication;
    this.PDFViewerApplicationOptions = this.moduleCopy.PDFViewerApplicationOptions;
    this.webViewerLoad = this.moduleCopy.webViewerLoad;
    return this.PDFViewerApplication !== undefined;
  }

  /**
   * #3306 Returns this viewer's copy of the viewer module to the pool. The viewer calls it
   * when its cleanup has finished, so the next viewer can reuse the copy.
   */
  public releaseViewer(): void {
    // cancels a load that's still running: a copy that's still on its way is released when it arrives
    this.loadGeneration++;
    this.modulePool.release(this.moduleCopy);
    this.moduleCopy = undefined;
  }

  private iOSVersionRequiresES5(): boolean {
    if (typeof window === 'undefined') {
      // server-side rendering
      return false;
    }
    const match = navigator.appVersion.match(/OS (\d+)_(\d+)_?(\d+)?/);
    if (match !== undefined && match !== null) {
      return Number.parseInt(match[1], 10) < 14;
    }

    return false;
  }

  private async needsES5(useInlineScripts: boolean): Promise<boolean> {
    if (typeof window === 'undefined') {
      // server-side rendering
      return false;
    }
    if (this._needsES5 === undefined) {
      // #3259 modified by ngx-extended-pdf-viewer
      // Runs before the capability probe and on both paths: zone.js strips these
      // statics from the global Promise regardless of which bundle we end up
      // loading. The probe is unaffected because it inspects a pristine iframe realm.
      this.polyfillPromiseStaticsDroppedByZoneJS();
      // #3259 end of modification by ngx-extended-pdf-viewer
      const isIE = !!(<any>globalThis).MSInputMethodContext && !!(<any>document).documentMode;
      const isEdge = /Edge\/\d./i.test(navigator.userAgent);
      const isIOs13OrBelow = this.iOSVersionRequiresES5();
      let needsES5 = typeof ReadableStream === 'undefined' || typeof Promise['allSettled'] === 'undefined';
      if (needsES5 || isIE || isEdge || isIOs13OrBelow || this.forceUsingLegacyES5) {
        this._needsES5 = true;
        return true;
      }
      this._needsES5 = !(await this.ngxExtendedPdfViewerCanRunModernJSCode(useInlineScripts));
    }
    return this._needsES5;
  }

  /**
   * zone.js replaces the global Promise with its own ZoneAwarePromise, which only
   * implements the static methods that existed when that zone.js was written. Every
   * newer static silently disappears - even in browsers that support it natively.
   *
   * Angular 19 and 20 still use zone.js by default (21 and 22 are zoneless), so this
   * is not a "very old browser" workaround: it is what keeps pdf.js working on the
   * current Angular LTS versions.
   *
   * - `Promise.withResolvers`: zone.js 0.13.3 (Angular 16) overwrites it with undefined.
   * - `Promise.try`: pdf.js 6.2 calls it in `src/shared/message_handler.js` for every
   *   worker round-trip, so without this polyfill nothing renders at all (#3259).
   */
  private polyfillPromiseStaticsDroppedByZoneJS() {
    const TypelessPromise = Promise as any;
    if (!TypelessPromise.withResolvers) {
      TypelessPromise.withResolvers = function withResolvers() {
        let a: unknown;
        let b: unknown;
        const c = new this(function (resolve: unknown, reject: unknown) {
          a = resolve;
          b = reject;
        });
        return { resolve: a, reject: b, promise: c };
      };
    }
    // #3259 modified by ngx-extended-pdf-viewer
    if (typeof TypelessPromise.try !== 'function') {
      TypelessPromise.try = function (callback: (...args: Array<unknown>) => unknown, ...args: Array<unknown>) {
        return new this((resolve: (value: unknown) => void) => resolve(callback(...args)));
      };
    }
    // #3259 end of modification by ngx-extended-pdf-viewer
  }

  private ngxExtendedPdfViewerCanRunModernJSCode(useInlineScripts: boolean): Promise<boolean> {
    return new Promise((resolve) => {
      const support = (<any>globalThis).ngxExtendedPdfViewerCanRunModernJSCode;
      support !== undefined ? resolve(support) : resolve(this.addScriptOpChainingSupport(useInlineScripts));
    });
  }
}
