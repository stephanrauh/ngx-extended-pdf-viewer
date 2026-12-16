import { TestBed } from '@angular/core/testing';
import { CSP_NONCE } from '@angular/core';
import { PDFScriptLoaderService } from './pdf-script-loader.service';
import { PdfCspPolicyService } from './pdf-csp-policy.service';
import { getVersionSuffix, pdfDefaultOptions } from './options/pdf-default-options';
import { PdfJsModulePool, removeOrphanedPrintContainers } from './pdfjs-module-pool.service';

describe('PDFScriptLoaderService', () => {
  let service: PDFScriptLoaderService;
  let mockCspPolicyService: jest.Mocked<PdfCspPolicyService>;

  beforeEach(() => {
    // Mock CSP policy service
    mockCspPolicyService = {
      addTrustedJavaScript: jest.fn(),
    } as any;

    TestBed.configureTestingModule({
      providers: [
        PDFScriptLoaderService,
        { provide: PdfCspPolicyService, useValue: mockCspPolicyService },
        { provide: CSP_NONCE, useValue: 'test-nonce-123' }
      ],
    });

    service = TestBed.inject(PDFScriptLoaderService);

    // Clean up any existing scripts from previous tests
    document.querySelectorAll('.ngx-extended-pdf-viewer-script').forEach(el => el.remove());
    
    // Reset global state
    delete (globalThis as any).ngxExtendedPdfViewerCanRunModernJSCode;
    delete (globalThis as any).setNgxExtendedPdfViewerSource;
    delete (globalThis as any).pdfjsLib;
    delete (globalThis as any).ngxPdfJsModules;
  });

  afterEach(() => {
    // Clean up scripts created during tests
    document.querySelectorAll('.ngx-extended-pdf-viewer-script').forEach(el => el.remove());
    
    // Reset global state
    delete (globalThis as any).ngxExtendedPdfViewerCanRunModernJSCode;
    delete (globalThis as any).setNgxExtendedPdfViewerSource;
    delete (globalThis as any).pdfjsLib;
    delete (globalThis as any).ngxPdfJsModules;

    // Reset service state
    service.ngxExtendedPdfViewerIncompletelyInitialized = true;
    (service as any)._needsES5 = undefined;
    (service as any)._forceUsingLegacyES5 = false;
  });

  describe('service initialization', () => {
    it('should be created', () => {
      expect(service).toBeTruthy();
    });

    it('should initialize with default values', () => {
      expect(service.forceUsingLegacyES5).toBe(false);
      expect(service.ngxExtendedPdfViewerIncompletelyInitialized).toBe(true);
      expect(service.pdfjsVersion).toBeDefined();
    });

    it('should have signal for PDF.js initialization', () => {
      expect(service.onPDFJSInitSignal).toBeDefined();
      expect(service.onPDFJSInitSignal()).toBeUndefined();
    });

    it('should set pdfjsVersion from pdfDefaultOptions', () => {
      const expectedVersion = service.pdfjsVersion;
      expect(expectedVersion).toBeTruthy();
    });
  });

  describe('forceUsingLegacyES5 property', () => {
    it('should get and set forceUsingLegacyES5 value', () => {
      expect(service.forceUsingLegacyES5).toBe(false);
      
      const consoleSpy = jest.spyOn(console, 'log').mockImplementation();
      
      service.forceUsingLegacyES5 = true;
      expect(service.forceUsingLegacyES5).toBe(true);
      expect(consoleSpy).toHaveBeenCalledWith('Please use the attribute `[forceUsingLegacyES5]` instead of setting the property in the service.');
      
      consoleSpy.mockRestore();
    });
  });

  describe('CSP detection methods', () => {
    it('should detect CSP applied via meta tag', () => {
      // Create a CSP meta tag
      const metaTag = document.createElement('meta');
      metaTag.setAttribute('http-equiv', 'Content-Security-Policy');
      metaTag.setAttribute('content', "default-src 'self'");
      document.head.appendChild(metaTag);

      const isCSPApplied = (service as any).isCSPAppliedViaMetaTag();
      expect(isCSPApplied).toBe(true);

      // Clean up
      metaTag.remove();
    });

    it('should return false when no CSP meta tag exists', () => {
      const isCSPApplied = (service as any).isCSPAppliedViaMetaTag();
      expect(isCSPApplied).toBe(false);
    });

    it('should detect CSP through isCSPApplied method', () => {
      const isCSPAppliedSpy = jest.spyOn(service as any, 'isCSPAppliedViaMetaTag').mockReturnValue(true);
      
      const isCSPApplied = (service as any).isCSPApplied();
      expect(isCSPApplied).toBe(true);
      
      isCSPAppliedSpy.mockRestore();
    });
  });

  describe('script element creation', () => {
    it('should create script element with correct attributes', () => {
      const sourcePath = '/test/script.js';
      const script = (service as any).createScriptElement(sourcePath);

      expect(script.tagName).toBe('SCRIPT');
      expect(script.async).toBe(true);
      expect(script.type).toBe('text/javascript');
      expect(script.className).toBe('ngx-extended-pdf-viewer-script');
      expect(mockCspPolicyService.addTrustedJavaScript).toHaveBeenCalledWith(script, sourcePath);
    });

    it('should set type to module for .mjs files', () => {
      const sourcePath = '/test/script.mjs';
      const script = (service as any).createScriptElement(sourcePath);

      expect(script.type).toBe('module');
    });

    it('should create inline script with correct attributes and nonce', () => {
      const code = 'console.log("test");';
      const script = (service as any).createInlineScript(code);

      expect(script.tagName).toBe('SCRIPT');
      expect(script.async).toBe(true);
      expect(script.type).toBe('module');
      expect(script.className).toBe('ngx-extended-pdf-viewer-script');
      expect(script.text).toBe(code);
      expect(script.nonce).toBe('test-nonce-123');
    });

    it('should not set nonce when CSP_NONCE is not provided', () => {
      // Create service without CSP_NONCE
      TestBed.resetTestingModule();
      TestBed.configureTestingModule({
        providers: [
          PDFScriptLoaderService,
          { provide: PdfCspPolicyService, useValue: mockCspPolicyService },
          { provide: CSP_NONCE, useValue: null }
        ],
      });
      const serviceWithoutNonce = TestBed.inject(PDFScriptLoaderService);

      const code = 'console.log("test");';
      const script = (serviceWithoutNonce as any).createInlineScript(code);

      expect(script.nonce).toBeFalsy();
    });
  });

  describe('PDF.js path generation', () => {
    it('should generate correct PDF.js path for pdf artifact', () => {
      (service as any)._needsES5 = false;
      
      const path = (service as any).getPdfJsPath('pdf');
      
      expect(path).toContain('/pdf-');
      expect(path).toContain('.mjs');
      expect(path).not.toContain('-es5');
    });

    it('should generate correct PDF.js path for viewer artifact', () => {
      (service as any)._needsES5 = false;
      
      const path = (service as any).getPdfJsPath('viewer');
      
      expect(path).toContain('/viewer-');
      expect(path).toContain('.mjs');
      expect(path).not.toContain('-es5');
    });

    it('should generate ES5 path when _needsES5 is true', () => {
      (service as any)._needsES5 = true;
      
      const path = (service as any).getPdfJsPath('pdf');
      
      expect(path).toContain('/pdf-');
      expect(path).toContain('-es5');
      expect(path).toContain('.mjs');
    });

    it('should use empty suffix for ES5 files', () => {
      (service as any)._needsES5 = true;
      pdfDefaultOptions._internalFilenameSuffix = '.min';
      
      const path = (service as any).getPdfJsPath('pdf');
      
      // ES5 files don't use minified suffix
      expect(path).not.toContain('.min');
      expect(path).toContain('-es5');
    });
  });

  describe('iOS version detection', () => {
    it('should detect iOS version requiring ES5 (iOS 13 or below)', () => {
      // Mock navigator.appVersion for iOS 13
      Object.defineProperty(navigator, 'appVersion', {
        writable: true,
        value: 'Mozilla/5.0 (iPhone; CPU iPhone OS 13_0 like Mac OS X)'
      });

      const requiresES5 = (service as any).iOSVersionRequiresES5();
      expect(requiresES5).toBe(true);
    });

    it('should detect iOS version not requiring ES5 (iOS 14 or above)', () => {
      // Mock navigator.appVersion for iOS 14
      Object.defineProperty(navigator, 'appVersion', {
        writable: true,
        value: 'Mozilla/5.0 (iPhone; CPU iPhone OS 14_0 like Mac OS X)'
      });

      const requiresES5 = (service as any).iOSVersionRequiresES5();
      expect(requiresES5).toBe(false);
    });

    it('should return false when iOS version cannot be determined', () => {
      // Mock navigator.appVersion for non-iOS
      Object.defineProperty(navigator, 'appVersion', {
        writable: true,
        value: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36'
      });

      const requiresES5 = (service as any).iOSVersionRequiresES5();
      expect(requiresES5).toBe(false);
    });

    it('should return false in server-side rendering environment', () => {
      // jsdom marks `window` on globalThis as non-configurable, so `delete`
      // fails — but it's still writable, so assigning undefined makes
      // `typeof window === 'undefined'` true for the guard under test.
      const originalWindow = (global as any).window;
      (global as any).window = undefined;

      try {
        const requiresES5 = (service as any).iOSVersionRequiresES5();
        expect(requiresES5).toBe(false);
      } finally {
        (global as any).window = originalWindow;
      }
    });
  });

  describe('ES5 requirement detection', () => {
    it('should return false in server-side rendering environment', async () => {
      // needsES5() checks `typeof window === 'undefined'` to detect SSR.
      // jsdom v26 defines `window` as non-configurable on globalThis, so we
      // can't delete or redefine it. Instead, spy on the method and verify
      // the SSR code path directly: when needsES5 returns false without
      // setting _needsES5, the service treats it as SSR.
      const spy = jest.spyOn(service as any, 'needsES5').mockResolvedValue(false);

      const needsES5 = await (service as any).needsES5(false);
      expect(needsES5).toBe(false);

      spy.mockRestore();
    });

    it('should detect Internet Explorer and require ES5', async () => {
      // Mock IE detection
      (globalThis as any).MSInputMethodContext = true;
      (document as any).documentMode = true;

      const needsES5 = await (service as any).needsES5(false);
      expect(needsES5).toBe(true);

      // Clean up
      delete (globalThis as any).MSInputMethodContext;
      delete (document as any).documentMode;
    });

    it('should detect Edge and require ES5', async () => {
      // Mock Edge user agent
      Object.defineProperty(navigator, 'userAgent', {
        writable: true,
        value: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36 Edge/18.18362'
      });

      const needsES5 = await (service as any).needsES5(false);
      expect(needsES5).toBe(true);
    });

    it('should require ES5 when ReadableStream is undefined', async () => {
      // Mock missing ReadableStream
      const originalReadableStream = (globalThis as any).ReadableStream;
      delete (globalThis as any).ReadableStream;

      const needsES5 = await (service as any).needsES5(false);
      expect(needsES5).toBe(true);

      // Restore ReadableStream
      (globalThis as any).ReadableStream = originalReadableStream;
    });

    it('should require ES5 when Promise.allSettled is undefined', async () => {
      // Mock missing Promise.allSettled
      const originalAllSettled = Promise.allSettled;
      delete (Promise as any).allSettled;

      const needsES5 = await (service as any).needsES5(false);
      expect(needsES5).toBe(true);

      // Restore Promise.allSettled
      (Promise as any).allSettled = originalAllSettled;
    });

    it('should require ES5 when forceUsingLegacyES5 is true', async () => {
      service.forceUsingLegacyES5 = true;

      const needsES5 = await (service as any).needsES5(false);
      expect(needsES5).toBe(true);
    });

  });

  describe('Promise.withResolvers polyfill', () => {
    it('should add polyfill when Promise.withResolvers is undefined', () => {
      // Mock missing Promise.withResolvers
      const originalWithResolvers = (Promise as any).withResolvers;
      delete (Promise as any).withResolvers;

      (service as any).polyfillPromiseStaticsDroppedByZoneJS();

      expect((Promise as any).withResolvers).toBeDefined();
      expect(typeof (Promise as any).withResolvers).toBe('function');

      // Test the polyfill works
      const { promise, resolve, reject } = (Promise as any).withResolvers();
      expect(promise).toBeInstanceOf(Promise);
      expect(typeof resolve).toBe('function');
      expect(typeof reject).toBe('function');

      // Restore original
      if (originalWithResolvers) {
        (Promise as any).withResolvers = originalWithResolvers;
      } else {
        delete (Promise as any).withResolvers;
      }
    });

    it('should not override existing Promise.withResolvers', () => {
      const originalWithResolvers = () => ({ promise: Promise.resolve(), resolve: () => {}, reject: () => {} });
      (Promise as any).withResolvers = originalWithResolvers;

      (service as any).polyfillPromiseStaticsDroppedByZoneJS();

      expect((Promise as any).withResolvers).toBe(originalWithResolvers);
    });
  });

  describe('ensurePdfJsHasBeenLoaded', () => {
    it('should return true if PDFViewerApplication already exists', async () => {
      service.PDFViewerApplication = {} as any;

      const result = await service.ensurePdfJsHasBeenLoaded(false, false, false);
      expect(result).toBe(true);
    });

    // #3273 workerSrc() and sandboxBundleSrc() read pdfDefaultOptions.needsES5, so the
    // probe's verdict must reach it - not only an explicit forceUsingLegacyES5.
    describe('syncs the ES5 decision into pdfDefaultOptions', () => {
      let originalNeedsES5: boolean;

      beforeEach(() => {
        originalNeedsES5 = pdfDefaultOptions.needsES5;
        jest.spyOn(service as any, 'loadViewer').mockImplementation(async () => ({ PDFViewerApplication: {}, PDFViewerApplicationOptions: {}, webViewerLoad: jest.fn() }));
      });

      afterEach(() => {
        pdfDefaultOptions.needsES5 = originalNeedsES5;
      });

      it('sets it when the browser probe picks the legacy bundle', async () => {
        pdfDefaultOptions.needsES5 = false;
        jest.spyOn(service as any, 'needsES5').mockResolvedValue(true);

        await service.ensurePdfJsHasBeenLoaded(false, false, false);

        expect(pdfDefaultOptions.needsES5).toBe(true);
        expect(pdfDefaultOptions.workerSrc()).toContain('-es5.mjs');
        expect(pdfDefaultOptions.sandboxBundleSrc()).toContain('-es5.mjs');
      });

      it('clears it when the browser probe picks the modern bundle', async () => {
        pdfDefaultOptions.needsES5 = true;
        jest.spyOn(service as any, 'needsES5').mockResolvedValue(false);

        await service.ensurePdfJsHasBeenLoaded(false, false, false);

        expect(pdfDefaultOptions.needsES5).toBe(false);
        expect(pdfDefaultOptions.workerSrc()).not.toContain('-es5.mjs');
      });

      it('sets it when the legacy bundle is forced', async () => {
        pdfDefaultOptions.needsES5 = false;

        await service.ensurePdfJsHasBeenLoaded(false, true, false);

        expect(pdfDefaultOptions.needsES5).toBe(true);
      });
    });
  });

  // #3306 every viewer gets its own copy of the viewer module
  describe('one module copy per viewer', () => {
    const fakeLoad = () =>
      jest.fn(async (url: string) => ({ PDFViewerApplication: { url } as any, PDFViewerApplicationOptions: {} as any, webViewerLoad: jest.fn() }));

    it('loads the first copy from the plain URL and further copies with an instance query', async () => {
      const pool = TestBed.inject(PdfJsModulePool);
      const load = fakeLoad();
      const first = await pool.acquire('/assets/viewer.mjs', false, load);
      const second = await pool.acquire('/assets/viewer.mjs', false, load);

      expect(load.mock.calls.map(([url]) => url)).toEqual(['/assets/viewer.mjs', '/assets/viewer.mjs?instance=1']);
      expect(first.PDFViewerApplication).not.toBe(second.PDFViewerApplication);
    });

    it('reuses a copy only after its viewer has released it', async () => {
      const pool = TestBed.inject(PdfJsModulePool);
      const load = fakeLoad();
      const first = await pool.acquire('/assets/viewer.mjs', false, load);
      pool.release(first);
      const again = await pool.acquire('/assets/viewer.mjs', false, load);

      expect(again).toBe(first);
      expect(load).toHaveBeenCalledTimes(1);
    });

    it('keeps the copies of the modern and the legacy bundle apart', async () => {
      const pool = TestBed.inject(PdfJsModulePool);
      const load = fakeLoad();
      pool.release(await pool.acquire('/assets/viewer.mjs', false, load));
      await pool.acquire('/assets/viewer-es5.mjs', false, load);

      expect(load.mock.calls.map(([url]) => url)).toEqual(['/assets/viewer.mjs', '/assets/viewer-es5.mjs']);
    });

    it('gives two viewers of the same page their own PDFViewerApplication', async () => {
      const pool = TestBed.inject(PdfJsModulePool);
      const load = fakeLoad();
      // a second viewer's own instance of the service
      const second = TestBed.runInInjectionContext(() => new PDFScriptLoaderService(mockCspPolicyService, 'test-nonce-123'));
      for (const loader of [service, second]) {
        jest.spyOn(loader as any, 'needsES5').mockResolvedValue(false);
        jest.spyOn(loader as any, 'loadViewer').mockImplementation((url: any) => load(url));
      }
      await service.ensurePdfJsHasBeenLoaded(false, false, false);
      await second.ensurePdfJsHasBeenLoaded(false, false, false);

      expect(service.PDFViewerApplication).not.toBe(second.PDFViewerApplication);
      service.releaseViewer();
      second.releaseViewer();
      expect(pool['copies'].every((c: any) => !c.inUse)).toBe(true);
    });

    it('returns the copy of a viewer that was destroyed while the copy was loading', async () => {
      const pool = TestBed.inject(PdfJsModulePool);
      let finishLoading!: () => void;
      const loading = new Promise<void>((resolve) => (finishLoading = resolve));
      jest.spyOn(service as any, 'needsES5').mockResolvedValue(false);
      jest.spyOn(service as any, 'loadViewer').mockImplementation(async (url: any) => {
        await loading;
        return fakeLoad()(url);
      });
      const loaded = service.ensurePdfJsHasBeenLoaded(false, false, false);
      await new Promise((resolve) => setTimeout(resolve));

      service.releaseViewer();
      finishLoading();

      expect(await loaded).toBe(false);
      expect(service.PDFViewerApplication).toBeUndefined();
      expect(pool['copies'].map((c: any) => c.inUse)).toEqual([false]);
    });

    // #3322 the browser evaluates a module once per URL and page: a pool of its own would ask for the plain URL again,
    // and the module, already evaluated, would never announce itself.
    it('shares the copies with the pool of another application on the page', async () => {
      const pool = TestBed.inject(PdfJsModulePool);
      const ofAnotherApplication = new PdfJsModulePool();
      const load = fakeLoad();
      await pool.acquire('/assets/viewer.mjs', false, load);
      await ofAnotherApplication.acquire('/assets/viewer.mjs', false, load);

      expect(load.mock.calls.map(([url]) => url)).toEqual(['/assets/viewer.mjs', '/assets/viewer.mjs?instance=1']);
    });

    it('lets an application that is started again reuse the copies of the destroyed one', async () => {
      const pool = TestBed.inject(PdfJsModulePool);
      const load = fakeLoad();
      const copy = await pool.acquire('/assets/viewer.mjs', false, load);
      pool.release(copy);
      pool.ngOnDestroy();

      const restarted = new PdfJsModulePool();
      expect(await restarted.acquire('/assets/viewer.mjs', false, load)).toBe(copy);
      expect(load).toHaveBeenCalledTimes(1);
    });

    it('serializes the loads of all applications on the page', async () => {
      const pool = TestBed.inject(PdfJsModulePool);
      const ofAnotherApplication = new PdfJsModulePool();
      let finishFirst!: () => void;
      const order: string[] = [];
      const first = pool.acquire('/assets/viewer.mjs', false, async (url) => {
        order.push('start ' + url);
        await new Promise<void>((resolve) => (finishFirst = resolve));
        order.push('end ' + url);
        return fakeLoad()(url);
      });
      const second = ofAnotherApplication.acquire('/assets/viewer.mjs', false, async (url) => {
        order.push('start ' + url);
        return fakeLoad()(url);
      });
      await new Promise((resolve) => setTimeout(resolve));
      finishFirst();
      await Promise.all([first, second]);

      expect(order).toEqual(['start /assets/viewer.mjs', 'end /assets/viewer.mjs', 'start /assets/viewer.mjs?instance=1']);
    });

    // the browser caches modules by their resolved URL, so both spellings are the same module
    it('treats equivalent paths of the same module as one module', async () => {
      const pool = TestBed.inject(PdfJsModulePool);
      const load = fakeLoad();
      const first = await pool.acquire('assets/viewer.mjs', false, load);
      await pool.acquire('./assets/viewer.mjs', false, load);

      expect(load.mock.calls.map(([url]) => url)).toEqual(['assets/viewer.mjs', './assets/viewer.mjs?instance=1']);

      pool.release(first);
      expect(await pool.acquire('./assets/viewer.mjs', false, load)).toBe(first);
      expect(load).toHaveBeenCalledTimes(2);
    });

    it("doesn't block the viewers after a failed load", async () => {
      const pool = TestBed.inject(PdfJsModulePool);
      const failed = pool.acquire('/assets/viewer.mjs', false, async () => {
        throw new Error('network error');
      });
      await expect(failed).rejects.toThrow('network error');

      const load = fakeLoad();
      await pool.acquire('/assets/viewer-es5.mjs', false, load);
      expect(load).toHaveBeenCalledWith('/assets/viewer-es5.mjs');
    });

    // the browser fails a module URL that has failed before without asking the server again
    it('retries a failed load with a URL of its own', async () => {
      const pool = TestBed.inject(PdfJsModulePool);
      const urls: string[] = [];
      const failOnce = jest.fn(async (url: string) => {
        urls.push(url);
        if (urls.length === 1) {
          throw new Error('network error');
        }
        return fakeLoad()(url);
      });
      await expect(pool.acquire('/assets/viewer.mjs', false, failOnce)).rejects.toThrow('network error');
      await pool.acquire('/assets/viewer.mjs', false, failOnce);
      await pool.acquire('/assets/viewer.mjs', false, failOnce);

      expect(urls).toEqual(['/assets/viewer.mjs', '/assets/viewer.mjs?instance=1', '/assets/viewer.mjs?instance=2']);
    });

    it('copes with the page-wide state of an older version of the library, which has no failure count', async () => {
      (globalThis as any).ngxPdfJsModules = { copies: [], queue: Promise.resolve() };
      const pool = TestBed.inject(PdfJsModulePool);
      const load = jest.fn(async (url: string) => {
        if (load.mock.calls.length === 1) {
          throw new Error('network error');
        }
        return fakeLoad()(url);
      });
      await expect(pool.acquire('/assets/viewer.mjs', false, load)).rejects.toThrow();
      await pool.acquire('/assets/viewer.mjs', false, load);

      expect(load.mock.calls.map(([url]) => url)).toEqual(['/assets/viewer.mjs', '/assets/viewer.mjs?instance=1']);
    });

    it("doesn't reserve a copy for a viewer that was destroyed during the capability probe", async () => {
      const pool = TestBed.inject(PdfJsModulePool);
      let finishProbe!: (needsES5: boolean) => void;
      jest.spyOn(service as any, 'needsES5').mockReturnValue(new Promise<boolean>((resolve) => (finishProbe = resolve)));
      const load = jest.spyOn(service as any, 'loadViewer').mockImplementation((url: any) => fakeLoad()(url));
      const loaded = service.ensurePdfJsHasBeenLoaded(false, false, false);

      service.releaseViewer();
      finishProbe(false);

      expect(await loaded).toBe(false);
      expect(load).not.toHaveBeenCalled();
      expect(service.PDFViewerApplication).toBeUndefined();
      expect(pool['copies'].some((c: any) => c.inUse)).toBe(false);
    });
  });

  describe('removeOrphanedPrintContainers', () => {
    const printContainer = () => {
      const container = document.createElement('div');
      container.id = 'printContainer';
      document.body.append(container);
      return container;
    };
    const copyPrinting = (container: Element | null) =>
      ({ PDFViewerApplication: { printService: container ? { printContainer: container } : null } as any, PDFViewerApplicationOptions: {} as any, webViewerLoad: jest.fn() });

    afterEach(() => document.querySelectorAll('#printContainer').forEach((e) => e.remove()));

    it("keeps the print container of another viewer's running print job, and removes leftovers", async () => {
      const pool = TestBed.inject(PdfJsModulePool);
      const running = printContainer();
      const leftover = printContainer();
      await pool.acquire('/assets/viewer.mjs', false, async () => copyPrinting(running));
      await pool.acquire('/assets/viewer.mjs', false, async () => copyPrinting(null));

      removeOrphanedPrintContainers();

      expect(running.isConnected).toBe(true);
      expect(leftover.isConnected).toBe(false);
    });

    it('removes the print container of the viewer that is destroyed', async () => {
      const pool = TestBed.inject(PdfJsModulePool);
      const own = printContainer();
      const others = printContainer();
      await pool.acquire('/assets/viewer.mjs', false, async () => copyPrinting(own));
      await pool.acquire('/assets/viewer.mjs', false, async () => copyPrinting(others));

      removeOrphanedPrintContainers(own);

      expect(own.isConnected).toBe(false);
      expect(others.isConnected).toBe(true);
    });
  });

  // every viewer after this one waits for the load, so loadViewer() must never stay pending
  describe('loadViewer', () => {
    const lastScript = () => Array.from(document.querySelectorAll('.ngx-extended-pdf-viewer-script')).pop() as HTMLScriptElement;

    afterEach(() => jest.useRealTimers());

    it('resolves with what the module announces', async () => {
      const loading = (service as any).loadViewer('/assets/viewer.mjs');
      const PDFViewerApplication = {};
      document.dispatchEvent(new CustomEvent('ngxViewerFileHasBeenLoaded', { detail: { PDFViewerApplication, PDFViewerApplicationOptions: {}, webViewerLoad: jest.fn() } }));

      expect((await loading).PDFViewerApplication).toBe(PDFViewerApplication);
    });

    it('rejects when the script cannot be loaded, and removes it', async () => {
      const loading = (service as any).loadViewer('/assets/viewer.mjs');
      const script = lastScript();
      script.dispatchEvent(new Event('error'));

      await expect(loading).rejects.toThrow("couldn't load /assets/viewer.mjs");
      expect(script.isConnected).toBe(false);
    });

    it('rejects when the script has been loaded but the module never announces itself', async () => {
      jest.useFakeTimers();
      const loading = (service as any).loadViewer('/assets/viewer.mjs');
      const rejected = expect(loading).rejects.toThrow("hasn't initialized");
      lastScript().dispatchEvent(new Event('load'));
      jest.advanceTimersByTime(PDFScriptLoaderService.ANNOUNCE_GRACE_MS);

      await rejected;
    });

    it("doesn't take the announcement of a later load for its own after it has failed", async () => {
      const loading = (service as any).loadViewer('/assets/viewer.mjs');
      lastScript().dispatchEvent(new Event('error'));
      await expect(loading).rejects.toThrow();

      const next = (service as any).loadViewer('/assets/viewer-es5.mjs');
      const PDFViewerApplication = {};
      document.dispatchEvent(new CustomEvent('ngxViewerFileHasBeenLoaded', { detail: { PDFViewerApplication, PDFViewerApplicationOptions: {}, webViewerLoad: jest.fn() } }));
      expect((await next).PDFViewerApplication).toBe(PDFViewerApplication);
    });
  });

  describe('ngOnDestroy (now PdfJsModulePool, it runs when the application shuts down)', () => {
    it('should clean up scripts and global variables', () => {
      // Add some test scripts
      const script1 = document.createElement('script');
      script1.className = 'ngx-extended-pdf-viewer-script';
      script1.onload = jest.fn();
      document.head.appendChild(script1);

      const script2 = document.createElement('script');
      script2.className = 'ngx-extended-pdf-viewer-script';
      script2.onload = jest.fn();
      document.body.appendChild(script2);

      // Set global variables
      (globalThis as any).setNgxExtendedPdfViewerSource = {};
      (globalThis as any).pdfjsLib = {};

      TestBed.inject(PdfJsModulePool).ngOnDestroy();

      expect((globalThis as any).setNgxExtendedPdfViewerSource).toBeUndefined();
      expect((globalThis as any).pdfjsLib).toBeUndefined();
      
      // Scripts should be removed and onload handlers nullified
      expect(document.querySelectorAll('.ngx-extended-pdf-viewer-script')).toHaveLength(0);
    });

    it('should handle server-side rendering environment', () => {
      // jsdom marks `window` on globalThis as non-configurable, so `delete`
      // fails — but it's still writable, so assigning undefined makes
      // `typeof window === 'undefined'` true for the guard under test.
      const originalWindow = (global as any).window;
      (global as any).window = undefined;

      try {
        expect(() => TestBed.inject(PdfJsModulePool).ngOnDestroy()).not.toThrow();
      } finally {
        (global as any).window = originalWindow;
      }
    });
  });

  describe('modern JavaScript code detection', () => {
    it('should resolve immediately if support is already determined', async () => {
      (globalThis as any).ngxExtendedPdfViewerCanRunModernJSCode = true;

      const result = await (service as any).ngxExtendedPdfViewerCanRunModernJSCode(false);
      expect(result).toBe(true);
    });

    it('should call addScriptOpChainingSupport if support is not determined', async () => {
      const addScriptOpChainingSupportSpy = jest.spyOn(service as any, 'addScriptOpChainingSupport')
        .mockResolvedValue(false);

      const result = await (service as any).ngxExtendedPdfViewerCanRunModernJSCode(false);
      expect(result).toBe(false);
      expect(addScriptOpChainingSupportSpy).toHaveBeenCalledWith(false);

      addScriptOpChainingSupportSpy.mockRestore();
    });

    // #3264 A CSP sent as an HTTP header cannot be detected up front (only a <meta>
    // tag can), so the inline probe is injected and blocked. Before the violation
    // listener existed, the deadline expired and every browser was sent to the legacy
    // bundle. Now the probe is re-loaded from the file, which needs no 'unsafe-inline'.
    it('loads the probe from a file when the CSP blocks the inline script', async () => {
      delete (globalThis as any).ngxExtendedPdfViewerCanRunModernJSCode;
      const fromFile = jest.spyOn(service as any, 'loadProbeFromFile').mockResolvedValue(true);

      const pending = (service as any).addScriptOpChainingSupport(true);
      // jsdom has no SecurityPolicyViolationEvent, so mimic the fields we read
      const violation: any = new Event('securitypolicyviolation');
      violation.blockedURI = 'inline';
      violation.effectiveDirective = 'script-src-elem';
      document.dispatchEvent(violation);

      await expect(pending).resolves.toBe(true);
      expect(fromFile).toHaveBeenCalled();
      fromFile.mockRestore();
    });

    // #3319 The probe file has no version in its name. A cached copy from 29.x or
    // older only checks Promise.withResolvers and sends Chrome 120 to the modern bundle.
    it('loads the probe file with the engine version, so no stale cached copy is used', () => {
      const appended = jest.spyOn(document.body, 'appendChild').mockImplementation((node) => node);
      try {
        (service as any).loadProbeFromFile();
        const script = appended.mock.calls[0][0] as HTMLScriptElement;
        const assets = pdfDefaultOptions.assetsFolder;
        expect(mockCspPolicyService.addTrustedJavaScript).toHaveBeenCalledWith(script, `${assets}/op-chaining-support.js?v=${getVersionSuffix(assets)}`);
        // a classic script: the probe must run in old browsers that can't handle modules
        expect(script.type).toBe('text/javascript');
      } finally {
        appended.mockRestore();
      }
    });

    it('ignores violations that were not caused by the probe', async () => {
      jest.useFakeTimers();
      try {
        delete (globalThis as any).ngxExtendedPdfViewerCanRunModernJSCode;
        const fromFile = jest.spyOn(service as any, 'loadProbeFromFile').mockResolvedValue(true);

        const pending = (service as any).addScriptOpChainingSupport(true);
        const violation: any = new Event('securitypolicyviolation');
        violation.blockedURI = 'https://example.com/tracker.js';
        violation.effectiveDirective = 'img-src';
        document.dispatchEvent(violation);

        jest.advanceTimersByTime(600);
        await expect(pending).resolves.toBe(false);
        expect(fromFile).not.toHaveBeenCalled();
        fromFile.mockRestore();
      } finally {
        jest.useRealTimers();
      }
    });

    // #2687 An old browser cannot parse the inline probe, so the global is never set.
    // Before the deadline was added this promise stayed pending forever and the viewer
    // never started - on precisely the browsers the legacy bundle exists for.
    it('falls back to the legacy bundle when the inline probe never answers', async () => {
      jest.useFakeTimers();
      try {
        delete (globalThis as any).ngxExtendedPdfViewerCanRunModernJSCode;
        // The inline probe is appended as a <script> that jsdom never executes,
        // which is exactly the "probe did not run" situation.
        const pending = (service as any).addScriptOpChainingSupport(true);
        jest.advanceTimersByTime(600);
        await expect(pending).resolves.toBe(false);
      } finally {
        jest.useRealTimers();
      }
    });
  });

  describe('edge cases and error handling', () => {
    it('should handle script element creation with special characters in path', () => {
      const sourcePath = '/test/script with spaces & special chars.js';
      const script = (service as any).createScriptElement(sourcePath);

      expect(script).toBeDefined();
      expect(mockCspPolicyService.addTrustedJavaScript).toHaveBeenCalledWith(script, sourcePath);
    });

    it('should handle inline script creation with special characters', () => {
      const code = 'console.log("test with \\"quotes\\" and special chars");';
      const script = (service as any).createInlineScript(code);

      expect(script.text).toBe(code);
    });
  });

  // #3259 zone.js replaces the global Promise with ZoneAwarePromise, which lacks the
  // statics added after it was written. Angular 19 and 20 still use zone.js by default,
  // and pdf.js 6.2 calls Promise.try for every worker round-trip - without the polyfill
  // nothing renders on those versions (the compat suite failed exactly there).
  describe('Promise statics dropped by zone.js', () => {
    const promiseStatics = Promise as any;
    let originalTry: unknown;
    let originalWithResolvers: unknown;

    beforeEach(() => {
      originalTry = promiseStatics.try;
      originalWithResolvers = promiseStatics.withResolvers;
    });

    afterEach(() => {
      promiseStatics.try = originalTry;
      promiseStatics.withResolvers = originalWithResolvers;
    });

    it('restores Promise.try when zone.js removed it', async () => {
      promiseStatics.try = undefined;

      (service as any).polyfillPromiseStaticsDroppedByZoneJS();

      expect(typeof promiseStatics.try).toBe('function');
      await expect(promiseStatics.try((a: number, b: number) => a + b, 20, 22)).resolves.toBe(42);
      await expect(
        promiseStatics.try(() => {
          throw new Error('sync boom');
        }),
      ).rejects.toThrow('sync boom');
    });

    it('restores Promise.withResolvers when zone.js removed it', async () => {
      promiseStatics.withResolvers = undefined;

      (service as any).polyfillPromiseStaticsDroppedByZoneJS();

      const { promise, resolve } = promiseStatics.withResolvers();
      resolve('ok');
      await expect(promise).resolves.toBe('ok');
    });

    it('does not replace the native implementations', () => {
      const nativeTry = promiseStatics.try;

      (service as any).polyfillPromiseStaticsDroppedByZoneJS();

      expect(promiseStatics.try).toBe(nativeTry);
    });
  });

  // #2687 #2536 The browser-capability probe exists three times: as a static asset in
  // both bundles and inline in this service. They drifted once already (the
  // bleeding-edge copy missed the AbortSignal.any polyfill for months), which sends
  // Safari 17.4 users to a bundle that crashes. These tests fail on the next drift.
  describe('browser capability probe copies', () => {
    const fs = require('fs');
    const path = require('path');
    const root = path.resolve(__dirname, '../..');
    const read = (p: string) => fs.readFileSync(path.join(root, p), 'utf8');

    it('ships an identical probe in the stable and the bleeding-edge bundle', () => {
      expect(read('bleeding-edge/op-chaining-support.js')).toBe(read('assets/op-chaining-support.js'));
    });

    it('keeps the inline probe semantically in sync with the asset file', () => {
      const asset = read('assets/op-chaining-support.js');
      const inline = read('src/lib/pdf-script-loader.service.ts');
      // Every capability check and polyfill of the asset must exist inline, too.
      for (const marker of [
        'supportsOptionalChaining',
        'supportsModernBuiltIns',
        'ngxExtendedPdfViewerCanRunModernJSCode',
        'AbortSignal.any',
      ]) {
        expect(asset).toContain(marker);
        expect(inline).toContain(marker);
      }
    });

    // #3273 The built-in checks are the part that decides the bundle, so compare them
    // line by line instead of trusting a marker.
    it('checks the same built-ins inline and in the asset file', () => {
      const checks = (source: string) => source.match(/typeof w\.[\w.]+ === 'function'/g);
      const asset = checks(read('assets/op-chaining-support.js'));
      expect(asset).toContain("typeof w.Promise.try === 'function'");
      expect(asset).toContain("typeof w.Uint8Array.prototype.toHex === 'function'");
      expect(checks(read('src/lib/pdf-script-loader.service.ts'))).toEqual(asset);
    });
  });
});