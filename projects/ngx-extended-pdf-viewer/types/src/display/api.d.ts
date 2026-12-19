export type TypedArray = Int8Array | Uint8Array | Uint8ClampedArray | Int16Array | Uint16Array | Int32Array | Uint32Array | Float32Array | Float64Array;
export type RefProxy = {
    num: number;
    gen: number;
};
/**
 * Document initialization / loading parameters object.
 */
export type DocumentInitParameters = {
    /**
     * - The URL of the PDF.
     */
    url?: string | URL | undefined;
    /**
     * -
     * Binary PDF data.
     * Use TypedArrays (Uint8Array) to improve the memory usage. If PDF data is
     * BASE64-encoded, use `atob()` to convert it to a binary string first.
     *
     * NOTE: If TypedArrays are used they will generally be transferred to the
     * worker-thread. This will help reduce main-thread memory usage, however
     * it will take ownership of the TypedArrays.
     */
    data?: string | number[] | ArrayBuffer | TypedArray | undefined;
    /**
     * - Basic authentication headers.
     */
    httpHeaders?: object | undefined;
    /**
     * - Indicates whether or not
     * cross-site Access-Control requests should be made using credentials such
     * as cookies or authorization headers. The default is `false`.
     */
    withCredentials?: boolean | undefined;
    /**
     * - For decrypting password-protected PDFs.
     */
    password?: string | undefined;
    /**
     * - Allows for using a custom range
     * transport implementation.
     */
    range?: PDFDataRangeTransport | undefined;
    /**
     * - Specify maximum number of bytes fetched
     * per range request. The default value is 65536 (= 2^16).
     */
    rangeChunkSize?: number | undefined;
    /**
     * - The worker that will be used for loading and
     * parsing the PDF data.
     */
    worker?: PDFWorker | undefined;
    /**
     * - Controls the logging level; the constants
     * from {@link VerbosityLevel} should be used.
     */
    verbosity?: number | undefined;
    /**
     * - The base URL of the document, used when
     * attempting to recover valid absolute URLs for annotations, and outline
     * items, that (incorrectly) only specify relative URLs.
     */
    docBaseUrl?: string | undefined;
    /**
     * - The URL where the predefined Adobe CMaps are
     * located. Include the trailing slash.
     */
    cMapUrl?: string | undefined;
    /**
     * - Specifies if the Adobe CMaps are binary
     * packed or not. The default value is `true`.
     */
    cMapPacked?: boolean | undefined;
    /**
     * - The URL where the predefined ICC profiles are
     * located. Include the trailing slash.
     */
    iccUrl?: string | undefined;
    /**
     * - When `true`, fonts that aren't
     * embedded in the PDF document will fallback to a system font.
     * The default value is `true` in web environments and `false` in Node.js;
     * unless `disableFontFace === true` in which case this defaults to `false`
     * regardless of the environment (to prevent completely broken fonts).
     */
    useSystemFonts?: boolean | undefined;
    /**
     * - The URL where the standard font
     * files are located. Include the trailing slash.
     */
    standardFontDataUrl?: string | undefined;
    /**
     * - The URL where the wasm files are located.
     * Include the trailing slash.
     */
    wasmUrl?: string | undefined;
    /**
     * - Enable using the Fetch API in the
     * worker-thread when reading built-in CMap files, ICC profiles, standard
     * font files, and wasm files. If `true`, the `BinaryDataFactory` option is
     * ignored.
     * In web environments, this defaults to `true` when using the default
     * `BinaryDataFactory`, packed CMaps, and valid fetch URLs for all four
     * resources. It defaults to `false` in Node.js.
     */
    useWorkerFetch?: boolean | undefined;
    /**
     * - Attempt to use WebAssembly in order to
     * improve e.g. image decoding performance.
     * The default value is `true`.
     */
    useWasm?: boolean | undefined;
    /**
     * - Determines if we can use
     * `OffscreenCanvas` in the worker. Primarily used to improve performance of
     * image conversion/rendering.
     * The default value is `true` in web environments and `false` in Node.js.
     */
    isOffscreenCanvasSupported?: boolean | undefined;
    /**
     * - Determines if we can use
     * `ImageDecoder` in the worker. Primarily used to improve performance of
     * image conversion/rendering.
     * The default value is `true` in web environments and `false` in Node.js.
     */
    isImageDecoderSupported?: boolean | undefined;
    /**
     * - The integer value is used to
     * know when an image must be resized (uses `OffscreenCanvas` in the worker).
     * If it's -1 then a possibly slow algorithm is used to guess the max value.
     */
    canvasMaxAreaInBytes?: number | undefined;
    /**
     * - By default fonts are converted to
     * OpenType fonts and loaded via the Font Loading API or `@font-face` rules.
     * If disabled, fonts will be rendered using a built-in font renderer that
     * constructs the glyphs with primitive path commands.
     * The default value is `false` in web environments and `true` in Node.js.
     */
    disableFontFace?: boolean | undefined;
    /**
     * - Include additional properties,
     * which are unused during rendering of PDF documents, when exporting the
     * parsed font data from the worker-thread. This may be useful for debugging
     * purposes (and backwards compatibility), but note that it will lead to
     * increased memory usage. The default value is `false`.
     */
    fontExtraProperties?: boolean | undefined;
    /**
     * - When true, the glyphs of the
     * text layer fonts are the outlines of their boxes. This may be useful for
     * debugging purposes. The default value is `false`.
     */
    debugTextLayerFonts?: boolean | undefined;
    /**
     * - Render Xfa forms if any.
     * The default value is `false`.
     */
    enableXfa?: boolean | undefined;
    /**
     * - Specify an explicit document
     * context to create elements with and to load resources, such as fonts,
     * into. Defaults to the current document.
     * NOTE: Worker rendering is disabled when this is set to a custom document.
     */
    ownerDocument?: HTMLDocument | undefined;
    /**
     * - Disable range request loading of PDF
     * files. When enabled, and if the server supports partial content requests,
     * then the PDF will be fetched in chunks. The default value is `false`.
     */
    disableRange?: boolean | undefined;
    /**
     * - Disable streaming of PDF file data.
     * By default PDF.js attempts to load PDF files in chunks. The default value
     * is `false`.
     */
    disableStream?: boolean | undefined;
    /**
     * - Disable pre-fetching of PDF file
     * data. When range requests are enabled PDF.js will automatically keep
     * fetching more data even if it isn't needed to display the current page.
     * The default value is `false`.
     *
     * NOTE: It is also necessary to disable streaming, see above, in order for
     * disabling of pre-fetching to work correctly.
     */
    disableAutoFetch?: boolean | undefined;
    /**
     * - Enables special hooks for debugging PDF.js
     * (see `web/debugger.js`). The default value is `false`.
     */
    pdfBug?: boolean | undefined;
    /**
     * - The factory that will be used when
     * creating canvases. The default value is {DOMCanvasFactory}.
     */
    CanvasFactory?: object | undefined;
    /**
     * - The factory that will be used to
     * create SVG filters when rendering some images on the main canvas.
     * The default value is {DOMFilterFactory}.
     */
    FilterFactory?: object | undefined;
    /**
     * - The factory that will be used when
     * falling back to reading built-in CMap files, ICC profiles, standard font
     * files, and wasm files in the main-thread.
     * The default value is {DOMBinaryDataFactory}.
     */
    BinaryDataFactory?: object | undefined;
    /**
     * - Enables hardware acceleration for
     * rendering. The default value is `true`.
     */
    enableHWA?: boolean | undefined;
    /**
     * - Enables WebGPU rendering.
     * The default value is `true`.
     */
    enableWebGPU?: boolean | undefined;
    /**
     * - The pages mapper that will be used to map
     * page ids and page numbers. It's used when the page order is changed or some
     * pages are removed, cloned, etc.
     */
    pagesMapper?: object | undefined;
    /**
     * - Disables worker rendering.
     * Worker rendering requires `GlobalWorkerOptions.rendererSrc` or a nonempty
     * `GlobalWorkerOptions.rendererPorts` array. If unavailable or initialization
     * fails, pages render on the main thread. The default is `false`.
     */
    disableWorkerRendering?: boolean | undefined;
};
export type OnProgressParameters = {
    /**
     * - Currently loaded number of bytes.
     */
    loaded: number;
    /**
     * - Total number of bytes in the PDF file.
     */
    total: number;
    /**
     * - Currently loaded percentage, as an integer value
     * in the [0, 100] range. If `total` is undefined, the percentage is `NaN`.
     */
    percent: number;
};
export type SaveDocumentParameters = {
    /**
     * Firefox-only callback receiving ordered `{ data }` entries. Returns a PDF
     * with one page per entry, or `null`. Place each appearance within
     * `[0, 0, data.width, data.height]` in points.
     */
    printToPDF?: ((arg0: Array<object>) => Promise<Uint8Array | null>) | undefined;
    /**
     * - Draw visible annotation
     * appearances into page content where possible. Keep links, file attachments
     * and media annotations interactive. With `true`, also flatten widgets
     * and remove widgets hidden for `intent`, except barcodes. Keep visible
     * widgets without drawable appearances. Remove AcroForm if this removes all
     * page widgets, unless SigFlags declares signatures. With `"non-forms"`, keep
     * widgets and AcroForm. Ignored for pure XFA documents. Defaults to `false`.
     */
    flatten?: boolean | "non-forms" | undefined;
    /**
     * - Visibility to use when flattening
     * annotations. The default value is `"print"`. Ignored unless `flatten` is
     * enabled. Document scripts are not executed. Callers handle WillPrint
     * before saving and DidPrint afterward for scripted print changes.
     */
    intent?: "display" | "print" | undefined;
};
/**
 * Page getViewport parameters.
 */
