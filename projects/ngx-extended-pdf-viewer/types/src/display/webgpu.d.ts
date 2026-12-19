/**
 * Start WebGPU setup on the first eligible draw. Return null to use software
 * rasterization while setup is pending or WebGPU is unavailable.
 * @param {number} vertexCount
 * @param {object} context - Vertex coordinates, colors, and affine transform.
 * @param {Uint8Array|null} backgroundColor - RGB values or null.
 * @param {number} paddedWidth
 * @param {number} paddedHeight
 * @param {number} borderSize
 * @returns {ImageBitmap | null}
 */
export function drawMeshWithGPU(vertexCount: number, context: object, backgroundColor: Uint8Array | null, paddedWidth: number, paddedHeight: number, borderSize: number): ImageBitmap | null;
