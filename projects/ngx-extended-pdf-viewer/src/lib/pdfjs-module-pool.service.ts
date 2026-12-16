import { Injectable, OnDestroy } from '@angular/core';
import { IPDFViewerApplication } from './options/pdf-viewer-application';
import { IPDFViewerApplicationOptions } from './options/pdf-viewer-application-options';
import { PdfCspPolicyService } from './pdf-csp-policy.service';

/** What a loaded copy of the viewer module (`viewer-*.mjs`) hands over in its `ngxViewerFileHasBeenLoaded` event. */
export interface PdfJsModuleCopy {
  PDFViewerApplication: IPDFViewerApplication;
  PDFViewerApplicationOptions: IPDFViewerApplicationOptions;
  webViewerLoad: (cspPolicyService: PdfCspPolicyService, options?: { root?: HTMLElement }) => void;
}

interface PooledCopy {
  /** the resolved module URL without the query: copies of the modern and the legacy bundle don't mix */
  path: string;
  copy: PdfJsModuleCopy;
  inUse: boolean;
}

/**
 * Multiple viewers on one page: every live viewer needs its own copy of the viewer module.
 *
 * pdf.js keeps its state at module level (PDFViewerApplication, AppOptions, the print
 * service, ...). The browser evaluates a module once per URL, so a different query string
 * gives an independent copy: the first copy loads `viewer-*.mjs` as before, further copies
 * load `viewer-*.mjs?instance=N`.
 *
 * A viewer returns its copy after its cleanup has finished. The next viewer reuses it, the
 * same way a single viewer always reused the one module after a route change. A viewer
 * mounted while another one is still cleaning up gets a copy of its own instead.
 *
 * Loads run one at a time: the module announces itself with a document-wide event that
 * doesn't say which copy sent it.
 *
 * #3322 The copies and the queue are page-wide (`globalThis.ngxPdfJsModules`), not per pool: the
 * browser evaluates a module only once per URL and page, so a module it has loaded doesn't
 * announce itself again. A second Angular application on the page, or an application that is
 * destroyed and started again (micro-frontends), has a pool of its own. With copies of its own,
 * it asked for the plain URL again, and its viewer waited forever.
 *
 * Internal - not part of the public API.
 */
@Injectable({
  providedIn: 'root',
})
export class PdfJsModulePool implements OnDestroy {
  /** the module copies of every application on the page */
  private get copies(): PooledCopy[] {
    return pageWideModules().copies;
  }

  /**
   * Hands out a free copy of the module at `path`, or loads a new one.
   * @param load loads the module from the given URL and resolves with what it announced
   */
  public acquire(path: string, forceReload: boolean, load: (url: string) => Promise<PdfJsModuleCopy>): Promise<PdfJsModuleCopy> {
    const modules = pageWideModules();
    // The browser caches modules by their resolved URL, so "assets/viewer.mjs" and "./assets/viewer.mjs" are the same
    // module. Comparing the paths as written made the pool load a module the browser had already evaluated - and
    // that module never announces itself again.
    const key = resolvedUrl(path);
    const result = modules.queue.then(async () => {
      const free = this.copies.find((c) => c.path === key && !c.inUse);
      if (free) {
        free.inUse = true;
        return free.copy;
      }
      // The browser remembers a module URL that failed to load and fails it again without a request, so a retry
      // needs a URL of its own: failed loads count, too.
      const failedLoads = (modules.failedLoads ??= {});
      const instance = this.copies.filter((c) => c.path === key).length + (failedLoads[key] ?? 0);
      const query = [instance > 0 ? `instance=${instance}` : '', forceReload ? `v=${Date.now()}` : ''].filter(Boolean).join('&');
      try {
        const copy = await load(query ? `${path}?${query}` : path);
        this.copies.push({ path: key, copy, inUse: true });
        return copy;
      } catch (error) {
        failedLoads[key] = (failedLoads[key] ?? 0) + 1;
        throw error;
      }
    });
    // a failed load mustn't block the viewers after it
    modules.queue = result.catch(() => undefined);
    return result;
  }

  /** Called when a viewer has finished its cleanup. */
  public release(copy: PdfJsModuleCopy | undefined): void {
    const pooled = this.copies.find((c) => c.copy === copy);
    if (pooled) {
      pooled.inUse = false;
    }
  }

  /** Runs when the application shuts down (this used to be the root PDFScriptLoaderService's ngOnDestroy). */
  public ngOnDestroy() {
    if (typeof window === 'undefined') {
      return; // fast escape for server side rendering
    }
    delete (globalThis as any)['setNgxExtendedPdfViewerSource'];

    const w = window as any;
    delete w.pdfjsLib;
    document.querySelectorAll('.ngx-extended-pdf-viewer-script').forEach((e) => {
      (e as HTMLScriptElement).onload = null;
      e.remove();
    });
  }
}

interface PageWideModules {
  copies: PooledCopy[];
  /** serializes the loads of every application on the page */
  queue: Promise<unknown>;
  /** per resolved module URL: how many loads have failed. Optional: an older version of the library may have created this object. */
  failedLoads?: Record<string, number>;
}

/**
 * #3306 the pdf.js options of the viewer `PDFViewerApplication` belongs to. Every viewer has options of its own;
 * `pdfDefaultOptions` only holds the defaults of all viewers on the page.
 *
 * Internal - not part of the public API.
 */
export function optionsOfViewer(PDFViewerApplication: IPDFViewerApplication | undefined): IPDFViewerApplicationOptions | undefined {
  if (!PDFViewerApplication || typeof globalThis === 'undefined') {
    return undefined;
  }
  return pageWideModules().copies.find(({ copy }) => copy.PDFViewerApplication === PDFViewerApplication)?.copy.PDFViewerApplicationOptions;
}

/**
 * Removes the `#printContainer` elements no print job owns any more. pdf.js creates one per print
 * job and removes it when the job ends, but a job that was cut short leaves it behind, and the
 * browser would print it. Containers of running print jobs - of any viewer of any application on
 * the page - stay, so destroying a viewer doesn't break the print job of another one.
 * @param alsoRemove a container that has to go although its print job is still running
 *
 * Internal - not part of the public API.
 */
export function removeOrphanedPrintContainers(alsoRemove?: Element | null): void {
  if (typeof document === 'undefined') {
    return;
  }
  const inUse = new Set<Element>();
  for (const { copy } of pageWideModules().copies) {
    const container = (copy.PDFViewerApplication as { printService?: { printContainer?: Element | null } } | undefined)?.printService?.printContainer;
    if (container && container !== alsoRemove) {
      inUse.add(container);
    }
  }
  document.querySelectorAll('#printContainer').forEach((container) => {
    if (!inUse.has(container)) {
      container.remove();
    }
  });
}

/** the URL the browser caches the module under */
function resolvedUrl(path: string): string {
  try {
    return new URL(path, document.baseURI).href;
  } catch {
    return path;
  }
}

/** #3322 like the browser's module cache, the copies are shared by every application on the page and outlive them */
function pageWideModules(): PageWideModules {
  return ((globalThis as any).ngxPdfJsModules ??= { copies: [], queue: Promise.resolve() });
}