export type GetViewportParameters = {
    /**
     * - The desired scale of the viewport.
     */
    scale: number;
    /**
     * - The desired rotation, in degrees, of
     * the viewport. If omitted it defaults to the page rotation.
     */
    rotation?: number | undefined;
    /**
     * - The horizontal, i.e. x-axis, offset.
     * The default value is `0`.
     */
    offsetX?: number | undefined;
    /**
     * - The vertical, i.e. y-axis, offset.
     * The default value is `0`.
     */
    offsetY?: number | undefined;
    /**
     * - If true, the y-axis will not be
     * flipped. The default value is `false`.
     */
    dontFlip?: boolean | undefined;
};
/**
 * Page getTextContent parameters.
 */
export type getTextContentParameters = {
    /**
     * - When true, include marked-content
     * items for sequences with an MCID and for artifacts. The default is `true`.
     */
    enableMarkedContent?: boolean | undefined;
    /**
     * - When true the text is
     * normalized in the worker-thread. The default is `true`.
     */
    enableNormalization?: boolean | undefined;
    /**
     * - When true generate the fonts
     * used by {@link TextLayer}, and fit the text items to them. Only needed
     * for rendering a text layer. The default is `false`.
     */
    includeTextLayerFonts?: boolean | undefined;
};
/**
 * Page text content.
 */
export type TextContent = {
    /**
     * - Array of
     * {@link TextItem} and {@link TextMarkedContent} objects. TextMarkedContent
     * items are included when enableMarkedContent is true.
     */
    items: Array<TextItem | TextMarkedContent>;
    /**
     * - {@link TextStyle} objects,
     * indexed by font name.
     */
    styles: Record<string, TextStyle>;
    /**
     * - The document /Lang attribute.
     */
    lang: string | null;
};
/**
 * Page text content part.
 */
export type TextItem = {
    /**
     * - Text content.
     */
    str: string;
    /**
     * - Text direction: 'ttb', 'ltr' or 'rtl'.
     */
    dir: string;
    /**
     * - Six-element transformation matrix.
     */
    transform: Float32Array;
    /**
     * - Width in device space.
     */
    width: number;
    /**
     * - Height in device space.
     */
    height: number;
    /**
     * - Font name used by PDF.js for converted font.
     */
    fontName: string;
    /**
     * - Indicating if the text content is followed by a
     * line-break.
     */
    hasEOL: boolean;
    /**
     * - Additional letter spacing, in em.
     */
    letterSpacing?: number | undefined;
    /**
     * - Additional word spacing, in em.
     */
    wordSpacing?: number | undefined;
    /**
     * - Advance of the text in the generated
     * font, without the letter and word spacing, in em.
     */
    textLayerAdvance?: number | undefined;
    /**
     * - OpenType feature that selects the
     * glyph for this span in the generated font.
     */
    textLayerLigature?: string | undefined;
    /**
     * - Text with fixed-width spaces for
     * rendering with the generated font. It has the same length as `str`.
     */
    textLayerStr?: string | undefined;
};
/**
 * Page text marked content part.
 */
export type TextMarkedContent = {
    /**
     * - Either 'beginMarkedContent',
     * 'beginMarkedContentProps', or 'endMarkedContent'.
     */
    type: string;
    /**
     * - The marked content identifier. Only used for type
     * 'beginMarkedContentProps'.
     */
    id: string;
};
/**
 * Text style.
 */
export type TextStyle = {
    /**
     * - Font ascent.
     */
    ascent: number;
    /**
     * - Font descent.
     */
    descent: number;
    /**
     * - Whether or not the text is in vertical mode.
     */
    vertical: boolean;
    /**
     * - The possible font family.
     */
    fontFamily: string;
    /**
     * - The generated font for the text
     * layer, when available.
     */
    textLayerFont?: TextLayerFont | undefined;
};
/**
 * A font with empty glyphs, having the advances of the PDF font, and a line
 * height of one em. For a vertical font, they're the vertical advances.
 */
export type TextLayerFont = {
    /**
     * - Font family name.
     */
    name: string;
    /**
     * - TrueType font.
     */
    data: Uint8Array;
    /**
     * - Fraction of the em above the baseline.
     */
    ascent: number;
    /**
     * - Multiplier from encoded to PDF advances.
     */
    advanceScale: number;
};
/**
 * Page annotation parameters.
 */
export type GetAnnotationsParameters = {
    /**
     * - Determines the annotations that are fetched,
     * can be 'display' (viewable annotations), 'print' (printable annotations),
     * or 'any' (all annotations). The default value is 'display'.
     */
    intent?: string | undefined;
};
/**
 * Page render parameters.
 */
export type RenderParameters = {
    /**
     * - A DOM Canvas object. The default
     * value is the canvas associated with the `canvasContext` parameter if no
     * value is provided explicitly.
     */
    canvas: HTMLCanvasElement | null;
    /**
     * - Rendering viewport obtained by calling
     * the `PDFPageProxy.getViewport` method.
     */
    viewport: PageViewport;
    /**
     * - 2D context of a DOM
     * Canvas object for backwards compatibility; it is recommended to use the
     * `canvas` parameter instead.
     * If the context must absolutely be used to render the page, the canvas must
     * be null.
     */
    canvasContext?: CanvasRenderingContext2D | undefined;
    /**
     * - Rendering intent, can be 'display', 'print',
     * or 'any'. The default value is 'display'.
     */
    intent?: string | undefined;
    /**
     * Controls which annotations are rendered
     * onto the canvas, for annotations with appearance-data; the values from
     * {@link AnnotationMode} should be used. The following values are supported:
     * - `AnnotationMode.DISABLE`, which disables all annotations.
     * - `AnnotationMode.ENABLE`, which includes all possible annotations (thus
     * it also depends on the `intent`-option, see above).
     * - `AnnotationMode.ENABLE_FORMS`, which excludes annotations that contain
     * interactive form elements (those will be rendered in the display layer).
     * - `AnnotationMode.ENABLE_STORAGE`, which includes all possible annotations
     * (as above) but where interactive form elements are updated with data
     * from the {@link AnnotationStorage}-instance; useful e.g. for printing.
     * The default value is `AnnotationMode.ENABLE`.
     */
    annotationMode?: number | undefined;
    /**
     * - Additional transform, applied just
     * before viewport transform.
     */
    transform?: any[] | undefined;
    /**
     * - Background
     * to use for the canvas.
     * Any valid `canvas.fillStyle` can be used: a `DOMString` parsed as CSS
     * <color> value, a `CanvasGradient` object (a linear or radial gradient) or
     * a `CanvasPattern` object (a repetitive image). The default value is
     * 'rgb(255,255,255)'.
     *
     * NOTE: This option may be partially, or completely, ignored when the
     * `pageColors`-option is used.
     */
    background?: string | CanvasGradient | CanvasPattern | undefined;
    /**
     * - Overwrites background and foreground colors
     * with user defined ones in order to improve readability in high contrast
     * mode.
     */
    pageColors?: object | undefined;
    /**
     * -
     * A promise that should resolve with an {@link OptionalContentConfig}created from `PDFDocumentProxy.getOptionalContentConfig`. If `null`,
     * the configuration will be fetched automatically with the default visibility
     * states set.
     */
    optionalContentConfigPromise?: Promise<OptionalContentConfig> | undefined;
    /**
     * - Map some
     * annotation ids with canvases used to render them.
     */
    annotationCanvasMap?: Map<string, HTMLCanvasElement> | undefined;
    printAnnotationStorage?: PrintAnnotationStorage | undefined;
    /**
     * - Render the page in editing mode.
     */
    isEditing?: boolean | undefined;
    /**
     * - Record the location of images in the PDF
     */
    recordImages?: boolean | undefined;
    /**
     * - Record the dependencies and bounding
     * boxes of all PDF operations that render onto the canvas.
     */
    recordOperations?: boolean | undefined;
    /**
     * - Emit partial renderings of the page
     * through `RenderTask.onFrame` while it is being drawn. Only has an effect
     * when the page is rendered in a renderer worker.
     */
    partialFrames?: boolean | undefined;
    /**
     * - If provided, only
     * run for which this function returns `true`.
     */
    operationsFilter?: OperationsFilter | undefined;
};
export type OperationsFilter = (index: number, operatorList: PDFOperatorList) => boolean;
/**
 * Page getOperatorList parameters.
 */
