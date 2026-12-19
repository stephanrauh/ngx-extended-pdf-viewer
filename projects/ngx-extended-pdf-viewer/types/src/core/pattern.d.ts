export function clearPatternCaches(): void;
export class FunctionBasedShading extends BaseShading {
    static MAX_STEP_COUNT: number;
    constructor(dict: any, cs: any, fn: any);
    bbox: any;
    background: any;
    domain: any;
    matrix: any;
    bounds: number[];
    cs: any;
    fn: any;
    getSamplingGrid(transform: any): number[];
    getIR([stepsX, stepsY]: [any, any]): any[];
}
export function getTilingPatternIR(operatorList: any, dict: any, color: any, needsIsolation?: boolean): any[];
export class Pattern {
    static parseShading(shading: any, xref: any, res: any, pdfFunctionFactory: any, globalColorSpaceCache: any, localColorSpaceCache: any): Promise<FunctionBasedShading | RadialAxialShading | MeshShading | DummyShading>;
}
declare class BaseShading {
    static SMALL_NUMBER: number;
    getIR(): void;
}
declare class RadialAxialShading extends BaseShading {
    constructor(dict: any, cs: any, fn: any);
    shadingType: any;
    coordsArr: any;
    bbox: any;
    colorStops: any[];
    getIR(): any[];
}
declare class MeshShading extends BaseShading {
    static MIN_SPLIT_PATCH_CHUNKS_AMOUNT: number;
    static MAX_SPLIT_PATCH_CHUNKS_AMOUNT: number;
    static TRIANGLE_DENSITY: number;
    constructor(stream: any, cs: any, fn: any);
    shadingType: any;
    bbox: any;
    background: any;
    coords: any[];
    colors: any[];
    figures: any[];
    _decodeType4Shading(reader: any): void;
    _decodeType5Shading(reader: any, verticesPerRow: any): void;
    _decodeType6Shading(reader: any): void;
    _decodeType7Shading(reader: any): void;
    _buildFigureFromPatch(index: any): void;
    _updateBounds(): void;
    _packData(): void;
    getIR(): any[];
}
declare class DummyShading extends BaseShading {
    getIR(): string[];
}
export {};
