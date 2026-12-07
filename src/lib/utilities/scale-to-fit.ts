import { getRotatedSize } from "#/lib/utilities/rotation.ts";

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
 * @param rotation - The element's rotation in degrees
 * @returns Target offsets and scale for the viewer components, with the scale kept between `minScale` and `maxScale`
 */
export function scaleToFit(
  element: HTMLElement,
  rotation: number,
  minScale: number,
  maxScale: number,
): ScaleToFitTargets {
  const parent = element.parentElement;

  if (parent === null) {
    return getDefaultTargets();
  }

  const [elementWidth, elementHeight] = getRotatedSize(
    element.offsetWidth,
    element.offsetHeight,
    rotation,
  );

  const scale = Math.min(
    parent.clientWidth / elementWidth,
    parent.clientHeight / elementHeight,
  );

  if (!Number.isFinite(scale) || scale <= 0) {
    return getDefaultTargets();
  }

  return {
    targetOffsetX: 0,
    targetOffsetY: 0,
    targetScale: Math.min(maxScale, Math.max(minScale, scale)),
  };
}

function getDefaultTargets(): ScaleToFitTargets {
  return {
    targetOffsetX: 0,
    targetOffsetY: 0,
    targetScale: 1,
  };
}
