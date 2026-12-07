import type { Attachment } from "svelte/attachments";
import { getRotatedSize, rotatePoint } from "#/lib/utilities/rotation.ts";

interface PanAndZoomParams {
  /** Horizontal pan offset in pixels, relative to the element's centre. */
  get offsetX(): number;
  set offsetX(value: number);
  /** Vertical pan offset in pixels, relative to the element's centre. */
  get offsetY(): number;
  set offsetY(value: number);
  /** Current zoom scale factor. */
  get scale(): number;
  set scale(value: number);
  /** Current rotation in degrees, clockwise. */
  get rotation(): number;
  set rotation(value: number);
  /** Minimum allowed scale. Defaults to `0.25`. */
  minScale?: number;
  /** Maximum allowed scale. Defaults to `2.0`. */
  maxScale?: number;
  /** Divisor applied to wheel delta when computing zoom speed. Defaults to `500`. */
  scaleSmoothing?: number;
  /**
   * Whether to keep the content within the element's bounds, even when rotated.
   * If the content has to zoom out to fit, it zooms back in once there's room again.
   */
  confine?: boolean;
  /** Whether twisting two fingers rotates the content. Defaults to `true`. */
  rotateOnTwist?: boolean;
  /** How far, in degrees, two fingers must twist before the content rotates, so pinching to zoom doesn't tilt it. Defaults to `15`. */
  twistThreshold?: number;
  /** Whether a two-finger rotation snaps to the nearest multiple of `rotationStep` when the fingers lift. Defaults to `false`. */
  snapRotationOnRelease?: boolean;
  /** Angle in degrees that rotations snap to. Defaults to `90`. */
  rotationStep?: number;
}

/**
 * Pass options as getters, so changing one doesn't restart the attachment mid-gesture.
 */
