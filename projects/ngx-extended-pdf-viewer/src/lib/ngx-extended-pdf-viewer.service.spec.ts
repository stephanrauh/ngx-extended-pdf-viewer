import { TestBed } from '@angular/core/testing';
import { RendererFactory2 } from '@angular/core';
import { NgxExtendedPdfViewerService, FindOptions } from './ngx-extended-pdf-viewer.service';
import { PDFNotificationService } from './pdf-notification-service';
import { PDFPrintRange } from './options/pdf-print-range';
import { pdfDefaultOptions } from './options/pdf-default-options';

describe('NgxExtendedPdfViewerService', () => {
  let service: NgxExtendedPdfViewerService;
  let mockRendererFactory: jest.Mocked<RendererFactory2>;
  let mockNotificationService: jest.Mocked<PDFNotificationService>;
  let mockRenderer: any;

  beforeEach(() => {
    mockRenderer = {
      createElement: jest.fn(),
      appendChild: jest.fn(),
      removeChild: jest.fn(),
      setAttribute: jest.fn(),
      removeAttribute: jest.fn(),
      addClass: jest.fn(),
      removeClass: jest.fn(),
      setStyle: jest.fn(),
      removeStyle: jest.fn(),
      setProperty: jest.fn(),
      setValue: jest.fn(),
      listen: jest.fn(),
      selectRootElement: jest.fn(),
      parentNode: jest.fn(),
      nextSibling: jest.fn(),
      createText: jest.fn(),
      createComment: jest.fn(),
      destroy: jest.fn()
    };

    mockRendererFactory = {
      createRenderer: jest.fn().mockReturnValue(mockRenderer),
      begin: jest.fn(),
      end: jest.fn(),
      whenRenderingDone: jest.fn()
    } as any;

    mockNotificationService = {
      onPDFJSInitSignal: jest.fn(() => undefined),
      pdfjsVersion: '4.0.379'
    } as any;

    TestBed.configureTestingModule({
      providers: [
        NgxExtendedPdfViewerService,
        { provide: RendererFactory2, useValue: mockRendererFactory },
        { provide: PDFNotificationService, useValue: mockNotificationService }
      ],
    });
    service = TestBed.inject(NgxExtendedPdfViewerService);
  });

  describe('initialization', () => {
    it('should be created', () => {
      expect(service).toBeTruthy();
    });

    it('should initialize with default values', () => {
      expect(service.ngxExtendedPdfViewerInitialized).toBe(false);
      expect(service.secondaryMenuIsEmpty()).toBe(false);
    });

    it('should create renderer from factory', () => {
      expect(mockRendererFactory.createRenderer).toHaveBeenCalledWith(null, null);
    });
  });

  describe('find method', () => {
    beforeEach(() => {
      // Mock DOM elements for find functionality
      const mockHighlightCheckbox = { checked: false } as HTMLInputElement;
      const mockMatchCaseCheckbox = { checked: false } as HTMLInputElement;
      const mockFindMultipleCheckbox = { checked: false } as HTMLInputElement;
      const mockWholeWordsCheckbox = { checked: false } as HTMLInputElement;
      const mockMatchDiacriticsCheckbox = { checked: false } as HTMLInputElement;
      const mockRegExpCheckbox = { checked: false } as HTMLInputElement;

      jest.spyOn(document, 'getElementById').mockImplementation((id: string) => {
        switch (id) {
          case 'findHighlightAll': return mockHighlightCheckbox;
          case 'findMatchCase': return mockMatchCaseCheckbox;
          case 'findMultiple': return mockFindMultipleCheckbox;
          case 'findEntireWord': return mockWholeWordsCheckbox;
          case 'findMatchDiacritics': return mockMatchDiacriticsCheckbox;
          case 'matchRegExp': return mockRegExpCheckbox;
          default: return null;
        }
      });
    });

    afterEach(() => {
      jest.restoreAllMocks();
    });

    it('should return undefined when PDF viewer not initialized', () => {
      service.ngxExtendedPdfViewerInitialized = false;
      const consoleSpy = jest.spyOn(console, 'error').mockImplementation();

      const result = service.find('test');

      expect(result).toBeUndefined();
      expect(consoleSpy).toHaveBeenCalledWith("The PDF viewer hasn't finished initializing. Please call find() later.");
      
      consoleSpy.mockRestore();
    });

    it('should handle find with default options', () => {
      // #3216 The new gate checks the live findController, not the public flag.
      (service as any).PDFViewerApplication = { findController: { ngxFind: jest.fn() } };

      // This test focuses on the option handling logic, not PDF.js integration
      service.find('test');

      // The method sets up DOM checkboxes based on options
      expect(document.getElementById).toHaveBeenCalledWith('findHighlightAll');
      expect(document.getElementById).toHaveBeenCalledWith('findMatchCase');
    });

    it('should pass a RegExp to pdf.js as a regular-expression search of its source text', () => {
      const ngxFind = jest.fn();
      (service as any).PDFViewerApplication = { findController: { ngxFind } };

      service.find(/V[a-z]+lia/i);
      expect(ngxFind).toHaveBeenCalledWith(expect.objectContaining({ query: 'V[a-z]+lia', matchRegExp: true, caseSensitive: false }));

      service.find(/V[a-z]+lia/);
      expect(ngxFind).toHaveBeenLastCalledWith(expect.objectContaining({ query: 'V[a-z]+lia', matchRegExp: true, caseSensitive: true }));
    });

    it('should configure DOM checkboxes based on find options', () => {
      (service as any).PDFViewerApplication = { findController: { ngxFind: jest.fn() } };
      const options: FindOptions = {
        highlightAll: true,
        matchCase: true,
        wholeWords: true,
        matchDiacritics: true,
        findMultiple: true,
        regexp: true
      };

      service.find('test', options);

      const highlightCheckbox = document.getElementById('findHighlightAll') as HTMLInputElement;
      const matchCaseCheckbox = document.getElementById('findMatchCase') as HTMLInputElement;
      const findMultipleCheckbox = document.getElementById('findMultiple') as HTMLInputElement;
      const wholeWordsCheckbox = document.getElementById('findEntireWord') as HTMLInputElement;
      const matchDiacriticsCheckbox = document.getElementById('findMatchDiacritics') as HTMLInputElement;
      const regexpCheckbox = document.getElementById('matchRegExp') as HTMLInputElement;

      expect(highlightCheckbox.checked).toBe(true);
      expect(matchCaseCheckbox.checked).toBe(true);
      // When regexp is true, these options are automatically disabled
      expect(findMultipleCheckbox.checked).toBe(false);
      expect(wholeWordsCheckbox.checked).toBe(false);
      expect(matchDiacriticsCheckbox.checked).toBe(false);
      expect(regexpCheckbox.checked).toBe(true);
    });

    it('should handle missing DOM elements gracefully', () => {
      (service as any).PDFViewerApplication = { findController: { ngxFind: jest.fn() } };
      jest.spyOn(document, 'getElementById').mockReturnValue(null);

      expect(() => service.find('test')).not.toThrow();
    });

    it('should return undefined when findController is not yet wired up (#3216)', () => {
      // PDFViewerApplication can be present (notification signal fired) before findController exists.
      service.ngxExtendedPdfViewerInitialized = true; // stale public flag — must not gate find()
      (service as any).PDFViewerApplication = {}; // no findController
      const consoleSpy = jest.spyOn(console, 'error').mockImplementation();

      expect(service.find('test')).toBeUndefined();
      expect(consoleSpy).toHaveBeenCalledWith("The PDF viewer hasn't finished initializing. Please call find() later.");
      consoleSpy.mockRestore();
    });
  });

  describe('print range methods', () => {
    describe('isInPDFPrintRange', () => {
      it('should include all pages when no range specified', () => {
        const printRange: PDFPrintRange = {};
        
        expect(service.isInPDFPrintRange(0, printRange)).toBe(true);
        expect(service.isInPDFPrintRange(9, printRange)).toBe(true);
        expect(service.isInPDFPrintRange(99, printRange)).toBe(true);
      });

      it('should respect from range boundary', () => {
        const printRange: PDFPrintRange = { from: 3 };
        
        expect(service.isInPDFPrintRange(1, printRange)).toBe(false); // page 2
        expect(service.isInPDFPrintRange(2, printRange)).toBe(true);  // page 3
        expect(service.isInPDFPrintRange(5, printRange)).toBe(true);  // page 6
      });

      it('should respect to range boundary', () => {
        const printRange: PDFPrintRange = { to: 5 };
        
        expect(service.isInPDFPrintRange(3, printRange)).toBe(true);  // page 4
        expect(service.isInPDFPrintRange(4, printRange)).toBe(true);  // page 5
        expect(service.isInPDFPrintRange(5, printRange)).toBe(false); // page 6
      });

      it('should respect both from and to boundaries', () => {
        const printRange: PDFPrintRange = { from: 2, to: 4 };
        
        expect(service.isInPDFPrintRange(0, printRange)).toBe(false); // page 1
        expect(service.isInPDFPrintRange(1, printRange)).toBe(true);  // page 2
        expect(service.isInPDFPrintRange(2, printRange)).toBe(true);  // page 3
        expect(service.isInPDFPrintRange(3, printRange)).toBe(true);  // page 4
        expect(service.isInPDFPrintRange(4, printRange)).toBe(false); // page 5
      });

      it('should exclude pages in excluded array', () => {
        const printRange: PDFPrintRange = { excluded: [2, 4, 6] };
        
        expect(service.isInPDFPrintRange(0, printRange)).toBe(true);  // page 1
        expect(service.isInPDFPrintRange(1, printRange)).toBe(false); // page 2 (excluded)
        expect(service.isInPDFPrintRange(2, printRange)).toBe(true);  // page 3
        expect(service.isInPDFPrintRange(3, printRange)).toBe(false); // page 4 (excluded)
        expect(service.isInPDFPrintRange(5, printRange)).toBe(false); // page 6 (excluded)
      });

      it('should only include pages in included array when specified', () => {
        const printRange: PDFPrintRange = { included: [1, 3, 5] };
        
        expect(service.isInPDFPrintRange(0, printRange)).toBe(true);  // page 1 (included)
        expect(service.isInPDFPrintRange(1, printRange)).toBe(false); // page 2 (not included)
        expect(service.isInPDFPrintRange(2, printRange)).toBe(true);  // page 3 (included)
        expect(service.isInPDFPrintRange(3, printRange)).toBe(false); // page 4 (not included)
        expect(service.isInPDFPrintRange(4, printRange)).toBe(true);  // page 5 (included)
      });

      it('should handle complex range with all constraints', () => {
        const printRange: PDFPrintRange = { 
          from: 2, 
          to: 8, 
          excluded: [4, 6], 
          included: [2, 3, 5, 7] 
        };
        
        expect(service.isInPDFPrintRange(0, printRange)).toBe(false); // page 1 (before from)
        expect(service.isInPDFPrintRange(1, printRange)).toBe(true);  // page 2 (in range, included)
        expect(service.isInPDFPrintRange(2, printRange)).toBe(true);  // page 3 (in range, included)
        expect(service.isInPDFPrintRange(3, printRange)).toBe(false); // page 4 (excluded)
        expect(service.isInPDFPrintRange(4, printRange)).toBe(true);  // page 5 (in range, included)
        expect(service.isInPDFPrintRange(5, printRange)).toBe(false); // page 6 (excluded)
        expect(service.isInPDFPrintRange(6, printRange)).toBe(true);  // page 7 (in range, included)
        expect(service.isInPDFPrintRange(7, printRange)).toBe(false); // page 8 (after to)
      });

      it('should handle edge cases with zero and negative pages', () => {
        const printRange: PDFPrintRange = { from: 1, to: 3 };
        
        expect(service.isInPDFPrintRange(-1, printRange)).toBe(false); // page 0 (invalid)
        expect(service.isInPDFPrintRange(0, printRange)).toBe(true);   // page 1
      });
    });

    describe('filteredPageCount', () => {
      it('should count all pages when no range specified', () => {
        const printRange: PDFPrintRange = {};
        
        expect(service.filteredPageCount(10, printRange)).toBe(10);
        expect(service.filteredPageCount(1, printRange)).toBe(1);
        expect(service.filteredPageCount(0, printRange)).toBe(0);
      });

      it('should count pages within from-to range', () => {
        const printRange: PDFPrintRange = { from: 3, to: 7 };
        
        expect(service.filteredPageCount(10, printRange)).toBe(5); // pages 3,4,5,6,7
        expect(service.filteredPageCount(5, printRange)).toBe(3);  // pages 3,4,5
      });

      it('should exclude specified pages from count', () => {
        const printRange: PDFPrintRange = { excluded: [2, 4, 6] };
        
        expect(service.filteredPageCount(10, printRange)).toBe(7); // 10 - 3 excluded
        expect(service.filteredPageCount(5, printRange)).toBe(3);  // 5 - 2 excluded (2,4)
      });

      it('should count only included pages when specified', () => {
        const printRange: PDFPrintRange = { included: [1, 3, 5, 7, 9] };
        
        expect(service.filteredPageCount(10, printRange)).toBe(5); // exactly 5 included
        expect(service.filteredPageCount(3, printRange)).toBe(2);  // only 1,3 from included list
      });

      it('should handle complex range combinations', () => {
        const printRange: PDFPrintRange = { 
          from: 2, 
          to: 8, 
          excluded: [4],
          included: [2, 3, 5, 6, 7] 
        };
        
        // Pages in range 2-8: 2,3,4,5,6,7,8
        // Excluded: 4
        // Included constraint: 2,3,5,6,7
        // Result: 2,3,5,6,7 (4 excluded, 8 not in included list)
        expect(service.filteredPageCount(10, printRange)).toBe(5);
      });

      it('should handle empty page count', () => {
        const printRange: PDFPrintRange = { from: 1, to: 5 };
        
        expect(service.filteredPageCount(0, printRange)).toBe(0);
      });
    });
  });

  describe('print range setup methods', () => {
    let mockPDFViewerApplication: any;

    beforeEach(() => {
      mockPDFViewerApplication = {
        PDFPrintServiceFactory: {},
        pagesCount: 10
      };
    });

    describe('setPrintRange', () => {
      it('should log error when PDFPrintServiceFactory not available', () => {
        const consoleSpy = jest.spyOn(console, 'error').mockImplementation();
        (service as any).PDFViewerApplication = { PDFPrintServiceFactory: null };

        service.setPrintRange({ from: 1, to: 5 });

        expect(consoleSpy).toHaveBeenCalledWith("The print service hasn't been initialized yet.");
        consoleSpy.mockRestore();
      });

      it('should set up print range functions when factory available', () => {
        (service as any).PDFViewerApplication = mockPDFViewerApplication;
        const printRange: PDFPrintRange = { from: 2, to: 6 };

        service.setPrintRange(printRange);

        expect(mockPDFViewerApplication.PDFPrintServiceFactory.isInPDFPrintRange).toBeDefined();
        expect(mockPDFViewerApplication.PDFPrintServiceFactory.filteredPageCount).toBe(5); // pages 2,3,4,5,6
      });

      it('should create functional isInPDFPrintRange method', () => {
        (service as any).PDFViewerApplication = mockPDFViewerApplication;
        const printRange: PDFPrintRange = { from: 3, to: 5 };

        service.setPrintRange(printRange);

        const isInRange = mockPDFViewerApplication.PDFPrintServiceFactory.isInPDFPrintRange;
        expect(isInRange(2)).toBe(true);  // page 3 in range
        expect(isInRange(3)).toBe(true);  // page 4 in range
        expect(isInRange(4)).toBe(true);  // page 5 in range
        expect(isInRange(5)).toBe(false); // page 6 not in range
      });
    });

    describe('removePrintRange', () => {
      it('should remove print range functions when factory available', () => {
        (service as any).PDFViewerApplication = mockPDFViewerApplication;
        mockPDFViewerApplication.PDFPrintServiceFactory.isInPDFPrintRange = jest.fn();
        mockPDFViewerApplication.PDFPrintServiceFactory.filteredPageCount = 5;

        service.removePrintRange();

        expect(mockPDFViewerApplication.PDFPrintServiceFactory.isInPDFPrintRange).toBeUndefined();
        expect(mockPDFViewerApplication.PDFPrintServiceFactory.filteredPageCount).toBeUndefined();
      });

      it('should handle missing PDFPrintServiceFactory gracefully', () => {
        (service as any).PDFViewerApplication = { PDFPrintServiceFactory: null };

        expect(() => service.removePrintRange()).not.toThrow();
      });

      it('should handle missing PDFViewerApplication gracefully', () => {
        (service as any).PDFViewerApplication = null;

        expect(() => service.removePrintRange()).not.toThrow();
      });
    });
  });

  describe('utility and edge cases', () => {
    it('should handle service state changes', () => {
      expect(service.ngxExtendedPdfViewerInitialized).toBe(false);
      
      service.ngxExtendedPdfViewerInitialized = true;
      expect(service.ngxExtendedPdfViewerInitialized).toBe(true);
    });

    it('should handle secondary menu state', () => {
      expect(service.secondaryMenuIsEmpty()).toBe(false);

      service.secondaryMenuIsEmpty.set(true);
      expect(service.secondaryMenuIsEmpty()).toBe(true);
    });

    it('should maintain renderer reference', () => {
      expect((service as any).renderer).toBe(mockRenderer);
    });
  });

  describe('integration scenarios', () => {
    it('should handle full print range workflow', () => {
      const mockPDFApp = {
        PDFPrintServiceFactory: {} as any,
        pagesCount: 10
      };
      (service as any).PDFViewerApplication = mockPDFApp;

      // Set up print range
      const printRange: PDFPrintRange = { from: 2, to: 8, excluded: [4, 6] };
      service.setPrintRange(printRange);

      // Verify range function works
      const isInRange = (mockPDFApp.PDFPrintServiceFactory as any).isInPDFPrintRange;
      expect(isInRange(1)).toBe(true);  // page 2
      expect(isInRange(3)).toBe(false); // page 4 (excluded)
      expect(isInRange(5)).toBe(false); // page 6 (excluded)
      expect(isInRange(7)).toBe(true);  // page 8

      // Verify count is correct
      expect((mockPDFApp.PDFPrintServiceFactory as any).filteredPageCount).toBe(5); // 2,3,5,7,8

      // Remove range
      service.removePrintRange();
      expect((mockPDFApp.PDFPrintServiceFactory as any).isInPDFPrintRange).toBeUndefined();
    });

    it('should handle find workflow with complex options', () => {
      // #3216 The find() gate now checks the live findController, not the public flag.
      (service as any).PDFViewerApplication = { findController: { ngxFind: jest.fn() } };

      // Set up mock elements for find functionality
      const mockHighlightCheckbox = { checked: false } as HTMLInputElement;
      const mockMatchCaseCheckbox = { checked: false } as HTMLInputElement;
      const mockFindMultipleCheckbox = { checked: false, disabled: false } as HTMLInputElement;
      const mockWholeWordsCheckbox = { checked: false, disabled: false } as HTMLInputElement;
      const mockMatchDiacriticsCheckbox = { checked: false, disabled: false } as HTMLInputElement;
      const mockRegExpCheckbox = { checked: false } as HTMLInputElement;
      const mockInputField = { value: '' } as HTMLInputElement;

      const getElementByIdSpy = jest.spyOn(document, 'getElementById').mockImplementation((id: string) => {
        switch (id) {
          case 'findHighlightAll': return mockHighlightCheckbox;
          case 'findMatchCase': return mockMatchCaseCheckbox;
          case 'findMultiple': return mockFindMultipleCheckbox;
          case 'findEntireWord': return mockWholeWordsCheckbox;
          case 'findMatchDiacritics': return mockMatchDiacriticsCheckbox;
          case 'matchRegExp': return mockRegExpCheckbox;
          case 'findInput': return mockInputField;
          default: return null;
        }
      });
      
      const options: FindOptions = {
        highlightAll: true,
        matchCase: false,
        wholeWords: true,
        matchDiacritics: false,
        findMultiple: true,
        regexp: false,
        useSecondaryFindcontroller: false
      };

      // Should not throw and should process options
      expect(() => service.find(['test1', 'test2'], options)).not.toThrow();
      expect(getElementByIdSpy).toHaveBeenCalledTimes(7); // All option checkboxes + input field
      
      getElementByIdSpy.mockRestore();
    });
  });

  describe('delegation methods with PDFViewerApplication', () => {
    let mockPDFViewerApplication: any;

    beforeEach(() => {
      mockPDFViewerApplication = {
        pdfViewer: {
          pagesCount: 10,
          currentPageNumber: 3,
          _pages: [
            { id: 1, renderingState: 3 },
            { id: 2, renderingState: 0 },
            { id: 3, renderingState: 3 },
            { id: 4, renderingState: 1 },
            { id: 5, renderingState: 3 },
            { id: 6, renderingState: 0 },
            { id: 7, renderingState: 0 },
            { id: 8, renderingState: 0 },
            { id: 9, renderingState: 0 },
            { id: 10, renderingState: 0 },
          ],
          _getVisiblePages: jest.fn().mockReturnValue({
            views: [{ id: 2 }, { id: 3 }, { id: 4 }],
          }),
          scrollPagePosIntoView: jest.fn(),
          addPageToRenderQueue: jest.fn().mockReturnValue(true),
        },
        eventBus: { dispatch: jest.fn(), on: jest.fn() },
      };
      (service as any).PDFViewerApplication = mockPDFViewerApplication;
    });

    describe('numberOfPages', () => {
      it('should return page count from _pages array', () => {
        expect(service.numberOfPages()).toBe(10);
      });

      it('should return 0 when PDFViewerApplication is undefined', () => {
        (service as any).PDFViewerApplication = undefined;
        expect(service.numberOfPages()).toBe(0);
      });
    });

    describe('getCurrentlyVisiblePageNumbers', () => {
      it('should return visible page IDs', () => {
        expect(service.getCurrentlyVisiblePageNumbers()).toEqual([2, 3, 4]);
      });

      it('should return empty array when PDFViewerApplication is undefined', () => {
        (service as any).PDFViewerApplication = undefined;
        expect(service.getCurrentlyVisiblePageNumbers()).toEqual([]);
      });
    });

    describe('currentlyRenderedPages', () => {
      it('should return IDs of pages with renderingState === 3', () => {
        expect(service.currentlyRenderedPages()).toEqual([1, 3, 5]);
      });

      it('should return empty array when PDFViewerApplication is undefined', () => {
        (service as any).PDFViewerApplication = undefined;
        expect(service.currentlyRenderedPages()).toEqual([]);
      });

      it('should return empty array when no pages are rendered', () => {
        mockPDFViewerApplication.pdfViewer._pages = [
          { id: 1, renderingState: 0 },
          { id: 2, renderingState: 1 },
        ];
        expect(service.currentlyRenderedPages()).toEqual([]);
      });
    });

    describe('hasPageBeenRendered', () => {
      it('should return true for a page with renderingState === 3', () => {
        expect(service.hasPageBeenRendered(0)).toBe(true);
        expect(service.hasPageBeenRendered(2)).toBe(true);
        expect(service.hasPageBeenRendered(4)).toBe(true);
      });

      it('should return false for a page with renderingState !== 3', () => {
        expect(service.hasPageBeenRendered(1)).toBe(false);
        expect(service.hasPageBeenRendered(3)).toBe(false);
      });

      it('should return false for out-of-range page index', () => {
        expect(service.hasPageBeenRendered(10)).toBe(false);
        expect(service.hasPageBeenRendered(-1)).toBe(false);
      });

      it('should return false when PDFViewerApplication is undefined', () => {
        (service as any).PDFViewerApplication = undefined;
        expect(service.hasPageBeenRendered(0)).toBe(false);
      });
    });

    describe('addPageToRenderQueue', () => {
      it('should delegate to pdfViewer.addPageToRenderQueue', () => {
        const result = service.addPageToRenderQueue(3);
        expect(mockPDFViewerApplication.pdfViewer.addPageToRenderQueue).toHaveBeenCalledWith(3);
        expect(result).toBe(true);
      });

      it('should return false when PDFViewerApplication is undefined', () => {
        (service as any).PDFViewerApplication = undefined;
        expect(service.addPageToRenderQueue(0)).toBe(false);
      });

      it('should return false when pdfViewer returns false', () => {
        mockPDFViewerApplication.pdfViewer.addPageToRenderQueue.mockReturnValue(false);
        expect(service.addPageToRenderQueue(99)).toBe(false);
      });
    });

    describe('currentPageIndex', () => {
      it('should return currentPageNumber - 1', () => {
        expect(service.currentPageIndex()).toBe(2);
      });

      it('should return undefined when PDFViewerApplication is undefined', () => {
        (service as any).PDFViewerApplication = undefined;
        expect(service.currentPageIndex()).toBeUndefined();
      });

      it('should return 0 when currentPageNumber is 1', () => {
        mockPDFViewerApplication.pdfViewer.currentPageNumber = 1;
        expect(service.currentPageIndex()).toBe(0);
      });
    });

    describe('scrollPageIntoView', () => {
      it('should delegate to pdfViewer.scrollPagePosIntoView', () => {
        service.scrollPageIntoView(5, { top: 100, left: 50 });
        expect(mockPDFViewerApplication.pdfViewer.scrollPagePosIntoView).toHaveBeenCalledWith(5, { top: 100, left: 50 });
      });

      it('should pass undefined pageSpot when not provided', () => {
        service.scrollPageIntoView(3);
        expect(mockPDFViewerApplication.pdfViewer.scrollPagePosIntoView).toHaveBeenCalledWith(3, undefined);
      });

      it('should not throw when PDFViewerApplication is undefined', () => {
        (service as any).PDFViewerApplication = undefined;
        expect(() => service.scrollPageIntoView(1)).not.toThrow();
      });
    });
  });

  describe('editor property setters', () => {
    let mockPDFViewerApplication: any;

    beforeEach(() => {
      mockPDFViewerApplication = {
        eventBus: { dispatch: jest.fn(), on: jest.fn() },
        pdfViewer: {},
      };
      (service as any).PDFViewerApplication = mockPDFViewerApplication;
    });

    it('should dispatch editorFontSize', () => {
      service.editorFontSize = 14;
      expect(mockPDFViewerApplication.eventBus.dispatch).toHaveBeenCalledWith('switchannotationeditorparams', { type: 11, value: 14 });
      expect(mockPDFViewerApplication.eventBus.dispatch).toHaveBeenCalledWith('annotationeditorparamschanged', { details: [[11, 14]] });
    });

    it('should dispatch editorFontColor', () => {
      service.editorFontColor = '#ff0000';
      expect(mockPDFViewerApplication.eventBus.dispatch).toHaveBeenCalledWith('switchannotationeditorparams', { type: 12, value: '#ff0000' });
    });

    it('should dispatch editorInkColor', () => {
      service.editorInkColor = '#00ff00';
      expect(mockPDFViewerApplication.eventBus.dispatch).toHaveBeenCalledWith('switchannotationeditorparams', { type: 21, value: '#00ff00' });
    });

    it('should dispatch editorInkOpacity', () => {
      service.editorInkOpacity = 50;
      expect(mockPDFViewerApplication.eventBus.dispatch).toHaveBeenCalledWith('switchannotationeditorparams', { type: 23, value: 50 });
    });

    it('should dispatch editorInkThickness', () => {
      service.editorInkThickness = 3;
      expect(mockPDFViewerApplication.eventBus.dispatch).toHaveBeenCalledWith('switchannotationeditorparams', { type: 22, value: 3 });
    });

    it('should dispatch editorHighlightColor', () => {
      service.editorHighlightColor = '#ffff00';
      expect(mockPDFViewerApplication.eventBus.dispatch).toHaveBeenCalledWith('switchannotationeditorparams', { type: 31, value: '#ffff00' });
    });

    it('should dispatch editorHighlightDefaultColor (deprecated, maps to HIGHLIGHT_COLOR)', () => {
      service.editorHighlightDefaultColor = '#0000ff';
      expect(mockPDFViewerApplication.eventBus.dispatch).toHaveBeenCalledWith('switchannotationeditorparams', { type: 31, value: '#0000ff' });
    });

    it('should dispatch editorHighlightShowAll', () => {
      service.editorHighlightShowAll = true;
      expect(mockPDFViewerApplication.eventBus.dispatch).toHaveBeenCalledWith('switchannotationeditorparams', { type: 34, value: true });
    });

    it('should dispatch editorHighlightShowAll with false', () => {
      service.editorHighlightShowAll = false;
      expect(mockPDFViewerApplication.eventBus.dispatch).toHaveBeenCalledWith('switchannotationeditorparams', { type: 34, value: false });
    });

    it('should dispatch editorHighlightThickness', () => {
      service.editorHighlightThickness = 8;
      expect(mockPDFViewerApplication.eventBus.dispatch).toHaveBeenCalledWith('switchannotationeditorparams', { type: 32, value: 8 });
    });

    it('should not throw when PDFViewerApplication is undefined', () => {
      (service as any).PDFViewerApplication = undefined;
      expect(() => { service.editorFontSize = 14; }).not.toThrow();
      expect(() => { service.editorFontColor = '#000'; }).not.toThrow();
      expect(() => { service.editorInkColor = '#000'; }).not.toThrow();
      expect(() => { service.editorInkOpacity = 50; }).not.toThrow();
      expect(() => { service.editorInkThickness = 2; }).not.toThrow();
      expect(() => { service.editorHighlightColor = '#000'; }).not.toThrow();
      expect(() => { service.editorHighlightDefaultColor = '#000'; }).not.toThrow();
      expect(() => { service.editorHighlightShowAll = true; }).not.toThrow();
      expect(() => { service.editorHighlightThickness = 5; }).not.toThrow();
    });
  });

  // #3225 customId round-trip (and #3076 backward-compatibility) for getSerializedAnnotation
  describe('getSerializedAnnotation (#3076 id / #3225 customId)', () => {
    let mockPDFViewerApplication: any;

    const annotations = [
      { annotationType: 3, pageIndex: 0, id: 'pdfjs_internal_editor_0' },
      { annotationType: 15, pageIndex: 0, id: 'pdfjs_internal_editor_1', customId: 'uuid-A' },
      { annotationType: 9, pageIndex: 1, id: 'pdfjs_internal_editor_2', customId: 'uuid-B' },
    ];

    beforeEach(() => {
      mockPDFViewerApplication = {
        pdfViewer: {
          annotationEditorUIManager: { commitOrRemove: jest.fn() },
          getSerializedAnnotations: jest.fn().mockReturnValue(annotations),
        },
      };
      (service as any).PDFViewerApplication = mockPDFViewerApplication;
    });

    it('finds an annotation by its temporary id (#3076 behavior preserved)', () => {
      expect(service.getSerializedAnnotation('pdfjs_internal_editor_1')).toBe(annotations[1]);
    });

    it('finds an annotation by its stable customId (#3225)', () => {
      expect(service.getSerializedAnnotation('uuid-B')).toBe(annotations[2]);
    });

    it('returns null for an unknown identifier', () => {
      expect(service.getSerializedAnnotation('does-not-exist')).toBeNull();
    });

    it('a nullish query never matches an annotation that has no customId (backward-compat guard)', () => {
      expect(service.getSerializedAnnotation(undefined as any)).toBeNull();
    });

    it('returns null when there are no annotations', () => {
      mockPDFViewerApplication.pdfViewer.getSerializedAnnotations.mockReturnValue(null);
      expect(service.getSerializedAnnotation('uuid-A')).toBeNull();
    });
  });

  describe('filteredPageCount (pure logic)', () => {
    it('should handle "from" only', () => {
      expect(service.filteredPageCount(10, { from: 5 })).toBe(6); // pages 5-10
    });

    it('should handle "to" only', () => {
      expect(service.filteredPageCount(10, { to: 3 })).toBe(3); // pages 1-3
    });

    it('should handle single-page range', () => {
      expect(service.filteredPageCount(10, { from: 5, to: 5 })).toBe(1);
    });

    it('should handle included with pages beyond pageCount', () => {
      expect(service.filteredPageCount(5, { included: [1, 3, 5, 7, 9] })).toBe(3); // only 1,3,5 are within range
    });

    it('should handle excluded with pages beyond pageCount', () => {
      expect(service.filteredPageCount(5, { excluded: [2, 4, 8, 10] })).toBe(3); // 5 - 2 excluded within range
    });

    it('should return 0 for impossible range', () => {
      expect(service.filteredPageCount(10, { from: 5, to: 3 })).toBe(0);
    });
  });

  describe('isInPDFPrintRange (pure logic)', () => {
    it('should handle single included page', () => {
      expect(service.isInPDFPrintRange(0, { included: [1] })).toBe(true);
      expect(service.isInPDFPrintRange(1, { included: [1] })).toBe(false);
    });

    it('should handle excluded overriding included', () => {
      // page 3 is in included but also in excluded
      const range: PDFPrintRange = { included: [1, 3, 5], excluded: [3] };
      expect(service.isInPDFPrintRange(0, range)).toBe(true);  // page 1
      expect(service.isInPDFPrintRange(2, range)).toBe(false); // page 3 (excluded wins)
      expect(service.isInPDFPrintRange(4, range)).toBe(true);  // page 5
    });

    it('should handle from boundary equal to page', () => {
      expect(service.isInPDFPrintRange(4, { from: 5 })).toBe(true);  // page 5 === from
      expect(service.isInPDFPrintRange(3, { from: 5 })).toBe(false); // page 4 < from
    });

    it('should handle to boundary equal to page', () => {
      expect(service.isInPDFPrintRange(4, { to: 5 })).toBe(true);  // page 5 === to
      expect(service.isInPDFPrintRange(5, { to: 5 })).toBe(false); // page 6 > to
    });
  });

  /** A stand-in for pdf.js's EventBus, including its `once` bookkeeping. */
  const createFakeEventBus = () => {
    const listeners: Record<string, Array<(event: any) => void>> = {};
    const off = (name: string, listener: (event: any) => void) => {
      listeners[name] = (listeners[name] ?? []).filter((l) => l !== listener && (l as any).original !== listener);
    };
    return {
      listeners,
      dispatch: (name: string) => [...(listeners[name] ?? [])].forEach((listener) => listener({})),
      eventBus: {
        // pdf.js drops a `once` listener as soon as it has been called.
        on: (name: string, listener: (event: any) => void, options?: { once?: boolean }) => {
          const wrapped = options?.once
            ? (event: any) => {
                off(name, wrapped);
                listener(event);
              }
            : listener;
          (wrapped as any).original = listener;
          (listeners[name] ??= []).push(wrapped);
        },
        off,
        dispatch: jest.fn(),
      },
    };
  };

  describe('mergeDocument / extractPages', () => {
    let mockApplication: any;
    let extractPages: jest.Mock;
    let listeners: Record<string, Array<(event: any) => void>>;

    const somePdf = () => new Uint8Array([0x25, 0x50, 0x44, 0x46, 0x2d]); // "%PDF-"

    beforeEach(() => {
      const bus = createFakeEventBus();
      listeners = bus.listeners;
      extractPages = jest.fn().mockResolvedValue(new Uint8Array([1, 2, 3]));
      mockApplication = {
        pagesCount: 4,
        _docFilename: 'example.pdf',
        pdfDocument: { extractPages },
        pdfThumbnailViewer: {
          hasStructuralChanges: jest.fn().mockReturnValue(false),
          getStructuralChanges: jest.fn(),
        },
        eventBus: bus.eventBus,
        // Loading the merged document ends with a "pagesloaded" event, just like in the real viewer.
        open: jest.fn().mockImplementation(async () => {
          bus.dispatch('pagesloaded');
        }),
      };
      (service as any).PDFViewerApplication = mockApplication;
    });

    it('should append the pages of the new document by default', async () => {
      await service.mergeDocument(somePdf());

      const pageInfos = extractPages.mock.calls[0][0];
      expect(pageInfos[0]).toEqual({ document: null });
      // 4 pages, 0-based, "after the last page"
      expect(pageInfos[1].insertAfter).toBe(3);
    });

    it('should insert the new document before the first page when insertAfterPage is 0', async () => {
      await service.mergeDocument(somePdf(), { insertAfterPage: 0 });

      expect(extractPages.mock.calls[0][0][1].insertAfter).toBe(-1);
    });

    it('should translate the 1-based insertAfterPage into pdf.js 0-based indexes', async () => {
      await service.mergeDocument(somePdf(), { insertAfterPage: 3 });

      expect(extractPages.mock.calls[0][0][1].insertAfter).toBe(2);
    });

    it('should clamp insertAfterPage to the end of the document', async () => {
      await service.mergeDocument(somePdf(), { insertAfterPage: 99 });

      expect(extractPages.mock.calls[0][0][1].insertAfter).toBe(3);
    });

    it('should reject a negative or fractional insertAfterPage', async () => {
      await expect(service.mergeDocument(somePdf(), { insertAfterPage: -1 })).rejects.toThrow('insertAfterPage');
      await expect(service.mergeDocument(somePdf(), { insertAfterPage: 1.5 })).rejects.toThrow('insertAfterPage');
      expect(extractPages).not.toHaveBeenCalled();
    });

    it('should convert the 1-based includePages and excludePages to 0-based', async () => {
      await service.mergeDocument(somePdf(), { includePages: [1, [4, 8]], excludePages: [5] });

      expect(extractPages.mock.calls[0][0][1]).toEqual(
        expect.objectContaining({ includePages: [0, [3, 7]], excludePages: [4] })
      );
    });

    it('should pass the password of an encrypted source document', async () => {
      await service.mergeDocument(somePdf(), { password: 'secret' });

      expect(extractPages.mock.calls[0][0][1].password).toBe('secret');
    });

    it('should insert several documents in the given order', async () => {
      await service.mergeDocument([somePdf(), somePdf()], { insertAfterPage: 0 });

      const pageInfos = extractPages.mock.calls[0][0];
      expect(pageInfos).toHaveLength(3);
      expect(pageInfos[1].insertAfter).toBe(-1);
      expect(pageInfos[2].insertAfter).toBe(-1);
    });

    it('should add an image as a synthetic page', async () => {
      const bitmap = {} as ImageBitmap;
      (globalThis as any).createImageBitmap = jest.fn().mockResolvedValue(bitmap);

      await service.mergeDocument(new Blob(['not really a png'], { type: 'image/png' }), { insertAfterPage: 2 });

      expect(extractPages.mock.calls[0][0][1]).toEqual({ image: bitmap, insertAfter: 1 });
    });

    it('should keep pages the user has already reordered, copied or deleted', async () => {
      const pageInfos = [{ document: null, pageIndices: [1, 0, 2] }];
      const copyLevels = new Int32Array([0, 0, 1]);
      mockApplication.pdfThumbnailViewer.hasStructuralChanges.mockReturnValue(true);
      mockApplication.pdfThumbnailViewer.getStructuralChanges.mockReturnValue({ pageInfos, copyLevels });

      await service.mergeDocument(somePdf(), { insertAfterPage: 0 });

      expect(extractPages.mock.calls[0][0][0]).toBe(pageInfos[0]);
      expect(extractPages.mock.calls[0][0]).toHaveLength(2);
      expect(extractPages.mock.calls[0][1]).toBe(copyLevels);
    });

    it('should accept the pending changes of older pdf.js versions, which are a plain array', async () => {
      const structuralChanges = [{ document: null, pageIndices: [1, 0] }];
      mockApplication.pdfThumbnailViewer.hasStructuralChanges.mockReturnValue(true);
      mockApplication.pdfThumbnailViewer.getStructuralChanges.mockReturnValue(structuralChanges);

      await service.mergeDocument(somePdf(), { insertAfterPage: 0 });

      expect(extractPages.mock.calls[0][0][0]).toBe(structuralChanges[0]);
      expect(extractPages.mock.calls[0][1]).toBeNull();
    });

    it('should reload the viewer with the merged document', async () => {
      await service.mergeDocument(somePdf());

      expect(mockApplication.open).toHaveBeenCalledWith({ data: new Uint8Array([1, 2, 3]), filename: 'example.pdf' });
      expect(mockApplication._mergedDocumentNeedsSaving).toBe(true);
    });

    it('should wait until the merged document has been rendered', async () => {
      let rendered = false;
      mockApplication.open.mockImplementation(async () => {
        await Promise.resolve();
        rendered = true;
        listeners['pagesloaded']?.forEach((listener) => listener({}));
      });

      await service.extractPages([{ document: null }]);

      expect(rendered).toBe(true);
      expect(listeners['pagesloaded']).toHaveLength(0); // the listener has been cleaned up
    });

    it('should report a document pdf.js refused to build', async () => {
      extractPages.mockResolvedValue(null);

      await expect(service.extractPages([{ document: null }])).rejects.toThrow("pdf.js couldn't build the document");
      expect(mockApplication.open).not.toHaveBeenCalled();
    });

    it('should stop waiting when the merged document fails to load', async () => {
      mockApplication.open.mockRejectedValue(new Error('Invalid PDF structure'));

      await expect(service.extractPages([{ document: null }])).rejects.toThrow('Invalid PDF structure');
      expect(listeners['pagesloaded']).toHaveLength(0);
    });

    it('should complain when the viewer has not been initialized', async () => {
      (service as any).PDFViewerApplication = undefined;

      await expect(service.mergeDocument(somePdf())).rejects.toThrow('not been initialized');
      await expect(service.extractPages([{ document: null }])).rejects.toThrow('not been initialized');
    });

    it('should complain when the PDF engine is too old', async () => {
      mockApplication.pdfDocument = {};

      await expect(service.extractPages([{ document: null }])).rejects.toThrow('pdf.js 6.0 or newer');
    });
  });

  describe('getFormData', () => {
    const widgets = [
      { id: '1R', subtype: 'Widget', fieldName: 'name', fieldValue: 'from the file', rect: [0, 0, 10, 10] },
      { id: '2R', subtype: 'Widget', fieldName: 'untouched', fieldValue: 'still the original', rect: [0, 0, 10, 10] },
      { id: '3R', subtype: 'Widget', fieldName: 'agree', checkBox: true, exportValue: 'Yes', fieldValue: 'Yes', rect: [0, 0, 10, 10] },
      { id: '4R', subtype: 'Widget', fieldName: 'level', radioButton: true, buttonValue: 'B', fieldValue: 'A', rect: [0, 0, 10, 10] },
      { id: '5R', subtype: 'Link', rect: [0, 0, 10, 10] },
    ];
    const edited: Record<string, { value: unknown }> = { '1R': { value: 'typed by the user' }, '4R': { value: true } };

    beforeEach(() => {
      (service as any).PDFViewerApplication = {
        pdfDocument: {
          numPages: 1,
          getPage: jest.fn().mockResolvedValue({
            getAnnotations: jest.fn().mockResolvedValue(widgets),
            getViewport: () => ({ transform: [1, 0, 0, 1, 0, 0] }),
          }),
          annotationStorage: { getRawValue: (id: string) => edited[id] },
        },
      };
    });

    const valueOf = (fields: Array<any>, name: string) => fields.find((f) => f.fieldAnnotation.fieldName === name).fieldAnnotation.value;

    it('should report the values the user has entered', async () => {
      const fields = await service.getFormData();
      expect(fields).toHaveLength(4);
      expect(valueOf(fields, 'name')).toBe('typed by the user');
      expect(valueOf(fields, 'level')).toBe(true);
    });

    it('should report the value in the file for fields nobody has changed', async () => {
      const fields = await service.getFormData();
      expect(valueOf(fields, 'untouched')).toBe('still the original');
      expect(valueOf(fields, 'agree')).toBe(true);
    });

    it('should not add current values when asked for the original form only', async () => {
      const fields: Array<any> = await service.getFormData(false);
      expect(valueOf(fields, 'name')).toBeUndefined();
      expect(fields.find((f) => f.fieldAnnotation.fieldName === 'name').fieldAnnotation.fieldValue).toBe('from the file');
    });

    // #2943 after deleting a page in the sidebar, getPage() rejects the page numbers beyond the pages the user sees
    it('should read only the pages the user sees after pages have been deleted', async () => {
      const pdfDocument = (service as any).PDFViewerApplication.pdfDocument;
      pdfDocument.numPages = 10;
      pdfDocument.pagesMapper = { pagesNumber: 9 };
      pdfDocument.getPage.mockImplementation(async (n: number) => {
        if (n > 9) {
          throw new Error('Invalid page request.');
        }
        return { getAnnotations: async () => widgets.slice(0, 1), getViewport: () => ({ transform: [1, 0, 0, 1, 0, 0] }) };
      });

      const fields = await service.getFormData();

      expect(fields).toHaveLength(9);
      expect(pdfDocument.getPage).toHaveBeenCalledTimes(9);
    });
  });

  describe('deletePages', () => {
    let mockApplication: any;
    let extractPages: jest.Mock;
    let mapperExtractPages: jest.Mock;

    beforeEach(() => {
      const bus = createFakeEventBus();
      extractPages = jest.fn().mockResolvedValue(new Uint8Array([1, 2, 3]));
      mapperExtractPages = jest.fn().mockReturnValue({ pageInfos: [{ document: null, includePages: [], pageIndices: [] }], copyLevels: null });
      mockApplication = {
        pagesCount: 6,
        _docFilename: 'example.pdf',
        pdfDocument: { extractPages, pagesMapper: { extractPages: mapperExtractPages } },
        eventBus: bus.eventBus,
        open: jest.fn().mockImplementation(async () => {
          bus.dispatch('pagesloaded');
        }),
      };
      (service as any).PDFViewerApplication = mockApplication;
    });

    it('should keep every page except the deleted one', async () => {
      await service.deletePages(3);

      expect(mapperExtractPages).toHaveBeenCalledWith([1, 2, 4, 5, 6]);
    });

    it('should accept page numbers and ranges', async () => {
      await service.deletePages([1, [4, 6]]);

      expect(mapperExtractPages).toHaveBeenCalledWith([2, 3]);
    });

    it('should ignore pages listed twice', async () => {
      await service.deletePages([2, 2, [2, 3]]);

      expect(mapperExtractPages).toHaveBeenCalledWith([1, 4, 5, 6]);
    });

    it('should rebuild the document from what the page mapper describes', async () => {
      const pageInfos = [{ document: null, includePages: [0, 0], pageIndices: [0, 1] }];
      const copyLevels = new Int32Array([0, 1]);
      mapperExtractPages.mockReturnValue({ pageInfos, copyLevels });

      await service.deletePages(2);

      expect(extractPages).toHaveBeenCalledWith(pageInfos, copyLevels);
    });

    it('should count the pages as the user sees them after deleting or copying pages in the sidebar', async () => {
      mockApplication.pdfDocument.pagesMapper.pagesNumber = 4;

      expect(service.getPageCount()).toBe(4);
      await service.deletePages(4);
      expect(mapperExtractPages).toHaveBeenCalledWith([1, 2, 3]);
      await expect(service.deletePages(5)).rejects.toThrow('not a valid page number');
    });

    it('should fall back to the page count of the file if pdf.js has no page mapper', () => {
      delete mockApplication.pdfDocument.pagesMapper;

      expect(service.getPageCount()).toBe(6);
    });

    it('should accept the page mapping of older pdf.js versions, which is a plain array', async () => {
      const pageInfos = [{ document: null, includePages: [0], pageIndices: [0] }];
      mapperExtractPages.mockReturnValue(pageInfos);

      await service.deletePages(2);

      expect(extractPages).toHaveBeenCalledWith(pageInfos, null);
    });

    it('should refuse to delete pages that do not exist', async () => {
      await expect(service.deletePages(7)).rejects.toThrow('not a valid page number');
      await expect(service.deletePages(0)).rejects.toThrow('not a valid page number');
      await expect(service.deletePages([[4, 2]])).rejects.toThrow('not a valid page number');
      expect(extractPages).not.toHaveBeenCalled();
    });

    it('should refuse to delete every page', async () => {
      await expect(service.deletePages([[1, 6]])).rejects.toThrow('at least one page');
      expect(extractPages).not.toHaveBeenCalled();
    });

    it('should do nothing when the list of pages is empty', async () => {
      await service.deletePages([]);

      expect(extractPages).not.toHaveBeenCalled();
    });

    it('should complain when the viewer has not been initialized', async () => {
      (service as any).PDFViewerApplication = undefined;

      await expect(service.deletePages(1)).rejects.toThrow('not been initialized');
    });

    it('should complain when the PDF engine is too old', async () => {
      delete mockApplication.pdfDocument.pagesMapper;

      await expect(service.deletePages(1)).rejects.toThrow('pdf.js 6.0 or newer');
    });
  });

  describe('movePage', () => {
    let movePage: jest.Mock;
    let errorSpy: jest.SpyInstance;
    const originalSetting = pdfDefaultOptions.enablePageReordering;

    beforeEach(() => {
      movePage = jest.fn();
      (service as any).PDFViewerApplication = { movePage, pagesCount: 5 };
      errorSpy = jest.spyOn(console, 'error').mockImplementation(() => {});
    });

    afterEach(() => {
      pdfDefaultOptions.enablePageReordering = originalSetting;
      errorSpy.mockRestore();
    });

    it('should refuse to move pages if page reordering is disabled', () => {
      pdfDefaultOptions.enablePageReordering = false;

      service.movePage(1, 3);

      expect(movePage).not.toHaveBeenCalled();
      expect(errorSpy).toHaveBeenCalledWith(expect.stringContaining('Page reordering is not enabled'));
    });

    it('should move the page if pdfDefaultOptions.enablePageReordering is true', () => {
      // regression: the check used to read globalThis.pdfDefaultOptions, which is never set
      expect((globalThis as any).pdfDefaultOptions).toBeUndefined();
      pdfDefaultOptions.enablePageReordering = true;

      service.movePage(1, 3);

      expect(movePage).toHaveBeenCalledWith(1, 3);
      expect(errorSpy).not.toHaveBeenCalled();
    });

    it('should reject page numbers outside the document', () => {
      pdfDefaultOptions.enablePageReordering = true;

      service.movePage(0, 3);
      service.movePage(1, 6);

      expect(movePage).not.toHaveBeenCalled();
      expect(errorSpy).toHaveBeenCalledTimes(2);
    });

    it('should do nothing if source and target are the same page', () => {
      pdfDefaultOptions.enablePageReordering = true;

      service.movePage(2, 2);

      expect(movePage).not.toHaveBeenCalled();
      expect(errorSpy).not.toHaveBeenCalled();
    });

    it('should reject fractional page numbers, which would corrupt the page order', () => {
      pdfDefaultOptions.enablePageReordering = true;

      service.movePage(1.5, 3);
      service.movePage(1, 2.5);

      expect(movePage).not.toHaveBeenCalled();
      expect(errorSpy).toHaveBeenCalledTimes(2);
    });

    // #3306 two viewers on a page: each has its own [enablePageReordering]
    describe("follows this viewer's [enablePageReordering], not the default of all viewers", () => {
      // the pool pairs every PDFViewerApplication with the options of its viewer
      const viewerSetting = (enabled: boolean) => {
        const PDFViewerApplicationOptions = { get: (name: string) => (name === 'enablePageReordering' ? enabled : undefined) };
        (globalThis as any).ngxPdfJsModules = {
          copies: [{ path: 'viewer.mjs', inUse: true, copy: { PDFViewerApplication: (service as any).PDFViewerApplication, PDFViewerApplicationOptions } }],
          queue: Promise.resolve(),
        };
      };
      afterEach(() => delete (globalThis as any).ngxPdfJsModules);

      it('refuses when this viewer disabled it, although the default enables it', () => {
        pdfDefaultOptions.enablePageReordering = true;
        viewerSetting(false);

        service.movePage(1, 3);

        expect(movePage).not.toHaveBeenCalled();
        expect(errorSpy).toHaveBeenCalledWith(expect.stringContaining('Page reordering is not enabled'));
      });

      it('moves when this viewer enabled it, although the default disables it', () => {
        pdfDefaultOptions.enablePageReordering = false;
        viewerSetting(true);

        service.movePage(1, 3);

        expect(movePage).toHaveBeenCalledWith(1, 3);
      });
    });
  });
});