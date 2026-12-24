import { rect, type Rect } from './tiling.ts';
export function ease(t: number, a: number, b: number) {
	const x = Math.max(0, Math.min(1, (t - a) / (b - a)));
	return x * x * (3 - 2 * x);
}
export function mix(a: Rect, b: Rect, t: number) {
	if (t === 0) return a;
	if (t === 1) return b;
	return rect(
		a.x + (b.x - a.x) * t,
		a.y + (b.y - a.y) * t,
		a.w + (b.w - a.w) * t,
		a.h + (b.h - a.h) * t,
	);
}
export function zoom(f: Rect, k: number, x = f.x + f.w / 2, y = f.y + f.h / 2) {
	return rect(x + (f.x - x) * k, y + (f.y - y) * k, f.w * k, f.h * k);
}
export const screen = rect(0, 0, 2560, 1440);
export type Pane = {
	app: string;
	box: Rect;
	focus?: boolean;
	scale?: number;
	card?: number;
	pin?: boolean;
	typed?: string;
	title?: string;
	highlight?: number;
	layer?: number;
	thumbnail?: number;
	radius?: number;
	gap?: number;
	tone?: string;
	elevation?: number;
};
export type Scene = {
	panes: Pane[];
	keys: string;
	drawer?: number;
	dim?: number;
	query?: string;
	count?: number;
	pointer?: number;
};
