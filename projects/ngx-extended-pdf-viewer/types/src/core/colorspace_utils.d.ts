export class ColorSpaceUtils {
    static #cmykByContext: WeakMap<object, any>;
    static parse({ cs, xref, resources, pdfFunctionFactory, globalColorSpaceCache, localColorSpaceCache, }: {
        cs: any;
        xref: any;
        resources?: null | undefined;
        pdfFunctionFactory: any;
        globalColorSpaceCache: any;
        localColorSpaceCache: any;
    }): any;
    static #parseAndCacheGlobally(cs: any, csRef: any, options: any): any;
    /**
     * NOTE: This method should *only* be invoked from `this.#parse`,
     *       when parsing "sub" ColorSpaces.
     */
    static #subParse(cs: any, options: any): any;
    static #parse(cs: any, options: any): any;
    static get gray(): any;
    static get rgb(): any;
    static get rgba(): any;
    static get deviceCmyk(): any;
    static getCmyk(xref: any): any;
}
