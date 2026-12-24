<svelte:head>
	<title>Backstory | Halley</title>
	<meta
		name="description"
		content="Why Halley exists: the thinking behind spatial fields, nodes, clusters, and living workspaces."
	/>
</svelte:head>

<div class="backstory-page">
	<main class="backstory-shell">
		<section class="story-hero">
			<div class="story-copy">
				<p class="eyebrow">Backstory</p>
				<h1>Why Halley exists</h1>
				<p class="lede">A different answer to the old desktop problem: keeping context alive.</p>
			</div>
		</section>

		<article class="story-body">
			<p>Halley began as a frustration with the traditional desktop.</p>

			<p>
				For decades, graphical interfaces have treated work like a pile of overlapping paper: windows
				stacked, minimized, hidden, tiled, or pushed into virtual workspaces. These systems are familiar,
				but they often make large, messy, real-world workflows harder to understand. The more things you
				open, the easier it is to lose the shape of what you were doing.
			</p>

			<p>Halley tries a different approach.</p>

			<p>
				Instead of forcing every task into fixed workspaces or rigid layouts, Halley gives each monitor
				an open field. Windows live as spatial objects inside that field. They can expand when active,
				collapse into readable nodes when they move out of focus, and gather into clusters that behave
				more like living workspaces than static desktops.
			</p>

			<blockquote>The idea is simple: your computer should help you keep context.</blockquote>

			<p>
				You should be able to move through your work the way you move through a place. A browser belongs
				near the notes it supports. A terminal belongs near the editor it controls. A project should be
				something you can find, recognize, enter, leave, and return to without rebuilding your mental map
				every time.
			</p>

			<p>
				Halley is built on Wayland and written in Rust, but its purpose is not just technical. It is
				about exploring a better interaction model for personal computing: one where navigation, memory,
				focus, and motion are treated as first-class parts of the desktop.
			</p>

			<p>It is not trying to recreate the past.</p>

			<p class="final-line">It is trying to make the workspace feel alive again.</p>
		</article>
	</main>
</div>

<style>
	main {
		width: min(90%, 48rem);
		margin: 10svh auto 20svh;
	}
	.lede {
		font-size: var(--lead);
		margin-top: 1.5rem;
	}
	article {
		margin-top: 3rem;
		padding-top: 2rem;
		border-top: 1px solid var(--border-1);
		font-size: var(--lead);
		line-height: 1.8;
	}
	article p {
		margin-bottom: 1.4em;
	}
	blockquote {
		font: 400 clamp(2rem, 4vw, 3rem)/1.2 var(--font-display);
		margin: 2em 0;
		letter-spacing: -0.035em;
	}
</style>
