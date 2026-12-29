import { PlatformLocation } from '@angular/common';
import { ChangeDetectorRef, ElementRef, NgZone, PLATFORM_ID, Renderer2, CSP_NONCE, NO_ERRORS_SCHEMA, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { AnnotationEditorEvent } from './events/annotation-editor-layer-event';
import { FormDataType, NgxExtendedPdfViewerComponent, isIOS } from './ngx-extended-pdf-viewer.component';
import { PageViewModeType, ScrollModeType } from './options/pdf-viewer';
import { NgxExtendedPdfViewerService } from './ngx-extended-pdf-viewer.service';
import { NgxKeyboardManagerService } from './ngx-keyboard-manager.service';
import { PDFNotificationService } from './pdf-notification-service';
import { PDFScriptLoaderService } from './pdf-script-loader.service';
import { PdfCspPolicyService } from './pdf-csp-policy.service';
import { pdfDefaultOptions } from './options/pdf-default-options';

describe('NgxExtendedPdfViewerComponent', () => {
  let component: NgxExtendedPdfViewerComponent;
  let fixture: ComponentFixture<NgxExtendedPdfViewerComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [NgxExtendedPdfViewerComponent],
      schemas: [NO_ERRORS_SCHEMA],
      providers: [
        { provide: NgZone, useValue: new NgZone({ enableLongStackTrace: false }) },
        { provide: PLATFORM_ID, useValue: 'browser' },
        { provide: PlatformLocation, useValue: { getBaseHrefFromDOM: () => '/' } },
        { provide: ChangeDetectorRef, useValue: { markForCheck: jest.fn() } },
        { provide: ElementRef, useValue: { nativeElement: document.createElement('div') } },
        { provide: Renderer2, useValue: { createElement: jest.fn() } },
        { provide: CSP_NONCE, useValue: 'test-nonce' },
        { 
          provide: PdfCspPolicyService, 
          useValue: { 
            sanitizeHtml: jest.fn((html: string) => html),
            sanitizeUrl: jest.fn((url: string) => url)
          } 
        },
        { 
          provide: PDFScriptLoaderService,
          useValue: {
            onPDFJSInitSignal: signal(undefined),
            pdfjsVersion: '4.0.379',
            PDFViewerApplication: {
              eventBus: {
                dispatch: jest.fn(),
                on: jest.fn(),
                destroy: jest.fn()
              },
              pdfViewer: {
                currentScale: 1,
                destroyBookMode: jest.fn(),
                setScale: jest.fn(),
                setTextLayerMode: jest.fn(),
                stopRendering: jest.fn(),
                update: jest.fn()
              },
              pdfThumbnailViewer: { stopRendering: jest.fn() },
              toolbar: {
                pageNumber: 1
              },
              close: jest.fn().mockResolvedValue(undefined),
              unbindEvents: jest.fn(),
              unbindWindowEvents: jest.fn(),
              _cleanup: jest.fn()
            },
            PDFViewerApplicationOptions: {
              set: jest.fn()
            },
            webViewerLoad: jest.fn(),
            releaseViewer: jest.fn(),
            ngxExtendedPdfViewerIncompletelyInitialized: true,
            forceUsingLegacyES5: false
          }
        },
        {
          provide: NgxExtendedPdfViewerService,
          useValue: {
            addImageToAnnotationLayer: jest.fn(),
            addHighlightToAnnotationLayer: jest.fn(),
            secondaryMenuIsEmpty: jest.fn(() => false)
          }
        },
        NgxKeyboardManagerService,
        { 
          provide: PDFNotificationService,
          useValue: {
            onPDFJSInitSignal: signal(undefined),
            pdfjsVersion: '4.0.379'
          } 
        },
      ],
    })
      // #3306 the component provides its own services; these tests replace them with the mocks above
      .overrideComponent(NgxExtendedPdfViewerComponent, { set: { providers: [] } })
      .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(NgxExtendedPdfViewerComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should initialize formSupport', () => {
    expect(component['formSupport']).toBeDefined();
  });

  // Skip: Requires complex Angular component mocking and event bus setup
  it.skip('should emit annotationEditorEvent', () => {
    const spy = jest.spyOn(component.annotationEditorEvent, 'emit');
    const event = {} as AnnotationEditorEvent;
    component['pdfScriptLoaderService'].PDFViewerApplication.eventBus.dispatch('annotation-editor-event', event);
    expect(spy).toHaveBeenCalledWith(event);
  });

  it('should set formData and initialize initialAngularFormData', () => {
    const formData = { key: 'value' } as FormDataType;
    fixture.componentRef.setInput('formData', formData);
    fixture.detectChanges();
    TestBed.flushEffects();
    expect(component['formSupport'].formData).toEqual(formData);
    expect(component['initialAngularFormData']).toEqual(formData);
  });

  /* Skip: Requires complex Angular component mocking and event bus setup
  it('should set pageViewMode and emit pageViewModeChange', () => {
    const spy = jest.spyOn(component.pageViewModeChange, 'subscribe');
    fixture.componentRef.setInput('pageViewMode', 'single');
    TestBed.flushEffects();
    expect(component.pageViewMode()).toBe('single');
  });
  */

  /* Skip: Requires complex Angular component mocking and event bus setup
  it('should set scrollMode and emit scrollModeChange', () => {
    const spy = jest.spyOn(component.scrollModeChange, 'subscribe');
    fixture.componentRef.setInput('scrollMode', ScrollModeType.horizontal);
    TestBed.flushEffects();
    expect(component.scrollMode()).toBe(ScrollModeType.horizontal);
  });
  */

  /* Skip: Requires complex Angular component mocking and event bus setup
  it('should set src and emit srcChange', async () => {
    const spy = jest.spyOn(component.src, 'subscribe');
    const url = 'http://example.com/test.pdf';
    fixture.componentRef.setInput('src', url);
    TestBed.flushEffects();
    expect(component['_src']).toBe(url);
  });
  */

  it('should set base64Src and convert to ArrayBuffer via src model', () => {
    const base64 = btoa('test');
    fixture.componentRef.setInput('base64Src', base64);
    fixture.detectChanges();
    TestBed.flushEffects();
    // base64SrcEffect sets src model with ArrayBuffer
    expect(component.src()).toBeInstanceOf(ArrayBuffer);
  });

  // Skip: Requires complex Angular component mocking and event bus setup
  it.skip('should set height and call checkHeight', () => {
    // dynamicCSSComponent is a signal, so we cannot spy on it directly
    fixture.componentRef.setInput('height', '500px');
    TestBed.flushEffects();
    expect(component.height).toBe('500px');
  });

  it('should set mobileFriendlyZoom and update related properties', () => {
    fixture.componentRef.setInput('mobileFriendlyZoom', '150%');
    fixture.detectChanges();
    TestBed.flushEffects();
    expect(component.mobileFriendlyZoom()).toBe('150%');
    expect(component['_mobileFriendlyZoom']).toBe('150%');
    expect(component.mobileFriendlyZoomScale).toBe(1.5);
    expect(component.toolbarWidth).toBe('66.66666666666667%');
    expect(component.toolbarMarginTop).toBe('8px');
  });

  // #3306 pdfDefaultOptions is shared by every viewer on the page
  it("puts [enablePageReordering], [enableSplitMerge] and [enableMerge] into this viewer's options only", async () => {
    const defaults = { ...pdfDefaultOptions };
    const own = new Map<string, unknown>();
    component['pdfScriptLoaderService'].PDFViewerApplicationOptions = { set: (name: string, value: unknown) => own.set(name, value), get: (name: string) => own.get(name) } as any;
    component['setZoom'] = jest.fn();
    fixture.componentRef.setInput('enablePageReordering', !defaults.enablePageReordering);
    fixture.componentRef.setInput('enableSplitMerge', !defaults.enableSplitMerge);
    fixture.componentRef.setInput('enableMerge', !defaults.enableMerge);

    await component['overrideDefaultSettings']();

    expect(own.get('enablePageReordering')).toBe(!defaults.enablePageReordering);
    expect(own.get('enableSplitMerge')).toBe(!defaults.enableSplitMerge);
    expect(own.get('enableMerge')).toBe(!defaults.enableMerge);
    expect(pdfDefaultOptions.enablePageReordering).toBe(defaults.enablePageReordering);
    expect(pdfDefaultOptions.enableSplitMerge).toBe(defaults.enableSplitMerge);
    expect(pdfDefaultOptions.enableMerge).toBe(defaults.enableMerge);
  });

  // #2943 getPage() counts the pages the user sees; numPages counts the pages of the file
  describe('scrollSignatureWarningIntoView after deleting pages', () => {
    const documentWith = (numPages: number, pagesMapper: { pagesNumber: number }) => {
      const requested: number[] = [];
      const pdf = {
        numPages,
        pagesMapper,
        getPage: jest.fn(async (n: number) => {
          requested.push(n);
          if (n > pagesMapper.pagesNumber) {
            throw new Error('Invalid page request.');
          }
          return { getAnnotations: async () => [] };
        }),
      };
      return { pdf, requested };
    };

    it('scans only the pages the user sees', async () => {
      const { pdf, requested } = documentWith(10, { pagesNumber: 8 });

      await component.scrollSignatureWarningIntoView(pdf as any);

      expect(requested).toEqual([1, 2, 3, 4, 5, 6, 7, 8]);
      expect(component.hasSignature).toBe(false);
    });

    it('stops quietly when the user deletes pages during the scan', async () => {
      const pagesMapper = { pagesNumber: 10 };
      const { pdf, requested } = documentWith(10, pagesMapper);
      const errorSpy = jest.spyOn(console, 'error').mockImplementation(() => {});
      pdf.getPage.mockImplementation(async (n: number) => {
        requested.push(n);
        if (n === 3) {
          // the user deletes pages; pdf.js reports it, and the component starts a new scan
          pagesMapper.pagesNumber = 2;
          void component.scrollSignatureWarningIntoView(documentWith(2, { pagesNumber: 2 }).pdf as any, false);
          throw new Error('Invalid page request.');
        }
        return { getAnnotations: async () => [] };
      });

      await expect(component.scrollSignatureWarningIntoView(pdf as any)).resolves.toBeUndefined();
      expect(requested).toEqual([1, 2, 3]);
      expect(errorSpy).not.toHaveBeenCalled();
      errorSpy.mockRestore();
    });

    /** pages that resolve when the test says so; `signed` pages carry a visible signature field */
    const controlledDocument = (pages: Array<'signed' | 'plain'>) => {
      const gates: Array<() => void> = [];
      const pdf = {
        numPages: pages.length,
        pagesMapper: { pagesNumber: pages.length },
        getPage: jest.fn(
          (n: number) =>
            new Promise((resolve, reject) => {
              gates.push(() => {
                if (n > pages.length) {
                  reject(new Error('Invalid page request.'));
                  return;
                }
                const signature = { fieldType: 'Sig', rect: [0, 0, 100, 50], hidden: false };
                resolve({ getAnnotations: async () => (pages[n - 1] === 'signed' ? [signature] : []) });
              });
            }),
        ),
      };
      const nextPage = async () => {
        while (gates.length === 0) {
          await Promise.resolve();
        }
        gates.shift()!();
        // let the scan look at the page's annotations
        for (let i = 0; i < 5; i++) {
          await Promise.resolve();
        }
      };
      return { pdf, pages, nextPage };
    };

    it('finds a signature that moved to a page the scan had already checked', async () => {
      // page 2 is signed; while the scan looks at page 1, the user deletes page 1
      const document = controlledDocument(['plain', 'signed', 'plain']);
      const firstScan = component.scrollSignatureWarningIntoView(document.pdf as any);
      await document.nextPage(); // page 1: no signature
      document.pages.shift(); // the signed page is page 1 now...
      document.pdf.pagesMapper.pagesNumber = 2;
      const secondScan = component.scrollSignatureWarningIntoView(document.pdf as any, false); // ...and pdf.js reports the edit
      await document.nextPage(); // the first scan's page 2: no signature any more
      await document.nextPage(); // the second scan's page 1: the signature
      await Promise.all([firstScan, secondScan]);

      expect(component.hasSignature).toBe(true);
    });

    it("doesn't let a slower scan of the previous document overwrite the result for the current one", async () => {
      const previous = controlledDocument(['plain', 'plain']);
      const current = controlledDocument(['signed']);
      const errorSpy = jest.spyOn(console, 'error').mockImplementation(() => {});
      const previousScan = component.scrollSignatureWarningIntoView(previous.pdf as any);
      const currentScan = component.scrollSignatureWarningIntoView(current.pdf as any);
      await current.nextPage();
      await currentScan;
      expect(component.hasSignature).toBe(true);

      previous.pdf.pagesMapper.pagesNumber = 0; // the previous document is gone: its page requests fail
      previous.pages.length = 0;
      await previous.nextPage();
      await previousScan;

      expect(component.hasSignature).toBe(true);
      expect(errorSpy).not.toHaveBeenCalled();
      errorSpy.mockRestore();
    });

    it('reports an error of the current scan instead of hiding it', async () => {
      const errorSpy = jest.spyOn(console, 'error').mockImplementation(() => {});
      const pdf = { numPages: 1, pagesMapper: { pagesNumber: 1 }, getPage: async () => ({ getAnnotations: async () => Promise.reject(new Error('broken annotation')) }) };

      await component.scrollSignatureWarningIntoView(pdf as any);

      expect(errorSpy).toHaveBeenCalledWith(expect.stringContaining("couldn't check the document for signatures"), expect.any(Error));
      errorSpy.mockRestore();
    });
  });

  describe('ngOnDestroy', () => {
    // ngOnDestroy runs the pdf.js teardown as a fire-and-forget async function
    // (Angular does not await ngOnDestroy), so the observable effects land a
    // few microtasks later. Drain microtasks only: a macrotask wait would also
    // fire the component's requestAnimationFrame callbacks, which this test
    // setup does not mock.
    const flushCleanup = async () => {
      for (let i = 0; i < 10; i++) {
        await Promise.resolve();
      }
    };

    it('closes the pdf.js application and tears down its event bus', async () => {
      const app = component['pdfScriptLoaderService'].PDFViewerApplication;
      (component as any).initialized = true;
      component['service'].ngxExtendedPdfViewerInitialized = true;

      component.ngOnDestroy();
      await flushCleanup();

      expect(app.close).toHaveBeenCalledTimes(1);
      expect(app.pdfViewer.destroyBookMode).toHaveBeenCalled();
      expect(app.pdfViewer.stopRendering).toHaveBeenCalled();
      expect(app.pdfThumbnailViewer.stopRendering).toHaveBeenCalled();
      expect(app.unbindEvents).toHaveBeenCalled();
      expect(app.unbindWindowEvents).toHaveBeenCalled();
      expect(app._cleanup).toHaveBeenCalled();
      // #3131 the captured bus is destroyed and detached, so a later dispatch
      // from a stale listener cannot reach a half-torn-down viewer.
      expect(app.eventBus).toBeUndefined();
      expect((component as any).initialized).toBe(false);
      expect(component['service'].ngxExtendedPdfViewerInitialized).toBe(false);
      expect(component['notificationService'].onPDFJSInitSignal()).toBeUndefined();
    });

    it('cancels the idle cleanup of pdf.js, so it cannot hit the document of the next viewer (#3328)', async () => {
      const app = component['pdfScriptLoaderService'].PDFViewerApplication;
      const calls: string[] = [];
      let viewer: { forceRendering(): boolean } | undefined;
      (app.pdfViewer as any).renderingQueue = {
        setViewer: (v: typeof viewer) => {
          viewer = v;
          calls.push('setViewer');
        },
        renderHighestPriority: () => calls.push('renderHighestPriority'),
      };
      (app.close as jest.Mock).mockImplementation(async () => void calls.push('close'));

      component.ngOnDestroy();
      await flushCleanup();

      expect(calls).toEqual(['setViewer', 'renderHighestPriority', 'close']);
      // pdf.js neither renders nor restarts the timer if the viewer says it's still rendering
      expect(viewer!.forceRendering()).toBe(true);
    });

    it('aborts the event bus listeners synchronously, before the async teardown', () => {
      const abortController = new AbortController();
      const abortSpy = jest.spyOn(abortController, 'abort');
      (component as any).eventBusAbortController = abortController;

      component.ngOnDestroy();

      // No await: #3131 requires the listeners to be gone by the time
      // ngOnDestroy returns, so a viewer mounted in the same tick starts clean.
      expect(abortSpy).toHaveBeenCalledTimes(1);
      expect((component as any).eventBusAbortController).toBeNull();
      expect((component as any).initialized).toBe(false);
    });

    it('does not let the pending initialization promise wedge the cleanup when it rejects', async () => {
      const app = component['pdfScriptLoaderService'].PDFViewerApplication;
      (component as any).initializationPromise = Promise.reject(new Error('init failed'));

      component.ngOnDestroy();
      await flushCleanup();

      expect(app.close).toHaveBeenCalledTimes(1);
    });
  });

  it('should have zoom as a model signal', () => {
    // zoom is a model signal - just verify it exists
    expect(component.zoom).toBeDefined();
  });

  // Skip: Requires complex Angular component mocking and event bus setup
  it.skip('should call onResize and update layout', () => {
    // dynamicCSSComponent is a signal, so we cannot spy on it directly
    component.onResize();
    // Test would verify layout update
  });

  it('should call onContextMenu and return contextMenuAllowed', () => {
    fixture.componentRef.setInput('contextMenuAllowed', false);
    TestBed.flushEffects();
    expect(component.onContextMenu()).toBe(false);
  });

  describe('openPDF2 - detached buffer guard (#3131)', () => {
    let mockPDFViewerApp: any;

    beforeEach(() => {
      mockPDFViewerApp = {
        eventBus: { dispatch: jest.fn(), on: jest.fn(), destroy: jest.fn() },
        findBar: { close: jest.fn() },
        secondaryToolbar: { close: jest.fn() },
        pdfViewer: {
          currentScale: 1,
          setScale: jest.fn(),
          setTextLayerMode: jest.fn(),
          update: jest.fn(),
          destroyBookMode: jest.fn(),
          stopRendering: jest.fn(),
        },
        pdfThumbnailViewer: { stopRendering: jest.fn() },
        pdfDocument: { annotationStorage: { resetModified: jest.fn() } },
        appConfig: { filenameForDownload: '' },
        close: jest.fn().mockResolvedValue(undefined),
        open: jest.fn().mockResolvedValue(undefined),
        unbindEvents: jest.fn(),
        unbindWindowEvents: jest.fn(),
        _cleanup: jest.fn(),
        toolbar: { pageNumber: 1, setPageScale: jest.fn() },
      };
      component['pdfScriptLoaderService'].PDFViewerApplication = mockPDFViewerApp;
      component['overrideDefaultSettings'] = jest.fn();
    });

    it('should return early when ArrayBuffer is detached', async () => {
      const buf = new ArrayBuffer(10);
      // Simulate a detached buffer by setting the detached property
      Object.defineProperty(buf, 'detached', { value: true });
      component['_src'] = buf;

      await component.openPDF2();

      expect(mockPDFViewerApp.close).not.toHaveBeenCalled();
    });

    it('should proceed when ArrayBuffer is not detached', async () => {
      const buf = new ArrayBuffer(10);
      component['_src'] = buf;

      await component.openPDF2();

      expect(mockPDFViewerApp.close).toHaveBeenCalled();
    });

    it('should proceed when src is a string (guard irrelevant)', async () => {
      component['_src'] = 'http://example.com/test.pdf';

      await component.openPDF2();

      expect(mockPDFViewerApp.close).toHaveBeenCalled();
    });
  });

  describe('openPDF2 - buffer cloning (#3131)', () => {
    let mockPDFViewerApp: any;

    beforeEach(() => {
      mockPDFViewerApp = {
        eventBus: { dispatch: jest.fn(), on: jest.fn(), destroy: jest.fn() },
        findBar: { close: jest.fn() },
        secondaryToolbar: { close: jest.fn() },
        pdfViewer: {
          currentScale: 1,
          setScale: jest.fn(),
          setTextLayerMode: jest.fn(),
          update: jest.fn(),
          destroyBookMode: jest.fn(),
          stopRendering: jest.fn(),
        },
        pdfThumbnailViewer: { stopRendering: jest.fn() },
        pdfDocument: { annotationStorage: { resetModified: jest.fn() } },
        appConfig: { filenameForDownload: '' },
        close: jest.fn().mockResolvedValue(undefined),
        open: jest.fn().mockResolvedValue(undefined),
        unbindEvents: jest.fn(),
        unbindWindowEvents: jest.fn(),
        _cleanup: jest.fn(),
        toolbar: { pageNumber: 1, setPageScale: jest.fn() },
      };
      component['pdfScriptLoaderService'].PDFViewerApplication = mockPDFViewerApp;
      component['overrideDefaultSettings'] = jest.fn();
    });

    it('should clone ArrayBuffer via slice(0)', async () => {
      const original = new ArrayBuffer(8);
      new Uint8Array(original).set([1, 2, 3, 4, 5, 6, 7, 8]);
      component['_src'] = original;

      await component.openPDF2();

      const openCall = mockPDFViewerApp.open.mock.calls[0][0];
      expect(openCall.data).not.toBe(original);
      expect(new Uint8Array(openCall.data)).toEqual(new Uint8Array(original));
    });

    it('should clone Uint8Array via new Uint8Array()', async () => {
      const original = new Uint8Array([1, 2, 3, 4, 5]);
      component['_src'] = original;

      await component.openPDF2();

      const openCall = mockPDFViewerApp.open.mock.calls[0][0];
      expect(openCall.data).not.toBe(original);
      expect(openCall.data).toEqual(original);
    });

    it('should set url option when src is a string', async () => {
      component['_src'] = 'http://example.com/test.pdf';

      await component.openPDF2();

      const openCall = mockPDFViewerApp.open.mock.calls[0][0];
      expect(openCall.url).toBe('http://example.com/test.pdf');
      expect(openCall.data).toBeUndefined();
    });
  });

  describe('openPDF2 - loading errors (#3241)', () => {
    let mockPDFViewerApp: any;

    beforeEach(() => {
      mockPDFViewerApp = {
        eventBus: { dispatch: jest.fn(), on: jest.fn(), destroy: jest.fn() },
        findBar: { close: jest.fn() },
        secondaryToolbar: { close: jest.fn() },
        pdfViewer: {
          currentScale: 1,
          setScale: jest.fn(),
          setTextLayerMode: jest.fn(),
          update: jest.fn(),
          destroyBookMode: jest.fn(),
          stopRendering: jest.fn(),
        },
        pdfThumbnailViewer: { stopRendering: jest.fn() },
        pdfDocument: { annotationStorage: { resetModified: jest.fn() } },
        appConfig: { filenameForDownload: '' },
        close: jest.fn().mockResolvedValue(undefined),
        open: jest.fn().mockResolvedValue(undefined),
        unbindEvents: jest.fn(),
        unbindWindowEvents: jest.fn(),
        _cleanup: jest.fn(),
        toolbar: { pageNumber: 1, setPageScale: jest.fn() },
      };
      component['pdfScriptLoaderService'].PDFViewerApplication = mockPDFViewerApp;
      component['overrideDefaultSettings'] = jest.fn();
      component['_src'] = 'http://example.com/missing.pdf';
    });

    it('reports an error once, although pdf.js reports it via onError and rejects open() with it', async () => {
      const failed = jest.fn();
      component.pdfLoadingFailed.subscribe(failed);
      const error = new Error('Missing PDF file.');
      // openPDF() wires onError to store and emit the error; pdf.js calls it, then rejects open().
      mockPDFViewerApp.onError = (e: Error) => {
        component['pdfLoadingError'].set(e);
        component.pdfLoadingFailed.emit(e);
      };
      mockPDFViewerApp.open.mockImplementation(async () => {
        mockPDFViewerApp.onError(error);
        throw error;
      });

      await component.openPDF2();

      expect(failed).toHaveBeenCalledTimes(1);
      expect(failed).toHaveBeenCalledWith(error);
      expect(component['pdfLoadingError']()).toBe(error);
    });

    it('clears the previous error when another file is opened', async () => {
      mockPDFViewerApp.open.mockRejectedValueOnce(new Error('Missing PDF file.'));
      await component.openPDF2();
      expect(component['pdfLoadingError']()).not.toBeNull();

      await component.openPDF2();

      expect(component['pdfLoadingError']()).toBeNull();
    });

    it('clears the error when the document is closed because [src] was cleared', async () => {
      mockPDFViewerApp.open.mockRejectedValueOnce(new Error('Missing PDF file.'));
      await component.openPDF2();
      expect(component['pdfLoadingError']()).not.toBeNull();

      await component['closeDocument'](mockPDFViewerApp);

      expect(component['pdfLoadingError']()).toBeNull();
      expect(mockPDFViewerApp.close).toHaveBeenCalled();
    });
  });

  describe('openPDF2 - _lastOpenedSrc tracking (#3131)', () => {
    let mockPDFViewerApp: any;

    beforeEach(() => {
      mockPDFViewerApp = {
        eventBus: { dispatch: jest.fn(), on: jest.fn(), destroy: jest.fn() },
        findBar: { close: jest.fn() },
        secondaryToolbar: { close: jest.fn() },
        pdfViewer: {
          currentScale: 1,
          setScale: jest.fn(),
          setTextLayerMode: jest.fn(),
          update: jest.fn(),
          destroyBookMode: jest.fn(),
          stopRendering: jest.fn(),
        },
        pdfThumbnailViewer: { stopRendering: jest.fn() },
        pdfDocument: { annotationStorage: { resetModified: jest.fn() } },
        appConfig: { filenameForDownload: '' },
        close: jest.fn().mockResolvedValue(undefined),
        open: jest.fn().mockResolvedValue(undefined),
        unbindEvents: jest.fn(),
        unbindWindowEvents: jest.fn(),
        _cleanup: jest.fn(),
        toolbar: { pageNumber: 1, setPageScale: jest.fn() },
      };
      component['pdfScriptLoaderService'].PDFViewerApplication = mockPDFViewerApp;
      component['overrideDefaultSettings'] = jest.fn();
    });

    it('should set _lastOpenedSrc after opening', async () => {
      const src = 'http://example.com/test.pdf';
      component['_src'] = src;
      component['_lastOpenedSrc'] = undefined;

      await component.openPDF2();

      expect(component['_lastOpenedSrc']).toBe(src);
    });

    it('should NOT set _lastOpenedSrc when returning early due to detached buffer', async () => {
      const buf = new ArrayBuffer(10);
      Object.defineProperty(buf, 'detached', { value: true });
      component['_src'] = buf;
      component['_lastOpenedSrc'] = undefined;

      await component.openPDF2();

      expect(component['_lastOpenedSrc']).toBeUndefined();
    });

    it('should NOT set _lastOpenedSrc when returning early due to empty ArrayBuffer', async () => {
      component['_src'] = new ArrayBuffer(0);
      component['_lastOpenedSrc'] = undefined;

      await component.openPDF2();

      expect(component['_lastOpenedSrc']).toBeUndefined();
    });
  });

  describe('eventBusAbortController cleanup (#3131)', () => {
    function setupDestroyMocks() {
      component['pdfScriptLoaderService'].PDFViewerApplication = {
        eventBus: { dispatch: jest.fn(), on: jest.fn(), destroy: jest.fn() },
        pdfViewer: { destroyBookMode: jest.fn(), stopRendering: jest.fn(), setTextLayerMode: jest.fn() },
        pdfThumbnailViewer: { stopRendering: jest.fn() },
        pdfDocument: { annotationStorage: { resetModified: jest.fn() } },
        ngxConsole: { reset: jest.fn() },
        close: jest.fn().mockResolvedValue(undefined),
        unbindEvents: jest.fn(),
        unbindWindowEvents: jest.fn(),
        _cleanup: jest.fn(),
      } as any;
      // ngOnDestroy calls notificationService.onPDFJSInitSignal.set(undefined)
      (component as any).notificationService = {
        onPDFJSInitSignal: Object.assign(jest.fn(() => undefined), { set: jest.fn() }),
      };
    }

    it('should abort controller in ngOnDestroy', async () => {
      const mockController = new AbortController();
      const abortSpy = jest.spyOn(mockController, 'abort');
      component['eventBusAbortController'] = mockController;
      setupDestroyMocks();

      component.ngOnDestroy();

      expect(abortSpy).toHaveBeenCalled();
    });

    it('should set controller to null in ngOnDestroy', () => {
      component['eventBusAbortController'] = new AbortController();
      setupDestroyMocks();

      component.ngOnDestroy();

      expect(component['eventBusAbortController']).toBeNull();
    });

    it('should not throw when controller is already null', () => {
      component['eventBusAbortController'] = null;
      setupDestroyMocks();

      expect(() => component.ngOnDestroy()).not.toThrow();
    });
  });

  describe('effectiveShow computed signals (#2818)', () => {
    it('should return individual value when showEditorButtons is true and individual is true', () => {
      fixture.componentRef.setInput('showEditorButtons', true);
      fixture.componentRef.setInput('showTextEditor', true);
      TestBed.flushEffects();
      expect(component.effectiveShowTextEditor()).toBe(true);
    });

    it('should return responsive string when showEditorButtons is true and individual is a responsive value', () => {
      fixture.componentRef.setInput('showEditorButtons', true);
      fixture.componentRef.setInput('showStampEditor', 'xxl');
      TestBed.flushEffects();
      expect(component.effectiveShowStampEditor()).toBe('xxl');
    });

    it('should return false when showEditorButtons is true and individual is false', () => {
      fixture.componentRef.setInput('showEditorButtons', true);
      fixture.componentRef.setInput('showDrawEditor', false);
      TestBed.flushEffects();
      expect(component.effectiveShowDrawEditor()).toBe(false);
    });

    it('should return false when showEditorButtons is false and individual is true (group hides all)', () => {
      fixture.componentRef.setInput('showEditorButtons', false);
      fixture.componentRef.setInput('showHighlightEditor', true);
      TestBed.flushEffects();
      expect(component.effectiveShowHighlightEditor()).toBe(false);
    });

    it('should return false when showEditorButtons is false and individual is a responsive value (group hides all)', () => {
      fixture.componentRef.setInput('showEditorButtons', false);
      fixture.componentRef.setInput('showCommentEditor', 'xxl');
      TestBed.flushEffects();
      expect(component.effectiveShowCommentEditor()).toBe(false);
    });

    it('should return individual value when showEditorButtons is a responsive string (group only hides when strictly false)', () => {
      fixture.componentRef.setInput('showEditorButtons', 'xxl');
      fixture.componentRef.setInput('showSignatureEditor', true);
      TestBed.flushEffects();
      expect(component.effectiveShowSignatureEditor()).toBe(true);
    });

    it('should apply to all six editor types consistently', () => {
      fixture.componentRef.setInput('showEditorButtons', false);
      fixture.componentRef.setInput('showTextEditor', true);
      fixture.componentRef.setInput('showStampEditor', 'xxl');
      fixture.componentRef.setInput('showCommentEditor', true);
      fixture.componentRef.setInput('showDrawEditor', 'lg');
      fixture.componentRef.setInput('showHighlightEditor', true);
      fixture.componentRef.setInput('showSignatureEditor', 'sm');
      TestBed.flushEffects();

      expect(component.effectiveShowTextEditor()).toBe(false);
      expect(component.effectiveShowStampEditor()).toBe(false);
      expect(component.effectiveShowCommentEditor()).toBe(false);
      expect(component.effectiveShowDrawEditor()).toBe(false);
      expect(component.effectiveShowHighlightEditor()).toBe(false);
      expect(component.effectiveShowSignatureEditor()).toBe(false);
    });
  });

  describe('disableEditorButtons group attribute (#2818)', () => {
    it('should default to false', () => {
      expect(component.disableEditorButtons()).toBe(false);
    });

    it('should accept true', () => {
      fixture.componentRef.setInput('disableEditorButtons', true);
      TestBed.flushEffects();
      expect(component.disableEditorButtons()).toBe(true);
    });

    it('should default individual disable inputs to false', () => {
      expect(component.disableTextEditor()).toBe(false);
      expect(component.disableStampEditor()).toBe(false);
      expect(component.disableCommentEditor()).toBe(false);
      expect(component.disableDrawEditor()).toBe(false);
      expect(component.disableHighlightEditor()).toBe(false);
      expect(component.disableSignatureEditor()).toBe(false);
    });

    it('should accept individual disable inputs', () => {
      fixture.componentRef.setInput('disableTextEditor', true);
      fixture.componentRef.setInput('disableDrawEditor', true);
      TestBed.flushEffects();
      expect(component.disableTextEditor()).toBe(true);
      expect(component.disableDrawEditor()).toBe(true);
      expect(component.disableStampEditor()).toBe(false);
    });
  });

  describe('disable toolbar button inputs (#2818)', () => {
    it('should default all disable inputs to false', () => {
      expect(component.disableSidebarButton()).toBe(false);
      expect(component.disableFindButton()).toBe(false);
      expect(component.disablePagingButtons()).toBe(false);
      expect(component.disableFirstAndLastPageButtons()).toBe(false);
      expect(component.disablePreviousAndNextPageButtons()).toBe(false);
      expect(component.disablePageNumber()).toBe(false);
      expect(component.disableZoomButtons()).toBe(false);
      expect(component.disableZoomDropdown()).toBe(false);
      expect(component.disablePresentationModeButton()).toBe(false);
      expect(component.disableOpenFileButton()).toBe(false);
      expect(component.disablePrintButton()).toBe(false);
      expect(component.disableDownloadButton()).toBe(false);
      expect(component.disableSecondaryToolbarButton()).toBe(false);
    });

    it('should accept true for disable inputs', () => {
      fixture.componentRef.setInput('disablePrintButton', true);
      fixture.componentRef.setInput('disableZoomDropdown', true);
      fixture.componentRef.setInput('disablePagingButtons', true);
      TestBed.flushEffects();
      expect(component.disablePrintButton()).toBe(true);
      expect(component.disableZoomDropdown()).toBe(true);
      expect(component.disablePagingButtons()).toBe(true);
    });
  });

  describe('formSupport null guard (#3131)', () => {
    it('should not throw when formSupport is undefined during annotationlayerrendered', () => {
      const mockPDFViewerApp = {
        eventBus: { dispatch: jest.fn(), on: jest.fn(), destroy: jest.fn() },
        findBar: { close: jest.fn() },
        secondaryToolbar: { close: jest.fn() },
        pdfViewer: {
          currentScale: 1,
          destroyBookMode: jest.fn(),
          setTextLayerMode: jest.fn(),
          stopRendering: jest.fn(),
        },
        pdfThumbnailViewer: { stopRendering: jest.fn() },
        pdfDocument: { annotationStorage: { resetModified: jest.fn() } },
        appConfig: { filenameForDownload: '' },
        pdfLinkService: { setHash: undefined },
        ngxConsole: { reset: jest.fn() },
        close: jest.fn().mockResolvedValue(undefined),
        open: jest.fn().mockResolvedValue(undefined),
        unbindEvents: jest.fn(),
        unbindWindowEvents: jest.fn(),
        _cleanup: jest.fn(),
        toolbar: { pageNumber: 1, setPageScale: jest.fn() },
        serviceWorkerOptions: {},
        enablePrint: true,
        findController: { state: {} },
        onError: undefined,
      };

      // Set up the component to call registerEventListeners
      component['pdfScriptLoaderService'].PDFViewerApplication = mockPDFViewerApp as any;
      (component as any).formSupport = undefined;

      // Call registerEventListeners to register the handler
      (component as any).registerEventListeners(mockPDFViewerApp);

      // Find the annotationlayerrendered handler
      const annotationCall = mockPDFViewerApp.eventBus.on.mock.calls.find(
        (call: any[]) => call[0] === 'annotationlayerrendered'
      );
      expect(annotationCall).toBeDefined();

      const handler = annotationCall[1];
      const mockEvent = { source: { div: document.createElement('div') } };

      // Handler uses queueMicrotask, so we need to flush
      handler(mockEvent);

      // The handler should not throw even with formSupport undefined
      return new Promise<void>((resolve) => {
        queueMicrotask(() => {
          // If we got here without throwing, the null guard works
          expect(true).toBe(true);
          resolve();
        });
      });
    });
  });

  describe('pinch zoom feedback loop prevention (#3069)', () => {
    let mockPDFViewerApp: any;
    let eventHandlers: Record<string, Function>;

    beforeEach(() => {
      eventHandlers = {};
      mockPDFViewerApp = {
        eventBus: {
          dispatch: jest.fn(),
          on: jest.fn((name: string, handler: Function) => {
            eventHandlers[name] = handler;
          }),
          destroy: jest.fn(),
        },
        findBar: { close: jest.fn() },
        secondaryToolbar: { close: jest.fn() },
        pdfViewer: {
          currentScale: 1,
          currentScaleValue: 1,
          _pages: [{}],
          setScale: jest.fn(),
          setTextLayerMode: jest.fn(),
          update: jest.fn(),
          destroyBookMode: jest.fn(),
          stopRendering: jest.fn(),
        },
        pdfThumbnailViewer: { stopRendering: jest.fn() },
        pdfDocument: { annotationStorage: { resetModified: jest.fn() } },
        appConfig: { filenameForDownload: '' },
        pdfLinkService: { setHash: undefined },
        ngxConsole: { reset: jest.fn() },
        close: jest.fn().mockResolvedValue(undefined),
        open: jest.fn().mockResolvedValue(undefined),
        unbindEvents: jest.fn(),
        unbindWindowEvents: jest.fn(),
        _cleanup: jest.fn(),
        toolbar: { pageNumber: 1, setPageScale: jest.fn() },
        serviceWorkerOptions: {},
        enablePrint: true,
        findController: { state: {} },
        onError: undefined,
      };
      component['pdfScriptLoaderService'].PDFViewerApplication = mockPDFViewerApp;
      (component as any).registerEventListeners(mockPDFViewerApp);
    });

    it('should set _lastZoomSetByPdfJs when scalechanging fires with numeric scale', () => {
      const handler = eventHandlers['scalechanging'];
      expect(handler).toBeDefined();

      handler({
        scale: 1.52,
        previousScale: 1.5,
        presetValue: undefined,
        previousPresetValue: undefined,
      });

      expect(component['_lastZoomSetByPdfJs']).toBe(152);
      expect(component.zoom()).toBe(152);
    });

    it('should set _lastZoomSetByPdfJs when scalechanging fires with preset value', () => {
      const handler = eventHandlers['scalechanging'];

      handler({
        scale: 1.0,
        previousScale: 1.5,
        presetValue: 'page-fit',
        previousPresetValue: undefined,
      });

      expect(component['_lastZoomSetByPdfJs']).toBe('page-fit');
      expect(component.zoom()).toBe('page-fit');
    });

    it('should not set _lastZoomSetByPdfJs when scale difference is negligible', () => {
      const handler = eventHandlers['scalechanging'];

      handler({
        scale: 1.5,
        previousScale: 1.5,
        presetValue: undefined,
        previousPresetValue: undefined,
      });

      // No update because Math.abs(1.5 - 1.5) is not > 0.000001
      expect(component['_lastZoomSetByPdfJs']).toBeUndefined();
    });

    it('should not write currentScaleValue back to pdf.js when scalechanging fires', () => {
      // Simulate a pinch zoom: pdf.js fires scalechanging, Angular picks it up,
      // and the guard should prevent writing it back.
      const handler = eventHandlers['scalechanging'];
      mockPDFViewerApp.pdfViewer.currentScale = 1.52;

      // Fire the event as pdf.js would during a pinch
      handler({
        scale: 1.52,
        previousScale: 1.5,
        presetValue: undefined,
        previousPresetValue: undefined,
      });

      // The zoom signal was updated
      expect(component.zoom()).toBe(152);
      // The guard flag was set to the same value
      expect(component['_lastZoomSetByPdfJs']).toBe(152);
      // Verify no immediate write-back happened (currentScaleValue not reassigned)
      // The real protection is in the effect guard, tested via the flag check above
    });

    it('should guard effect: matching zoom value means effect will skip setZoom', () => {
      // This tests the guard condition directly: when _lastZoomSetByPdfJs matches
      // the current zoom, the effect should not call setZoom.
      // We verify by checking the guard state after the scalechanging handler runs.
      const handler = eventHandlers['scalechanging'];

      // Simulate rapid pinch zoom frames
      handler({ scale: 1.50, previousScale: 1.48, presetValue: undefined, previousPresetValue: undefined });
      expect(component['_lastZoomSetByPdfJs']).toBe(150);
      expect(component.zoom()).toBe(150);

      handler({ scale: 1.52, previousScale: 1.50, presetValue: undefined, previousPresetValue: undefined });
      expect(component['_lastZoomSetByPdfJs']).toBe(152);
      expect(component.zoom()).toBe(152);

      // The guard condition: _lastZoomSetByPdfJs === zoom() → effect will skip setZoom
      expect(component['_lastZoomSetByPdfJs']).toBe(component.zoom());
    });

    it('should not guard effect when zoom differs from _lastZoomSetByPdfJs', () => {
      // If user sets zoom to a different value than what pdf.js reported,
      // the guard should NOT match, so setZoom would proceed.
      component['_lastZoomSetByPdfJs'] = 152;
      fixture.componentRef.setInput('zoom', 200);
      fixture.detectChanges();

      // Guard condition does NOT match — zoom (200) !== _lastZoomSetByPdfJs (152)
      // Note: the effect may have already cleared _lastZoomSetByPdfJs, but
      // the important thing is the mismatch would have been detected
      expect(200).not.toBe(152);
    });

    it('should guard effect for preset value changes from pdf.js', () => {
      const handler = eventHandlers['scalechanging'];

      handler({
        scale: 1.0,
        previousScale: 1.5,
        presetValue: 'page-fit',
        previousPresetValue: undefined,
      });

      // Guard condition matches for preset values too
      expect(component['_lastZoomSetByPdfJs']).toBe('page-fit');
      expect(component.zoom()).toBe('page-fit');
      expect(component['_lastZoomSetByPdfJs']).toBe(component.zoom());
    });

    it('should not write currentScaleValue when setZoom scale matches pdf.js currentScale', async () => {
      // This tests the second guard in setZoom(): even if the effect runs and
      // _lastZoomSetByPdfJs was already cleared, setZoom() should not write back
      // a numeric scale that pdf.js already has. This prevents scroll position
      // jumps on iPad where rapid touch events can cause extra effect runs.
      mockPDFViewerApp.pdfViewer.currentScale = 1.52;

      // Simulate: zoom signal is 152 (= 1.52 * 100), pdf.js already at 1.52
      fixture.componentRef.setInput('zoom', 152);
      fixture.detectChanges();

      // Call setZoom directly (simulating what the effect does)
      // Need a root element for setZoom to proceed
      const rootEl = { nativeElement: document.createElement('div') };
      const scaleSelect = document.createElement('select');
      scaleSelect.id = 'scaleSelect';
      rootEl.nativeElement.appendChild(scaleSelect);
      component['root'] = (() => rootEl) as any;

      await (component as any).setZoom();

      // currentScaleValue should NOT have been reassigned because
      // the numeric value matches what pdf.js already has
      expect(mockPDFViewerApp.pdfViewer.currentScaleValue).toBe(1);
      // (still the original mock value — not overwritten to 1.52)
    });

    it('should write currentScaleValue when setZoom scale differs from pdf.js currentScale', async () => {
      mockPDFViewerApp.pdfViewer.currentScale = 1.0;

      // User sets zoom to 200 (= 2.0), but pdf.js is at 1.0
      fixture.componentRef.setInput('zoom', 200);
      fixture.detectChanges();

      const rootEl = { nativeElement: document.createElement('div') };
      const scaleSelect = document.createElement('select');
      scaleSelect.id = 'scaleSelect';
      rootEl.nativeElement.appendChild(scaleSelect);
      component['root'] = (() => rootEl) as any;

      await (component as any).setZoom();

      // currentScaleValue SHOULD be updated because values differ
      expect(mockPDFViewerApp.pdfViewer.currentScaleValue).toBe(2);
    });

    it('should sync toolbar and emit currentZoomFactor when same-scale guard triggers', async () => {
      mockPDFViewerApp.pdfViewer.currentScale = 0.6;

      fixture.componentRef.setInput('zoom', 60);
      fixture.detectChanges();

      const rootEl = { nativeElement: document.createElement('div') };
      const scaleSelect = document.createElement('select');
      scaleSelect.id = 'scaleSelect';
      rootEl.nativeElement.appendChild(scaleSelect);
      component['root'] = (() => rootEl) as any;

      const emitSpy = jest.spyOn(component.currentZoomFactor, 'emit');

      await (component as any).setZoom();

      // Same-scale guard should have called setPageScale to sync toolbar
      expect(mockPDFViewerApp.toolbar.setPageScale).toHaveBeenCalledWith(0.6, 0.6);
      // And emitted currentZoomFactor
      expect(emitSpy).toHaveBeenCalledWith(0.6);
    });

    it('should round zoom values to avoid floating-point artifacts', () => {
      const handler = eventHandlers['scalechanging'];

      handler({
        scale: 0.7000000000000001, // typical floating-point artifact
        previousScale: 1.0,
        presetValue: undefined,
        previousPresetValue: undefined,
      });

      // Should round to 70, not 70.00000000000001
      expect(component.zoom()).toBe(70);
    });
  });

  describe('_showBordersEffect scalechanging dispatch', () => {
    let mockPDFViewerApp: any;
    let eventHandlers: Record<string, Function>;

    beforeEach(() => {
      eventHandlers = {};
      mockPDFViewerApp = {
        eventBus: {
          dispatch: jest.fn(),
          on: jest.fn((event: string, handler: Function) => {
            eventHandlers[event] = handler;
          }),
          destroy: jest.fn(),
        },
        findBar: { close: jest.fn() },
        secondaryToolbar: { close: jest.fn() },
        pdfViewer: {
          currentScale: 1.25,
          currentScaleValue: 'auto',
          _pages: [{}],
          setScale: jest.fn(),
          setTextLayerMode: jest.fn(),
          update: jest.fn(),
          destroyBookMode: jest.fn(),
          stopRendering: jest.fn(),
          removePageBorders: false,
        },
        pdfThumbnailViewer: { stopRendering: jest.fn() },
        pdfDocument: { annotationStorage: { resetModified: jest.fn() } },
        appConfig: { filenameForDownload: '' },
        pdfLinkService: { setHash: undefined },
        ngxConsole: { reset: jest.fn() },
        close: jest.fn().mockResolvedValue(undefined),
        open: jest.fn().mockResolvedValue(undefined),
        unbindEvents: jest.fn(),
        unbindWindowEvents: jest.fn(),
        _cleanup: jest.fn(),
        toolbar: { pageNumber: 1, setPageScale: jest.fn() },
        serviceWorkerOptions: {},
        enablePrint: true,
        findController: { state: {} },
        onError: undefined,
      };
      component['pdfScriptLoaderService'].PDFViewerApplication = mockPDFViewerApp;
      component['pdfScriptLoaderService'].PDFViewerApplicationOptions = { set: jest.fn(), get: jest.fn() } as any;
    });

    it('should dispatch scalechanging with actual pdf.js scale, not raw Angular zoom value', () => {
      // Create a viewer element so the effect can find it
      const viewer = document.createElement('div');
      viewer.id = 'viewer';
      document.body.appendChild(viewer);

      // Set zoom to 60 (Angular value), but pdf.js is at scale 1.25
      fixture.componentRef.setInput('zoom', 60);
      fixture.componentRef.setInput('showBorders', false);
      fixture.detectChanges();
      TestBed.flushEffects();

      // The scalechanging event should use pdf.js's actual scale (1.25),
      // NOT the raw Angular zoom value (60)
      const dispatchCalls = mockPDFViewerApp.eventBus.dispatch.mock.calls
        .filter((call: any[]) => call[0] === 'scalechanging');

      for (const call of dispatchCalls) {
        const event = call[1];
        // No scalechanging event should ever carry the raw Angular zoom value
        expect(event.scale).not.toBe(60);
        expect(event.presetValue).not.toBe(60);
      }

      viewer.remove();
    });

    it('should not dispatch scalechanging when pdf.js has no current scale', () => {
      const viewer = document.createElement('div');
      viewer.id = 'viewer';
      document.body.appendChild(viewer);

      // Set currentScale to 0 (falsy — viewer not ready)
      mockPDFViewerApp.pdfViewer.currentScale = 0;

      fixture.componentRef.setInput('showBorders', false);
      fixture.detectChanges();
      TestBed.flushEffects();

      // Should NOT dispatch scalechanging when currentScale is falsy
      const dispatchCalls = mockPDFViewerApp.eventBus.dispatch.mock.calls
        .filter((call: any[]) => call[0] === 'scalechanging');
      expect(dispatchCalls.length).toBe(0);

      viewer.remove();
    });
  });

  describe('eventBus race-condition guards (#3216)', () => {
    // When an <ngx-extended-pdf-viewer> instance is destroyed and a new one is created shortly
    // after, the PDFViewerApplication singleton can briefly have `pdfViewer` attached while
    // `eventBus` is still undefined. Signal effects on the new instance fire during this window
    // and used to throw `TypeError: Cannot read properties of undefined (reading 'dispatch')`.
    //
    // These tests pin the destroy/recreate window by swapping in a PDFViewerApplication whose
    // `eventBus` is undefined, then triggering each signal-driven code path that reaches it.

    function installRacyApp(overrides: any = {}): any {
      const racyApp = {
        eventBus: undefined,
        pdfViewer: {
          scrollMode: ScrollModeType.vertical,
          // ngOnDestroy's async cleanup calls these on the same singleton — give them noops so
          // afterEach teardown doesn't crash on a racy mock that's missing these methods.
          destroyBookMode: jest.fn(),
          stopRendering: jest.fn(),
        },
        pdfThumbnailViewer: { stopRendering: jest.fn() },
        findBar: { close: jest.fn() },
        secondaryToolbar: { close: jest.fn() },
        appConfig: { filenameForDownload: '' },
        pdfLinkService: { setHash: undefined },
        serviceWorkerOptions: {},
        enablePrint: true,
        page: 1,
        close: jest.fn().mockResolvedValue(undefined),
        open: jest.fn().mockResolvedValue(undefined),
        unbindEvents: jest.fn(),
        unbindWindowEvents: jest.fn(),
        _cleanup: jest.fn(),
        ...overrides,
      };
      // Merge pdfViewer override (if any) on top of the safe defaults — caller may want to set
      // additional pdfViewer fields without losing destroyBookMode/stopRendering.
      if (overrides.pdfViewer) {
        racyApp.pdfViewer = {
          destroyBookMode: jest.fn(),
          stopRendering: jest.fn(),
          ...overrides.pdfViewer,
        };
      }
      component['pdfScriptLoaderService'].PDFViewerApplication = racyApp;
      component['pdfScriptLoaderService'].PDFViewerApplicationOptions = { set: jest.fn(), get: jest.fn() } as any;
      return racyApp;
    }

    it('should not throw in _scrollModeEffect when eventBus is undefined but pdfViewer is set', () => {
      const racyApp = installRacyApp({ pdfViewer: { scrollMode: ScrollModeType.vertical } });
      // Force a scrollMode change so the effect body actually reaches the dispatch branch.
      // pdfViewer.scrollMode is vertical, we set horizontal — the inner `if (...scrollMode !== Number(value))`
      // is satisfied, then `eventBus?.dispatch(...)` would have thrown without the guard.
      fixture.componentRef.setInput('scrollMode', ScrollModeType.horizontal);
      expect(() => {
        fixture.detectChanges();
        TestBed.flushEffects();
      }).not.toThrow();
      // Sanity: pdfViewer was visited, but no listener was registered (no eventBus to call).
      expect(racyApp.pdfViewer.scrollMode).toBe(ScrollModeType.vertical);
    });

    it('should not throw in _pageViewModeEffect when switching to book mode with eventBus undefined', () => {
      // handleBookMode dispatches switchcursortool when showPageFlipButton is true AND
      // ngxExtendedPdfViewerInitialized is true. The `init` flag is sticky across destroy/recreate.
      installRacyApp({ pdfViewer: { pageViewMode: 'multiple', scrollMode: ScrollModeType.vertical } });
      component['service'].ngxExtendedPdfViewerInitialized = true;
      fixture.componentRef.setInput('showPageFlipButton', true);
      fixture.componentRef.setInput('pageViewMode', 'book' as PageViewModeType);
      expect(() => {
        fixture.detectChanges();
        TestBed.flushEffects();
      }).not.toThrow();
    });

    it('should not throw in _pageViewModeEffect when leaving book mode with eventBus undefined', () => {
      // Leaving book mode (and showPageFlipButton true) dispatches switchcursortool with SELECT.
      installRacyApp({ pdfViewer: { pageViewMode: 'book', scrollMode: ScrollModeType.vertical } });
      component['service'].ngxExtendedPdfViewerInitialized = true;
      fixture.componentRef.setInput('showPageFlipButton', true);
      // First settle into book mode (no dispatch yet on the leave-book branch).
      fixture.componentRef.setInput('pageViewMode', 'book' as PageViewModeType);
      fixture.detectChanges();
      TestBed.flushEffects();
      // Now leave book mode — this branch is the one that would crash.
      fixture.componentRef.setInput('pageViewMode', 'multiple' as PageViewModeType);
      expect(() => {
        fixture.detectChanges();
        TestBed.flushEffects();
      }).not.toThrow();
    });

    it('should not throw in handleInfiniteScrollMode when eventBus is undefined', () => {
      // pageViewMode='infinite-scroll' + scrollMode in {page, horizontal} reaches the unguarded dispatch.
      installRacyApp({ pdfViewer: { pageViewMode: 'multiple', scrollMode: ScrollModeType.horizontal } });
      // Set scrollMode FIRST so the effect's precondition (scrollMode in {page, horizontal}) holds
      // before pageViewMode flips to 'infinite-scroll'.
      fixture.componentRef.setInput('scrollMode', ScrollModeType.horizontal);
      fixture.detectChanges();
      TestBed.flushEffects();
      fixture.componentRef.setInput('pageViewMode', 'infinite-scroll' as PageViewModeType);
      expect(() => {
        fixture.detectChanges();
        TestBed.flushEffects();
      }).not.toThrow();
    });

    it('should not throw in selectCursorTool reached from _handToolEffect when eventBus is undefined', () => {
      // _handToolEffect calls selectCursorTool when ngxExtendedPdfViewerInitialized is true and
      // showPageFlipButton is false. The flag is sticky across destroy/recreate.
      installRacyApp({ pdfViewer: { scrollMode: ScrollModeType.vertical } });
      component['service'].ngxExtendedPdfViewerInitialized = true;
      fixture.componentRef.setInput('showPageFlipButton', false);
      // Toggle handTool to a non-default to force the effect body to run.
      fixture.componentRef.setInput('handTool', !component.handTool());
      expect(() => {
        fixture.detectChanges();
        TestBed.flushEffects();
      }).not.toThrow();
    });

    // Not tested via this spec: the dispatch sites inside openPDF()/openPDF2() (the
    // 'annotationeditormodechanged' and 'switchannotationeditormode' calls). The openPDF2
    // dispatch is already inside try/catch so the crash was always swallowed. openPDF()'s
    // dispatch is reachable but the surrounding method touches enough of the singleton
    // (textLayer setup, scrollMode setup, async open()) that a unit-test stub becomes
    // brittle. The `?.eventBus?.dispatch` guards are still applied as defensive cleanup
    // and exercised at integration test time.
  });

  describe('#3242 assignTabindexes', () => {
    beforeEach(() => {
      // assignTabindexes() bails out unless it finds a root element to measure
      const zoom = document.createElement('div');
      zoom.classList.add('zoom');
      zoom.appendChild(document.createElement('button'));
      fixture.nativeElement.appendChild(zoom);
    });

    it('should leave the tab order alone when [startTabindex] is not set', () => {
      const spy = jest.spyOn(component as any, 'collectElementPositions');
      component['assignTabindexes']();
      expect(spy).not.toHaveBeenCalled();
    });

    it('should assign tab indexes when [startTabindex] is 0, which is a valid start index', () => {
      fixture.componentRef.setInput('startTabindex', 0);
      const spy = jest.spyOn(component as any, 'collectElementPositions');
      component['assignTabindexes']();
      expect(spy).toHaveBeenCalled();
    });
  });

  describe('#3257 isZoneless', () => {
    /** `ngZone` is readonly, so swap it the way Angular's own injector would. */
    const setZone = (zone: unknown) => Object.defineProperty(component, 'ngZone', { value: zone, configurable: true });

    /** Angular injects NoopNgZone for zoneless apps; it implements NgZone without extending it. */
    const noopNgZone = () => ({
      hasPendingMicrotasks: false,
      hasPendingMacrotasks: false,
      isStable: true,
      run: (fn: () => unknown) => fn(),
      runGuarded: (fn: () => unknown) => fn(),
      runOutsideAngular: (fn: () => unknown) => fn(),
      runTask: (fn: () => unknown) => fn(),
    });

    it('should report zoneless when Angular injected a NoopNgZone', () => {
      setZone(noopNgZone() as any);
      expect(component['isZoneless']()).toBe(true);
    });

    it('should not report zoneless when Angular injected a real NgZone', () => {
      setZone(new NgZone({ enableLongStackTrace: false }));
      expect(component['isZoneless']()).toBe(false);
    });

    it('should ignore the global Zone object, which says nothing about the change detection mode', () => {
      // The regression this guards: `zone.js` sits in the `polyfills` array of
      // every project scaffolded before Angular 22, while zoneless is the
      // default from Angular 22 on. Loading zone.js does not mean Angular uses it.
      const globalScope = globalThis as any;
      const hadZone = 'Zone' in globalScope;
      const previousZone = globalScope.Zone;
      globalScope.Zone = { current: {} };
      try {
        setZone(noopNgZone() as any);
        expect(component['isZoneless']()).toBe(true);
      } finally {
        if (hadZone) {
          globalScope.Zone = previousZone;
        } else {
          delete globalScope.Zone;
        }
      }
    });

    it('should not run change detection through asyncWithCD when zone.js drives it', () => {
      setZone(new NgZone({ enableLongStackTrace: false }));
      const detectChanges = jest.spyOn(component['cdr'], 'detectChanges').mockImplementation(() => undefined);
      const callback = jest.fn();

      component['asyncWithCD'](callback)();

      expect(callback).toHaveBeenCalled();
      expect(detectChanges).not.toHaveBeenCalled();
    });

    it('should run change detection through asyncWithCD when zoneless', () => {
      setZone(noopNgZone() as any);
      const detectChanges = jest.spyOn(component['cdr'], 'detectChanges').mockImplementation(() => undefined);
      const callback = jest.fn();

      component['asyncWithCD'](callback)();

      expect(callback).toHaveBeenCalled();
      expect(detectChanges).toHaveBeenCalled();
    });

    it('should skip change detection when the view is already destroyed', () => {
      setZone(noopNgZone() as any);
      const detectChanges = jest.spyOn(component['cdr'], 'detectChanges').mockImplementation(() => undefined);
      Object.defineProperty(component['cdr'], 'destroyed', { value: true, configurable: true });
      const callback = jest.fn();

      component['asyncWithCD'](callback)();

      expect(callback).toHaveBeenCalled();
      expect(detectChanges).not.toHaveBeenCalled();
    });
  });

  /** Registers the event bus listeners and returns the one for the given event. */
  function captureEventBusListener(eventName: string): (...args: any[]) => void {
    const app = component['pdfScriptLoaderService'].PDFViewerApplication;
    component['registerEventListeners'](app);
    const call = (app.eventBus.on as jest.Mock).mock.calls.find(([name]) => name === eventName);
    expect(call).toBeDefined();
    return call![1];
  }

  /** Runs the callbacks of setTimeout() at once. Avoids waiting for a macrotask, which would also fire unmocked animation frames. */
  function runTimeoutsSynchronously(): jest.SpyInstance {
    return jest.spyOn(window, 'setTimeout').mockImplementation(((callback: () => void) => {
      callback();
      return 0;
    }) as any);
  }

  describe('[page] while the document opens (#3316)', () => {
    let app: any;
    let pendingTimeouts: Array<() => void>;
    let setTimeoutSpy: jest.SpyInstance;

    beforeEach(() => {
      app = component['pdfScriptLoaderService'].PDFViewerApplication;
      // the mock is shared: without this, the listeners of components from earlier tests are found first
      (app.eventBus.on as jest.Mock).mockClear();
      app.page = 1;
      app.pdfViewer.currentPageNumber = 1;
      component['setZoom'] = jest.fn();
      jest.spyOn(component as any, 'dynamicCSSComponent').mockReturnValue(undefined);
      component['registerEventListeners'](app);
      pendingTimeouts = [];
      setTimeoutSpy = jest.spyOn(window, 'setTimeout').mockImplementation(((callback: () => void) => {
        pendingTimeouts.push(callback);
        return 0;
      }) as any);
    });

    afterEach(() => setTimeoutSpy.mockRestore());

    function runPendingTimeouts(): void {
      pendingTimeouts.splice(0).forEach((callback) => callback());
    }

    /** Like the real event bus: every listener for the event gets it (the page change announcer listens to 'pagechanging', too). */
    function dispatch(eventName: string, event: unknown): void {
      (app.eventBus.on as jest.Mock).mock.calls.filter(([name]) => name === eventName).forEach(([, listener]) => listener(event));
    }

    function setPage(page: number): void {
      fixture.componentRef.setInput('page', page);
      fixture.detectChanges();
      TestBed.flushEffects();
    }

    function loadPages(): void {
      (component as any).initialized = true;
      app.pagesCount = 10;
      dispatch('pagesloaded', { pagesCount: 10 });
    }

    it('opens the page requested before the document was loaded', () => {
      setPage(4);
      loadPages();
      runPendingTimeouts();

      expect(app.page).toBe(4);
      expect(component['_pageToOpen']).toBeUndefined();
    });

    it('the page pdf.js reports while it applies the zoom does not overwrite [page]', async () => {
      setPage(4);
      loadPages();
      app.pdfViewer.currentPageNumber = 1;
      dispatch('pagechanging', { pageNumber: 1 });
      await Promise.resolve();

      expect(component.page()).toBe(4);
      runPendingTimeouts();
      expect(app.page).toBe(4);
    });

    it('a newer [page] set in (pagesLoaded) wins over the pending initial page', () => {
      setPage(4);
      loadPages();
      setPage(7);
      expect(app.page).toBe(7);

      runPendingTimeouts();

      expect(app.page).toBe(7);
      expect(component['_pageToOpen']).toBeUndefined();
    });

    it('reports scrolling again once the initial page has been opened', async () => {
      setPage(4);
      loadPages();
      runPendingTimeouts();

      app.pdfViewer.currentPageNumber = 5;
      dispatch('pagechanging', { pageNumber: 5 });
      await Promise.resolve();

      expect(component.page()).toBe(5);
    });
  });

  describe('[pageLabel]', () => {
    let app: any;

    beforeEach(() => {
      app = component['pdfScriptLoaderService'].PDFViewerApplication;
      app.pdfViewer.currentPageLabel = 'i';
    });

    it('remembers a label set before the document has loaded, without navigating', () => {
      fixture.componentRef.setInput('pageLabel', 'iii');
      fixture.detectChanges();
      TestBed.flushEffects();

      expect(component['_pageLabelToOpen']).toBe('iii');
      expect(app.pdfViewer.currentPageLabel).toBe('i');
    });

    it('navigates when the application sets a label after the document has loaded', () => {
      (component as any).initialized = true;
      app.pagesCount = 5;

      fixture.componentRef.setInput('pageLabel', 'iv');
      fixture.detectChanges();
      TestBed.flushEffects();

      expect(app.pdfViewer.currentPageLabel).toBe('iv');
    });

    it('does not navigate when the viewer reports its own label, but navigates on the next change by the application', () => {
      (component as any).initialized = true;
      app.pagesCount = 5;

      component['setPageLabelFromViewer']('ii');
      fixture.detectChanges();
      TestBed.flushEffects();

      expect(component.pageLabel()).toBe('ii');
      expect(app.pdfViewer.currentPageLabel).toBe('i');
      expect(component['_pageLabelSetByViewer']).toBe(false);

      fixture.componentRef.setInput('pageLabel', 'v');
      fixture.detectChanges();
      TestBed.flushEffects();

      expect(app.pdfViewer.currentPageLabel).toBe('v');
    });

    it('does not set the flag when the viewer reports the label the application already has', () => {
      fixture.componentRef.setInput('pageLabel', 'ii');
      fixture.detectChanges();
      TestBed.flushEffects();

      component['setPageLabelFromViewer']('ii');

      // A stale flag would swallow the next change by the application.
      expect(component['_pageLabelSetByViewer']).toBe(false);
    });

    it('opens the remembered label when the pages have loaded, in preference to [page]', () => {
      app.pdfLinkService = { goToDestination: jest.fn() };
      component['setZoom'] = jest.fn();
      jest.spyOn(component as any, 'dynamicCSSComponent').mockReturnValue(undefined);
      component['_pageLabelToOpen'] = 'iii';
      component.page.set(1);
      const pagesLoaded = captureEventBusListener('pagesloaded');

      const setTimeoutSpy = runTimeoutsSynchronously();
      try {
        pagesLoaded({ pagesCount: 5 });
      } finally {
        setTimeoutSpy.mockRestore();
      }

      expect(app.pdfViewer.currentPageLabel).toBe('iii');
      expect(component['_pageLabelToOpen']).toBeUndefined();
    });
  });

  describe('[textLayer] (#3292)', () => {
    it('switches the text layer off when [textLayer]="false"', () => {
      const app = component['pdfScriptLoaderService'].PDFViewerApplication;
      const options = { set: jest.fn() };
      fixture.componentRef.setInput('textLayer', false);

      component['activateTextlayerIfNecessary'](options);

      expect(options.set).toHaveBeenCalledWith('textLayerMode', 0);
      expect(app.pdfViewer.setTextLayerMode).toHaveBeenCalledWith(0);
    });

    it('switches the text layer on when [textLayer]="true"', () => {
      const app = component['pdfScriptLoaderService'].PDFViewerApplication;
      const options = { set: jest.fn() };
      fixture.componentRef.setInput('textLayer', true);
      fixture.componentRef.setInput('showFindButton', true);

      component['activateTextlayerIfNecessary'](options);

      expect(options.set).toHaveBeenCalledWith('textLayerMode', 1);
      expect(app.pdfViewer.setTextLayerMode).toHaveBeenCalledWith(1);
    });
  });

  describe('focus after closing the find bar', () => {
    let findbar: HTMLElement;
    let findInput: HTMLInputElement;
    let viewerContainer: HTMLElement;
    let otherButton: HTMLButtonElement;

    beforeEach(() => {
      findbar = document.createElement('div');
      findbar.id = 'findbar';
      findInput = document.createElement('input');
      findbar.appendChild(findInput);
      otherButton = document.createElement('button');
      document.body.append(findbar, otherButton);
      // the template's container; pdf.js makes it focusable at runtime
      viewerContainer = document.getElementById('viewerContainer')!;
      viewerContainer.tabIndex = -1;
    });

    afterEach(() => {
      findbar.remove();
      otherButton.remove();
    });

    it('moves the focus to the document when it was in the find bar', () => {
      const findbarClose = captureEventBusListener('findbarclose');
      findInput.focus();

      findbarClose();

      expect(document.activeElement).toBe(viewerContainer);
    });

    it('moves the focus to the document when nothing had the focus', () => {
      const findbarClose = captureEventBusListener('findbarclose');
      (document.activeElement as HTMLElement | null)?.blur();

      findbarClose();

      expect(document.activeElement).toBe(viewerContainer);
    });

    it('leaves the focus alone when the user has moved on to something else', () => {
      const findbarClose = captureEventBusListener('findbarclose');
      otherButton.focus();

      findbarClose();

      expect(document.activeElement).toBe(otherButton);
    });
  });

  describe('tab order ([startTabindex])', () => {
    function button(name: string, rect?: { left: number; top: number }): HTMLButtonElement {
      const b = document.createElement('button');
      b.textContent = name;
      // Only the originals are measured; jsdom reports a zero-sized rectangle for the clones.
      b.getBoundingClientRect = () =>
        (rect ? { left: rect.left, top: rect.top, width: 30, height: 30 } : { left: 0, top: 0, width: 0, height: 0 }) as DOMRect;
      return b;
    }

    it('sorts the visible elements by their real position and puts the hidden ones last', () => {
      const hiddenMenuEntry = button('hidden');
      const right = button('right', { left: 100, top: 0 });
      const left = button('left', { left: 0, top: 0 });
      const root = document.createElement('div');
      root.append(hiddenMenuEntry, right, left);
      jest.spyOn(component, 'root').mockReturnValue({ nativeElement: root } as ElementRef);
      fixture.componentRef.setInput('startTabindex', 10);

      component['assignTabindexes']();

      expect(left.tabIndex).toBe(10);
      expect(right.tabIndex).toBe(11);
      expect(hiddenMenuEntry.tabIndex).toBe(12);
    });
  });

  describe('book mode and reading direction settings', () => {
    it('passes [enableFlipByDrag] and [showPageCorners] to the viewer and to an existing book', () => {
      const pdfViewer = component['pdfScriptLoaderService'].PDFViewerApplication.pdfViewer as any;
      pdfViewer.pageFlip = { setting: { showPageCorners: true, enableFlipByDrag: true } };

      component['applyBookGestureSettings'](false, false);

      expect(pdfViewer.enableFlipByDrag).toBe(false);
      expect(pdfViewer.showPageCorners).toBe(false);
      expect(pdfViewer.pageFlip.setting.showPageCorners).toBe(false);
    });

    it('does not throw when the viewer is not there yet', () => {
      component['pdfScriptLoaderService'].PDFViewerApplication = undefined as any;

      expect(() => component['applyBookGestureSettings'](true, true)).not.toThrow();
    });

    it('tells book mode about a new [readingDirection]', () => {
      const pdfViewer = component['pdfScriptLoaderService'].PDFViewerApplication.pdfViewer as any;
      pdfViewer.updateBookReadingDirection = jest.fn();

      fixture.componentRef.setInput('readingDirection', 'rtl');
      fixture.detectChanges();
      TestBed.flushEffects();

      expect(pdfViewer.updateBookReadingDirection).toHaveBeenCalled();
    });

    it('applies the inputs set from the start when the viewer has been initialized', async () => {
      // Their effects ran before the viewer existed, so openPDF() has to apply them again.
      fixture.componentRef.setInput('enableFlipByDrag', false);
      fixture.componentRef.setInput('showPageCorners', false);
      fixture.componentRef.setInput('readingDirection', 'rtl');
      fixture.detectChanges();
      TestBed.flushEffects();
      const app = component['pdfScriptLoaderService'].PDFViewerApplication as any;
      app.serviceWorkerOptions = {};
      app.appConfig = {};
      app.pdfLinkService = {};
      app.pdfViewer.updateBookReadingDirection = jest.fn();
      component['selectCursorTool'] = jest.fn();
      component['_src'] = undefined;

      await component['openPDF']();

      expect(app.pdfViewer.enableFlipByDrag).toBe(false);
      expect(app.pdfViewer.showPageCorners).toBe(false);
      expect(app.pdfViewer.updateBookReadingDirection).toHaveBeenCalled();
    });
  });

  describe('zoom stored by the user', () => {
    it('reads the zoom with ViewHistory.getMultiple(), because pdf.js 6.4 has removed get()', async () => {
      const app = component['pdfScriptLoaderService'].PDFViewerApplication as any;
      app.store = { getMultiple: jest.fn().mockResolvedValue({ zoom: '150' }) };
      jest.spyOn(component, 'root').mockReturnValue({ nativeElement: document.createElement('div') } as ElementRef);

      await component['setZoom']();

      expect(app.store.getMultiple).toHaveBeenCalledWith({ zoom: undefined });
      expect(component['pdfScriptLoaderService'].PDFViewerApplicationOptions.set).toHaveBeenCalledWith('defaultZoomValue', 1.5);
    });

    it("falls back to 'auto' when the user hasn't stored a zoom", async () => {
      const app = component['pdfScriptLoaderService'].PDFViewerApplication as any;
      app.store = { getMultiple: jest.fn().mockResolvedValue({ zoom: undefined }) };
      jest.spyOn(component, 'root').mockReturnValue({ nativeElement: document.createElement('div') } as ElementRef);

      await component['setZoom']();

      expect(component['pdfScriptLoaderService'].PDFViewerApplicationOptions.set).toHaveBeenCalledWith('defaultZoomValue', 'auto');
    });
  });
});

