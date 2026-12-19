export function applyOpacity(color: any, opacity: any): any;
export function computeLuminance(x: any): number;
/**
 * Adjust the HSL lightness of the base color to reach a contrast ratio
 * of 12:1, 7:1, or 4.5:1 against the fixed color, in order of preference.
 * @param {Array<number>} baseColor - The base RGB color, with byte channels.
 * @param {Array<number>} fixedColor - The fixed RGB color, with byte channels.
 * @returns {string}
 */
export function findContrastColor(baseColor: Array<number>, fixedColor: Array<number>): string;
export function getCurrentTransform(ctx: any): any[];
export function getCurrentTransformInverse(ctx: any): any[];
export function getRGB(color: any): any[];
export function getRGBA(color: any): any[] | null;
export function makePathFromDrawOPS(data: any): Path2D;
export class PixelsPerInch {
    static CSS: number;
    static PDF: number;
    static PDF_TO_CSS_UNITS: number;
}
export function relativeLuminance([r, g, b]: [any, any, any]): number;
declare const RenderingCancelledException_base: any;
export class RenderingCancelledException extends RenderingCancelledException_base {
    [x: string]: any;
    constructor(msg: any, extraDelay?: number);
    extraDelay: number;
}
export function yieldToEventLoop(): any;
export {};
