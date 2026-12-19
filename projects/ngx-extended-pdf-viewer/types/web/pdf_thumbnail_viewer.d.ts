export type PDFDocumentProxy = import("../src/display/api").PDFDocumentProxy;
export type PDFPageProxy = import("../src/display/api").PDFPageProxy;
export type EventBus = import("./event_utils").EventBus;
export type L10n = import("./l10n.js").L10n;
export type PDFRenderingQueue = import("./pdf_rendering_queue").PDFRenderingQueue;
export type PDFLinkService = import("./pdf_link_service.js").PDFLinkService;
export type PDFThumbnailViewerOptions = {
    /**
     * - The container for the thumbnail
     * elements.
     */
    container: HTMLDivElement;
    /**
     * - The application event bus.
     */
    eventBus: EventBus;
    /**
     * - The navigation/linking service.
     */
    linkService: PDFLinkService;
    /**
     * - The rendering queue object.
     */
    renderingQueue: PDFRenderingQueue;
    /**
     * - The localization service.
     */
    l10n: L10n;
    /**
     * - The maximum supported canvas size in
     * total pixels, i.e. width * height. Use `-1` for no limit.
     * The default value is 4096 * 8192 (32 mega-pixels).
     */
    maxCanvasPixels?: number | undefined;
    /**
     * - The maximum supported canvas dimension,
     * in either width or height. Use `-1` for no limit.
     * The default value is 32767.
     */
    maxCanvasDim?: number | undefined;
    /**
     * - Overwrites background and foreground colors
     * with user defined ones in order to improve readability in high contrast
     * mode.
     */
    pageColors?: object | undefined;
    /**
     * - The AbortSignal for the window
     * events.
     */
    abortSignal?: AbortSignal | undefined;
    /**
     * - Enables the "new" badge for the split
     * and merge features.
     */
    enableNewBadge?: boolean | undefined;
    /**
     * - Enables the merge feature.
     * The default value is `false`. (#3141 modified by ngx-extended-pdf-viewer)
     */
    enableMerge?: boolean | undefined;
    /**
     * - Enables split and merge features.
     * The default value is `false`.
     */
    enableSplitMerge?: boolean | undefined;
    /**
     * - The status bar elements to manage the status
     * label and action when editing pages.
     */
    statusBar?: object | undefined;
    /**
     * - The undo bar elements to manage the undo
     * action.
     */
    undoBar?: object | undefined;
    /**
     * - The menu elements to manage saving edited
     * PDF.
     */
    manageMenu?: object | undefined;
    /**
     * - The waiting bar elements shown during
     * long-running operations.
     */
    waitingBar?: object | undefined;
    /**
     * - The file picker and button used to
     * add one or more PDF files to merge with the current one.
     */
    addFileComponent?: object | undefined;
};
/**
 * @typedef {object} PDFThumbnailViewerOptions
 * @property {HTMLDivElement} container - The container for the thumbnail
 *   elements.
 * @property {EventBus} eventBus - The application event bus.
 * @property {PDFLinkService} linkService - The navigation/linking service.
 * @property {PDFRenderingQueue} renderingQueue - The rendering queue object.
 * @property {L10n} l10n - The localization service.
 * @property {number} [maxCanvasPixels] - The maximum supported canvas size in
 *   total pixels, i.e. width * height. Use `-1` for no limit.
 *   The default value is 4096 * 8192 (32 mega-pixels).
 * @property {number} [maxCanvasDim] - The maximum supported canvas dimension,
 *   in either width or height. Use `-1` for no limit.
 *   The default value is 32767.
 * @property {object} [pageColors] - Overwrites background and foreground colors
 *   with user defined ones in order to improve readability in high contrast
 *   mode.
 * @property {AbortSignal} [abortSignal] - The AbortSignal for the window
 *   events.
 * @property {boolean} [enableNewBadge] - Enables the "new" badge for the split
 *   and merge features.
 * @property {boolean} [enableMerge] - Enables the merge feature.
 *   The default value is `false`. (#3141 modified by ngx-extended-pdf-viewer)
 * @property {boolean} [enableSplitMerge] - Enables split and merge features.
 *   The default value is `false`.
 * @property {object} [statusBar] - The status bar elements to manage the status
 *   label and action when editing pages.
 * @property {object} [undoBar] - The undo bar elements to manage the undo
 *   action.
 * @property {object} [manageMenu] - The menu elements to manage saving edited
 *   PDF.
 * @property {object} [waitingBar] - The waiting bar elements shown during
 *   long-running operations.
 * @property {object} [addFileComponent] - The file picker and button used to
 *   add one or more PDF files to merge with the current one.
 */
/**
 * Viewer control to display thumbnails for pages in a PDF document.
 */
export class PDFThumbnailViewer {
    static #draggingScaleFactor: number;
    static #getScaleFactor(image: any): number;
    static #fitImageDimensions(width: any, height: any, { minSide, maxSide }: {
        minSide?: number | undefined;
        maxSide: any;
    }): {
        width: any;
        height: any;
    };
    static #fileToImageBitmap(file: any): Promise<ImageBitmap>;
    /**
     * @param {PDFThumbnailViewerOptions} options
     */
    constructor({ container, eventBus, linkService, renderingQueue, l10n, maxCanvasPixels, maxCanvasDim, pageColors, abortSignal, enableMerge, enableSplitMerge, enablePageReordering, enableNewBadge, statusBar, undoBar, waitingBar, manageMenu, addFileComponent, }: PDFThumbnailViewerOptions);
    scrollableContainer: HTMLElement | null;
    container: HTMLDivElement;
    eventBus: import("./event_utils").EventBus;
    linkService: import("./pdf_link_service.js").PDFLinkService;
    renderingQueue: import("./pdf_rendering_queue").PDFRenderingQueue;
    maxCanvasPixels: number | undefined;
    maxCanvasDim: number | undefined;
    pageColors: object | null;
    _manageMenu: Menu | undefined;
    scroll: {
        right: boolean;
        down: boolean;
        lastX: any;
        lastY: any;
    };
    getThumbnail(index: any): any;
    _currentPageNumber: any;
    scrollThumbnailIntoView(pageNumber: any): void;
    set pagesRotation(rotation: any);
    get pagesRotation(): any;
    _pagesRotation: any;
    /**
     * Moves a page as dragging its thumbnail does (see #onStopDragging), so
     * PDFViewerApplication.movePage() and the sidebar edit the same PagesMapper.
     * @param {number} fromPageNumber - 1-based, as the user sees the pages.
     * @param {number} toPageNumber - 1-based position after the move.
     * @returns {boolean} false if the thumbnails haven't been created yet: then
     *   the caller edits the PagesMapper itself.
     */
    movePage(fromPageNumber: number, toPageNumber: number): boolean;
    cleanup(): void;
    _thumbnails: any[] | undefined;
    _pageLabels: any[] | null | undefined;
    /**
     * @param {PDFDocumentProxy} pdfDocument
     */
    setDocument(pdfDocument: PDFDocumentProxy): void;
    initialized: boolean | undefined;
    pdfDocument: import("../src/display/api").PDFDocumentProxy | undefined;
    /**
     * @param {Array|null} labels
     */
    setPageLabels(labels: any[] | null): void;
    forceRendering(): boolean;
    hasStructuralChanges(): any;
    getStructuralChanges(): any;
    stopRendering(): void;
    #private;
}
import { Menu } from "./menu.js";
