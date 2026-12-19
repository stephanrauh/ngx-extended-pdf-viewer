export function docProperties(pdfDocument: any): Promise<any>;
export class GenericScripting {
    constructor(sandboxBundleSrc: any, wasmUrl: any);
    _ready: Promise<any>;
    ngxSandbox: any;
    createSandbox(data: any): Promise<void>;
    /**
     * @param {object} event - The event to dispatch.
     * @returns {Promise<void>} Resolved after the synchronous sandbox dispatch,
     *   without waiting for timers scheduled by the script.
     */
    dispatchEventInSandbox(event: object): Promise<void>;
    destroySandbox(): Promise<void>;
}
