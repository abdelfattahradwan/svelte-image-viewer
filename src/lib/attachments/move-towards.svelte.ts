import { untrack } from "svelte";

/**
 * Smoothly animates a value towards a target using requestAnimationFrame.
 *
 * @param initialValue - The initial value to start from
 * @param smoothing - How quickly to approach the target (0-1, lower = smoother/slower)
 * @param threshold - Stop animating when within this distance of target
 * @returns Object with current value state and update function
 */
export function moveTowards(
  initialValue: number | (() => number) = 0,
  smoothing: number = 0.125,
  threshold: number = 0.00125,
) {
  const getInitialValue =
    typeof initialValue === "function" ? initialValue : () => initialValue;

  if (typeof window === "undefined") {
    return {
      get current() {
        return getInitialValue();
      },
      get target() {
        return getInitialValue();
      },
      set target(value: number) {},
      destroy() {
        void 0;
      },
    };
  }

  let currentValue = $state(getInitialValue());

  let targetValue = $derived(getInitialValue());

  $effect(() => {
    if (targetValue !== untrack(() => currentValue)) {
      startAnimation();
    }
  });

  let animationId: number | null = null;
  let lastTime = window.performance.now();

  const animate = (currentTime: number) => {
    const deltaTime = currentTime - lastTime;
    lastTime = currentTime;

    const normalisedDelta = deltaTime * 0.06;

    const difference = targetValue - currentValue;

    if (Math.abs(difference) < threshold) {
      currentValue = targetValue;
      animationId = null;
      return;
    }

    const step = difference * smoothing * normalisedDelta;

    currentValue += step;

    animationId = window.requestAnimationFrame(animate);
  };

  const startAnimation = () => {
    if (animationId === null) {
      lastTime = window.performance.now();
      animationId = window.requestAnimationFrame(animate);
    }
  };

  const stopAnimation = () => {
    if (animationId !== null) {
      window.cancelAnimationFrame(animationId);
      animationId = null;
    }
  };

  return {
    get current() {
      return currentValue;
    },
    get target() {
      return targetValue;
    },
    set target(value: number) {
      targetValue = value;
    },
    destroy: stopAnimation,
  };
}
