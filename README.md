# halley-site

## Refreshing the wiki

Run `pnpm wiki` with the matching Halley checkout in `../halley`, or set
`HALLEY_SOURCE` to its path. The importer runs a pinned Markdown renderer via
npm and writes the current guide and search index to `src/lib/wiki`. Only run it
on trusted sources because the guide includes rendered HTML. Normal builds use
the generated files and need neither the checkout nor the renderer.

Run `pnpm wiki:check` to compare the generated pages with the sources.
It checks active and commented Rune settings separately from properties described
only in the rules and motion guides. Review `scripts/supplement.mjs` for new
guide-only properties when updating. After `pnpm build`, run
`node scripts/check-links.mjs` for static pages, assets and fragments.
Use `--external` to list the third-party links for HTTP checks.
