// node --experimental-strip-types scripts/render-films.mjs [topic ...]
import { readFileSync, writeFileSync, mkdirSync, mkdtempSync, rmSync, linkSync } from 'node:fs';
import { createRequire } from 'node:module';
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import { resolve } from 'node:path';
import { studio } from './films/paint.mjs';
import { tasks } from './films/tasks.mjs';
const { chromium } = createRequire(import.meta.url)(
	process.env.PLAYWRIGHT || '/tmp/hqa/10/node_modules/playwright',
);
const ffmpeg = promisify(execFile);
const ids = process.argv.length > 2 ? process.argv.slice(2) : Object.keys(tasks);
if (ids.some((id) => !Object.hasOwn(tasks, id))) throw Error('Unknown film topic');
const jobs = ids.flatMap((id) => ['dark', 'light'].map((theme) => ({ id, theme })));
const cache = 'node_modules/.cache/films';
mkdirSync(cache, { recursive: true });
mkdirSync('static/films', { recursive: true });
const browser = await chromium.launch();
async function render({ id, theme }) {
	const name = id + '-' + theme,
		dir = mkdtempSync(cache + '/' + name + '-'),
		out = 'static/films/' + name;

	const page = await browser.newPage();
	try {
		const html = dir + '/frame.html';
		const chart = readFileSync('src/lib/assets/chart.svg', 'utf8').replaceAll(
			'currentColor',
			theme === 'light' ? 'black' : 'white',
		);
		writeFileSync(
			html,
			`<!doctype html><base href="http://render.local/"><link rel="stylesheet" href="src/app.css"><canvas width="1600" height="1000"></canvas><img src="static/fullmoon.jpg"><img src="src/lib/assets/${theme === 'light' ? 'ink-stars' : 'stars'}.webp"><img src="data:image/svg+xml,${encodeURIComponent(chart)}">`,
		);
		await page.route('**/*', (route) =>
			route.fulfill({ path: resolve(new URL(route.request().url()).pathname.slice(1)) }),
		);
		await page.goto('http://render.local/' + html);
		await page.evaluate(studio, theme);
		const frames = new Map();
		for (let i = 0; i < 720; i++) {
			const scene = tasks[id](i / 60),
				key = JSON.stringify(scene),
				path = dir + '/' + i + '.jpg';
			// Holds repeat the exact same pixels, including between key presses.
			if (frames.has(key)) linkSync(frames.get(key), path);
			else {
				const data = await page.evaluate((s) => window.paint(s), scene);
				writeFileSync(path, Buffer.from(data, 'base64'));
				frames.set(key, path);
			}
		}
		await ffmpeg('/usr/bin/ffmpeg', [
			'-loglevel',
			'error',
			'-y',
			'-i',
			dir + '/0.jpg',
			'-q:v',
			'4',
			out + '.jpg',
		]);
		console.log(name, frames.size, 'distinct frames');
		await ffmpeg('/usr/bin/ffmpeg', [
			'-loglevel',
			'error',
			'-y',
			'-threads',
			'2',
			'-framerate',
			'60',
			'-i',
			dir + '/%d.jpg',
			'-filter_threads',
			'2',
			'-c:v',
			'libvpx-vp9',
			'-pix_fmt',
			'yuv420p',
			'-threads',
			'4',
			'-row-mt',
			'1',
			'-tile-columns',
			'1',
			'-deadline',
			'good',
			'-cpu-used',
			'4',
			'-b:v',
			'0',
			'-crf',
			'34',
			'-g',
			'240',
			out + '.webm',
			'-c:v',
			'libopenh264',
			'-threads',
			'2',
			'-pix_fmt',
			'yuv420p',
			'-profile:v',
			'high',
			'-b:v',
			'640k',
			'-g',
			'240',
			'-movflags',
			'+faststart',
			out + '.mp4',
		]);
		console.log('done', name);
	} finally {
		await page.close();
		rmSync(dir, { recursive: true, force: true });
	}
}
async function worker() {
	while (jobs.length) await render(jobs.shift());
}
try {
	await Promise.all(Array.from({ length: 4 }, worker));
} finally {
	await browser.close();
}
