// Accumulate travel from the last turning point, ignoring subpixel reversals.
export function direction() {
	let pivot = 0,
		hidden = false;
	return (position: number) => {
		const y = Math.max(0, position);
		if (y < 8) {
			pivot = y;
			hidden = false;
		} else if (hidden) {
			pivot = Math.max(y, pivot);
			if (pivot - y >= 12) {
				hidden = false;
				pivot = y;
			}
		} else {
			pivot = Math.min(pivot, y);
			if (y - pivot >= 32) {
				hidden = true;
				pivot = y;
			}
		}
		return hidden;
	};
}
