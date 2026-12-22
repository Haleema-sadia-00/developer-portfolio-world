/** Mutable camera target animated by GSAP ScrollTrigger, read by the 3D rig. */
export interface CameraState {
  x: number;
  y: number;
  z: number;
  lookY: number;
  lookX: number;
}

export const initialCameraState = (): CameraState => ({ x: -0.5, y: 3.35, z: 11.5, lookY: 0.85, lookX: -1.15 });
