export class ColorConverters {
    static CMYK_G([c, y, m, k]: [any, any, any, any]): (string | number)[];
    static G_CMYK([g]: [any]): (string | number)[];
    static G_RGB([g]: [any]): any[];
    static G_rgb([g]: [any]): any[];
    static G_HTML([g]: [any]): string;
    static RGB_G([r, g, b]: [any, any, any]): (string | number)[];
    static RGB_rgb(color: any): any;
    static RGB_HTML(color: any): string;
    static T_HTML(): string;
    static T_rgb(): null[];
    static CMYK_RGB([c, y, m, k]: [any, any, any, any]): (string | number)[];
    static CMYK_rgb([c, y, m, k]: [any, any, any, any]): number[];
    static CMYK_HTML(components: any): string;
    static RGB_CMYK([r, g, b]: [any, any, any]): (string | number)[];
}
export const DateFormats: string[];
/**
 * Map the values to indices in exportValues, each value matching at most one
 * entry since export values may be duplicated: the preferred indices (e.g. the
 * current selection) come first, then the first matching entries.
 * @param {Array<string>} exportValues
 * @param {string|Array<string>|null} values
 * @param {Array<number>} [preferred]
 * @returns {Array<number>}
 */
export function getOptionIndices(exportValues: Array<string>, values: string | Array<string> | null, preferred?: Array<number>): Array<number>;
export const TimeFormats: string[];
