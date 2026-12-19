export type PDFPageProxy = import("./api").PDFPageProxy;
export type PageViewport = import("./page_viewport").PageViewport;
export type OptionalContentConfig = any;
export type TextAccessibilityManager = import("../../web/text_accessibility.js").TextAccessibilityManager;
export type AnnotationEditorUIManager = any;
export type StructTreeLayerBuilder = import("../../web/struct_tree_layer_builder.js").StructTreeLayerBuilder;
export type CommentManager = import("../../web/comment_manager.js").CommentManager;
export type PDFLinkService = import("../../web/pdf_link_service.js").PDFLinkService;
export type BaseDownloadManager = import("../../web/base_download_manager.js").BaseDownloadManager;
export type AnnotationElementParameters = {
    data: object;
    layer: HTMLDivElement;
    linkService: PDFLinkService;
    downloadManager?: import("../../web/base_download_manager.js").BaseDownloadManager | undefined;
    annotationStorage?: AnnotationStorage | undefined;
    /**
     * - Path for image resources, mainly
     * for annotation icons. Include trailing slash.
     */
    imageResourcesPath?: string | undefined;
    renderForms: boolean;
    enableScripting?: boolean | undefined;
    hasJSActions?: boolean | undefined;
    fieldObjects?: Map<any, any> | undefined;
};
export type AnnotationLayerParameters = {
    viewport: PageViewport;
    div: HTMLDivElement;
    annotations: any[];
    page: PDFPageProxy;
    linkService: PDFLinkService;
    downloadManager?: import("../../web/base_download_manager.js").BaseDownloadManager | undefined;
    annotationStorage?: AnnotationStorage | undefined;
    /**
     * - Path for image resources, mainly
     * for annotation icons. Include trailing slash.
     */
    imageResourcesPath?: string | undefined;
    renderForms: boolean;
    /**
     * - Allow editing existing
     * annotations. The default value is `true`.
     */
    enableAnnotationEditing?: boolean | undefined;
    /**
     * - Enable embedded script execution.
     */
    enableScripting?: boolean | undefined;
    /**
     * - Some fields have JS actions.
     * The default value is `false`.
     */
    hasJSActions?: boolean | undefined;
    fieldObjects?: Map<string, object[]> | null | undefined;
    annotationCanvasMap?: Map<string, HTMLCanvasElement> | undefined;
    accessibilityManager?: import("../../web/text_accessibility.js").TextAccessibilityManager | undefined;
    annotationEditorUIManager?: AnnotationEditorUIManager;
    structTreeLayer?: import("../../web/struct_tree_layer_builder.js").StructTreeLayerBuilder | undefined;
    optionalContentConfig?: OptionalContentConfig;
};
/**
 * @typedef {object} AnnotationLayerParameters
 * @property {PageViewport} viewport
 * @property {HTMLDivElement} div
 * @property {Array} annotations
 * @property {PDFPageProxy} page
 * @property {PDFLinkService} linkService
 * @property {BaseDownloadManager} [downloadManager]
 * @property {AnnotationStorage} [annotationStorage]
 * @property {string} [imageResourcesPath] - Path for image resources, mainly
 *   for annotation icons. Include trailing slash.
 * @property {boolean} renderForms
 * @property {boolean} [enableAnnotationEditing] - Allow editing existing
 *   annotations. The default value is `true`.
 * @property {boolean} [enableScripting] - Enable embedded script execution.
 * @property {boolean} [hasJSActions] - Some fields have JS actions.
 *   The default value is `false`.
 * @property {Map<string, Array<object>> | null} [fieldObjects]
 * @property {Map<string, HTMLCanvasElement>} [annotationCanvasMap]
 * @property {TextAccessibilityManager} [accessibilityManager]
 * @property {AnnotationEditorUIManager} [annotationEditorUIManager]
 * @property {StructTreeLayerBuilder} [structTreeLayer]
 * @property {OptionalContentConfig} [optionalContentConfig]
 */
/**
 * Manage the layer containing all the annotations.
 */
