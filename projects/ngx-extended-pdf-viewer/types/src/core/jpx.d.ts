declare const JpxError_base: any;
export class JpxError extends JpxError_base {
    [x: string]: any;
    constructor(msg: any);
}
export class JpxImage extends WasmImage {
    static get instance(): any;
    static parseImageProperties(stream: any): {
        width: number;
        height: number;
        bitsPerComponent: number;
        componentsCount: any;
    };
    decode(context: any, bytes: any, { numComponents, isIndexedColormap, smaskInData, reducePower, }?: {
        isIndexedColormap?: boolean | undefined;
        smaskInData?: boolean | undefined;
        reducePower?: number | undefined;
    }): Promise<any>;
}
import { WasmImage } from "./wasm_image.js";
export {};
