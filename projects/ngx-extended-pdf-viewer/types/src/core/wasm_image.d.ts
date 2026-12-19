export class WasmImage {
    static #instances: Set<any>;
    static get instance(): void;
    static cleanup(context: any): void;
    constructor(filename: any, noWasmFilename: any);
    _filename: any;
    _noWasmFilename: any;
    _getModule(context: any, loadDecoder: any): any;
    decode(context: any, bytes: any, _params: any): Promise<void>;
    #private;
}
