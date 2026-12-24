<script lang="ts">
	import Hero from '$lib/sky/Hero.svelte';
	import Chapter from '$lib/sky/Chapter.svelte';
	import Install from '$lib/sky/Install.svelte';
	import { tileScene } from '$lib/sky/tileScene';
	import { browse } from '$lib/sky/browse';
	import { field, workspaces, carry, pins, decay, config } from '$lib/sky/scenes';
</script>

<svelte:head>
	<title>Halley | A Wayland compositor for Linux</title><meta
		name="description"
		content="An open Field for your windows on every monitor. Explore Halley and install it on Linux."
	/>
</svelte:head>
<main>
	<Hero />
	<Chapter
		id="field"
		title="The Field"
		copy="Put a window wherever you like, even over another one. Drag the empty space to look around, or zoom out to see more."
		play={field}
		still={0.94}
	/>
	<Chapter
		id="workspaces"
		title="Workspaces"
		copy="Each monitor has its own set of workspaces. Switch on one and the other stays right where it was."
		play={workspaces}
		length={115}
		still={0.52}
	/>
	<Chapter
		id="tiling"
		title="Tiling"
		copy="Give each window a share of the screen. Press the same keys again and everything goes back where you left it."
		play={tileScene}
		length={265}
		still={0.4}
	/>
	<Chapter
		id="carry"
		title="Carry"
		copy="Pick up a window and take it with you. The drawer follows you until you put it down."
		play={carry}
		length={175}
		still={0.65}
	/>
	<Chapter
		id="browse"
		title="Browse"
		copy="Find a window you can’t see and bring it here. Send it back when you’re done, without losing your place."
		play={browse}
		length={245}
		still={0.29}
	/>
	<Chapter
		id="pins"
		title="Pins"
		copy="Keep your music in the corner. A pinned window stays put as you move around the Field or switch workspaces."
		play={pins}
		still={0.95}
	/>
	<Chapter
		id="decay"
		title="Decay"
		copy="Decay is off by default. When enabled, it turns all but the last two windows into cards as you type, until you move the mouse."
		play={decay}
		still={0.72}
	/>
	<Chapter
		id="config"
		title="Make it yours"
		copy="Halley writes one file when you first start it. Save a change and see it take effect."
		play={config}
		still={0.92}
		length={100}
	/>
	<Install />
</main>

<style>
	main {
		overflow-x: clip;
	}
</style>
