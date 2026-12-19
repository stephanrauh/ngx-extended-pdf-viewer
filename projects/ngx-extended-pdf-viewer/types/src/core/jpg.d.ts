import { JpegError } from "./jpeg_utils.js";
export class JpegImage {
    constructor(options: any);
    _colorTransform: any;
    parse(data: any, { dnlScanLines }?: {
        dnlScanLines?: null | undefined;
    }): any;
    width: any;
    height: any;
    jfif: {
        version: {
            major: any;
            minor: any;
        };
        densityUnits: any;
        xDensity: number;
        yDensity: number;
        thumbWidth: any;
        thumbHeight: any;
        thumbData: any;
    } | null | undefined;
    adobe: {
        version: number;
        flags0: number;
        flags1: number;
        transformCode: any;
    } | null | undefined;
    components: any[] | undefined;
    numComponents: number | undefined;
    get _isColorConversionNeeded(): boolean;
    _convertYccToRgb(data: any): any;
    _convertYccToRgba(data: any, out: any): any;
    _convertYcckToCmyk(data: any): any;
    getData({ width, height, forceRGBA, forceRGB, cmyk, }: {
        width: any;
        height: any;
        forceRGBA?: boolean | undefined;
        forceRGB?: boolean | undefined;
        cmyk?: any;
    }): any;
    #private;
}
export { JpegError };
