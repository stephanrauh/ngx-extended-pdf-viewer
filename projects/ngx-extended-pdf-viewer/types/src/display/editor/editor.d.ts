export type AnnotationEditorLayer = import("./annotation_editor_layer.js").AnnotationEditorLayer;
export type AnnotationEditorParameters = {
    /**
     * - the global manager
     */
    uiManager: AnnotationEditorUIManager;
    /**
     * - the layer containing this editor
     */
    parent: AnnotationEditorLayer;
    /**
     * - editor id
     */
    id: string;
    /**
     * - x-coordinate
     */
    x: number;
    /**
     * - y-coordinate
     */
    y: number;
};
/**
 * @typedef {object} AnnotationEditorParameters
 * @property {AnnotationEditorUIManager} uiManager - the global manager
 * @property {AnnotationEditorLayer} parent - the layer containing this editor
 * @property {string} id - editor id
 * @property {number} x - x-coordinate
 * @property {number} y - y-coordinate
 */
/**
 * Base class for editors.
 */
export class AnnotationEditor {
    static _l10n: null;
    static _l10nAlert: null;
    static _l10nResizer: null;
    static _borderLineWidth: number;
    static _colorManager: ColorManager;
    static _zIndex: number;
    static _telemetryTimeout: number;
    static get _resizerKeyboardManager(): any;
    static get isDrawer(): boolean;
    static get _defaultLineColor(): any;
    static deleteAnnotationElement(editor: any): void;
    /**
     * #3320 modified by ngx-extended-pdf-viewer
     * The editor classes outlive the viewer. When the viewer whose event bus
     * they use is destroyed, forget it and its l10n, so it can be garbage
     * collected. AnnotationEditorLayer sets them again for the next viewer.
     * @param {EventBus} eventBus - the event bus of the destroyed viewer
     */
    static _ngxReleaseViewer(eventBus: EventBus): void;
    /**
     * Initialize the l10n stuff for this type of editor.
     * @param {object} l10n
     */
    static initialize(l10n: object, _uiManager: any): void;
    /**
     * Update the default parameters for this type of editor.
     * @param {number} _type
     * @param {*} _value
     */
    static updateDefaultParams(_type: number, _value: any): void;
    /**
     * Get the default properties to set in the UI for this type of editor.
     * @returns {Array}
     */
    static get defaultPropertiesToUpdate(): any[];
    /**
     * Check if this kind of editor is able to handle the given mime type for
     * pasting.
     * @param {string} mime
     * @returns {boolean}
     */
    static isHandlingMimeForPasting(mime: string): boolean;
    /**
     * Extract the data from the clipboard item and delegate the creation of the
     * editor to the parent.
     * @param {DataTransferItem} item
     * @param {AnnotationEditorLayer} parent
     */
    static paste(item: DataTransferItem, parent: AnnotationEditorLayer): void;
    static _rotatePoint(x: any, y: any, angle: any): any[];
    static _round(x: any): number;
    /**
     * Deserialize the editor.
     * The result of the deserialization is a new editor.
     * @param {object} data
     * @param {AnnotationEditorLayer} parent
     * @param {AnnotationEditorUIManager} uiManager
     * @returns {Promise<AnnotationEditor | null>}
     */
    static deserialize(data: object, parent: AnnotationEditorLayer, uiManager: AnnotationEditorUIManager): Promise<AnnotationEditor | null>;
    static get MIN_SIZE(): number;
    static canCreateNewEmptyEditor(): boolean;
    /**
     * @param {AnnotationEditorParameters} parameters
     */
    constructor(parameters: AnnotationEditorParameters);
    isSelected: boolean;
    _isCopy: boolean;
    _editToolbar: null;
    _erasable: boolean;
    _initialOptions: any;
    _initialData: null;
    _isVisible: boolean;
    _uiManager: null;
    _focusEventsAllowed: boolean;
    doNotMove: boolean;
    customId: null;
    parent: import("./annotation_editor_layer.js").AnnotationEditorLayer;
    id: string;
    width: any;
    height: any;
    pageIndex: number;
    name: any;
    div: HTMLDivElement | null;
    annotationElementId: any;
    _willKeepAspectRatio: boolean;
    _structTreeParentId: any;
    creationDate: any;
    modificationDate: any;
    canAddComment: boolean;
    rotation: number;
    pageRotation: number;
    pageDimensions: any[];
    pageTranslation: any[];
    x: number;
    y: number;
    isAttachedToDOM: boolean;
    deleted: boolean;
    eventBus: any;
    updatePageIndex(newPageIndex: any): void;
    get editorType(): any;
    get mode(): any;
    get erasable(): boolean;
    /**
     * Get the properties to update in the UI for this editor.
     * @returns {Array}
     */
    get propertiesToUpdate(): any[];
    set _isDraggable(value: boolean);
    get _isDraggable(): boolean;
    get uid(): any;
    /**
     * @returns {boolean} true if the editor handles the Enter key itself.
     */
    get isEnterHandled(): boolean;
    center(): void;
    /**
     * Add some commands into the CommandManager (undo/redo stuff).
     * @param {object} params
     */
    addCommands(params: object): void;
    get currentLayer(): any;
    /**
     * This editor will be behind the others.
     */
    setInBackground(): void;
    /**
     * This editor will be in the foreground.
     */
    setInForeground(): void;
    setParent(parent: any): void;
    /**
     * @returns {boolean} Whether the editor can rotate to stay upright.
     */
    get _canChangeRotation(): boolean;
    get _positionRotation(): number;
    _positionRotationOnPage(pageRotation: any): number;
    canFitOnPage(parent: any): boolean;
    _setRotation(rotation: any): void;
    /**
     * onfocus callback.
     */
    focusin(event: any): void;
    /**
     * onblur callback.
     * @param {FocusEvent} event
     */
    focusout(event: FocusEvent): void;
    commitOrRemove(): void;
    /**
     * Commit the data contained in this editor.
     */
    commit(): void;
    addToAnnotationStorage(): void;
    /**
     * Set the editor position within its parent.
     * @param {number} x
     * @param {number} y
     * @param {number} tx - x-translation in screen coordinates.
     * @param {number} ty - y-translation in screen coordinates.
     */
    setAt(x: number, y: number, tx: number, ty: number): void;
    _moveAfterPaste(baseX: any, baseY: any): void;
    /**
     * Translate the editor position within its parent.
     * @param {number} x - x-translation in screen coordinates.
     * @param {number} y - y-translation in screen coordinates.
     */
    translate(x: number, y: number): void;
    /**
     * Start an erase session: snapshot the editor geometry once so that the
     * hit tests done on every pointer move stay cheap.
     * @param {DOMRect} layerRect - Bounding rect of the annotation editor layer.
     * @returns {Array<number>|null} The editor bbox in layer pixels
     *   ([left, top, right, bottom]), or null when nothing can be erased.
     */
    startErase(layerRect: DOMRect): Array<number> | null;
    /**
     * Erase everything swept by the eraser circle moving from (prevX, prevY)
     * to (x, y). All values are in layer pixels.
     * @param {number} x
     * @param {number} y
     * @param {number} radius
     * @param {number} [prevX]
     * @param {number} [prevY]
     */
    erase(x: number, y: number, radius: number, prevX?: number, prevY?: number): void;
    /**
     * Update the rendering after one or more erase calls.
     * Called at most once per animation frame.
     */
    renderErase(): void;
    /**
     * Call once the erasing session is done.
     * @returns {{cmd?: Function, undo?: Function}} The commands to (re)do and
     *   undo the erasing, or an empty object when nothing was erased.
     */
    endErase(): {
        cmd?: Function;
        undo?: Function;
    };
    /**
     * Translate the editor position within its page and adjust the scroll
     * in order to have the editor in the view.
     * @param {number} x - x-translation in page coordinates.
     * @param {number} y - y-translation in page coordinates.
     */
    translateInPage(x: number, y: number): void;
    translationDone(): void;
    /**
     * Drag the editor by a delta in screen coordinates.
     * @param {number} tx
     * @param {number} ty
     */
    drag(tx: number, ty: number): void;
    /**
     * Called when the editor is being translated.
     */
    _onTranslating(): void;
    /**
     * Called when the editor has been translated.
     */
    _onTranslated(): void;
    /**
     * Tell the application that something about this annotation changed.
     *
     * This lives in the base class on purpose: the call sites sit inside methods
     * Mozilla owns, and a one-line call survives an upstream merge far better
     * than a dozen lines of object literal wedged into their code.
     *
     * `extra` adds to the payload and can override any of the default fields.
     * Setting a field to `undefined` drops it, which some events rely on - not
     * every event carries a page or an id, and some report `this.name` rather
     * than the class name as their `editorType`.
     *
     * @param {string} type - the event type, e.g. "colorChanged"
     * @param {Object} [extra] - fields to add to or override in the payload
     */
    _dispatchEditorEvent(type: string, extra?: Object): void;
    /**
     * The editor-specific payload of the "added" event. Override it to describe
     * the annotation that has just been added.
     * @returns {Object}
     */
    get addedEventValue(): Object;
    /**
     * Tell the application that this annotation is now part of the document.
     * Every editor type sends this event, so restoring a batch of annotations
     * gives you one "added" event per annotation.
     */
    _dispatchAddedEvent(): void;
    get _hasBeenMoved(): boolean;
    _getTranslatedRect([x1, y1, x2, y2]: [any, any, any, any]): any[];
    get _hasBeenResized(): boolean;
    /**
     * Get the translation to take into account the editor border.
     * The CSS engine positions the element by taking the border into account so
     * we must apply the opposite translation to have the editor in the right
     * position.
     * @returns {Array<number>}
     */
    getBaseTranslation(): Array<number>;
    /**
     * @returns {boolean} true if position must be fixed (i.e. make the x and y
     * living in the page).
     */
    get _mustFixPosition(): boolean;
    /**
     * Fix the position of the editor in order to keep it inside its parent page.
     */
    fixAndSetPosition(): void;
    setPosition(): void;
    /**
     * Convert a screen translation into a page one.
     * @param {number} x
     * @param {number} y
     */
    screenToPageTranslation(x: number, y: number): any[];
    /**
     * Convert a page translation into a screen one.
     * @param {number} x
     * @param {number} y
     */
    pageTranslationToScreen(x: number, y: number): any[];
    get parentScale(): any;
    get parentRotation(): number;
    get parentDimensions(): number[];
    /**
     * Set the dimensions of this editor.
     */
    setDims(): void;
    /**
     * Get the translation used to position this editor when it's created.
     * @returns {Array<number>}
     */
    getInitialTranslation(): Array<number>;
    /**
     * Called when the editor has been resized.
     */
    _onResized(): void;
    /**
     * Called when the editor is being resized.
     */
    _onResizing(): void;
    /**
     * Called when the alt text dialog is closed.
     */
    altTextFinish(): void;
    /**
     * Get the toolbar buttons for this editor.
     * @returns {Array<Array<string|object|null>>|null}
     */
    get toolbarButtons(): Array<Array<string | object | null>> | null;
    /**
     * Add a toolbar for this editor.
     * @returns {Promise<EditorToolbar|null>}
     */
    addEditToolbar(): Promise<EditorToolbar | null>;
    addCommentButtonInToolbar(): void;
    removeCommentButtonFromToolbar(): void;
    removeEditToolbar(): void;
    addContainer(container: any): void;
    getClientDimensions(): DOMRect;
    /**
     * Create the alt text for this editor.
     * @returns {object}
     */
    createAltText(): object;
    /**
     * Set the alt text data.
     */
    set altTextData(data: any);
    get altTextData(): any;
    get guessedAltText(): any;
    setGuessedAltText(text: any): Promise<void>;
    serializeAltText(isForCopying: any): any;
    hasAltText(): boolean;
    hasAltTextData(): any;
    focusCommentButton(): void;
    addCommentButton(): Comment | null;
    addStandaloneCommentButton(): void;
    removeStandaloneCommentButton(): void;
    hideStandaloneCommentButton(): void;
    set comment(value: {
        text: never;
        richText: never;
        date: never;
        deleted: never;
        color: any;
        opacity: any;
    } | null);
    get comment(): {
        text: never;
        richText: never;
        date: never;
        deleted: never;
        color: any;
        opacity: any;
    } | null;
    setCommentData({ comment, popupRef, richText, commentDate }: {
        comment: any;
        popupRef: any;
        richText: any;
        commentDate: any;
    }): void;
    get hasEditedComment(): any;
    get hasDeletedComment(): any;
    get hasComment(): boolean;
    editComment(options: any): Promise<void>;
    toggleComment(isSelected: any, visibility?: undefined): void;
    setSelectedCommentButton(selected: any): void;
    addComment(serialized: any, addUnconditionally?: boolean): void;
    updateFromAnnotationLayer({ popup: { contents, deleted } }: {
        popup: {
            contents: any;
            deleted: any;
        };
    }): void;
    get parentBoundingClientRect(): DOMRect;
    /**
     * Render this editor in a div.
     * @returns {HTMLDivElement | null}
     */
    render(): HTMLDivElement | null;
    /**
     * Onpointerdown callback.
     * @param {PointerEvent} event
     */
    pointerdown(event: PointerEvent): void;
    _onStartDragging(): void;
    _onStopDragging(): void;
    moveInDOM(): void;
    get dragState(): {
        x: number;
        y: number;
        pageIndex: number;
        pageDimensions: any[];
        pageTranslation: any[];
        pageRotation: number;
    };
    _setParentAndPosition(parent: any, state: any, fixPosition?: boolean): void;
    /**
     * Convert the current rect into a page one.
     * @param {number} tx - x-translation in screen coordinates.
     * @param {number} ty - y-translation in screen coordinates.
     * @param {number} [rotation] - the rotation of the page.
     */
    getRect(tx: number, ty: number, rotation?: number): any[];
    /**
     * The editor's bounding box in the page's un-rotated coordinate space, as
     * normalized fractions (0..1) with a top-left origin. Unlike `x`/`y`/`width`/
     * `height` (stored in whatever rotation the page had when the annotation was
     * added: for 90/270 the axes swap and `y` is the bottom edge), this is
     * rotation-independent, so it can be handed straight to the ngx service's
     * getPageAsCanvas() / getPageAsImage() as a cropBox.
     * @returns {{ x: number, y: number, width: number, height: number }}
     */
    get normalizedPageRect(): {
        x: number;
        y: number;
        width: number;
        height: number;
    };
    getRectInCurrentCoords(rect: any, pageHeight: any): any[];
    /**
     * Get the rect in page coordinates without any translation.
     * It's used when serializing the editor.
     * @returns {Array<number>}
     */
    getPDFRect(): Array<number>;
    getNonHCMColor(): any;
    /**
     * The color has been changed.
     */
    onUpdatedColor(): void;
    getData(): {
        id: any;
        pageIndex: number;
        rect: number[];
        richText: any;
        contentsObj: {
            str: any;
        };
        creationDate: any;
        modificationDate: any;
        popupRef: boolean;
        color: any;
        opacity: any;
    };
    /**
     * Executed once this editor has been rendered.
     * @param {boolean} focus - true if the editor should be focused.
     */
    onceAdded(focus: boolean): void;
    /**
     * Check if the editor contains something.
     * @returns {boolean}
     */
    isEmpty(): boolean;
    /**
     * Enable edit mode.
     * @returns {boolean} - true if the edit mode has been enabled.
     */
    enableEditMode(): boolean;
    /**
     * Disable edit mode.
     * @returns {boolean} - true if the edit mode has been disabled.
     */
    disableEditMode(): boolean;
    /**
     * Check if the editor is edited.
     * @returns {boolean}
     */
    isInEditMode(): boolean;
    /**
     * If it returns true, then this editor handles the keyboard
     * events itself.
     * @returns {boolean}
     */
    shouldGetKeyboardEvents(): boolean;
    /**
     * Check if this editor needs to be rebuilt or not.
     * @returns {boolean}
     */
    needsToBeRebuilt(): boolean;
    get isOnScreen(): boolean;
    /**
     * Rebuild the editor in case it has been removed on undo.
     *
     * To implement in subclasses.
     */
    rebuild(): void;
    /**
     * Rotate the editor when the page is rotated.
     * @param {number} _angle
     */
    rotate(_angle: number): void;
    /**
     * Resize the editor when the page is resized.
     */
    resize(): void;
    /**
     * Serialize the editor when it has been deleted.
     * @returns {object}
     */
    serializeDeleted(): object;
    /**
     * Serialize the editor.
     * The result of the serialization will be used to construct a
     * new annotation to add to the pdf document.
     *
     * To implement in subclasses.
     * @param {boolean} [isForCopying]
     * @param {object | null} [context]
     * @returns {object | null}
     */
    serialize(isForCopying?: boolean, context?: object | null): object | null;
    /**
     * Check if an existing annotation associated with this editor has been
     * modified.
     * @returns {boolean}
     */
    get hasBeenModified(): boolean;
    /**
     * Remove this editor.
     * It's used on ctrl+backspace action.
     */
    remove(): void;
    /**
     * @returns {boolean} true if this editor can be resized.
     */
    get isResizable(): boolean;
    /**
     * Add the resizers to this editor.
     */
    makeResizable(): void;
    /**
     * @returns {Array<number>|null}
     */
    get toolbarPosition(): Array<number> | null;
    /**
     * Get the position of the comment button.
     * @returns {Array<number>|null}
     */
    get commentButtonPosition(): Array<number> | null;
    get commentButtonPositionInPage(): number[];
    get commentButtonColor(): any;
    set commentPopupPosition(pos: any);
    get commentPopupPosition(): any;
    hasDefaultPopupPosition(): any;
    get commentButtonWidth(): any;
    get elementBeforePopup(): HTMLDivElement | null;
    setCommentButtonStates(options: any): void;
    /**
     * onkeydown callback.
     * @param {KeyboardEvent} event
     */
    keydown(event: KeyboardEvent): void;
    _resizeWithKeyboard(x: any, y: any): void;
    _stopResizingWithKeyboard(): void;
    /**
     * Select this editor.
     */
    select(): void;
    focus(): void;
    /**
     * Unselect this editor.
     */
    unselect(): void;
    hideCommentPopup(): void;
    /**
     * Update some parameters which have been changed through the UI.
     * @param {number} type
     * @param {*} value
     */
    updateParams(type: number, value: any): void;
    /**
     * When the user disables the editing mode some editors can change some of
     * their properties.
     */
    disableEditing(): void;
    /**
     * When the user enables the editing mode some editors can change some of
     * their properties.
     */
    enableEditing(): void;
    /**
     * Check if the content of this editor can be changed.
     * For example, a FreeText editor can be changed (the user can change the
     * text), but a Stamp editor cannot.
     * @returns {boolean}
     */
    get canChangeContent(): boolean;
    /**
     * The editor is about to be edited.
     */
    enterInEditMode(): void;
    /**
     * ondblclick callback.
     * @param {MouseEvent} event
     */
    dblclick(event: MouseEvent): void;
    /**
     * @returns {HTMLElement | null} the element requiring an alt text.
     */
    getElementForAltText(): HTMLElement | null;
    /**
     * Get the div which really contains the displayed content.
     * @returns {HTMLDivElement | undefined}
     */
    get contentDiv(): HTMLDivElement | undefined;
    /**
     * When set to true, it means that this editor is currently edited.
     * @param {boolean} value
     */
    set isEditing(value: boolean);
    /**
     * If true then the editor is currently edited.
     * @type {boolean}
     */
    get isEditing(): boolean;
    /**
     * Get the data to report to the telemetry when the editor is added.
     * @returns {object}
     */
    get telemetryInitialData(): object;
    /**
     * The telemetry data to use when saving/printing.
     * @returns {object | null}
     */
    get telemetryFinalData(): object | null;
    _reportTelemetry(data: any, mustWait?: boolean): void;
    /**
     * Show or hide this editor.
     * @param {boolean|undefined} visible
     */
    show(visible?: boolean | undefined): void;
    enable(): void;
    disable(): void;
    updateFakeAnnotationElement(annotationLayer: any): void;
    /**
     * Render an annotation in the annotation layer.
     * @param {object} annotation
     * @returns {HTMLElement|null}
     */
    renderAnnotationElement(annotation: object): HTMLElement | null;
    resetAnnotationElement(annotation: any): void;
    #private;
}
import { AnnotationEditorUIManager } from "./tools.js";
import { EditorToolbar } from "./toolbar.js";
import { Comment } from "./comment.js";
import { ColorManager } from "./tools.js";
