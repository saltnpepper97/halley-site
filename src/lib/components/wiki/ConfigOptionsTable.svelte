<script lang="ts">
  import type { ConfigOption } from "$lib/wiki/config-reference";

  let { options }: { options: ConfigOption[] } = $props();
</script>

<div class="table-wrap">
  <table>
    <thead>
      <tr>
        <th>Option</th>
        <th>Type</th>
        <th>Default</th>
        <th>Notes</th>
      </tr>
    </thead>
    <tbody>
      {#each options as option}
        <tr>
          <td data-label="Option"><code>{option.option}</code></td>
          <td data-label="Type"><span class="type-pill">{option.type}</span></td>
          <td class:empty-default={!option.defaultValue.trim()} data-label="Default">
            {#if option.defaultValue.trim()}
              <code class="default-value">{option.defaultValue}</code>
            {/if}
          </td>
          <td data-label="Notes">{option.notes}</td>
        </tr>
      {/each}
    </tbody>
  </table>
</div>

<style>
  .table-wrap {
    overflow: hidden;
    border: 1px solid var(--border-1);
    border-radius: var(--radius-lg);
    background: var(--surface);
  }

  table {
    width: 100%;
    border-collapse: collapse;
    font-size: 0.95rem;
    table-layout: fixed;
  }

  th:nth-child(1),
  td:nth-child(1) {
    width: 23%;
  }

  th:nth-child(2),
  td:nth-child(2) {
    width: 8.5rem;
    text-align: center;
  }

  th:nth-child(3),
  td:nth-child(3) {
    width: 10rem;
    text-align: center;
  }

  th,
  td {
    padding: 0.85rem 0.95rem;
    text-align: left;
    vertical-align: top;
    border-bottom: 1px solid var(--border-1);
  }

  th {
    color: var(--text-1);
    background: var(--raised);
    font-family: var(--font-body);
    font-size: 0.76rem;
    font-weight: 560;
    letter-spacing: 0.08em;
    text-transform: uppercase;
  }

  tr:last-child td {
    border-bottom: 0;
  }

  tbody tr {
    transition: background 140ms ease;
  }

  tbody tr:hover {
    background: var(--raised);
  }

  .table-wrap code {
    padding: 0.08rem 0.28rem;
    color: var(--accent);
    background: transparent;
    border: 0;
    border-radius: 0;
    font-family: "SFMono-Regular", Consolas, "Liberation Mono", monospace;
    font-size: 0.9em;
    overflow-wrap: anywhere;
    white-space: normal;
    word-break: break-word;
  }

  .default-value {
    display: inline-block;
    max-width: 100%;
    color: var(--text-2);
    background: transparent;
    border: 0;
    border-radius: 0;
    overflow-wrap: anywhere;
  }

  .type-pill {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    min-width: 4.5rem;
    padding: 0.2rem 0.45rem;
    color: var(--text-1);
    background: var(--raised);
    border: 1px solid var(--border-1);
    border-radius: var(--radius-sm);
    font-size: 0.86rem;
    line-height: 1.25;
    text-align: center;
    white-space: normal;
  }

  @media (max-width: 720px) {
    .table-wrap {
      background: transparent;
      border: 0;
      overflow: visible;
    }

    table,
    thead,
    tbody,
    tr,
    th,
    td {
      display: block;
    }

    tbody {
      display: grid;
      gap: 0.85rem;
    }

    thead {
      display: none;
    }

    tr {
      position: relative;
      overflow: hidden;
      padding: 0.9rem;
      background:
        var(--surface);
      border: 1px solid var(--border-1);
      border-radius: var(--radius-md);
      box-shadow: var(--shadow-1);
    }

    tr::before {
      position: absolute;
      inset: 0 0 auto;
      height: 1px;
      content: "";
      background: var(--surface);
    }

    td {
      display: grid;
      grid-template-columns: minmax(4.75rem, 0.34fr) minmax(0, 1fr);
      align-items: start;
      gap: 0.65rem;
      padding: 0.42rem 0;
      width: auto !important;
      min-width: 0;
      text-align: left !important;
      border-bottom: 0;
      overflow-wrap: anywhere;
    }

    td.empty-default {
      display: none;
    }

    td:first-child {
      grid-template-columns: 1fr;
      gap: 0.35rem;
      padding-top: 0;
      padding-bottom: 0.7rem;
      margin-bottom: 0.25rem;
      border-bottom: 1px solid var(--border-1);
    }

    td::before {
      color: var(--text-3);
      content: attr(data-label);
      font-family: var(--font-body);
      font-size: 0.72rem;
      font-weight: 560;
      letter-spacing: 0.08em;
      text-transform: uppercase;
    }

    td:first-child::before {
      color: var(--accent);
    }

    td:first-child code {
      display: inline-flex;
      justify-self: start;
      padding: 0.16rem 0.48rem;
      color: var(--text-1);
      background: var(--raised);
      border: 1px solid var(--border-1);
      border-radius: var(--radius-sm);
      font-size: 0.94rem;
      line-height: 1.35;
    }

    .type-pill {
      min-width: 0;
      justify-self: start;
    }

    .default-value {
      display: inline-flex;
      justify-self: start;
      width: auto;
      max-width: 100%;
      padding: 0.12rem 0.38rem;
      color: var(--text-2);
      background: var(--raised);
      border: 1px solid var(--border-1);
      border-radius: var(--radius-sm);
      line-height: 1.35;
    }

  }

  @media (max-width: 420px) {
    tr {
      padding: 0.8rem;
    }
  }
</style>
