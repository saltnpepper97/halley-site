<script lang="ts">
  import { base } from "$app/paths";
  import {
    formatNewsDate,
    formatNewsDateShort,
    newsKindLabel,
    type NewsPost
  } from "$lib/news/releases";

  let { posts }: { posts: NewsPost[] } = $props();
  const withBase = (href: string) => `${base}${href}`;

  // Posts arrive newest-first; collapse consecutive same-date posts into one
  // dated group so the timeline reads as distinct days.
  const groups = $derived.by(() => {
    const out: { date: string; posts: NewsPost[] }[] = [];
    for (const post of posts) {
      const last = out[out.length - 1];
      if (last && last.date === post.date) last.posts.push(post);
      else out.push({ date: post.date, posts: [post] });
    }
    return out;
  });
</script>

<section class="news-feed surface">
  <div class="feed-heading">
    <p class="eyebrow">News</p>
    <h1>Latest Signals</h1>
    <p>Release notes, project updates, and field reports from the Halley project.</p>
  </div>

  <div class="timeline" aria-label="News posts">
    {#each groups as group}
      <section class="day" aria-label={formatNewsDate(group.date)}>
        <div class="day-rail">
          <time class="day-date" datetime={group.date}>{formatNewsDateShort(group.date)}</time>
        </div>

        <div class="day-posts">
          {#each group.posts as post}
            {@const kind = newsKindLabel(post)}
            <a class="feed-card" href={withBase(`/news/${post.slug}`)}>
              <div class="card-top">
                <span class="kind kind-{kind.toLowerCase()}">
                  {kind}
                </span>
                <span class="version version-{kind.toLowerCase()}">
                  {post.kind === "preview" ? "Upcoming" : post.version}
                </span>
              </div>

              <h2>{post.title}</h2>
              <p class="summary">{post.summary}</p>

              <div class="card-foot">
                <time datetime={post.date}>{formatNewsDate(post.date)}</time>
                <span class="read">{post.kind === "preview" ? "Read preview" : "Read update"} →</span>
              </div>
            </a>
          {/each}
        </div>
      </section>
    {/each}
  </div>
</section>

<style>
  .news-feed {
    display: grid;
    gap: clamp(1.5rem, 4vw, 2.5rem);
    min-height: clamp(32rem, 62vh, 46rem);
    padding: clamp(1.4rem, 4vw, 2.6rem);
    background:
      var(--surface);
  }

  .feed-heading {
    display: grid;
    gap: 0.75rem;
    max-width: 46rem;
  }

  h1 {
    letter-spacing: -0.035em;
  }

  .feed-heading p:not(.eyebrow) {
    color: var(--text-2);
    font-size: clamp(1.05rem, 2vw, 1.3rem);
  }

  /* Timeline ------------------------------------------------------------- */

  .timeline {
    display: grid;
    gap: clamp(1.5rem, 4vw, 2.25rem);
  }

  .day {
    display: grid;
    grid-template-columns: minmax(7rem, auto) minmax(0, 1fr);
    gap: clamp(1rem, 3vw, 1.75rem);
    align-items: start;
  }

  .day-rail {
    position: sticky;
    top: 1.5rem;
    display: flex;
    align-items: center;
    gap: 0.6rem;
    padding-top: 0.45rem;
  }

  .day-date {
    color: var(--text-2);
    font-size: 0.85rem;
    font-weight: 600;
    white-space: nowrap;
  }

  .day-posts {
    display: grid;
    gap: 0.95rem;
    padding-left: clamp(0.75rem, 2vw, 1.25rem);
    border-left: 1px solid var(--border-1);
  }


 .feed-card{display:grid;gap:.65rem;border-bottom:1px solid var(--border-1);padding:0 0 2rem}
 .card-top,.card-foot{display:flex;gap:.75rem;font-size:var(--small);color:var(--text-3)}
 .card-foot{justify-content:space-between;flex-wrap:wrap}
 .read{color:var(--accent)}
 .news-feed{background:none;border:0;padding-inline:0}
 h2{font-size:clamp(1.6rem,3vw,2.7rem)}
 @media(max-width:700px){.day{display:block}.day-rail{display:none}.day-posts{padding:0;border:0}}
</style>