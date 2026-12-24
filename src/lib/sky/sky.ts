import { constellation } from './constellation';
import { flight } from './orbit';
import { dust } from './comet';

export function sky(
	canvas: HTMLCanvasElement,
	far: HTMLElement,
	chart: HTMLElement,
	near: HTMLElement,
	home: boolean,
) {
	const figure = constellation(far);
	let mouse = false,
		scroll = scrollY;
	function track() {
		scroll = scrollY;
	}
	const render = home ? dust(canvas) : undefined;
	let ceiling = 0,
		headerHeight = 0;
	const header = document.querySelector('header');
	const motion = matchMedia('(prefers-reduced-motion: reduce)');
	let w = 0,
		h = 0,
		frame = 0,
		last = 0,
		time = 0,
		x = 0,
		y = 0,
		tx = 0,
		ty = 0;
	let lastMove = -100;
	function resize() {
		headerHeight = header?.offsetHeight ?? 0;
		w = innerWidth;
		h = innerHeight;
		figure.resize(w, h);
		if (motion.matches) figure.draw(0.71 * w, 0.36 * h, -0.28, 10);
		const title = document.querySelector('.hero h1');
		ceiling = title
			? title.getBoundingClientRect().bottom + scrollY - Math.max(38, w * 0.045)
			: h * 0.54;
	}
	const observer = new ResizeObserver(resize);
	const hero = document.querySelector('.hero');
	if (hero) observer.observe(hero);
	if (header) observer.observe(header);
	function pointer(e: PointerEvent) {
		mouse = e.pointerType !== 'touch';
		if (!mouse) return;
		tx = e.clientX / w - 0.5;
		ty = e.clientY / h - 0.5;
	}
	function center() {
		mouse = false;
		tx = ty = 0;
	}
	function draw(now: number) {
		const dt = Math.max(0, (now - last) / 1000);
		last = now;
		time += dt;
		const inertia = 1 - Math.exp(-dt * 5);
		x += (tx - x) * inertia;
		y += (ty - y) * inertia;
		const depth = home ? 1 : 0.52;
		const dx = depth * (x + Math.sin(time * 0.16) * 0.24),
			dy = depth * (y + Math.cos(time * 0.12) * 0.24);
		if (now - lastMove >= 64 || Math.abs(tx - x) + Math.abs(ty - y) > 0.005) {
			lastMove = now;
			near.style.transform = 'translate(' + dx * 34 + 'px,' + dy * 34 + 'px)';
			far.style.transform = 'translate(' + dx * 9 + 'px,' + dy * 9 + 'px)';
			chart.style.transform = 'translate(' + dx * 17 + 'px,' + dy * 17 + 'px)';
		}
		const phase = time * 0.19 + scroll * 0.0013;
		const u = mouse ? x + 0.5 : 0.57 + 0.26 * Math.sin(phase);
		const v = mouse ? y + 0.5 : 0.43 + 0.22 * Math.cos(phase * 0.74);
		figure.draw(w * u, h * v, (u - v) * 0.9 + Math.sin(scroll * 0.002) * 0.4, dt);
		if (render && scroll < h) {
			const path = flight(time, w, h, ceiling, headerHeight);
			const show = path.visible && path.y - scroll + 140 * path.scale > 0;
			if (canvas.hidden === show) canvas.hidden = !show;
			if (show) {
				const left = path.x + dx * 6;
				const top = path.y - scroll + dy * 6;
				canvas.style.transform = `translate(${left}px,${top}px) rotate(${path.angle}rad) scale(${path.scale}) translate(-80px,-124px)`;
				render(time, path.bend);
			}
		} else if (!canvas.hidden) canvas.hidden = true;
		frame = requestAnimationFrame(draw);
	}
	function sync() {
		cancelAnimationFrame(frame);
		const active = !document.hidden && !motion.matches;
		canvas.parentElement?.classList.toggle('live', !motion.matches);
		if (!render) canvas.hidden = true;
		track();
		resize();
		if (active) {
			last = performance.now();
			draw(last);
		} else if (motion.matches) {
			near.style.transform = far.style.transform = chart.style.transform = '';
		}
	}
	window.addEventListener('scroll', track, { passive: true });
	window.addEventListener('resize', resize);
	window.addEventListener('pointermove', pointer);
	document.addEventListener('pointerleave', center);
	document.addEventListener('visibilitychange', sync);
	motion.addEventListener('change', sync);
	sync();
	return () => {
		cancelAnimationFrame(frame);
		observer.disconnect();
		window.removeEventListener('scroll', track);
		window.removeEventListener('resize', resize);
		window.removeEventListener('pointermove', pointer);
		document.removeEventListener('pointerleave', center);
		document.removeEventListener('visibilitychange', sync);
		motion.removeEventListener('change', sync);
	};
}
