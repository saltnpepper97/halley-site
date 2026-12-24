<script lang="ts">
	import { base } from '$app/paths';
	const repo = 'https://github.com/saltnpepper97/halley';
</script>

<section id="install" class="wrap">
	<h2><a href="{base}/wiki/install/">Install Halley</a></h2>
	<div>
		<h3>Arch Linux</h3>
		<p>Choose a package from the AUR.</p>
		<a href="https://aur.archlinux.org/packages/halley"><code>halley</code>　Releases ↗</a>
		<a href="https://aur.archlinux.org/packages/halley-git"><code>halley-git</code>　Development ↗</a>
		<h3>Nix</h3>
		<p>With flakes enabled, try a nested session inside Wayland.</p>
		<pre>nix run github:saltnpepper97/halley -- --winit</pre>
		<a href="{base}/wiki/nix/">NixOS setup →</a>
		<h3>From source</h3>
		<p>Check the <a href="{repo}#requirements">requirements</a>, then build with Rust and Cargo.</p>
		<pre>git clone {repo}
cd halley
cargo build --release --workspace
./target/release/halley --winit</pre>
		<a href="{repo}/blob/main/docs/packaging.md">Native session setup ↗</a>
	</div>
</section>
<aside>
	<a href="{base}/backstory/">Why Halley exists →</a>
	<div class="horizon"><img src="{base}/fullmoon.jpg" alt="" loading="lazy" /></div>
</aside>
<div class="credit">
	Moon detail by <a href="https://commons.wikimedia.org/wiki/File:FullMoon2010.jpg">Gregory H. Revera</a>
	· <a href="https://creativecommons.org/licenses/by-sa/3.0/">CC BY-SA 3.0</a>
</div>

<style>
	h2 a {
		margin: 0;
	}
	.credit {
		text-align: center;
		color: var(--text-3);
		font: 0.8rem/1.6 var(--font-body);
		padding: 1rem;
	}
	.credit a {
		margin: 0;
		text-decoration: underline;
	}
	aside a {
		margin-inline: 0;
		padding-inline: 4vw;
		text-wrap: balance;
	}
	section a {
		max-width: 100%;
		overflow-wrap: anywhere;
	}

	section {
		display: grid;
		grid-template-columns: 39% minmax(0, 1fr);
		gap: 4%;
		padding-block: 12svh;
	}
	h2,
	aside {
		font: 400 var(--heading)/1.35 var(--font-display);
	}
	h3 {
		font-size: 2rem;
		margin-bottom: 0.8rem;
	}
	h3:not(:first-child) {
		border-top: 1px solid var(--border-1);
		padding-top: 2.5rem;
		margin-top: 2.5rem;
	}
	a {
		display: inline-block;
		margin-top: 1rem;
		margin-right: 1.5rem;
	}
	p a {
		margin: 0;
		text-decoration: underline;
	}
	code {
		color: var(--accent);
	}
	pre {
		background: var(--surface);
		padding: var(--space);
		border-radius: var(--radius-md);
		border: 1px solid var(--border-1);
		line-height: 1.9;
		white-space: pre-wrap;
		overflow-wrap: anywhere;
		margin-bottom: 0;
		font-size: var(--small);
	}
	aside {
		padding: 18svh 0 0;
		text-align: center;
		overflow: clip;
	}
	.horizon {
		height: clamp(110px, 17vw, 340px);
		overflow: hidden;
		border-radius: 50% 50% 0 0 / 100% 100% 0 0;
		margin-top: 6svh;
		mask-image: linear-gradient(var(--ink), transparent);
	}
	.horizon img {
		width: 144%;
		position: relative;
		top: -23vw;
		margin-left: -22%;
		max-width: none;

		opacity: 0.7;
	}
	@media (max-width: 900px) {
		section {
			display: block;
		}
		h2 {
			margin-bottom: 3rem;
		}
	}
</style>