export type GetOperatorListParameters = {
    /**
     * - Rendering intent, can be 'display', 'print',
     * or 'any'. The default value is 'display'.
     */
    intent?: string | undefined;
    /**
     * Controls which annotations are included
     * in the operatorList, for annotations with appearance-data; the values from
     * {@link AnnotationMode} should be used. The following values are supported:
     * - `AnnotationMode.DISABLE`, which disables all annotations.
     * - `AnnotationMode.ENABLE`, which includes all possible annotations (thus
     * it also depends on the `intent`-option, see above).
     * - `AnnotationMode.ENABLE_FORMS`, which excludes annotations that contain
     * interactive form elements (those will be rendered in the display layer).
     * - `AnnotationMode.ENABLE_STORAGE`, which includes all possible annotations
     * (as above) but where interactive form elements are updated with data
     * from the {@link AnnotationStorage}-instance; useful e.g. for printing.
     * The default value is `AnnotationMode.ENABLE`.
     */
    annotationMode?: number | undefined;
    printAnnotationStorage?: PrintAnnotationStorage | undefined;
    /**
     * - Render the page in editing mode.
     */
    isEditing?: boolean | undefined;
};
/**
 * Structure tree node. The root node will have a role "Root".
 */
export type StructTreeNode = {
    /**
     * - Array of
     * {@link StructTreeNode} and {@link StructTreeContent} objects.
     */
    children: Array<StructTreeNode | StructTreeContent>;
    /**
     * - element's role, already mapped if a role map exists
     * in the PDF.
     */
    role: string;
    /**
     * - A table header's structure element
     * identifier, i.e. its `ID` entry. Note that this is unrelated to the `id`
     * property of a {@link StructTreeContent} object.
     */
    structId?: string | undefined;
    /**
     * - The number of rows spanned by a table cell.
     */
    rowSpan?: number | undefined;
    /**
     * - The number of columns spanned by a table cell.
     */
    colSpan?: number | undefined;
    /**
     * - The `structId` values of the table
     * headers associated with a table cell.
     */
    headers?: string[] | undefined;
    /**
     * - The cells to which a table
     * header applies.
     */
    scope?: "Row" | "Column" | "Both" | undefined;
    /**
     * - An abbreviated version of a table header's
     * content.
     */
    short?: string | undefined;
    /**
     * - A summary of a table's purpose and structure.
     */
    summary?: string | undefined;
};
/**
 * Structure tree content.
 */
export type StructTreeContent = {
    /**
     * - either "content" for page and stream structure
     * elements or "object" for object references.
     */
    type: string;
    /**
     * - unique id that will map to the text layer.
     */
    id: string;
};
/**
 * PDF page operator list.
 */
export type PDFOperatorList = {
    /**
     * - Array containing the operator functions.
     */
    fnArray: Array<number>;
    /**
     * - Array containing the arguments of the
     * functions.
     */
    argsArray: Array<any>;
};
export type PDFWorkerParameters = {
    /**
     * - The name of the worker.
     */
    name?: string | undefined;
    /**
     * - The `workerPort` object.
     */
    port?: Worker | undefined;
    /**
     * - Controls the logging level;
     * the constants from {@link VerbosityLevel} should be used.
     */
    verbosity?: number | undefined;
};
/** @type {string} */
export const build: string;
/**
 * @import {
 *   CatalogAttachmentContent,
 *   CatalogAttachment
 * } from "../core/catalog.js";
 */
/**
 * @typedef { Int8Array | Uint8Array | Uint8ClampedArray |
 *            Int16Array | Uint16Array |
 *            Int32Array | Uint32Array | Float32Array |
 *            Float64Array
 * } TypedArray
 */
/**
 * @typedef {object} RefProxy
 * @property {number} num
 * @property {number} gen
 */
/**
 * Document initialization / loading parameters object.
 * @typedef {object} DocumentInitParameters
 * @property {string | URL} [url] - The URL of the PDF.
 * @property {TypedArray | ArrayBuffer | Array<number> | string} [data] -
 *   Binary PDF data.
 *   Use TypedArrays (Uint8Array) to improve the memory usage. If PDF data is
 *   BASE64-encoded, use `atob()` to convert it to a binary string first.
 *
 *   NOTE: If TypedArrays are used they will generally be transferred to the
 *   worker-thread. This will help reduce main-thread memory usage, however
 *   it will take ownership of the TypedArrays.
 * @property {object} [httpHeaders] - Basic authentication headers.
 * @property {boolean} [withCredentials] - Indicates whether or not
 *   cross-site Access-Control requests should be made using credentials such
 *   as cookies or authorization headers. The default is `false`.
 * @property {string} [password] - For decrypting password-protected PDFs.
 * @property {PDFDataRangeTransport} [range] - Allows for using a custom range
 *   transport implementation.
 * @property {number} [rangeChunkSize] - Specify maximum number of bytes fetched
 *   per range request. The default value is 65536 (= 2^16).
 * @property {PDFWorker} [worker] - The worker that will be used for loading and
 *   parsing the PDF data.
 * @property {number} [verbosity] - Controls the logging level; the constants
 *   from {@link VerbosityLevel} should be used.
 * @property {string} [docBaseUrl] - The base URL of the document, used when
 *   attempting to recover valid absolute URLs for annotations, and outline
 *   items, that (incorrectly) only specify relative URLs.
 * @property {string} [cMapUrl] - The URL where the predefined Adobe CMaps are
 *   located. Include the trailing slash.
 * @property {boolean} [cMapPacked] - Specifies if the Adobe CMaps are binary
 *   packed or not. The default value is `true`.
 * @property {string} [iccUrl] - The URL where the predefined ICC profiles are
 *   located. Include the trailing slash.
 * @property {boolean} [useSystemFonts] - When `true`, fonts that aren't
 *   embedded in the PDF document will fallback to a system font.
 *   The default value is `true` in web environments and `false` in Node.js;
 *   unless `disableFontFace === true` in which case this defaults to `false`
 *   regardless of the environment (to prevent completely broken fonts).
 * @property {string} [standardFontDataUrl] - The URL where the standard font
 *   files are located. Include the trailing slash.
 * @property {string} [wasmUrl] - The URL where the wasm files are located.
 *   Include the trailing slash.
 * @property {boolean} [useWorkerFetch] - Enable using the Fetch API in the
 *   worker-thread when reading built-in CMap files, ICC profiles, standard
 *   font files, and wasm files. If `true`, the `BinaryDataFactory` option is
 *   ignored.
 *   In web environments, this defaults to `true` when using the default
 *   `BinaryDataFactory`, packed CMaps, and valid fetch URLs for all four
 *   resources. It defaults to `false` in Node.js.
 * @property {boolean} [useWasm] - Attempt to use WebAssembly in order to
 *    improve e.g. image decoding performance.
 *    The default value is `true`.
 * @property {boolean} [isOffscreenCanvasSupported] - Determines if we can use
 *   `OffscreenCanvas` in the worker. Primarily used to improve performance of
 *   image conversion/rendering.
 *   The default value is `true` in web environments and `false` in Node.js.
 * @property {boolean} [isImageDecoderSupported] - Determines if we can use
 *   `ImageDecoder` in the worker. Primarily used to improve performance of
 *   image conversion/rendering.
 *   The default value is `true` in web environments and `false` in Node.js.
 * @property {number} [canvasMaxAreaInBytes] - The integer value is used to
 *   know when an image must be resized (uses `OffscreenCanvas` in the worker).
 *   If it's -1 then a possibly slow algorithm is used to guess the max value.
 * @property {boolean} [disableFontFace] - By default fonts are converted to
 *   OpenType fonts and loaded via the Font Loading API or `@font-face` rules.
 *   If disabled, fonts will be rendered using a built-in font renderer that
 *   constructs the glyphs with primitive path commands.
 *   The default value is `false` in web environments and `true` in Node.js.
 * @property {boolean} [fontExtraProperties] - Include additional properties,
 *   which are unused during rendering of PDF documents, when exporting the
 *   parsed font data from the worker-thread. This may be useful for debugging
 *   purposes (and backwards compatibility), but note that it will lead to
 *   increased memory usage. The default value is `false`.
 * @property {boolean} [debugTextLayerFonts] - When true, the glyphs of the
 *   text layer fonts are the outlines of their boxes. This may be useful for
 *   debugging purposes. The default value is `false`.
 * @property {boolean} [enableXfa] - Render Xfa forms if any.
 *   The default value is `false`.
 * @property {HTMLDocument} [ownerDocument] - Specify an explicit document
 *   context to create elements with and to load resources, such as fonts,
 *   into. Defaults to the current document.
 *   NOTE: Worker rendering is disabled when this is set to a custom document.
 * @property {boolean} [disableRange] - Disable range request loading of PDF
 *   files. When enabled, and if the server supports partial content requests,
 *   then the PDF will be fetched in chunks. The default value is `false`.
 * @property {boolean} [disableStream] - Disable streaming of PDF file data.
 *   By default PDF.js attempts to load PDF files in chunks. The default value
 *   is `false`.
 * @property {boolean} [disableAutoFetch] - Disable pre-fetching of PDF file
 *   data. When range requests are enabled PDF.js will automatically keep
 *   fetching more data even if it isn't needed to display the current page.
 *   The default value is `false`.
 *
 *   NOTE: It is also necessary to disable streaming, see above, in order for
 *   disabling of pre-fetching to work correctly.
 * @property {boolean} [pdfBug] - Enables special hooks for debugging PDF.js
 *   (see `web/debugger.js`). The default value is `false`.
 * @property {object} [CanvasFactory] - The factory that will be used when
 *    creating canvases. The default value is {DOMCanvasFactory}.
 * @property {object} [FilterFactory] - The factory that will be used to
 *    create SVG filters when rendering some images on the main canvas.
 *    The default value is {DOMFilterFactory}.
 * @property {object} [BinaryDataFactory] - The factory that will be used when
 *   falling back to reading built-in CMap files, ICC profiles, standard font
 *   files, and wasm files in the main-thread.
 *   The default value is {DOMBinaryDataFactory}.
 * @property {boolean} [enableHWA] - Enables hardware acceleration for
 *   rendering. The default value is `true`.
 * @property {boolean} [enableWebGPU] - Enables WebGPU rendering.
 *   The default value is `true`.
 * @property {object} [pagesMapper] - The pages mapper that will be used to map
 *   page ids and page numbers. It's used when the page order is changed or some
 *   pages are removed, cloned, etc.
 * @property {boolean} [disableWorkerRendering] - Disables worker rendering.
 *   Worker rendering requires `GlobalWorkerOptions.rendererSrc` or a nonempty
 *   `GlobalWorkerOptions.rendererPorts` array. If unavailable or initialization
 *   fails, pages render on the main thread. The default is `false`.
 */
