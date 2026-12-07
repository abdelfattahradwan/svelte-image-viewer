<script lang="ts">
  import { createPanAndZoom } from "#/lib/attachments/create-pan-and-zoom.svelte.ts";
  import { moveTowards } from "#/lib/attachments/move-towards.svelte.ts";
  import { scaleToFit } from "#/lib/utilities/scale-to-fit.ts";
  import { snapRotation } from "#/lib/utilities/rotation.ts";

  let {
    src,
    alt,
    targetOffsetX = $bindable(0),
    targetOffsetY = $bindable(0),
    targetScale = $bindable(1.0),
    minScale = $bindable(0.5),
    maxScale = $bindable(3.0),
    smoothing = $bindable(0.25),
    scaleSmoothing = $bindable(500),
    confine = $bindable(false),
    targetRotation = $bindable(0),
    rotateOnTwist = $bindable(true),
    twistThreshold = $bindable(15),
    rotationStep = $bindable(90),
    snapRotationOnRelease = $bindable(false),
  }: {
    src: string;
    alt?: string;
    targetOffsetX?: number;
    targetOffsetY?: number;
    targetScale?: number;
    minScale?: number;
    maxScale?: number;
    smoothing?: number;
    scaleSmoothing?: number;
    confine?: boolean;
    targetRotation?: number;
    rotateOnTwist?: boolean;
    twistThreshold?: number;
    rotationStep?: number;
    snapRotationOnRelease?: boolean;
  } = $props();

  let container = $state<HTMLDivElement>();

  let image = $state<HTMLImageElement>();

  export function getContainer() {
    return container;
  }

  export function getImage() {
    return image;
  }

  export function scaleImageToFit() {
    if (image) {
      const result = scaleToFit(image, targetRotation, minScale, maxScale);
      targetOffsetX = result.targetOffsetX;
      targetOffsetY = result.targetOffsetY;
      targetScale = result.targetScale;
    }
  }

  /**
   * Rotates the image to the next multiple of `degrees`, clockwise if it's positive and anticlockwise if it's negative.
   *
   * @param degrees - Angle to snap to, in degrees. Defaults to `rotationStep`.
   */
  export function rotate(degrees: number = rotationStep) {
    targetRotation = snapRotation(targetRotation, degrees);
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

  const animatedRotation = moveTowards(
    () => targetRotation,
    () => smoothing,
  );

  $effect(() => {
    return () => {
      animatedOffsetX.destroy();
      animatedOffsetY.destroy();
      animatedScale.destroy();
      animatedRotation.destroy();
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
    get rotation() {
      return targetRotation;
    },
    set rotation(value: number) {
      targetRotation = value;
    },
    get minScale() {
      return minScale;
    },
    get maxScale() {
      return maxScale;
    },
    get scaleSmoothing() {
      return scaleSmoothing;
    },
    get confine() {
      return confine;
    },
    get rotateOnTwist() {
      return rotateOnTwist;
    },
    get twistThreshold() {
      return twistThreshold;
    },
    get rotationStep() {
      return rotationStep;
    },
    get snapRotationOnRelease() {
      return snapRotationOnRelease;
    },
  })}
  style="display: flex; position: absolute; align-items: center; justify-content: center; top: 0; left: 0; right: 0; bottom: 0; overflow: hidden; touch-action: none;"
>
  <img
    bind:this={image}
    {src}
    {alt}
    style="transform: translate({animatedOffsetX.current}px, {animatedOffsetY.current}px) rotate({animatedRotation.current}deg) scale({animatedScale.current}); will-change: transform; pointer-events: none;"
  />
</div>
