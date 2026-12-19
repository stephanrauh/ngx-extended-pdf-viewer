/**
 * Configuration for {@linkcode DrawLayer}.
 */
export type DrawLayerOptions = {
    /**
     * Filter factory used to style selections (optional).
     */
    filterFactory?: object | null | undefined;
    /**
     * Page foreground/background colors for HCM (optional).
     */
    pageColors?: object | null | undefined;
    /**
     *   Zero-based page index.
     */
    pageIndex: number;
    /**
     * Text layer element (optional).
     */
    textLayer?: Element | null | undefined;
};
/**
 * Result of {@linkcode normalizeEdgeBoundary}.
 */
export type EdgeBoundaryResult = {
    /**
     *   Normalized container.
     */
    container: Node;
    /**
     *   Normalized offset.
     */
    offset: number;
};
/**
 * Result of {@linkcode SelectionRotator}.
 */
export type SelectionRotatorResult = {
    /**
     *   Rotated X coordinate.
     */
    x: number;
    /**
     *   Rotated Y coordinate.
     */
    y: number;
    /**
     *   Rotated width.
     */
    width: number;
    /**
     *   Rotated height.
     */
    height: number;
};
/**
 * Rotate the coordinates of a rectangle according to the position of the
 * text layer in the viewport.
 */
export type SelectionRotator = (x: number, y: number, width: number, height: number) => SelectionRotatorResult;
/**
 * Copy of a page canvas, filtered by tiles.
 */
export type SelectionCopy = {
    canvas: HTMLCanvasElement;
    /**
     *   Canvas area relative to the page, `null` if it's transformed.
     */
    area: SelectionRotatorResult | null;
    /**
     *   Filter state of each tile in row-major order (1 if filtered, 0 otherwise),
     *   `null` if the tiles haven't been filtered yet.
     */
    drawn: Uint8Array | null;
};
export type SelectionOverlay = {
    div: HTMLDivElement;
    path: SVGPathElement;
    /**
     *   Selected rectangles relative to the page.
     */
    boxes: Array<SelectionRotatorResult>;
    filter: string;
    /**
     *   Filtered copies keyed by their source canvas, in stacking order.
     */
    copies: Map<HTMLCanvasElement, SelectionCopy> | null;
    /**
     *   Whether the page is visible, only then it has copies.
     */
    visible: boolean;
};
/**
 * Manage the SVGs drawn on top of the page canvas.
 * It's important to have them directly on top of the canvas because we want to
 * be able to use mix-blend-mode for some of them.
 */
export class DrawLayer {
    /** @type {AbortController | null} */
    static #selectionChangeAC: AbortController | null;
    /** @type {Set<DrawLayer>} */
    static #selections: Set<DrawLayer>;
    /** @type {IntersectionObserver | null} */
    static #selectionObserver: IntersectionObserver | null;
    /** @type {boolean} */
    static #isSelecting: boolean;
    /** @type {Map<Element, DrawLayer>} */
    static #textLayers: Map<Element, DrawLayer>;
    /**
     * @param {Map<HTMLCanvasElement, SelectionCopy> | null} copies
     */
    static #releaseCopies(copies: Map<HTMLCanvasElement, SelectionCopy> | null): void;
    /**
     * Make copies for the visible pages only, so that selecting a whole document
     * doesn't copy every rendered page.
     * @param {Array<IntersectionObserverEntry>} entries
     *   Visibility changes.
     */
    static #onSelectionVisibility(entries: Array<IntersectionObserverEntry>): void;
    /**
     * @returns {boolean}
     *   Whether there is a non-collapsed document selection.
     */
    static #hasSelection(): boolean;
    /**
     * @returns {Array<Element>}
     *   Connected text layers sorted in document order.
     */
    static #getOrderedTextLayers(): Array<Element>;
    /**
     * Handle `selectionchange` to update the selection display for text layers.
     * We want to display the selection in a separate layer on top of the text
     * layer because the text layer has `mix-blend-mode: multiply` and we want
     * the selection to have a different blend mode.
     * @returns {undefined}
     *   Nothing.
     */
    static #selectionChange(): undefined;
    /**
     * @param {HTMLCanvasElement} canvas
     *   Page canvas.
     * @param {DOMRect} parentRect
     *   Bounding rectangle of its parent.
     * @returns {SelectionRotatorResult | null}
     *   Canvas area relative to its parent, `null` if it's transformed.
     */
    static #getCanvasArea(canvas: HTMLCanvasElement, parentRect: DOMRect): SelectionRotatorResult | null;
    static get _svgFactory(): any;
    static #setBox(element: any, [x, y, width, height]: [any, any, any, any]): void;
    /**
     * @param {DrawLayerOptions} options
     *   Configuration.
     */
    constructor({ filterFactory, pageColors, pageIndex, textLayer, }: DrawLayerOptions);
    pageIndex: number;
    setParent(parent: any): void;
    /**
     * Sync the selection overlay with the page canvases.
     * @param {HTMLCanvasElement | null} [updatedCanvas]
     *   Canvas whose pixels have changed.
     */
    refreshSelection(updatedCanvas?: HTMLCanvasElement | null): void;
    draw(properties: any, isPathUpdatable?: boolean, hasClip?: boolean): {
        id: any;
        clipPathId: string;
    };
    drawOutline(properties: any, mustRemoveSelfIntersections: any): any;
    finalizeDraw(id: any, properties: any): void;
    updateProperties(elementOrId: any, properties: any): void;
    updateParent(id: any, layer: any): void;
    remove(id: any): void;
    destroy(): void;
    #private;
}