/**
 * This is the main entry point for loading a PDF and interacting with it.
 *
 * NOTE: If a URL is used to fetch the PDF data a standard Fetch API call (or
 * XHR as fallback) is used, which means it must follow same origin rules,
 * e.g. no cross-domain requests without CORS.
 * @param {DocumentInitParameters} src - Parameter object.
 * @returns {PDFDocumentLoadingTask}
 */
export function getDocument(src?: DocumentInitParameters): PDFDocumentLoadingTask;
/**
 * Abstract class to support range requests file loading.
 *
 * NOTE: The TypedArrays passed to the constructor and relevant methods below
 * will generally be transferred to the worker-thread. This will help reduce
 * main-thread memory usage, however it will take ownership of the TypedArrays.
 */
export class PDFDataRangeTransport {
    /**
     * @param {number} length
     * @param {Uint8Array|null} initialData
     * @param {boolean} [progressiveDone]
     * @param {string} [contentDispositionFilename]
     */
    constructor(length: number, initialData: Uint8Array | null, progressiveDone?: boolean, contentDispositionFilename?: string);
    length: number;
    initialData: Uint8Array<ArrayBufferLike> | null;
    progressiveDone: boolean;
    contentDispositionFilename: string;
    /**
     * @param {number} begin
     * @param {Uint8Array|null} chunk
     */
    onDataRange(begin: number, chunk: Uint8Array | null): void;
    /**
     * @param {Uint8Array|null} chunk
     */
    onDataProgressiveRead(chunk: Uint8Array | null): void;
    onDataProgressiveDone(): void;
    transportReady(listener: any): void;
    /**
     * @param {number} begin
     * @param {number} end
     */
    requestDataRange(begin: number, end: number): void;
    abort(): void;
    #private;
}
/**
 * @typedef {object} OnProgressParameters
 * @property {number} loaded - Currently loaded number of bytes.
 * @property {number} total - Total number of bytes in the PDF file.
 * @property {number} percent - Currently loaded percentage, as an integer value
 *   in the [0, 100] range. If `total` is undefined, the percentage is `NaN`.
 */
/**
 * The loading task controls the operations required to load a PDF document
 * (such as network requests) and provides a way to listen for completion,
 * after which individual pages can be rendered.
 */
export class PDFDocumentLoadingTask {
    /**
     * @private
     */
    private _capability;
    /**
     * Resolves once the load-time setup chain has settled, regardless of
     * outcome; used by `destroy()` to wait until `_transport` is either set
     * or definitely never going to be.
     * @private
     */
    private _setupCapability;
    /**
     * @private
     */
    private _transport;
    /**
     * @private
     */
    private _worker;
    /**
     * @private
     */
    private _rendererWorker;
    /**
     * Unique identifier for the document loading task.
     * @type {string}
     */
    docId: string;
    /**
     * Whether the loading task is destroyed or not.
     * @type {boolean}
     */
    destroyed: boolean;
    /**
     * Callback to request a password if a wrong or no password was provided.
     * The callback receives two parameters: a function that should be called
     * with the new password, and a reason (see {@link PasswordResponses}).
     * @type {Function}
     */
    onPassword: Function;
    /**
     * Callback to be able to monitor the loading progress of the PDF file
     * (necessary to implement e.g. a loading bar).
     * The callback receives an {@link OnProgressParameters} argument.
     * @type {Function}
     */
    onProgress: Function;
    /**
     * Promise for document loading task completion.
     * @type {Promise<PDFDocumentProxy>}
     */
    get promise(): Promise<PDFDocumentProxy>;
    /**
     * Abort all network requests and destroy the worker.
     * @returns {Promise<void>} A promise that is resolved when destruction is
     *   completed.
     */
    destroy(): Promise<void>;
    /**
     * Attempt to fetch the raw data of the PDF document, when e.g.
     *  - An exception was thrown during document initialization.
     *  - An `onPassword` callback is delaying initialization.
     * @returns {Promise<Uint8Array>}
     */
    getData(): Promise<Uint8Array>;
}
/**
 * @typedef {object} SaveDocumentParameters
 * @property {function(Array<object>): Promise<Uint8Array | null>} [printToPDF]
 *   Firefox-only callback receiving ordered `{ data }` entries. Returns a PDF
 *   with one page per entry, or `null`. Place each appearance within
 *   `[0, 0, data.width, data.height]` in points.
 * @property {boolean | "non-forms"} [flatten] - Draw visible annotation
 *   appearances into page content where possible. Keep links, file attachments
 *   and media annotations interactive. With `true`, also flatten widgets
 *   and remove widgets hidden for `intent`, except barcodes. Keep visible
 *   widgets without drawable appearances. Remove AcroForm if this removes all
 *   page widgets, unless SigFlags declares signatures. With `"non-forms"`, keep
 *   widgets and AcroForm. Ignored for pure XFA documents. Defaults to `false`.
 * @property {"display" | "print"} [intent] - Visibility to use when flattening
 *   annotations. The default value is `"print"`. Ignored unless `flatten` is
 *   enabled. Document scripts are not executed. Callers handle WillPrint
 *   before saving and DidPrint afterward for scripted print changes.
 */
/**
 * Proxy to a `PDFDocument` in the worker thread.
 */
