<script lang="ts">
	const KO_FI_URL = 'https://ko-fi.com/dustinpilgrim';
</script>

<svelte:head><title>Support Halley</title></svelte:head>
<main class="wrap">
	<h1>Support Halley</h1>
	<p>If you use Halley and want to help fund development, you can sponsor the project.</p>
	<a href="https://github.com/sponsors/saltnpepper97">GitHub Sponsors ↗</a>
	<a href={KO_FI_URL}>Ko-fi ↗</a>
</main>

<style>
	main {
		min-height: 65vh;
		padding-block: 12vh;
	}
	p {
		max-width: 32em;
		font-size: var(--lead);
		margin: 24px 0;
	}
	a {
		color: var(--accent);
		margin-right: 24px;
		text-decoration: underline;
	}
</style>
