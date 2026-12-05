<script lang="ts">
  import Icon from './Icon.svelte';

  let { src, alt }: { src?: string; alt: string } = $props();
  let failed = $state(false);

  $effect(() => {
    src;
    failed = false;
  });
</script>

{#if !src || failed}
  <div class="album-cover cover-fallback" role="img" aria-label={`${alt}（暂无封面）`}>
    <Icon name="music" size={28} />
    <span>暂无封面</span>
  </div>
{:else}
  <img class="album-cover" {src} {alt} width="100" height="100" onerror={() => { failed = true; }} />
{/if}

<style>
  .album-cover {
    display: block;
    flex: none;
    width: var(--smp-cover-size, 100px);
    height: var(--smp-cover-size, 100px);
    border-radius: 6px;
    object-fit: cover;
  }
  .cover-fallback {
    display: grid;
    place-content: center;
    justify-items: center;
    gap: 0.25rem;
    background: var(--smp-subtle, #edf3ef);
    color: var(--smp-muted, #4d5c55);
    font: 0.75rem/1.4 system-ui, sans-serif;
  }
</style>
