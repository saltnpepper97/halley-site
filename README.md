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

## Rebuilding the wiki illustrations

From the project root, run `node --experimental-strip-types scripts/render-films.mjs`
with Node 22.18+ to render all nine topics. Append topic slugs such as
`carry alt-tab` for a partial rebuild. Set `PLAYWRIGHT` to the absolute path of a
Playwright installation with its Chromium browser (default
`/tmp/hqa/10/node_modules/playwright`). The encoder is `/usr/bin/ffmpeg` with
libvpx-vp9 and libopenh264.

The renderer samples the timelines in `scripts/films/tasks.mjs` at 60 Hz for
12 seconds. It draws both themes with the site's fonts and assets, keeps
temporary frames in `node_modules/.cache/films` and writes each poster, WebM
and MP4 to `static/films`. Only these files and the player ship. Captions and
text alternatives live in `src/lib/wiki/films.ts` independently of the importer.
