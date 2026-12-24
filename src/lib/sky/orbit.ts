// The nucleus traverses the viewport in 16 seconds. Allow the entire
// fading tail to clear the frame before the next orbit.
export function flight(seconds: number, w: number, h: number, ceiling = h * 0.54, header = 0) {
	const visit = Math.floor(seconds / 34);
	const x = 1.08 - (seconds % 34) / 16;
	const variation = Math.sin(visit * 2.4);
	const aspect = Math.min(1, Math.max(0, (h / w - 0.68) / 0.68));
	const first = Math.min(
		ceiling,
		Math.max(header + 12, h * (0.106 + 0.18 * aspect + 0.037 * variation)),
	);
	const end = Math.min(ceiling, h * (0.52 + 0.13 * aspect - 0.04 * variation));
	const rise = Math.max(0, end - first);
	const along = 1 - x;
	const y = first + rise * (0.45 * along + 0.55 * along * along);
	const angle = Math.atan((-rise * (0.45 + 1.1 * along)) / w);
	const proximity = Math.exp(-((x - 0.57) ** 2) / 0.23);
	const scale =
		(w / 1440) * (1 + aspect * 0.55) * (1 - 0.23 * Math.abs(variation)) * (0.32 + 0.77 * proximity);
	return {
		x: w * x,
		y,
		angle,
		scale,
		bend: Math.min(0.00018, (0.55 * rise * scale * Math.cos(angle) ** 3) / (w * w)),
		visible: x > -0.55,
	};
}
