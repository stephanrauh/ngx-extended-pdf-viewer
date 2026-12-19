export function clearUnicodeCaches(): void;
export function getCharUnicodeCategory(char: any): any;
/**
 * The glyph name to Unicode map to use when building a ToUnicode map, i.e. for
 * the extracted text. It maps Private Use Area glyphs to standard code points
 * and includes strings for glyphs that require several code points.
 * Use `getGlyphsUnicode` for font cmap lookups, which use Adobe Glyph List
 * values.
 * @param {string} [fontName] - The font name, including any subset prefix.
 */
export function getGlyphsUnicodeForText(fontName?: string): any;
export function getUnicodeForGlyph(name: any, glyphsUnicodeMap: any): any;
export function getUnicodeRangeFor(value: any, lastPosition?: number): number;
/**
 * @param {number|string} unicode - A value of `getGlyphsUnicodeForText`.
 * @returns {string}
 */
export function glyphUnicodeToString(unicode: number | string): string;
export function mapSpecialUnicodeValues(code: any): any;
