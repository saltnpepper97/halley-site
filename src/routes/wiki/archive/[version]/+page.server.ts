import { error } from '@sveltejs/kit';
import { configPages, configPageForVersion } from '$lib/wiki/config-reference';
import { wikiVersions } from '$lib/wiki/versions';
import * as ipc from '$lib/wiki/ipc-reference';
export const entries = () => wikiVersions.slice(1).map((v) => ({ version: v.value }));
export function load({ params: { version } }) {
	if (!wikiVersions.slice(1).some((v) => v.value === version)) error(404);
	const config = configPages
		.map((p) => configPageForVersion(p, version))
		.filter((p) => p.sections.length);
	const commands = ipc.ipcGroups
		.flatMap((g) => g.commands)
		.filter((c) => ipc.commandAvailableInVersion(c, version));
	const shapes = ipc.responseShapes
		.filter((s) => ipc.responseShapeAvailableInVersion(s, version))
		.map((s) => ({ name: s.name, fields: ipc.fieldsForVersion(s, version) }));
	return { version, config, commands, shapes, selectors: ipc.selectors };
}