export class AnnotationLayer {
    /**
     * @private
     */
    private static get _defaultBorderStyle();
    constructor({ div, accessibilityManager, annotationCanvasMap, annotationEditorUIManager, page, viewport, structTreeLayer, commentManager, linkService, annotationStorage, }: {
        div: any;
        accessibilityManager: any;
        annotationCanvasMap: any;
        annotationEditorUIManager: any;
        page: any;
        viewport: any;
        structTreeLayer: any;
        commentManager: any;
        linkService: any;
        annotationStorage: any;
    });
    zIndex: number;
    div: any;
    page: any;
    viewport: any;
    _annotationEditorUIManager: any;
    _commentManager: any;
    popupShow: any[] | undefined;
    /**
     * Get the average color the page shows in an area. The result is approximate,
     * because it's read from a scaled-down copy of the page: reading the pixels
     * just once is much faster than doing it for every field.
     * @param {Array<number>} rect - in PDF coordinates.
     * @returns {Array<number> | null} `null` if the color is unknown.
     */
    getPageColor(rect: Array<number>): Array<number> | null;
    hasEditableAnnotations(): boolean;
    /**
     * Render a new annotation layer with all annotation elements.
     * @param {AnnotationLayerParameters} params
     * @memberof AnnotationLayer
     */
    render(params: AnnotationLayerParameters): Promise<void>;
    /**
     * Add link annotations to the annotation layer.
     * @param {Array<object>} annotations
     */
    addLinkAnnotations(annotations: Array<object>): Promise<void>;
    /**
     * Update the annotation elements on existing annotation layer.
     * @param {AnnotationLayerParameters} viewport
     * @memberof AnnotationLayer
     */
    update({ viewport, optionalContentConfig }: AnnotationLayerParameters): void;
    destroy(): void;
    refreshCanvases(): void;
    getEditableAnnotations(): MapIterator<any>;
    getEditableAnnotation(id: any): any;
    addFakeAnnotation(editor: any): EditorAnnotationElement;
    removeAnnotation(id: any): void;
    updateFakeAnnotations(editors: any): void;
    togglePointerEvents(enabled?: boolean): void;
    #private;
}
export class FreeTextAnnotationElement extends AnnotationElement {
    constructor(parameters: any);
    textContent: any;
    textPosition: any;
    annotationEditorType: number;
    render(): HTMLElement | undefined;
}
export class HighlightAnnotationElement extends AnnotationElement {
    constructor(parameters: any);
    annotationEditorType: number;
    render(): HTMLElement | undefined;
}
export class InkAnnotationElement extends AnnotationElement {
    constructor(parameters: any);
    containerClassName: string;
    svgElementName: string;
    annotationEditorType: number;
    render(): HTMLElement | undefined;
    getElementsToTriggerPopup(): any[];
    #private;
}
export class StampAnnotationElement extends AnnotationElement {
    constructor(parameters: any);
    annotationEditorType: number;
    render(): HTMLElement | undefined;
}
import { AnnotationStorage } from "./annotation_storage.js";
declare class EditorAnnotationElement extends AnnotationElement {
    constructor(parameters: any);
    editor: any;
    render(): HTMLElement | undefined;
    createOrUpdatePopup(): void;
    remove(): void;
}
declare class AnnotationElement {
    static _hasPopupData({ contentsObj, richText }: {
        contentsObj: any;
        richText: any;
    }): boolean;
    static get _svgFactory(): any;
    constructor(parameters: any, { isRenderable, ignoreBorder, createQuadrilaterals, }?: {
        isRenderable?: boolean | undefined;
        ignoreBorder?: boolean | undefined;
        createQuadrilaterals?: boolean | undefined;
    });
    get _ngxForms(): any;
    get _ngxViewerRoot(): any;
    isRenderable: boolean;
    data: any;
    layer: any;
    linkService: any;
    downloadManager: any;
    imageResourcesPath: any;
    renderForms: any;
    annotationStorage: any;
    enableComment: any;
    enableAnnotationEditing: boolean;
    enableScripting: any;
    hasJSActions: any;
    _fieldObjects: any;
    parent: any;
    hasOwnCommentButton: boolean;
    contentElement: HTMLElement | undefined;
    container: HTMLElement | undefined;
    get _isEditable(): any;
    get hasPopupData(): any;
    get commentData(): any;
    get hasCommentButton(): any;
    get commentButtonPosition(): any;
    _normalizePoint(point: any): any;
    set commentText(text: any);
    get commentText(): any;
    removePopup(): void;
    popup: any;
    updateEdited(params: any): void;
    resetEdited(): void;
    /**
     * Create an empty container for the annotation's HTML element.
     * @private
     * @param {boolean} ignoreBorder
     * @memberof AnnotationElement
     * @returns {HTMLElement} A section element.
     */
    private _createContainer;
    setRotation(angle: any, container?: HTMLElement | undefined): void;
    get _commonActions(): any;
    /**
     * Dispatch in the sandbox an event triggered by a DOM event.
     * @param {object} detail
     * @param {Event} event
     */
    _dispatchDOMEventInSandbox(detail: object, event: Event): void;
    /**
     * Whether a DOM event can trigger an action with an effect outside of the
     * document: printing, saving, downloading or navigating.
     * @param {Event} event
     * @returns {boolean}
     */
    _isUserActivation(event: Event): boolean;
    /**
     * Notify the viewer of a possible layout change from a sandbox update.
     */
    _notifyLayoutChange(): void;
    /**
     * Apply the properties set by a script, reporting a possible layout change
     * for the ones not in STATIC_SANDBOX_PROPERTIES.
     * @param {object} actions - The actions specific to the element.
     * @param {object} jsEvent - The event, with the properties in its detail.
     */
    _dispatchEventFromSandbox(actions: object, jsEvent: object): void;
    _setDefaultPropertiesFromJS(element: any): void;
    /**
     * Create quadrilaterals from the annotation's quadpoints.
     * @private
     * @memberof AnnotationElement
     */
    private _createQuadrilaterals;
    /**
     * Create a popup for the annotation's HTML element. This is used for
     * annotations that do not have a Popup entry in the dictionary, but
     * are of a type that works with popups (such as Highlight annotations).
     * @param {object} [popupData] - The data for the popup, if any.
     * @private
     * @memberof AnnotationElement
     */
    private _createPopup;
    get hasPopupElement(): boolean;
    get extraPopupElement(): null;
    /**
     * Render the annotation's HTML element(s).
     * @public
     * @memberof AnnotationElement
     */
    public render(): void;
    /**
     * @private
     * @returns {Array}
     */
    private _getElementsByName;
    show(): void;
    hide(): void;
    /**
     * Get the HTML element(s) which can trigger a popup when clicked or hovered.
     * @public
     * @memberof AnnotationElement
     * @returns {Array<HTMLElement>|HTMLElement} An array of elements or an
     *          element.
     */
    public getElementsToTriggerPopup(): Array<HTMLElement> | HTMLElement;
    addHighlightArea(): void;
    _editOnDoubleClick(): void;
    updateOC(optionalContentConfig: any): void;
    get width(): number;
    get height(): number;
    _setBackgroundColor(element: any): void;
    /**
     * Checkboxes and radio buttons are drawn by CSS, using `currentColor`. Take
     * the colors from the PDF, so they don't depend on the color scheme of the
     * operating system, and make sure the mark stands out from what's behind it.
     * @param {HTMLElement} element
     */
    _setMarkColors(element: HTMLElement): void;
    #private;
}
export {};
