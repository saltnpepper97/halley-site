<script lang="ts">
  let { yay, paru, label = "AUR" }: { yay: string; paru: string; label?: string } = $props();

  let helper = $state<"yay" | "paru">("yay");
  const code = $derived(helper === "yay" ? yay : paru);

  let copied = $state(false);
  let copyResetTimer: ReturnType<typeof setTimeout> | undefined;

  const copyCode = async () => {
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(code);
      } else {
        const textArea = document.createElement("textarea");
        textArea.value = code;
        textArea.setAttribute("readonly", "");
        textArea.style.position = "fixed";
        textArea.style.opacity = "0";
        document.body.appendChild(textArea);
        textArea.select();
        document.execCommand("copy");
        textArea.remove();
      }
      copied = true;
      if (copyResetTimer) {
        clearTimeout(copyResetTimer);
      }
      copyResetTimer = setTimeout(() => {
        copied = false;
      }, 1600);
    } catch {
      copied = false;
    }
  };
</script>

<div class="code-block">
  <div class="code-toolbar">
    <div class="toolbar-left">
      <span class="label">{label}</span>
      <div class="aur-toggle" role="tablist" aria-label="AUR helper">
        <button
          type="button"
          role="tab"
          aria-selected={helper === "yay"}
          class="aur-toggle-btn"
          class:active={helper === "yay"}
          onclick={() => (helper = "yay")}>yay</button>
        <button
          type="button"
          role="tab"
          aria-selected={helper === "paru"}
          class="aur-toggle-btn"
          class:active={helper === "paru"}
          onclick={() => (helper = "paru")}>paru</button>
      </div>
    </div>
    <button type="button" class="copy-btn" onclick={copyCode} aria-label={`Copy ${label.toLowerCase()} to clipboard`}>
      {copied ? "Copied" : "Copy"}
    </button>
  </div>

  <pre><code>{code}</code></pre>
  <noscript><pre><code>{paru}</code></pre></noscript>
</div>

<style>
  .code-block {
    min-width: 0;
    overflow: hidden;
    color: var(--text-1);
    background: var(--surface);
    border: 1px solid var(--border-1);
    border-radius: var(--radius-md);
    box-shadow: var(--shadow-1);
  }

  .code-toolbar {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 0.6rem;
    padding: 0.5rem 0.7rem 0.5rem 0.85rem;
    background: var(--raised);
    border-bottom: 1px solid var(--border-1);
  }

  .toolbar-left {
    display: flex;
    align-items: center;
    gap: 0.6rem;
    min-width: 0;
  }

  .label {
    color: var(--text-3);
    font-family: var(--font-body);
    font-size: 0.72rem;
    font-weight: 560;
    letter-spacing: 0.08em;
    text-transform: uppercase;
    white-space: nowrap;
  }

  .aur-toggle {
    display: inline-flex;
    gap: 0.15rem;
    padding: 0.15rem;
    background: var(--surface);
    border: 1px solid var(--border-1);
    border-radius: var(--radius-sm);
  }

  .aur-toggle-btn {
    padding: 0.18rem 0.5rem;
    color: var(--text-3);
    background: transparent;
    border: 1px solid transparent;
    border-radius: 2px;
    font-family: var(--font-mono);
    font-size: 0.72rem;
    font-weight: 560;
    cursor: pointer;
    transition:
      color 160ms ease,
      background 160ms ease,
      border-color 160ms ease;
  }

  .aur-toggle-btn:hover {
    color: var(--text-1);
  }

  .aur-toggle-btn.active {
    color: var(--text-1);
    background: var(--raised);
    border-color: var(--border-1);
  }

  .copy-btn {
    flex: 0 0 auto;
    min-height: 2rem;
    padding: 0.26rem 0.58rem;
    color: var(--text-1);
    background: var(--raised);
    border: 1px solid var(--border-1);
    border-radius: var(--radius-sm);
    font-size: 0.78rem;
    font-weight: 560;
    transition:
      background 160ms ease,
      border-color 160ms ease,
      transform 160ms ease;
  }

  .copy-btn:hover {
    background: var(--raised);
    border-color: var(--border-1);
    transform: translateY(-1px);
  }

  pre {
    overflow-x: auto;
    margin: 0;
    padding: 0.95rem 1rem;
  }

  code {
    color: inherit;
    font-family: "SFMono-Regular", Consolas, "Liberation Mono", monospace;
    font-size: 0.9rem;
    line-height: 1.6;
    white-space: pre;
  }

  @media (max-width: 560px) {
    .code-toolbar {
      padding-left: 0.75rem;
    }

    pre {
      padding: 0.8rem;
    }
  }
</style>
