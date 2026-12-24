<script lang="ts">
	import Name from './Name.svelte';
	import { base } from '$app/paths';
</script>

<footer class="wrap">
	<a href="{base}/"><Name /> </a><a href="{base}/support/">Support</a><a
		href="https://github.com/saltnpepper97/halley"
	>
		GitHub ↗
	</a>
	<a href="https://github.com/sponsors/saltnpepper97">GitHub Sponsors ↗</a><a
		href="https://ko-fi.com/dustinpilgrim"
	>
		Ko-fi ↗
	</a>
</footer>

<style>
	footer {
		display: flex;
		flex-wrap: wrap;
		gap: 1rem;
		border-top: 1px solid var(--border-1);
		padding: 24px 0 36px;
		font-size: 14px;
		color: var(--text-2);
	}
	a:first-child {
		margin-right: auto;
	}
</style>
