// Independent inventory by indentation, including the commented samples.
// VARIABLE, DEVICE and NAME stand for user-chosen names.
export function verify(source, extra, html) {
	const indent = [],
		expected = new Set();
	for (let raw of source.split('\n')) {
		const line = raw.replace(/^( *)# ?/, '$1');
		const depth = line.search(/\S/) / 2;
		if (depth < 0 || !Number.isInteger(depth)) continue;
		const token = line.trim();
		if (/^([a-z][\w-]*|".*"):$/.test(token)) {
			indent[depth] = token.startsWith('"') ? 'DEVICE' : token.slice(0, -1);
			continue;
		}
		const key = token.match(/^([\w-]+)\s+(?:r?"[^"]*"|\[.*\]|true|false|-?[\d.]+)\s*(?:#.*)?$/)?.[1];
		if (!key || !depth) continue;
		const name = indent[0] === 'env' ? 'VARIABLE' : indent[depth - 1] === 'curves' ? 'NAME' : key;
		expected.add([...indent.slice(0, depth), name].join('.'));
	}
	for (const row of extra) expected.add(row.path);
	const live = new Set([...html.matchAll(/<tr id="setting-([^"]+)"/g)].map((m) => m[1]));
	for (const key of expected) if (!live.has(key)) throw Error('Missing setting ' + key);
	for (const key of live) if (!expected.has(key)) throw Error('Unexpected setting ' + key);
}