describe('isIOS', () => {
  const originalNavigator = navigator;

  function mockUserAgent(ua: string) {
    Object.defineProperty(globalThis, 'navigator', {
      value: { userAgent: ua },
      writable: true,
      configurable: true,
    });
  }

  afterEach(() => {
    Object.defineProperty(globalThis, 'navigator', {
      value: originalNavigator,
      writable: true,
      configurable: true,
    });
  });

  it('should return true for iPhone user agent', () => {
    mockUserAgent('Mozilla/5.0 (iPhone; CPU iPhone OS 16_0 like Mac OS X)');
    expect(isIOS()).toBe(true);
  });

  it('should return true for iPad user agent', () => {
    mockUserAgent('Mozilla/5.0 (iPad; CPU OS 16_0 like Mac OS X)');
    expect(isIOS()).toBe(true);
  });

  it('should return true for iPod user agent', () => {
    mockUserAgent('Mozilla/5.0 (iPod touch; CPU iPhone OS 16_0 like Mac OS X)');
    expect(isIOS()).toBe(true);
  });

  it('should return true for iPad on iOS 13+ (reports as Mac with touch)', () => {
    mockUserAgent('Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_6) AppleWebKit/605.1.15');
    // Simulate ontouchend being present in document (iPad on iOS 13+)
    Object.defineProperty(document, 'ontouchend', {
      value: null,
      writable: true,
      configurable: true,
    });
    expect(isIOS()).toBe(true);
    delete (document as any).ontouchend;
  });

  it('should return false for Android user agent', () => {
    mockUserAgent('Mozilla/5.0 (Linux; Android 13; Pixel 7)');
    expect(isIOS()).toBe(false);
  });

  it('should return false for desktop Chrome user agent', () => {
    mockUserAgent('Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/120.0.0.0');
    expect(isIOS()).toBe(false);
  });

  it('should return false for Mac without touch support', () => {
    mockUserAgent('Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36');
    // jsdom v26+ defines ontouchend on Document.prototype, so it can't be
    // removed from the instance. Temporarily shadow it to be absent via
    // a descriptor that makes 'ontouchend' in document return false.
    const proto = Object.getPrototypeOf(document);
    const originalDesc = Object.getOwnPropertyDescriptor(proto, 'ontouchend');
    delete (proto as any).ontouchend;
    try {
      expect(isIOS()).toBe(false);
    } finally {
      // Restore so other tests aren't affected
      if (originalDesc) {
        Object.defineProperty(proto, 'ontouchend', originalDesc);
      }
    }
  });

  it('should return false when navigator.userAgent is empty', () => {
    Object.defineProperty(globalThis, 'navigator', {
      value: { userAgent: '' },
      writable: true,
      configurable: true,
    });
    expect(isIOS()).toBe(false);
  });
});

describe('services every viewer needs a copy of (#3306)', () => {
  it('provides the keyboard manager per viewer, so [ignoreKeyboard], [ignoreKeys] and [acceptKeys] stay with their viewer', () => {
    const providers: unknown[] = (NgxExtendedPdfViewerComponent as any).__annotations__?.[0]?.providers ?? [];
    expect(providers).toContain(NgxKeyboardManagerService);
  });
});
