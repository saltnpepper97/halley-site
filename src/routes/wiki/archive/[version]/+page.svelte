<script lang="ts">
	import { defaultWikiVersion } from '$lib/wiki/versions';
	import Guide from '$lib/wiki/Guide.svelte';
	let { data } = $props();
	let headings = $derived([
		...data.config.map((p) => ({ id: p.slug, text: p.navLabel })),
		{ id: 'ipc', text: 'IPC' },
	]);
</script>

<Guide
	version={data.version}
	title={'Halley ' + data.version}
	description={'Archived settings and commands for Halley ' + data.version}
	{headings}
>
	<p>
		This archive contains the config and IPC references for {data.version}. Other guides are unavailable
		for this version. Choose {defaultWikiVersion.label} to read the current wiki.
	</p>
	{#each data.config as p}
		<h2 id={p.slug}><a href={'#' + p.slug}>{p.navLabel}</a></h2>
		<pre><code>{p.example}</code></pre>
		{#each p.sections as s}
			<h3 id={'section-' + s.slug}><a href={'#section-' + s.slug}>{s.name}</a></h3>
			<div class="scroll">
				<table>
					<thead><tr><th>Option</th><th>Type</th><th>Default</th><th>Meaning</th></tr></thead><tbody>
						{#each s.options as o}<tr>
								<td><code>{o.option}</code></td><td>{o.type}</td><td>{o.defaultValue}</td><td>
									{o.notes}
								</td>
							</tr>{/each}
					</tbody>
				</table>
			</div>
		{/each}
	{/each}
	<h2 id="ipc"><a href="#ipc">IPC</a></h2>
	{#each data.commands as c}<p>
			<code>{c.command}</code>
			{c.description}
			{c.json ? 'Supports JSON.' : ''}
		</p>{/each}
	{#each data.selectors as s}<p><code>{s.value}</code> {s.description}</p>{/each}
	{#each data.shapes as s}<p><strong>{s.name}</strong> {s.fields.join(', ')}</p>{/each}
</Guide>
