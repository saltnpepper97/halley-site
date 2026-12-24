<script lang="ts">
  import { base } from "$app/paths";

  const withBase = (href: string) => `${base}${href}`;

  const setupPath = [
    {
      title: "Check requirements",
      text: "Confirm your TTY, seat, GPU, and portal dependencies before changing your session.",
      href: "/wiki/install#install-requirements"
    },
    {
      title: "Install Halley",
      text: "Use the AUR package for the fastest start, or build from source if you want latest changes.",
      href: "/wiki/install"
    },
    {
      title: "Edit config safely",
      text: "Use the generated config shape and option tables when adjusting keybinds, monitors, and behavior.",
      href: "/wiki/config"
    },
    {
      title: "Automate with halleyctl",
      text: "Use IPC commands when you need scripts, status bars, or external controls.",
      href: "/wiki/ipc"
    }
  ];

  const commonTasks = [
    { label: "Learn the Field workflow", href: "/wiki/workflow" },
    { label: "Install on Arch", href: "/wiki/install#install-arch" },
    { label: "Build from source", href: "/wiki/install#install-source" },
    { label: "Launch from a display manager", href: "/wiki/install#install-session" },
    { label: "Set up desktop portals", href: "/wiki/install#install-portal" },
    { label: "Browse config sections", href: "/wiki/config" },
    { label: "Find halleyctl commands", href: "/wiki/ipc#ipc-cli" },
    { label: "Check IPC JSON fields", href: "/wiki/ipc#ipc-json" }
  ];
</script>

<section class="getting-started surface hud-corners">
  <div class="intro">
    <p class="eyebrow">Halley Wiki</p>
    <h1>Getting Started</h1>
    <p>
      New to Halley? Follow the setup path first. Once it boots, use the task links and reference
      pages to tune monitors, keybinds, IPC, and desktop portal behavior without hunting through the
      whole wiki.
    </p>
  </div>

  <section class="path-panel" aria-labelledby="setup-path-heading">
    <div class="path-heading">
      <p class="eyebrow">Recommended path</p>
      <h2 id="setup-path-heading">Read these in order</h2>
    </div>

    <ol class="setup-path">
      {#each setupPath as step, index}
        <li>
          <a href={withBase(step.href)}>
            <span>{index + 1}</span>
            <strong>{step.title}</strong>
            <p>{step.text}</p>
          </a>
        </li>
      {/each}
    </ol>
  </section>

  <div class="quick-links">
    <a class="quick-card" href={withBase("/wiki/install")}>
      <span>Install</span>
      <strong>Requirements, Arch packages, and source builds.</strong>
    </a>

    <a class="quick-card" href={withBase("/wiki/config")}>
      <span>Config Reference</span>
      <strong>Canonical option names, types, defaults, and notes.</strong>
    </a>

    <a class="quick-card" href={withBase("/wiki/ipc")}>
      <span>IPC Reference</span>
      <strong>Versioned halleyctl commands and JSON response shapes.</strong>
    </a>
  </div>

  <section class="task-panel" aria-labelledby="common-tasks-heading">
    <div>
      <p class="eyebrow">Common tasks</p>
      <h2 id="common-tasks-heading">Jump straight to what you need</h2>
    </div>

    <div class="task-grid">
      {#each commonTasks as task}
        <a href={withBase(task.href)}>{task.label}</a>
      {/each}
    </div>
  </section>
</section>

<style>
.getting-started{padding:var(--space);display:grid;gap:2rem;background:none;border:0}
h1{font-size:clamp(2.4rem,5vw,4rem);margin-block:1rem}
h2{font-size:2rem;margin:.5rem 0 1rem}
.eyebrow{font-size:var(--small)}
.setup-path{list-style:none;margin:0;padding:0}
.setup-path a,.quick-card{display:grid;grid-template-columns:2rem minmax(9rem,1fr) 2fr;gap:1rem;align-items:baseline;padding:1rem 0;border-top:1px solid var(--border-1)}
.quick-card{grid-template-columns:1fr 2fr}
strong{font-weight:540}
span{color:var(--accent)}
.task-grid{display:flex;flex-wrap:wrap;gap:1rem 2rem}
.task-grid a{text-decoration:underline;text-underline-offset:.35em}
@media(max-width:650px){.setup-path a,.quick-card{grid-template-columns:auto 1fr;gap:.5rem}.setup-path p,.quick-card strong{grid-column:1/-1}}
</style>
