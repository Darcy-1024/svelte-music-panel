<script lang="ts">
  const paths = {
    shuffle: 'm16 3 4 4-4 4M4 7h3c4 0 6 10 10 10h3m-4-4 4 4-4 4M4 17h3c1.3 0 2.5-1 3.6-2.5M13.4 9.5C14.5 8 15.7 7 17 7h3',
    music: 'M9 18V5l11-2v13M9 8l11-2M9 18c0 1.7-1.8 3-4 3s-3-1.3-3-3 1.8-3 4-3c1.2 0 2.3.4 3 1M20 16c0 1.7-1.8 3-4 3s-3-1.3-3-3 1.8-3 4-3c1.2 0 2.3.4 3 1',
    play: 'm9 5 11 7-11 7Z',
    pause: 'M8 5v14M16 5v14',
    next: 'm5 5 10 7-10 7ZM19 5v14',
    previous: 'm19 5-10 7 10 7ZM5 5v14',
    volume: 'm11 5-6 4H2v6h3l6 4ZM15 8a6 6 0 0 1 0 8M18 5a10 10 0 0 1 0 14',
    repeat: 'm17 2 4 4-4 4M3 11V9a3 3 0 0 1 3-3h15M7 22l-4-4 4-4m14-1v2a3 3 0 0 1-3 3H3',
    list: 'M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01',
  };
  let { name, size = 20 }: { name: keyof typeof paths; size?: number } = $props();
</script>

<svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d={paths[name]} /></svg>
