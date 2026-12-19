export type Options = Object;
/**
 * Private scope / static initializer for decoder.
 *
 * @return {function(!Int8Array, ?Options=):!Int8Array}
 */
export function makeBrotliDecode(): (arg0: Int8Array, arg1: (Options | null) | undefined) => Int8Array;