export class PDFDocumentProxy {
    constructor(pdfInfo: any, transport: any);
    _pdfInfo: any;
    _transport: any;
    /**
     * @type {PagesMapper} The pages mapper instance.
     */
    get pagesMapper(): PagesMapper;
    /**
     * @type {AnnotationStorage} Storage for annotation data in forms.
     */
    get annotationStorage(): AnnotationStorage;
    /**
     * @type {object} The canvas factory instance.
     */
    get canvasFactory(): object;
    /**
     * @type {object} The filter factory instance.
     */
    get filterFactory(): object;
    /**
     * @type {number} Total number of pages in the PDF file.
     */
    get numPages(): number;
    /**
     * @type {Array<string | null>} A (not guaranteed to be) unique ID to identify
     *   the PDF document.
     *   NOTE: The first element will always be defined for all PDF documents,
     *   whereas the second element is only defined for *modified* PDF documents.
     */
    get fingerprints(): Array<string | null>;
    /**
     * @type {boolean} True if only XFA form.
     */
    get isPureXfa(): boolean;
    /**
     * NOTE: This is (mostly) intended to support printing of XFA forms.
     * @type {object | null} An object representing a HTML tree structure
     *   to render the XFA, or `null` when no XFA form exists.
     */
    get allXfaHtml(): object | null;
    /**
     * @param {number} pageNumber - The page number to get. The first page is 1.
     * @returns {Promise<PDFPageProxy>} A promise that is resolved with
     *   a {@link PDFPageProxy} object.
     */
    getPage(pageNumber: number): Promise<PDFPageProxy>;
    /**
     * @param {RefProxy} ref - The page reference.
     * @returns {Promise<number>} A promise that is resolved with the page index,
     *   starting from zero, that is associated with the reference.
     */
    getPageIndex(ref: RefProxy): Promise<number>;
    /**
     * @returns {Promise<Map<string, Array<any>>>} A promise that is resolved
     *   with a mapping from named destinations to references.
     *
     * This can be slow for large documents. Use `getDestination` instead.
     */
    getDestinations(): Promise<Map<string, Array<any>>>;
    /**
     * @param {string} id - The named destination to get.
     * @returns {Promise<Array<any> | null>} A promise that is resolved with all
     *   information of the given named destination, or `null` when the named
     *   destination is not present in the PDF file.
     */
    getDestination(id: string): Promise<Array<any> | null>;
    /**
     * @returns {Promise<Array<string> | null>} A promise that is resolved with
     *   an {Array} containing the page labels that correspond to the page
     *   indexes, or `null` when no page labels are present in the PDF file.
     */
    getPageLabels(): Promise<Array<string> | null>;
    /**
     * @returns {Promise<string>} A promise that is resolved with a {string}
     *   containing the page layout name.
     */
    getPageLayout(): Promise<string>;
    /**
     * @returns {Promise<string>} A promise that is resolved with a {string}
     *   containing the page mode name.
     */
    getPageMode(): Promise<string>;
    /**
     * @returns {Promise<Map | null>} A promise that is resolved with a {Map}
     *   containing the viewer preferences, or `null` when no viewer preferences
     *   are present in the PDF file.
     */
    getViewerPreferences(): Promise<Map<any, any> | null>;
    /**
     * @returns {Promise<Map | null>} A promise that is resolved with a {Map}
     *   containing a destination or action, or `null` when no open action is
     *   present in the PDF.
     */
    getOpenAction(): Promise<Map<any, any> | null>;
    /**
     * @returns {Promise<Map<string, CatalogAttachment> | null>}
     *   Promise that is resolved with a lookup table for mapping named
     *   attachments to their content.
     */
    getAttachments(): Promise<Map<string, CatalogAttachment> | null>;
    /**
     * @param {string} id
     *   Unique attachment identifier (required).
     * @returns {Promise<CatalogAttachmentContent>}
     *   Promise that resolves to attachment content.
     */
    getAttachmentContent(id: string): Promise<CatalogAttachmentContent>;
    /**
     * @param {Set<number>} types - The annotation types to retrieve.
     * @param {Set<number>} pageIndexesToSkip
     * @returns {Promise<Array<object>>} A promise that is resolved with a list of
     *   annotations data.
     */
    getAnnotationsByType(types: Set<number>, pageIndexesToSkip: Set<number>): Promise<Array<object>>;
    /**
     * @returns {Promise<Map | null>} A promise that is resolved with a {Map} with
     *   the JavaScript actions:
     *     - from the name tree.
     *     - from A or AA entries in the catalog dictionary.
     *   , or `null` if no JavaScript exists.
     */
    getJSActions(): Promise<Map<any, any> | null>;
    /**
     * @typedef {object} OutlineNode
     * @property {string} title
     * @property {boolean} bold
     * @property {boolean} italic
     * @property {Uint8ClampedArray} color - The color in RGB format to use for
     *   display purposes.
     * @property {string | Array<any> | null} dest
     * @property {string | null} url
     * @property {string | undefined} unsafeUrl
     * @property {boolean | undefined} newWindow
     * @property {number | undefined} count
     * @property {Array<OutlineNode>} items
     */
    /**
     * @returns {Promise<Array<OutlineNode>>} A promise that is resolved with an
     *   {Array} that is a tree outline (if it has one) of the PDF file.
     */
    getOutline(): Promise<Array<{
        title: string;
        bold: boolean;
        italic: boolean;
        /**
         * - The color in RGB format to use for
         * display purposes.
         */
        color: Uint8ClampedArray;
        dest: string | Array<any> | null;
        url: string | null;
        unsafeUrl: string | undefined;
        newWindow: boolean | undefined;
        count: number | undefined;
        items: Array</*elided*/ any>;
    }>>;
    /**
     * @typedef {object} GetOptionalContentConfigParameters
     * @property {string} [intent] - Determines the optional content groups that
     *   are visible by default; valid values are:
     *    - 'display' (viewable groups).
     *    - 'print' (printable groups).
     *    - 'any' (all groups).
     *   The default value is 'display'.
     */
    /**
     * @param {GetOptionalContentConfigParameters} [params] - Optional content
     *   config parameters.
     * @returns {Promise<OptionalContentConfig>} A promise that is resolved with
     *   an {@link OptionalContentConfig} that contains all the optional content
     *   groups (assuming that the document has any).
     */
    getOptionalContentConfig({ intent }?: {
        /**
         * - Determines the optional content groups that
         * are visible by default; valid values are:
         * - 'display' (viewable groups).
         * - 'print' (printable groups).
         * - 'any' (all groups).
         * The default value is 'display'.
         */
        intent?: string | undefined;
    }): Promise<OptionalContentConfig>;
    /**
     * @returns {Promise<Set<number> | null>} A promise that is resolved with
     *   a {Set} that contains the permission flags for the PDF document,
     *   or `null` when no permissions are present in the PDF file.
     */
    getPermissions(): Promise<Set<number> | null>;
    /**
     * @returns {Promise<{info: object, metadata: Metadata}>} A promise that is
     *   resolved with an {Object} that has `info` and `metadata` properties.
     *   `info` is an {Object} filled with anything available in the information
     *   dictionary and similarly `metadata` is a {Metadata} object with
     *   information from the metadata section of the PDF.
     */
    getMetadata(): Promise<{
        info: object;
        metadata: Metadata;
    }>;
    /**
     * @typedef {object} MarkInfo
     * Properties correspond to Table 321 of the PDF 32000-1:2008 spec.
     * @property {boolean} Marked
     * @property {boolean} UserProperties
     * @property {boolean} Suspects
     */
    /**
     * @returns {Promise<MarkInfo | null>} A promise that is resolved with
     *   a {MarkInfo} object that contains the MarkInfo flags for the PDF
     *   document, or `null` when no MarkInfo values are present in the PDF file.
     */
    getMarkInfo(): Promise<{
        Marked: boolean;
        UserProperties: boolean;
        Suspects: boolean;
    } | null>;
    /**
     * @returns {Promise<Uint8Array>} A promise that is resolved with a
     *   {Uint8Array} containing the raw data of the PDF document.
     */
    getData(): Promise<Uint8Array>;
    /**
     * @param {SaveDocumentParameters} [params] - Save parameters.
     * @returns {Promise<Uint8Array<ArrayBuffer>>} A promise that is
     *   resolved with a {Uint8Array<ArrayBuffer>} containing the
     *   full data of the saved document.
     */
    saveDocument(params?: SaveDocumentParameters): Promise<Uint8Array<ArrayBuffer>>;
    /**
     * @typedef {object} PageInfo
     * @property {null|Uint8Array} [document]
     * @property {ImageBitmap} [image] Image to insert as a synthetic page.
     * @property {Array<Array<number>|number>} [includePages]
     *  included ranges or indices.
     * @property {Array<Array<number>|number>} [excludePages]
     *  excluded ranges or indices.
     * @property {Array<number>} [pageIndices] Explicit 0-based positions in the
     *  final document for pages contributed by this entry. If shorter than the
     *  filtered page list, the remaining pages are placed in the first free
     *  slots at extraction time. Positions must not overlap with those of
     *  other entries, and the union of all explicit/auto-filled positions
     *  across the call must form a dense `[0, N)` range (where `N` is the
     *  total page count of the final document) — sparse layouts leave empty
     *  slots and are not supported. Cannot be combined with `insertAfter` on
     *  the same entry, and must fully cover the filtered page list when any
     *  entry in the same call specifies `insertAfter` (partial arrays are
     *  rejected in that case).
     * @property {number} [insertAfter] 0-based index in the base sequential
     *  sequence (the concatenation of entries that have neither `pageIndices`
     *  nor `insertAfter`) after which to insert the pages. When every
     *  contributing entry carries explicit `pageIndices`, this is interpreted
     *  against that explicit layout instead, shifting any existing positions
     *  beyond the insertion point to make room. Use `-1` to insert before
     *  everything. Values beyond the current layout are clamped so the pages
     *  are appended at the end. Cannot be combined with `pageIndices` on the
     *  same entry.
     */
    /**
     * @param {Array<PageInfo>} pageInfos - The pages to extract.
     * @param {Int32Array} [copyLevels] - For each viewer page, its rank among the
     *  extracted pages sharing the same source page, or -1 if it isn't extracted.
     *  This routes editor annotations when the viewer contains multiple copies
     *  of a source page.
     * @param {object} [options]
     * @param {function(Array<object>): Promise<Uint8Array | null>}
     *   [options.printToPDF] - Generates appearances for edited annotations in
     *   the extracted pages.
     * @param {boolean | "non-forms"} [options.flatten] - Flatten extracted
     *   annotations; see {@link SaveDocumentParameters}. The default value is
     *   `false`.
     * @param {"display" | "print"} [options.intent] - Visibility to use when
     *   flattening; see {@link SaveDocumentParameters}. The default value is
     *   `"print"`.
     * @returns {Promise<Uint8Array|null>} The extracted PDF bytes, or `null`
     *   if extraction fails.
     */
    extractPages(pageInfos: Array<{
        document?: Uint8Array<ArrayBufferLike> | null | undefined;
        /**
         * Image to insert as a synthetic page.
         */
        image?: ImageBitmap | undefined;
        /**
         * included ranges or indices.
         */
        includePages?: (number | number[])[] | undefined;
        /**
         * excluded ranges or indices.
         */
        excludePages?: (number | number[])[] | undefined;
        /**
         * Explicit 0-based positions in the
         * final document for pages contributed by this entry. If shorter than the
         * filtered page list, the remaining pages are placed in the first free
         * slots at extraction time. Positions must not overlap with those of
         * other entries, and the union of all explicit/auto-filled positions
         * across the call must form a dense `[0, N)` range (where `N` is the
         * total page count of the final document) — sparse layouts leave empty
         * slots and are not supported. Cannot be combined with `insertAfter` on
         * the same entry, and must fully cover the filtered page list when any
         * entry in the same call specifies `insertAfter` (partial arrays are
         * rejected in that case).
         */
        pageIndices?: number[] | undefined;
        /**
         * 0-based index in the base sequential
         * sequence (the concatenation of entries that have neither `pageIndices`
         * nor `insertAfter`) after which to insert the pages. When every
         * contributing entry carries explicit `pageIndices`, this is interpreted
         * against that explicit layout instead, shifting any existing positions
         * beyond the insertion point to make room. Use `-1` to insert before
         * everything. Values beyond the current layout are clamped so the pages
         * are appended at the end. Cannot be combined with `pageIndices` on the
         * same entry.
         */
        insertAfter?: number | undefined;
    }>, copyLevels?: Int32Array, options?: {
        printToPDF?: ((arg0: Array<object>) => Promise<Uint8Array | null>) | undefined;
        flatten?: boolean | "non-forms" | undefined;
        intent?: "display" | "print" | undefined;
    }): Promise<Uint8Array | null>;
    /**
     * @returns {Promise<{ length: number }>} A promise that is resolved when the
     *   document's data is loaded. It is resolved with an {Object} that contains
     *   the `length` property that indicates size of the PDF data in bytes.
     */
    getDownloadInfo(): Promise<{
        length: number;
    }>;
    /**
     * Cleans up resources allocated by the document on both the main and worker
     * threads.
     *
     * NOTE: Do not, under any circumstances, call this method when rendering is
     * currently ongoing since that may lead to rendering errors.
     * @param {boolean} [keepLoadedFonts] - Let fonts remain attached to the DOM.
     *   NOTE: This will increase persistent memory usage, hence don't use this
     *   option unless absolutely necessary. The default value is `false`.
     * @returns {Promise} A promise that is resolved when clean-up has finished.
     */
    cleanup(keepLoadedFonts?: boolean): Promise<any>;
    /**
     * @param {RefProxy} ref - The page reference.
     * @returns {number | null} The page number, if it's cached.
     */
    cachedPageNumber(ref: RefProxy): number | null;
    /**
     * @type {DocumentInitParameters} A subset of the current
     *   {DocumentInitParameters}, which are needed in the viewer.
     */
    get loadingParams(): DocumentInitParameters;
    /**
     * @type {PDFDocumentLoadingTask} The loadingTask for the current document.
     */
    get loadingTask(): PDFDocumentLoadingTask;
    /**
     * @returns {Promise<Map<string, Array<object>> | null>} A promise that is
     *   resolved with a {Map} containing /AcroForm field data for the JS sandbox,
     *   or `null` when no field data is present in the PDF file.
     */
    getFieldObjects(): Promise<Map<string, Array<object>> | null>;
    /**
     * @returns {Promise<Array<object> | null>} A promise that is resolved
     *   with an {Array} of digital signature metadata (signerName, reason,
     *   signingTime, byteRange, subFilter, …), or `null` when the document
     *   has no signatures. The PKCS#7 blob and signed-data byte spans
     *   needed for verification are fetched separately via
     *   {@link PDFDocumentProxy.getSignatureData} so they don't ride the
     *   worker boundary unless verification is actually requested.
     */
    getSignatures(): Promise<Array<object> | null>;
    /**
     * @param {string} id Signature `id` from a {@link getSignatures} entry.
     * @returns {Promise<{ data: Uint8Array[], pkcs7: Uint8Array } | null>}
     *   The byte payload needed to verify the signature, or `null` if the
     *   id is unknown.
     */
    getSignatureData(id: string): Promise<{
        data: Uint8Array[];
        pkcs7: Uint8Array;
    } | null>;
    /**
     * @returns {Promise<boolean>} A promise that is resolved with `true`
     *   if some /AcroForm fields have JavaScript actions.
     */
    hasJSActions(): Promise<boolean>;
    /**
     * @returns {Promise<Array<string> | null>} A promise that is resolved with an
     *   {Array<string>} containing IDs of annotations that have a calculation
     *   action, or `null` when no such annotations are present in the PDF file.
     */
    getCalculationOrderIds(): Promise<Array<string> | null>;
}
/**
 * Page getViewport parameters.
 * @typedef {object} GetViewportParameters
 * @property {number} scale - The desired scale of the viewport.
 * @property {number} [rotation] - The desired rotation, in degrees, of
 *   the viewport. If omitted it defaults to the page rotation.
 * @property {number} [offsetX] - The horizontal, i.e. x-axis, offset.
 *   The default value is `0`.
 * @property {number} [offsetY] - The vertical, i.e. y-axis, offset.
 *   The default value is `0`.
 * @property {boolean} [dontFlip] - If true, the y-axis will not be
 *   flipped. The default value is `false`.
 */