export function createPanAndZoom(
  params: PanAndZoomParams,
): Attachment<HTMLElement> {
  return (element) => {
    const pointers = new Map<number, PointerEvent>();

    let basisOffsetX = 0;
    let basisOffsetY = 0;
    let basisScale = 0;
    let basisRotation = 0;
    let basisConfine = false;

    let panAnchorX = 0;
    let panAnchorY = 0;

    let initialDistance = 0;
    let initialScale = 0;
    let initialRotation = 0;
    let lastAngle = 0;
    let angleDelta = 0;
    let twistEngaged = false;
    let twistOffset = 0;

    let pinchAnchorX = 0;
    let pinchAnchorY = 0;

    let preferredScale = 0;
    let writtenScale: number | undefined;

    function getConfinement(rotation: number) {
      if (params.confine !== true) {
        return undefined;
      }

      const content = element.firstElementChild;

      if (!(content instanceof HTMLElement)) {
        return undefined;
      }

      const [contentWidth, contentHeight] = getRotatedSize(
        content.offsetWidth,
        content.offsetHeight,
        rotation,
      );

      const fitScale = Math.min(
        element.clientWidth / contentWidth,
        element.clientHeight / contentHeight,
      );

      if (!Number.isFinite(fitScale) || fitScale <= 0) {
        return undefined;
      }

      return {
        containerWidth: element.clientWidth,
        containerHeight: element.clientHeight,
        contentWidth,
        contentHeight,
        fitScale,
      };
    }

    function getPreferredScale(): number {
      if (params.scale !== writtenScale) {
        preferredScale = params.scale;
      }

      return preferredScale;
    }

    function write(
      offsetX: number,
      offsetY: number,
      shownScale: number,
      preferred: number,
      rotation: number,
    ) {
      const confinement = getConfinement(rotation);

      if (confinement === undefined) {
        params.offsetX = offsetX;
        params.offsetY = offsetY;
      } else {
        const maxX =
          Math.abs(
            confinement.contentWidth * shownScale - confinement.containerWidth,
          ) * 0.5;

        const maxY =
          Math.abs(
            confinement.contentHeight * shownScale -
              confinement.containerHeight,
          ) * 0.5;

        params.offsetX = clamp(offsetX, -maxX, maxX);
        params.offsetY = clamp(offsetY, -maxY, maxY);
      }

      preferredScale = preferred;
      writtenScale = shownScale;

      params.scale = shownScale;
      params.rotation = rotation;
    }

    function confineTargets() {
      const preferred = getPreferredScale();

      write(
        params.offsetX,
        params.offsetY,
        Math.min(
          preferred,
          getConfinement(params.rotation)?.fitScale ?? params.scale,
        ),
        preferred,
        params.rotation,
      );
    }

    function setBasis() {
      basisOffsetX = params.offsetX;
      basisOffsetY = params.offsetY;
      basisScale = params.scale;
      basisRotation = params.rotation;
      basisConfine = params.confine === true;
    }

    function hasBasisChanged(): boolean {
      return (
        params.offsetX !== basisOffsetX ||
        params.offsetY !== basisOffsetY ||
        params.scale !== basisScale ||
        params.rotation !== basisRotation ||
        (params.confine === true) !== basisConfine
      );
    }

    function getCentreOffset(clientX: number, clientY: number) {
      const rect = element.getBoundingClientRect();

      return [
        clientX - rect.left - rect.width * 0.5,
        clientY - rect.top - rect.height * 0.5,
      ] as const;
    }

    function getPinchMidpoint() {
      const [p1, p2] = Array.from(pointers.values());

      return getCentreOffset(
        (p1.clientX + p2.clientX) * 0.5,
        (p1.clientY + p2.clientY) * 0.5,
      );
    }

    function anchorPan(pointer: PointerEvent) {
      setBasis();

      const [x, y] = getCentreOffset(pointer.clientX, pointer.clientY);

      panAnchorX = (x - params.offsetX) / params.scale;
      panAnchorY = (y - params.offsetY) / params.scale;
    }

    function anchorPinch(keepTwist: boolean) {
      setBasis();

      const [p1, p2] = Array.from(pointers.values());

      initialDistance = distance(p1, p2);
      initialScale = params.scale;
      initialRotation = params.rotation;
      lastAngle = angle(p1, p2);
      angleDelta = 0;
      twistOffset = 0;

      if (!keepTwist) {
        twistEngaged = false;
      }

      const [midpointX, midpointY] = getPinchMidpoint();

      pinchAnchorX = (midpointX - params.offsetX) / params.scale;
      pinchAnchorY = (midpointY - params.offsetY) / params.scale;
    }

    function getTwist(): number {
      if (params.rotateOnTwist === false) {
        return 0;
      }

      if (!twistEngaged) {
        if (Math.abs(angleDelta) <= (params.twistThreshold ?? 15)) {
          return 0;
        }

        twistEngaged = true;
        twistOffset = angleDelta;
      }

      return angleDelta - twistOffset;
    }

    function snapReleasedRotation(pivotX: number, pivotY: number) {
      if (params.snapRotationOnRelease !== true) {
        return;
      }

      const currentRotation = params.rotation;
      const step = params.rotationStep ?? 90;
      const rotation = Math.round(currentRotation / step) * step;

      if (rotation === currentRotation) {
        return;
      }

      const preferred = getPreferredScale();

      const scale = Math.min(
        preferred,
        getConfinement(rotation)?.fitScale ?? Infinity,
      );

      const scaleRatio = scale / params.scale;

      const [rotatedX, rotatedY] = rotatePoint(
        params.offsetX - pivotX,
        params.offsetY - pivotY,
        rotation - currentRotation,
      );

      write(
        pivotX + scaleRatio * rotatedX,
        pivotY + scaleRatio * rotatedY,
        scale,
        preferred,
        rotation,
      );
    }

    function handlePointerDown(event: PointerEvent) {
      event.preventDefault();

      pointers.set(event.pointerId, event);
      element.setPointerCapture(event.pointerId);

      if (pointers.size === 1) {
        anchorPan(event);
      } else if (pointers.size === 2) {
        anchorPinch(false);
      }
    }

    function handlePointerMove(event: PointerEvent) {
      const previous = pointers.get(event.pointerId);

      if (previous === undefined) {
        return;
      }

      event.preventDefault();

      if (pointers.size === 1) {
        if (hasBasisChanged()) {
          anchorPan(previous);
        }

        pointers.set(event.pointerId, event);

        const scale = params.scale;
        const [x, y] = getCentreOffset(event.clientX, event.clientY);

        write(
          x - panAnchorX * scale,
          y - panAnchorY * scale,
          scale,
          getPreferredScale(),
          params.rotation,
        );
      } else if (pointers.size === 2) {
        if (
          hasBasisChanged() ||
          (twistEngaged && params.rotateOnTwist === false)
        ) {
          anchorPinch(params.rotateOnTwist !== false);
        }

        pointers.set(event.pointerId, event);

        const [p1, p2] = Array.from(pointers.values());
        const currentAngle = angle(p1, p2);

        angleDelta += normaliseAngle(currentAngle - lastAngle);
        lastAngle = currentAngle;

        const twist = getTwist();
        const rotation = initialRotation + twist;

        const preferred = clamp(
          (initialScale * distance(p1, p2)) / initialDistance,
          params.minScale ?? 0.25,
          params.maxScale ?? 2.0,
        );

        const scale = Math.min(
          preferred,
          getConfinement(rotation)?.fitScale ?? Infinity,
        );

        const [midpointX, midpointY] = getPinchMidpoint();

        const [anchorX, anchorY] = rotatePoint(
          pinchAnchorX,
          pinchAnchorY,
          twist,
        );

        write(
          midpointX - scale * anchorX,
          midpointY - scale * anchorY,
          scale,
          preferred,
          rotation,
        );
      } else {
        pointers.set(event.pointerId, event);
        return;
      }

      setBasis();
    }

    function handlePointerUp(event: PointerEvent) {
      if (!pointers.has(event.pointerId)) {
        return;
      }

      event.preventDefault();

      const pivot = pointers.size === 2 ? getPinchMidpoint() : undefined;

      pointers.delete(event.pointerId);

      if (element.hasPointerCapture(event.pointerId)) {
        element.releasePointerCapture(event.pointerId);
      }

      if (pivot !== undefined && twistEngaged) {
        snapReleasedRotation(pivot[0], pivot[1]);
      }

      if (pointers.size === 1) {
        anchorPan(Array.from(pointers.values())[0]);
      } else if (pointers.size === 2) {
        anchorPinch(true);
      }
    }

    function handleWheel(event: WheelEvent) {
      event.preventDefault();

      if (event.deltaY === 0) {
        return;
      }

      const currentScale = params.scale;
      const rotation = params.rotation;

      const preferred = clamp(
        currentScale * (1 - event.deltaY / (params.scaleSmoothing ?? 500)),
        params.minScale ?? 0.25,
        params.maxScale ?? 2.0,
      );

      const scale = Math.min(
        preferred,
        getConfinement(rotation)?.fitScale ?? Infinity,
      );

      const scaleRatio = scale / currentScale;

      const [cursorX, cursorY] = getCentreOffset(event.clientX, event.clientY);

      write(
        cursorX - scaleRatio * (cursorX - params.offsetX),
        cursorY - scaleRatio * (cursorY - params.offsetY),
        scale,
        preferred,
        rotation,
      );
    }

    const resizeObserver = new ResizeObserver(() => {
      if (params.confine === true) {
        confineTargets();
      }
    });

    resizeObserver.observe(element);

    if (element.firstElementChild !== null) {
      resizeObserver.observe(element.firstElementChild);
    }

    $effect(() => {
      if (params.confine !== true) {
        writtenScale = undefined;
        return;
      }

      confineTargets();
    });

    element.addEventListener("pointerdown", handlePointerDown);
    element.addEventListener("pointermove", handlePointerMove);
    element.addEventListener("pointerup", handlePointerUp);
    element.addEventListener("pointercancel", handlePointerUp);
    element.addEventListener("wheel", handleWheel, { passive: false });

    return () => {
      element.removeEventListener("pointerdown", handlePointerDown);
      element.removeEventListener("pointermove", handlePointerMove);
      element.removeEventListener("pointerup", handlePointerUp);
      element.removeEventListener("pointercancel", handlePointerUp);
      element.removeEventListener("wheel", handleWheel);
      resizeObserver.disconnect();
    };
  };
}

function clamp(value: number, min: number, max: number): number {
  return value < min ? min : value > max ? max : value;
}

function distance(p1: PointerEvent, p2: PointerEvent): number {
  return Math.hypot(p2.clientX - p1.clientX, p2.clientY - p1.clientY);
}

function angle(p1: PointerEvent, p2: PointerEvent): number {
  return (
    (Math.atan2(p2.clientY - p1.clientY, p2.clientX - p1.clientX) * 180) /
    Math.PI
  );
}

function normaliseAngle(degrees: number): number {
  return degrees - 360 * Math.round(degrees / 360);
}
