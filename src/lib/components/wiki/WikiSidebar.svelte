<script lang="ts">
  import { browser } from "$app/environment";
  import { base } from "$app/paths";
  import { page } from "$app/state";
  import WikiNavGroup from "$lib/components/wiki/WikiNavGroup.svelte";
  import WikiSearch from "$lib/components/wiki/WikiSearch.svelte";
  import { defaultWikiVersion, wikiVersionFromSearch } from "$lib/wiki/versions";
  import WikiVersionControl from "$lib/components/wiki/WikiVersionControl.svelte";
  import type { WikiNavItem } from "$lib/wiki/navigation";
  import { lockBodyScroll } from "$lib/utils/scroll-lock";
  import { ListIcon } from "phosphor-svelte";

  let { items }: { items: WikiNavItem[] } = $props();
  let mobileOpen = $state(false);
  let openTopLevel = $state<string | null | undefined>(undefined);
  let nestedOpen = $state<Record<string, boolean>>({});

  // Navigation selects the relevant group; manual toggles apply until navigation.
  $effect(() => {
    page.url.pathname;
    page.url.hash;
    page.url.search;
    openTopLevel = undefined;
    nestedOpen = {};
  });

  const withBase = (href: string) => `${base}${href}`;

  const normalizePath = (path: string) => path !== "/" && path.endsWith("/") ? path.slice(0, -1) : path;

  const pathFromHref = (href: string) => normalizePath(href.split("#")[0].split("?")[0]);

  const currentPath = () => {
    const pathname = base && page.url.pathname.startsWith(base)
      ? page.url.pathname.slice(base.length) || "/"
      : page.url.pathname;

    return normalizePath(pathname);
  };

  const getHash = (href: string) => href.includes("#") ? `#${href.split("#")[1]}` : "";

  const isActive = (href: string) => {
    const hrefPath = pathFromHref(href);
    const hrefHash = getHash(href);

    if (currentPath() !== hrefPath) {
      return false;
    }

    return hrefHash ? page.url.hash === hrefHash : page.url.hash === "";
  };

  const hasActiveChild = (item: WikiNavItem): boolean =>
    item.children?.some((child) => isActive(child.href) || hasActiveChild(child)) ?? false;

  const hasActiveTopLevel = () => items.some((item) => isActive(item.href) || hasActiveChild(item));

  const isOpen = (item: WikiNavItem) =>
    isActive(item.href) || hasActiveChild(item) || (item.defaultOpen && !hasActiveTopLevel());

  const topLevelIsOpen = (item: WikiNavItem) => openTopLevel === undefined ? Boolean(isOpen(item)) : openTopLevel === item.href;
  const nestedIsOpen = (item: WikiNavItem) => nestedOpen[item.href] ?? Boolean(isOpen(item));

  const versionedHref = (href: string) => {
    if (!browser) {
      return withBase(href);
    }

    const version = page.url.searchParams.get("version");
    if (!version) {
      return withBase(href);
    }

    const [path, hash] = href.split("#");
    return withBase(`${path}?version=${encodeURIComponent(version)}${hash ? `#${hash}` : ""}`);
  };

  const closeMobileNav = () => {
    mobileOpen = false;
  };

  const closeMobileNavOnEscape = (event: KeyboardEvent) => {
    if (event.key === "Escape") {
      closeMobileNav();
    }
  };

  $effect(() => {
    if (mobileOpen) {
      return lockBodyScroll();
    }
  });
</script>

<svelte:window onkeydown={closeMobileNavOnEscape} />

<aside class:mobile-open={mobileOpen} class="wiki-sidebar" aria-label="Wiki navigation">
  <button
    class="wiki-mobile-toggle"
    type="button"
    aria-label={mobileOpen ? "Close wiki navigation" : "Open wiki navigation"}
    aria-expanded={mobileOpen}
    aria-controls="wiki-sidebar-content"
    onclick={() => (mobileOpen = !mobileOpen)}
  >
    <ListIcon color="currentColor" weight="bold" size={24} />
  </button>

  <button
    class:open={mobileOpen}
    class="wiki-mobile-backdrop"
    type="button"
    aria-label="Close wiki navigation"
    onclick={closeMobileNav}
  ></button>

  <div id="wiki-sidebar-content" class="sidebar-scroll">
    <a class="mobile-home-link" href={withBase("/")} onclick={closeMobileNav}>Back to Halley home</a>

    <WikiVersionControl />

    <WikiSearch {items} version={(browser ? wikiVersionFromSearch(page.url.searchParams) : defaultWikiVersion).value} hrefFor={versionedHref} onselect={closeMobileNav} />

    <div class="new-user-card">
      <span>New here?</span>
      <p>Start with install, then config. Use IPC only once Halley is running.</p>
      <a href={versionedHref("/wiki")} onclick={closeMobileNav}>Open quick start</a>
    </div>

    <a class="sidebar-title" href={versionedHref("/wiki")} onclick={closeMobileNav}>Wiki</a>

    <nav class="sidebar-nav">
      {#each items as item, itemIndex}
        <section class="nav-group">
          {#if item.children?.length}
            <WikiNavGroup label={item.label} id={`wiki-nav-${itemIndex}`} open={topLevelIsOpen(item)}
              ontoggle={() => openTopLevel = topLevelIsOpen(item) ? null : item.href}>

              <div class="subnav" aria-label={`${item.label} pages`}>
              {#each item.children as child, childIndex}
                {#if child.children?.length}
                  <WikiNavGroup label={child.label} id={`wiki-nav-${itemIndex}-${childIndex}`} nested open={nestedIsOpen(child)}
                    ontoggle={() => nestedOpen[child.href] = !nestedIsOpen(child)}>

                    <div class="subnav nested-subnav" aria-label={`${child.label} pages`}>
                      <a class:active={isActive(child.href)} class="nav-link child" href={versionedHref(child.href)} onclick={closeMobileNav}>Overview</a>
                      {#each child.children as nestedChild}
                        <a class:active={isActive(nestedChild.href)} class="nav-link child" href={versionedHref(nestedChild.href)} onclick={closeMobileNav}>{nestedChild.label}</a>
                      {/each}
                    </div>
                  </WikiNavGroup>
                {:else}
                  <a class:active={isActive(child.href)} class="nav-link child" href={versionedHref(child.href)} onclick={closeMobileNav}>{child.label}</a>
                {/if}
              {/each}
              </div>
            </WikiNavGroup>
          {:else}
            <a class:active={isActive(item.href)} class="nav-link parent" href={versionedHref(item.href)} onclick={closeMobileNav}>{item.label}</a>
          {/if}
        </section>
      {/each}
    </nav>
  </div>
</aside>

<style>
  .wiki-sidebar {
    position: sticky;
    top: 1rem;
    z-index: 2;
    width: 100%;
    max-height: calc(100dvh - 2rem);
    overflow: hidden;
    padding: 0;
    background:
      var(--surface);
    border: 1px solid var(--border-1);
    border-radius: var(--radius-lg);
    background-clip: padding-box;
    box-shadow: var(--shadow-1);

  }

  .wiki-mobile-toggle {
    display: none;
  }

  .wiki-mobile-backdrop {
    display: none;
  }

  .mobile-home-link {
    display: none;
  }

  .sidebar-scroll {
    max-height: inherit;
    overflow-x: hidden;
    overflow-y: auto;
    scrollbar-gutter: stable;
    scrollbar-width: thin;
    padding: 1rem 0.75rem 1rem 1rem;
  }

  .sidebar-scroll::-webkit-scrollbar {
    width: 0.45rem;
  }

  .sidebar-scroll::-webkit-scrollbar-track {
    margin-block: 0.75rem;
    background: transparent;
  }

  .sidebar-scroll::-webkit-scrollbar-thumb {
    background: var(--raised);
    border-radius: var(--radius-sm);
  }

  .sidebar-title {
    display: inline-flex;
    margin-bottom: 1rem;
    color: var(--text-1);
    font-family: var(--font-body);
    font-size: 1.15rem;
    font-weight: 560;
    letter-spacing: -0.04em;
  }

  .new-user-card {
    display: grid;
    gap: 0.45rem;
    margin-bottom: 1rem;
    padding: 0.85rem;
    background:
      var(--raised);
    border: 1px solid var(--border-1);
    border-radius: var(--radius-md);
  }

  .new-user-card span {
    color: var(--accent);
    font-family: var(--font-body);
    font-size: 0.76rem;
    font-weight: 560;
    letter-spacing: 0.08em;
    text-transform: uppercase;
  }

  .new-user-card p {
    color: var(--text-2);
    font-size: 0.9rem;
    line-height: 1.4;
  }

  .new-user-card a {
    justify-self: start;
    color: var(--text-1);
    font-size: 0.88rem;
    font-weight: 560;
  }

  .new-user-card a:hover {
    color: var(--accent);
  }

  .sidebar-nav,
  .nav-group,
  .subnav {
    display: grid;
  }

  .sidebar-nav {
    gap: 0.55rem;
  }

  .nav-group {
    gap: 0.3rem;
  }

  .nav-link {
    display: flex;
    align-items: center;
    min-width: 0;
    min-height: 2.25rem;
    color: var(--text-2);
    border-radius: var(--radius-sm);
    overflow-wrap: anywhere;
    line-height: 1.25;
    transition:
      color 160ms ease,
      background 160ms ease,
      transform 160ms ease;
  }

  .nav-link:hover {
    color: var(--text-1);
    background: var(--raised);
    transform: translateX(2px);
  }

  .nav-link.active {
    color: var(--text-1);
    background: var(--raised);
  }

  .parent {
    padding: 0.35rem 0.55rem;
    color: var(--text-1);
    font-weight: 560;
  }

  .subnav {
    gap: 0.15rem;
    margin-left: 0.77rem;
    padding-left: 0.85rem;
    border-left: 1px solid var(--border-1);
  }

  .child {
    padding: 0.25rem 0.55rem;
    font-size: 0.94rem;
    font-weight: 650;
  }

  .nested-subnav {
    margin-left: 0.45rem;
  }

  @media (max-width: 880px) {
    .wiki-sidebar {
      position: static;
      width: auto;
      max-height: none;
      overflow: visible;
      background: transparent;
      border: 0;
      border-radius: 0;
      box-shadow: none;

    }

    .wiki-mobile-toggle {
      position: fixed;
      bottom: 1rem;
      left: 0.75rem;
      z-index: 52;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      width: 2.8rem;
      min-height: 2.8rem;
      padding: 0;
      color: var(--text-1);
      background:
        var(--surface);
      border: 1px solid var(--border-1);
      border-radius: var(--radius-lg);
      box-shadow: var(--shadow-1);
      font-family: var(--font-body);
      font-size: 0.82rem;
      font-weight: 560;
      letter-spacing: 0.04em;
      text-transform: uppercase;

    }

    .wiki-mobile-toggle:hover {
      border-color: var(--border-1);
      color: var(--accent);
    }

    .wiki-mobile-backdrop.open {
      position: fixed;
      inset: 0;
      z-index: 49;
      display: block;
      background: var(--surface);
      border: 0;

    }

    .mobile-home-link {
      display: flex;
      align-items: center;
      min-height: 2.5rem;
      margin-bottom: 1rem;
      padding: 0.7rem 0.8rem;
      color: var(--text-1);
      font-family: var(--font-body);
      font-size: 0.9rem;
      font-weight: 560;
      background: var(--raised);
      border: 1px solid transparent;
      border-radius: var(--radius-sm);
    }

    .mobile-home-link:hover {
      color: var(--text-1);
      background: var(--raised);
      border-color: var(--border-1);
    }

    .sidebar-scroll {
      position: fixed;
      top: 0.5rem;
      bottom: 0.5rem;
      left: 0.5rem;
      z-index: 51;
      display: block;
      width: min(21rem, calc(100vw - 1rem));
      max-height: none;
      margin-top: 0;
      overflow-y: auto;
      overscroll-behavior: contain;
      padding: 4.25rem 0.85rem 0.85rem;
      background:
        var(--surface);
      border: 1px solid var(--border-1);
      border-radius: var(--radius-lg);
      box-shadow: var(--shadow-1);
      opacity: 0;
      pointer-events: none;
      transform: translateX(calc(-100% - 1rem));
      visibility: hidden;
      transition:
        opacity 180ms ease,
        transform 180ms ease,
        visibility 0s linear 180ms;

    }

    .wiki-sidebar.mobile-open .sidebar-scroll {
      opacity: 1;
      pointer-events: auto;
      transform: translateX(0);
      visibility: visible;
      transition-delay: 0s;
    }

    .sidebar-nav {
      grid-template-columns: 1fr;
      gap: 0.35rem;
    }

    .sidebar-title {
      margin-bottom: 0.65rem;
    }

    .new-user-card {
      margin-bottom: 0.75rem;
    }

    .nav-link {
      min-height: 2.4rem;
    }

    .subnav {
      margin-left: 0.3rem;
      padding-left: 0.65rem;
    }
  }

  @media (max-width: 520px) {
    .wiki-mobile-toggle {
      bottom: 1rem;
      left: 0.5rem;
    }

    .wiki-mobile-toggle,
    .sidebar-scroll {
      border-radius: var(--radius-md);
    }

    .child {
      font-size: 0.9rem;
    }

    .nested-subnav {
      margin-left: 0.15rem;
    }
  }
</style>
