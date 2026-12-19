export class InkDrawOutline extends Outline {
    static deserialize(pageX: any, pageY: any, pageWidth: any, pageHeight: any, innerMargin: any, { paths: { lines, points }, rotation, thickness }: {
        paths: {
            lines: any;
            points: any;
        };
        rotation: any;
        thickness: any;
    }): any;
    build(lines: any, parentWidth: any, parentHeight: any, parentScale: any, rotation: any, thickness: any, innerMargin: any): void;
    get thickness(): any;
    setLastElement(element: any): {
        path: {
            d: any;
        };
    };
    removeLastElement(): {
        path: {
            d: any;
        };
    };
    toSVGPath(): any;
    serialize([pageX, pageY, pageWidth, pageHeight]: [any, any, any, any], isForCopying: any): {
        lines: any[];
        points: any[];
        rect: any[];
    };
    get box(): any;
    updateProperty(name: any, value: any): any;
    updateParentDimensions([width, height]: [any, any], scale: any): any;
    updateRotation(rotation: any): {
        path: {
            transform: string;
        };
    };
    /** @inheritdoc */
    setRotation(rotation: any): {
        root: {
            viewBox: any;
        };
        path: {
            "transform-origin": string;
        };
    };
    get viewBox(): any;
    get defaultProperties(): {
        root: {
            viewBox: any;
        };
        path: {
            "transform-origin": string;
        };
    };
    get rotationTransform(): string;
    getPathResizingSVGProperties([newX, newY, newWidth, newHeight]: [any, any, any, any]): {
        path: {
            "transform-origin": string;
            transform: string;
        };
    };
    getPathResizedSVGProperties([newX, newY, newWidth, newHeight]: [any, any, any, any]): {
        root: {
            viewBox: any;
        };
        path: {
            "transform-origin": string;
        };
    };
    getPathTranslatedSVGProperties([newX, newY]: [any, any], [width, height]: [any, any]): {
        root: {
            viewBox: any;
        };
        path: {
            "transform-origin": string;
        };
    };
    get defaultSVGProperties(): {
        rootClass: {
            draw: boolean;
        };
        bbox: any;
        root: {
            viewBox: any;
        };
        path: {
            "transform-origin": string;
        };
    };
    #private;
}
export class InkDrawOutliner {
    constructor(x: any, y: any, parentWidth: any, parentHeight: any, rotation: any, thickness: any, timeStamp: any);
    updateProperty(name: any, value: any): void;
    isEmpty(): boolean;
    isCancellable(): boolean;
    add(x: any, y: any, timeStamp: any): {
        path: {
            d: string;
        };
    };
    addPoints(points: any, timeStamps: any): {
        path: {
            d: string;
        };
    };
    end(x: any, y: any, timeStamp: any): {
        path: {
            d: string;
        };
    };
    startNew(x: any, y: any, parentWidth: any, parentHeight: any, rotation: any, timeStamp: any): null;
    getLastElement(): any;
    setLastElement(element: any): {
        path: {
            d: any;
        };
    };
    removeLastElement(): {
        path: {
            d: any;
        };
    };
    getOutlines(parentWidth: any, parentHeight: any, scale: any, innerMargin: any): InkDrawOutline;
    get defaultSVGProperties(): {
        root: {
            viewBox: string;
        };
        rootClass: {
            draw: boolean;
        };
        bbox: number[];
    };
    #private;
}
import { Outline } from "./outline.js";
