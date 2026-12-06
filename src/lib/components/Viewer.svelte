<script lang="ts">
  import type { Snippet } from "svelte";
  import { createPanAndZoom } from "#/lib/attachments/create-pan-and-zoom.svelte.ts";
  import { moveTowards } from "#/lib/attachments/move-towards.svelte.ts";
  import { scaleToFit } from "#/lib/utilities/scale-to-fit.ts";

  let {
    targetOffsetX = $bindable(0),
    targetOffsetY = $bindable(0),
    targetScale = $bindable(1.0),
    minScale = $bindable(0.5),
    maxScale = $bindable(3.0),
    smoothing = $bindable(0.25),
    confine = $bindable(false),
    children,
  }: {
    targetOffsetX?: number;
    targetOffsetY?: number;
    targetScale?: number;
    minScale?: number;
    maxScale?: number;
    smoothing?: number;
    confine?: boolean;
    children?: Snippet;
  } = $props();

  let container = $state<HTMLDivElement>();

  let content = $state<HTMLDivElement>();

  export function getContainer() {
    return container;
  }

  export function getContent() {
    return content;
  }

  export function scaleContentToFit() {
    if (content) {
      const result = scaleToFit(content);
      targetOffsetX = result.targetOffsetX;
      targetOffsetY = result.targetOffsetY;
      targetScale = result.targetScale;
    }
  }

  const animatedOffsetX = moveTowards(
    () => targetOffsetX,
    () => smoothing,
  );

  const animatedOffsetY = moveTowards(
    () => targetOffsetY,
    () => smoothing,
  );

  const animatedScale = moveTowards(
    () => targetScale,
    () => smoothing,
  );

  $effect(() => {
    return () => {
      animatedOffsetX.destroy();
      animatedOffsetY.destroy();
      animatedScale.destroy();
    };
  });
</script>

<div
  bind:this={container}
  {@attach createPanAndZoom({
    get offsetX() {
      return targetOffsetX;
    },
    set offsetX(value: number) {
      targetOffsetX = value;
    },
    get offsetY() {
      return targetOffsetY;
    },
    set offsetY(value: number) {
      targetOffsetY = value;
    },
    get scale() {
      return targetScale;
    },
    set scale(value: number) {
      targetScale = value;
    },
    minScale,
    maxScale,
    confine,
  })}
  style="display: flex; position: absolute; align-items: center; justify-content: center; top: 0; left: 0; right: 0; bottom: 0; overflow: hidden; touch-action: none;"
>
  <div
    bind:this={content}
    style="transform: translate({animatedOffsetX.current}px, {animatedOffsetY.current}px) scale({animatedScale.current}); will-change: transform; pointer-events: none;"
  >
    {@render children?.()}
  </div>
</div>
