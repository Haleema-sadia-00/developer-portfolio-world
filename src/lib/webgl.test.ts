import { describe, expect, it } from 'vitest';
import { isWebGLAvailable } from './webgl';

const fakeCanvas = (ctx: unknown) =>
  () =>
    ({ getContext: () => ctx }) as unknown as HTMLCanvasElement;

describe('isWebGLAvailable', () => {
  it('true when a context is returned', () => {
    expect(isWebGLAvailable(fakeCanvas({}))).toBe(true);
  });
  it('false when no context is available', () => {
    expect(isWebGLAvailable(fakeCanvas(null))).toBe(false);
  });
  it('false instead of throwing on errors', () => {
    expect(
      isWebGLAvailable(() => {
        throw new Error('blocked');
      }),
    ).toBe(false);
  });
});