/**
 * Page getTextContent parameters.
 * @typedef {object} getTextContentParameters
 * @property {boolean} [enableMarkedContent] - When true, include marked-content
 *   items for sequences with an MCID and for artifacts. The default is `true`.
 * @property {boolean} [enableNormalization] - When true the text is
 *   normalized in the worker-thread. The default is `true`.
 * @property {boolean} [includeTextLayerFonts] - When true generate the fonts
 *   used by {@link TextLayer}, and fit the text items to them. Only needed
 *   for rendering a text layer. The default is `false`.
 */
/**
 * Page text content.
 * @typedef {object} TextContent
 * @property {Array<TextItem | TextMarkedContent>} items - Array of
 *   {@link TextItem} and {@link TextMarkedContent} objects. TextMarkedContent
 *   items are included when enableMarkedContent is true.
 * @property {Record<string, TextStyle>} styles - {@link TextStyle} objects,
 *   indexed by font name.
 * @property {string | null} lang - The document /Lang attribute.
 */
/**
 * Page text content part.
 * @typedef {object} TextItem
 * @property {string} str - Text content.
 * @property {string} dir - Text direction: 'ttb', 'ltr' or 'rtl'.
 * @property {Float32Array} transform - Six-element transformation matrix.
 * @property {number} width - Width in device space.
 * @property {number} height - Height in device space.
 * @property {string} fontName - Font name used by PDF.js for converted font.
 * @property {boolean} hasEOL - Indicating if the text content is followed by a
 *   line-break.
 * @property {number} [letterSpacing] - Additional letter spacing, in em.
 * @property {number} [wordSpacing] - Additional word spacing, in em.
 * @property {number} [textLayerAdvance] - Advance of the text in the generated
 *   font, without the letter and word spacing, in em.
 * @property {string} [textLayerLigature] - OpenType feature that selects the
 *   glyph for this span in the generated font.
 * @property {string} [textLayerStr] - Text with fixed-width spaces for
 *   rendering with the generated font. It has the same length as `str`.
 */
