export interface ScaleToFitTargets {
  targetOffsetX: number;
  targetOffsetY: number;
  targetScale: number;
}

/**
 * Calculates the target viewer state needed to fit an element inside its parent container.
 *
 * Measures layout sizes, which ignore CSS transforms, so the result does not depend on
 * whether a pan or zoom animation is still in progress.
 *
 * @param element - The element to measure against its parent
 * @returns Target offsets and scale for the viewer components
 */
export function scaleToFit(element: HTMLElement): ScaleToFitTargets {
  const parent = element.parentElement;

  if (parent === null) {
    return getDefaultTargets();
  }

  const elementWidth = element.offsetWidth;
  const elementHeight = element.offsetHeight;
  const parentWidth = parent.clientWidth;
  const parentHeight = parent.clientHeight;

  if (
    elementWidth === 0 ||
    elementHeight === 0 ||
    parentWidth === 0 ||
    parentHeight === 0
  ) {
    return getDefaultTargets();
  }

  const scale = Math.min(
    parentWidth / elementWidth,
    parentHeight / elementHeight,
  );

  return {
    targetOffsetX: 0,
    targetOffsetY: 0,
    targetScale: Number.isFinite(scale) && scale > 0 ? scale : 1,
  };
}

function getDefaultTargets(): ScaleToFitTargets {
  return {
    targetOffsetX: 0,
    targetOffsetY: 0,
    targetScale: 1,
  };
}
