const SNAP_EPSILON = 1e-6;

/**
 * Rotates to the next multiple of `degrees`, clockwise if it's positive and anticlockwise if it's negative.
 * With a step of 45, both 0 and 10 go to 45, and 45 goes to 90.
 */
export function snapRotation(current: number, degrees: number): number {
  const step = Math.abs(degrees);
  const index = current / step;

  return degrees > 0
    ? (Math.floor(index + SNAP_EPSILON) + 1) * step
    : (Math.ceil(index - SNAP_EPSILON) - 1) * step;
}

/**
 * Rotates a point around the origin, clockwise like CSS `rotate()`.
 */
export function rotatePoint(
  x: number,
  y: number,
  degrees: number,
): [number, number] {
  const radians = (degrees * Math.PI) / 180;
  const cos = Math.cos(radians);
  const sin = Math.sin(radians);

  return [x * cos - y * sin, x * sin + y * cos];
}

/**
 * Returns the width and height of the box around a rectangle after it's rotated.
 */
export function getRotatedSize(
  width: number,
  height: number,
  degrees: number,
): [number, number] {
  const quarterTurns = degrees / 90;

  if (Number.isInteger(quarterTurns)) {
    return quarterTurns % 2 === 0 ? [width, height] : [height, width];
  }

  const radians = (degrees * Math.PI) / 180;
  const cos = Math.abs(Math.cos(radians));
  const sin = Math.abs(Math.sin(radians));

  return [width * cos + height * sin, width * sin + height * cos];
}