/**
 * Page text marked content part.
 * @typedef {object} TextMarkedContent
 * @property {string} type - Either 'beginMarkedContent',
 *   'beginMarkedContentProps', or 'endMarkedContent'.
 * @property {string} id - The marked content identifier. Only used for type
 *   'beginMarkedContentProps'.
 */
/**
 * Text style.
 * @typedef {object} TextStyle
 * @property {number} ascent - Font ascent.
 * @property {number} descent - Font descent.
 * @property {boolean} vertical - Whether or not the text is in vertical mode.
 * @property {string} fontFamily - The possible font family.
 * @property {TextLayerFont} [textLayerFont] - The generated font for the text
 *   layer, when available.
 */
/**
 * A font with empty glyphs, having the advances of the PDF font, and a line
 * height of one em. For a vertical font, they're the vertical advances.
 * @typedef {object} TextLayerFont
 * @property {string} name - Font family name.
 * @property {Uint8Array} data - TrueType font.
 * @property {number} ascent - Fraction of the em above the baseline.
 * @property {number} advanceScale - Multiplier from encoded to PDF advances.
 */
/**
 * Page annotation parameters.
 * @typedef {object} GetAnnotationsParameters
 * @property {string} [intent] - Determines the annotations that are fetched,
 *   can be 'display' (viewable annotations), 'print' (printable annotations),
 *   or 'any' (all annotations). The default value is 'display'.
 */
/**
 * Page render parameters.
 * @typedef {object} RenderParameters
 * @property {HTMLCanvasElement|null} canvas - A DOM Canvas object. The default
 *   value is the canvas associated with the `canvasContext` parameter if no
 *   value is provided explicitly.
 * @property {PageViewport} viewport - Rendering viewport obtained by calling
 *   the `PDFPageProxy.getViewport` method.
 * @property {CanvasRenderingContext2D} [canvasContext] - 2D context of a DOM
 *   Canvas object for backwards compatibility; it is recommended to use the
 *   `canvas` parameter instead.
 *   If the context must absolutely be used to render the page, the canvas must
 *   be null.
 * @property {string} [intent] - Rendering intent, can be 'display', 'print',
 *   or 'any'. The default value is 'display'.
 * @property {number} [annotationMode] Controls which annotations are rendered
 *   onto the canvas, for annotations with appearance-data; the values from
 *   {@link AnnotationMode} should be used. The following values are supported:
 *    - `AnnotationMode.DISABLE`, which disables all annotations.
 *    - `AnnotationMode.ENABLE`, which includes all possible annotations (thus
 *      it also depends on the `intent`-option, see above).
 *    - `AnnotationMode.ENABLE_FORMS`, which excludes annotations that contain
 *      interactive form elements (those will be rendered in the display layer).
 *    - `AnnotationMode.ENABLE_STORAGE`, which includes all possible annotations
 *      (as above) but where interactive form elements are updated with data
 *      from the {@link AnnotationStorage}-instance; useful e.g. for printing.
 *   The default value is `AnnotationMode.ENABLE`.
 * @property {Array<any>} [transform] - Additional transform, applied just
 *   before viewport transform.
 * @property {CanvasGradient | CanvasPattern | string} [background] - Background
 *   to use for the canvas.
 *   Any valid `canvas.fillStyle` can be used: a `DOMString` parsed as CSS
 *   <color> value, a `CanvasGradient` object (a linear or radial gradient) or
 *   a `CanvasPattern` object (a repetitive image). The default value is
 *   'rgb(255,255,255)'.
 *
 *   NOTE: This option may be partially, or completely, ignored when the
 *   `pageColors`-option is used.
 * @property {object} [pageColors] - Overwrites background and foreground colors
 *   with user defined ones in order to improve readability in high contrast
 *   mode.
 * @property {Promise<OptionalContentConfig>} [optionalContentConfigPromise] -
 *   A promise that should resolve with an {@link OptionalContentConfig}
 *   created from `PDFDocumentProxy.getOptionalContentConfig`. If `null`,
 *   the configuration will be fetched automatically with the default visibility
 *   states set.
 * @property {Map<string, HTMLCanvasElement>} [annotationCanvasMap] - Map some
 *   annotation ids with canvases used to render them.
 * @property {PrintAnnotationStorage} [printAnnotationStorage]
 * @property {boolean} [isEditing] - Render the page in editing mode.
 * @property {boolean} [recordImages] - Record the location of images in the PDF
 * @property {boolean} [recordOperations] - Record the dependencies and bounding
 *   boxes of all PDF operations that render onto the canvas.
 * @property {boolean} [partialFrames] - Emit partial renderings of the page
 *   through `RenderTask.onFrame` while it is being drawn. Only has an effect
 *   when the page is rendered in a renderer worker.
 * @property {OperationsFilter} [operationsFilter] - If provided, only
 *   run for which this function returns `true`.
 */
/**
 * @callback OperationsFilter
 * @param {number} index - The index of the operation.
 * @param {PDFOperatorList} operatorList - The page operator list.
 * @returns {boolean} If false, the operation is ignored.
 */
/**
 * Page getOperatorList parameters.
 * @typedef {object} GetOperatorListParameters
 * @property {string} [intent] - Rendering intent, can be 'display', 'print',
 *   or 'any'. The default value is 'display'.
 * @property {number} [annotationMode] Controls which annotations are included
 *   in the operatorList, for annotations with appearance-data; the values from
 *   {@link AnnotationMode} should be used. The following values are supported:
 *    - `AnnotationMode.DISABLE`, which disables all annotations.
 *    - `AnnotationMode.ENABLE`, which includes all possible annotations (thus
 *      it also depends on the `intent`-option, see above).
 *    - `AnnotationMode.ENABLE_FORMS`, which excludes annotations that contain
 *      interactive form elements (those will be rendered in the display layer).
 *    - `AnnotationMode.ENABLE_STORAGE`, which includes all possible annotations
 *      (as above) but where interactive form elements are updated with data
 *      from the {@link AnnotationStorage}-instance; useful e.g. for printing.
 *   The default value is `AnnotationMode.ENABLE`.
 * @property {PrintAnnotationStorage} [printAnnotationStorage]
 * @property {boolean} [isEditing] - Render the page in editing mode.
 */
/**
 * Structure tree node. The root node will have a role "Root".
 * @typedef {object} StructTreeNode
 * @property {Array<StructTreeNode | StructTreeContent>} children - Array of
 *   {@link StructTreeNode} and {@link StructTreeContent} objects.
 * @property {string} role - element's role, already mapped if a role map exists
 * in the PDF.
 * @property {string} [structId] - A table header's structure element
 *   identifier, i.e. its `ID` entry. Note that this is unrelated to the `id`
 *   property of a {@link StructTreeContent} object.
 * @property {number} [rowSpan] - The number of rows spanned by a table cell.
 * @property {number} [colSpan] - The number of columns spanned by a table cell.
 * @property {Array<string>} [headers] - The `structId` values of the table
 *   headers associated with a table cell.
 * @property {"Row" | "Column" | "Both"} [scope] - The cells to which a table
 *   header applies.
 * @property {string} [short] - An abbreviated version of a table header's
 *   content.
 * @property {string} [summary] - A summary of a table's purpose and structure.
 */
/**
 * Structure tree content.
 * @typedef {object} StructTreeContent
 * @property {string} type - either "content" for page and stream structure
 *   elements or "object" for object references.
 * @property {string} id - unique id that will map to the text layer.
 */
/**
 * PDF page operator list.
 * @typedef {object} PDFOperatorList
 * @property {Array<number>} fnArray - Array containing the operator functions.
 * @property {Array<any>} argsArray - Array containing the arguments of the
 *   functions.
 */
/**
 * Proxy to a `PDFPage` in the worker thread.
 */
