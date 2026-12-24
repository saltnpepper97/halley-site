<svelte:head>
	<title>Why Halley exists | Backstory</title><meta
		name="description"
		content="The idea behind Halley’s open Field and the freedom to put your windows where you want them."
	/>
</svelte:head>
<main class="wrap">
	<h1>Why Halley exists</h1>
	<!-- Owner's story goes here. -->
	<p>
		Halley began with a frustration familiar to anyone who has spent time arranging windows, switched
		tasks and come back to find everything in the wrong place.
	</p>
	<blockquote>
		<span>“</span>It’s just so calm, and you do what you want. Which is what I wanted in the first place with Halley.”
	</blockquote>
	<p>
		A browser can stay beside the notes you’re taking. A terminal can sit just below your editor. In
		Halley, each workspace remembers where you left those windows and which part of the Field you were
		looking at.
	</p>
</main>

<style>
	main {
		max-width: 940px;
		padding-block: clamp(3rem, 11vh, 9rem);
	}
	p {
		max-width: 33em;
		font-size: var(--lead);
		line-height: 1.75;
		margin-top: 1.5rem;
	}
	blockquote {
		max-width: 17em;
		margin: clamp(3rem, 9vh, 7rem) 0 clamp(3rem, 9vh, 7rem) auto;
		font: 380 clamp(2rem, 4.2vw, 4rem)/1.22 var(--font-display);

		text-wrap: balance;
	}
	blockquote span {
		color: var(--accent);
	}
</style>
