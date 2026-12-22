/** True when the browser can create a WebGL context. Never throws. */
export function isWebGLAvailable(
  createCanvas: () => HTMLCanvasElement = () => document.createElement('canvas'),
): boolean {
  try {
    const canvas = createCanvas();
    const ctx =
      canvas.getContext('webgl2') ?? canvas.getContext('webgl') ?? canvas.getContext('experimental-webgl');
    return ctx !== null && ctx !== undefined;
  } catch {
    return false;
  }
}