export class PDFPageProxy {
    static #idCounter: number;
    constructor(pageIndex: any, pageInfo: any, transport: any, pagesMapper: any, pdfBug?: boolean);
    _pageIndex: any;
    _id: number;
    _pageInfo: any;
    _transport: any;
    _stats: StatTimer | null;
    _pdfBug: boolean;
    /** @type {PDFObjects} */
    commonObjs: PDFObjects;
    objs: PDFObjects;
    _intentStates: Map<any, any>;
    destroyed: boolean;
    recordedBBoxes: any;
    imageCoordinates: any;
    clone(id: any): PDFPageProxy;
    /**
     * @param {number} value - The page number to set. First page is 1.
     */
    set pageNumber(value: number);
    /**
     * @type {number} Page number of the page. First page is 1.
     */
    get pageNumber(): number;
    /**
     * @type {number} The number of degrees the page is rotated clockwise.
     */
    get rotate(): number;
    /**
     * @type {RefProxy | null} The reference that points to this page.
     */
    get ref(): RefProxy | null;
    /**
     * @type {number} The default size of units in 1/72nds of an inch.
     */
    get userUnit(): number;
    /**
     * @type {Array<number>} An array of the visible portion of the PDF page in
     *   user space units [x1, y1, x2, y2].
     */
    get view(): Array<number>;
    /**
     * @param {GetViewportParameters} params - Viewport parameters.
     * @returns {PageViewport} Contains 'width' and 'height' properties
     *   along with transforms required for rendering.
     */
    getViewport({ scale, rotation, offsetX, offsetY, dontFlip, }?: GetViewportParameters): PageViewport;
    /**
     * @param {GetAnnotationsParameters} [params] - Annotation parameters.
     * @returns {Promise<Array<any>>} A promise that is resolved with an
     *   {Array} of the annotation objects.
     */
    getAnnotations({ intent }?: GetAnnotationsParameters): Promise<Array<any>>;
    /**
     * @returns {Promise<Map | null>} A promise that is resolved with a {Map} with
     *   the JavaScript actions, or `null` if no JavaScript exists.
     */
    getJSActions(): Promise<Map<any, any> | null>;
    /**
     * @type {object} The filter factory instance.
     */
    get filterFactory(): object;
    /**
     * @type {DocumentInitParameters} A subset of the current
     *   {DocumentInitParameters}, which are needed in the viewer.
     */
    get loadingParams(): DocumentInitParameters;
    /**
     * @type {boolean} True if only XFA form.
     */
    get isPureXfa(): boolean;
    /**
     * @returns {Promise<object | null>} A promise that is resolved with
     *   an {Object} with a fake DOM object (a tree structure where elements
     *   are {Object} with a name, attributes (class, style, ...), value and
     *   children, very similar to a HTML DOM tree), or `null` if no XFA exists.
     */
    getXfa(): Promise<object | null>;
    /**
     * Begins the process of rendering a page to the desired context.
     * @param {RenderParameters} params - Page render parameters.
     * @returns {RenderTask} An object that contains a promise that is
     *   resolved when the page finishes rendering.
     */
    render({ canvasContext, canvas, viewport, intent, annotationMode, transform, background, optionalContentConfigPromise, annotationCanvasMap, pageColors, printAnnotationStorage, isEditing, recordImages, recordOperations, partialFrames, operationsFilter, }: RenderParameters): RenderTask;
    /**
     * @param {GetOperatorListParameters} params - Page getOperatorList
     *   parameters.
     * @returns {Promise<PDFOperatorList>} A promise resolved with an
     *   {@link PDFOperatorList} object that represents the page's operator list.
     */
    getOperatorList({ intent, annotationMode, printAnnotationStorage, isEditing, }?: GetOperatorListParameters): Promise<PDFOperatorList>;
    /**
     * NOTE: All occurrences of whitespace will be replaced by
     * standard spaces (0x20).
     * @param {getTextContentParameters} params - getTextContent parameters.
     * @returns {ReadableStream} Stream for reading text content chunks.
     */
    streamTextContent({ enableMarkedContent, enableNormalization, includeTextLayerFonts, }?: getTextContentParameters): ReadableStream;
    /**
     * NOTE: All occurrences of whitespace will be replaced by
     * standard spaces (0x20).
     * @param {getTextContentParameters} params - getTextContent parameters.
     * @returns {Promise<TextContent>} A promise that is resolved with a
     *   {@link TextContent} object that represents the page's text content.
     */
    getTextContent(params?: getTextContentParameters): Promise<TextContent>;
    /**
     * @returns {Promise<StructTreeNode>} A promise that is resolved with a
     *   {@link StructTreeNode} object that represents the page's structure tree,
     *   or `null` when no structure tree is present for the current page.
     */
    getStructTree(): Promise<StructTreeNode>;
    /**
     * Destroys the page object.
     * @private
     */
    private _destroy;
    /**
     * Cleans up resources allocated by the page.
     * @param {boolean} [resetStats] - Reset page stats, if enabled.
     *   The default value is `false`.
     * @returns {boolean} Indicates if clean-up was successfully run.
     */
    cleanup(resetStats?: boolean): boolean;
    /**
     * @private
     */
    private _startRenderPage;
    /**
     * @private
     */
    private _renderPageChunk;
    /**
     * @private
     */
    private _pumpOperatorList;
    /**
     * @private
     */
    private _abortOperatorList;
    /**
     * @type {StatTimer | null} Returns page stats, if enabled; returns `null`
     *   otherwise.
     */
    get stats(): StatTimer | null;
    #private;
}
/**
 * @typedef {object} PDFWorkerParameters
 * @property {string} [name] - The name of the worker.
 * @property {Worker} [port] - The `workerPort` object.
 * @property {number} [verbosity] - Controls the logging level;
 *   the constants from {@link VerbosityLevel} should be used.
 */
/**
 * PDF.js web worker abstraction that controls the instantiation of PDF
 * documents. Message handlers are used to pass information from the main
 * thread to the worker thread and vice versa. If the creation of a web
 * worker is not possible, a "fake" worker will be used instead.
 * @param {PDFWorkerParameters} params - The worker initialization parameters.
 */
export class PDFWorker {
    static #fakeWorkerId: number;
    static #isWorkerDisabled: boolean;
    static #workerPorts: WeakMap<object, any>;
    /**
     * @param {PDFWorkerParameters} params - The worker initialization parameters.
     * @returns {PDFWorker}
     */
    static create(params: PDFWorkerParameters): PDFWorker;
    /**
     * The current `workerSrc`, when it exists.
     * @type {string}
     */
    static get workerSrc(): string;
    static get #mainThreadWorkerMessageHandler(): any;
    static get _setupFakeWorkerGlobal(): any;
    constructor({ name, port, verbosity, cspPolicyService, }?: {
        name?: null | undefined;
        port?: null | undefined;
        verbosity?: number | undefined;
    });
    name: any;
    destroyed: boolean;
    verbosity: number;
    /**
     * Promise for worker initialization completion.
     * @type {Promise<void>}
     */
    get promise(): Promise<void>;
    /**
     * The current `workerPort`, when it exists.
     * @type {Worker}
     */
    get port(): Worker;
    /**
     * The current MessageHandler-instance.
     * @type {MessageHandler}
     */
    get messageHandler(): MessageHandler;
    _initialize(cspPolicyService: any): void;
    /**
     * Destroys the worker instance.
     */
    destroy(): void;
    #private;
}
/**
 * Allows controlling of the rendering tasks.
 */
export class RenderTask {
    constructor(internalRenderTask: any);
    _internalRenderTask: null;
    /**
     * Callback for incremental rendering -- a function that will be called
     * each time the rendering is paused.  To continue rendering call the
     * function that is the first argument to the callback.
     * @type {Function}
     */
    onContinue: Function;
    /**
     * A function that will be synchronously called when the rendering tasks
     * finishes with an error (either because of an actual error, or because the
     * rendering is cancelled).
     * @type {Function}
     * @param {Error} error
     */
    onError: Function;
    /**
     * Callback invoked after a frame from the renderer worker has been drawn
     * onto the canvas, including the final one.
     * @type {Function}
     */
    onFrame: Function;
    /**
     * Promise for rendering task completion.
     * @type {Promise<void>}
     */
    get promise(): Promise<void>;
    /**
     * Cancels the rendering task. If the task is currently rendering it will
     * not be cancelled until graphics pauses with a timeout. The promise that
     * this object extends will be rejected when cancelled.
     * @param {number} [extraDelay]
     */
    cancel(extraDelay?: number): void;
    /**
     * Whether form fields are rendered separately from the main operatorList.
     * @type {boolean}
     */
    get separateAnnots(): boolean;
    get imageCoordinates(): any;
    /**
     * @type {boolean} Whether this render task draws in a renderer worker.
     */
    get isWorkerRendering(): boolean;
}
/** @type {string} */
export const version: string;
import { PageViewport } from "./page_viewport.js";
import { OptionalContentConfig } from "./optional_content_config.js";
import { PrintAnnotationStorage } from "./annotation_storage.js";
import { PagesMapper } from "./pages_mapper.js";
import { AnnotationStorage } from "./annotation_storage.js";
import type { CatalogAttachment } from "../core/catalog.js";
import type { CatalogAttachmentContent } from "../core/catalog.js";
import { Metadata } from "./metadata.js";
import { StatTimer } from "./api_utils.js";
import { PDFObjects } from "./pdf_objects.js";
import { MessageHandler } from "../shared/message_handler.js";
