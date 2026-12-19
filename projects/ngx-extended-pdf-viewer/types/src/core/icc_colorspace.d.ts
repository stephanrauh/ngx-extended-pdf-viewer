export class IccColorSpace extends ColorSpace {
    static #loadPromises: WeakMap<object, any>;
    static #qcms: null;
    static #finalizer: null;
    static load(context: any): any;
    static createCmyk(context: any): Promise<IccColorSpace | null>;
    constructor(iccProfile: any, name: any, numComps: any);
    #private;
}
import { ColorSpace } from "./colorspace.js";
