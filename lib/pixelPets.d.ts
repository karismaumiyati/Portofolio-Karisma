export interface PetLayer {
  name: string;
  px: Map<number, string>; // y * W + x -> color
}
export interface RenderOptions {
  shape: number;
  color?: string;
  cloth?: number;
  acc?: number[];
  anim?: 'idle' | 'walk' | 'fly';
  frame?: number;
}
declare const PX: {
  W: number;
  H: number;
  G: number;
  SHAPES: { n: string; speed: number; fps: number; hop?: number; fly: number; klik: 'terbang' | 'lompat' }[];
  COLORS: [name: string, hex: string][];
  CLOTHES: { n: string }[];
  ACC: { n: string; slot: string }[];
  /** `cup` is where a held item goes, in sprite pixels. */
  render(options: RenderOptions): PetLayer[] & { cup: [number, number] };
};
export default PX;
