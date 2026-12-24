// Port of halley-core/src/tiling.rs. All distances are logical output pixels.
export type Rect = { x: number; y: number; w: number; h: number };
export const rect = (x: number, y: number, w: number, h: number): Rect => ({ x, y, w, h });
type Axis = 'w' | 'h';
type Branch = { axis: Axis; parts: Part[] };
type Tree = number | Branch;
type Part = { tree: Tree; share: number };
export type Layout = { root?: Tree; order: number[] };
export type Room = { area: Rect; gap: number; least?: Record<number, [number, number]> };
const part = (tree: Tree, share = 1): Part => ({ tree, share });
const sum = (values: number[]) => values.reduce((a, b) => a + b, 0);
const total = (parts: Part[]) => sum(parts.map((p) => p.share));
const ids = (t: Tree): number[] => (typeof t === 'number' ? [t] : t.parts.flatMap((p) => ids(p.tree)));
function minimum(t: Tree, a: Axis, r: Room): number {
	if (typeof t === 'number') return r.least?.[t]?.[a === 'w' ? 0 : 1] ?? 1;
	const sizes = t.parts.map((p) => minimum(p.tree, a, r));
	return t.axis === a ? sum(sizes) + r.gap * (sizes.length - 1) : Math.max(...sizes);
}
function fits(t: Tree, r: Room) {
	return minimum(t, 'w', r) <= r.area.w && minimum(t, 'h', r) <= r.area.h;
}
function divide(parts: Part[], least: number[], length: number) {
	let room = length,
		weight = total(parts);
	const held = new Set<number>();
	if (sum(least) <= room)
		while (true) {
			const i = parts.findIndex((p, i) => !held.has(i) && (room * p.share) / weight < least[i]);
			if (i < 0) break;
			held.add(i);
			room -= least[i];
			weight -= parts[i].share;
		}
	const sizes = parts.map((p, i) =>
		held.has(i) ? least[i] : Math.floor((room * p.share) / weight + 1e-6),
	);
	let lost = length - sum(sizes);
	return sizes.map((v, i) => (!held.has(i) && lost-- > 0 ? v + 1 : v));
}
export function frames(l: Layout, r: Room) {
	const out = new Map<number, Rect>();
	function visit(t: Tree, f: Rect) {
		if (typeof t === 'number') {
			out.set(t, f);
			return;
		}
		const { axis, parts } = t,
			pos = axis === 'w' ? 'x' : 'y';
		const sizes = divide(
			parts,
			parts.map((p) => minimum(p.tree, axis, r)),
			Math.max(0, f[axis] - r.gap * (parts.length - 1)),
		);
		let start = f[pos];
		parts.forEach((p, i) => {
			visit(p.tree, { ...f, [pos]: start, [axis]: sizes[i] });
			start += sizes[i] + r.gap;
		});
	}
	if (l.root !== undefined) visit(l.root, r.area);
	return out;
}
function split(t: Tree, at: number, id: number, axis: Axis, after = true): Tree {
	function pair(share: number) {
		const p = [part(at, share), part(id, share)];
		return after ? p : p.reverse();
	}
	if (typeof t === 'number') return t === at ? { axis, parts: pair(1) } : t;
	const even = t.parts.every((p) => Math.abs(p.share - t.parts[0].share) <= t.parts[0].share * 0.001);
	return {
		...t,
		parts: t.parts.flatMap(({ tree, share }) =>
			tree === at && axis === t.axis
				? pair(even ? share : share / 2)
				: [part(split(tree, at, id, axis, after), share)],
		),
	};
}
export function withTile(
	l: Layout,
	id: number,
	used: number | null,
	r: Room,
	limits = [6, 480, 300],
): Layout | undefined {
	const [most, w, h] = limits;
	if (l.order.length >= most || l.order.includes(id)) return;
	const order = [...l.order, id];
	if (l.root === undefined) return fits(id, r) ? { root: id, order } : undefined;
	const before = frames(l, r);
	const candidates = [...l.order]
		.reverse()
		.sort((i, j) => {
			const a = before.get(i)!,
				b = before.get(j)!,
				diff = b.w * b.h - a.w * a.h;
			return Math.abs(diff) <= 2 * Math.max(a.w, a.h, b.w, b.h) ? 0 : diff;
		})
		.sort((a, b) => Number(b === used) - Number(a === used));
	for (const at of candidates) {
		const f = before.get(at)!;
		const axes: Axis[] = f.w >= f.h ? ['w', 'h'] : ['h', 'w'];
		for (const axis of axes) {
			const next = { root: split(l.root, at, id, axis), order };
			if (!fits(next.root, r)) continue;
			if (
				[...frames(next, r)].every(([i, f]) => {
					const b = before.get(i);
					return (b && f.w >= b.w && f.h >= b.h) || (f.w >= w && f.h >= h);
				})
			)
				return next;
			break;
		}
	}
}
function mapLeaves(t: Tree, fn: (id: number) => number): Tree {
	return typeof t === 'number'
		? fn(t)
		: { ...t, parts: t.parts.map((p) => part(mapLeaves(p.tree, fn), p.share)) };
}
export function around(windows: [number, number, number][], r: Room): Layout {
	let shape: Layout = { order: [] };
	windows.forEach((_, i) => {
		shape = withTile(shape, i, null, { ...r, least: {} }, [Infinity, 0, 0]) ?? shape;
	});
	function fill(t: Tree, list: typeof windows): Tree {
		if (typeof t === 'number') return list[0][0];
		const k = t.axis === 'w' ? 1 : 2;
		list.sort((a, b) => a[k] - b[k]);
		return {
			...t,
			parts: t.parts.map((p) => part(fill(p.tree, list.splice(0, ids(p.tree).length)), p.share)),
		};
	}
	return {
		order: windows.map((w) => w[0]),
		root: shape.root === undefined ? undefined : fill(shape.root, [...windows]),
	};
}
function without(t: Tree, id: number): Tree | undefined {
	if (typeof t === 'number') return t === id ? undefined : t;
	const parts = t.parts.flatMap(({ tree, share }) => {
		const left = without(tree, id);
		if (left === undefined) return [];
		if (typeof left !== 'number' && left.axis === t.axis && ids(tree).includes(id))
			return left.parts.map((p) => part(p.tree, (share * p.share) / total(left.parts)));
		return [part(left, share)];
	});
	return parts.length > 1 ? { ...t, parts } : parts[0]?.tree;
}
export function dropped(
	l: Layout,
	id: number,
	x: number,
	y: number,
	screen: Rect,
	r: Room,
	edge = 24,
): Layout | undefined {
	const depths = (f: Rect) => [x - f.x, f.x + f.w - x, y - f.y, f.y + f.h - y];
	const inside = (f: Rect) => depths(f).every((d, i) => (i % 2 ? d > 0 : d >= 0));
	if (!inside(screen)) return;
	if (l.root === undefined) return withTile(l, id, null, r);
	const f = frames(l, r),
		own = f.get(id),
		rest = without(l.root, id);
	const order = [...l.order.filter((i) => i !== id), id];
	const result = (root: Tree, ages = order) => (fits(root, r) ? { root, order: ages } : undefined);
	const screenDepth = depths(screen),
		min = Math.min(...screenDepth);
	if (min < edge) {
		const side = screenDepth.indexOf(min),
			axis = side < 2 ? 'w' : 'h',
			other = side < 2 ? 'h' : 'w';
		if (own && depths(own)[side] === depths(r.area)[side] && own[other] === r.area[other]) return;
		if (rest === undefined) return result(id);
		const parts = typeof rest !== 'number' && rest.axis === axis ? [...rest.parts] : [part(rest)];
		parts.splice(side % 2 ? parts.length : 0, 0, part(id, total(parts) / parts.length));
		return result({ axis, parts });
	}
	for (const [at, box] of f) {
		if (at === id || !inside(box)) continue;
		const d = depths(box).map((v, i) => v / (i < 2 ? box.w : box.h)),
			depth = Math.min(...d),
			side = d.indexOf(depth);
		if (own && depth > 0.28)
			return result(
				mapLeaves(l.root, (i) => (i === id ? at : i === at ? id : i)),
				l.order,
			);
		return result(split(rest!, at, id, side < 2 ? 'w' : 'h', !!(side % 2)));
	}
}
