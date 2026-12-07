# svelte-image-viewer

A couple of simple components for displaying content with pan, zoom, and rotation capabilities.

## Features

- Pan, zoom, and rotation capabilities
- Works with any HTML element
- Supports mouse and touchscreen interactions
- Optional confinement to keep content within the viewer
- Rotation by two-finger twist or code, with configurable snapping

## Demo

### Live

https://svelte-image-viewer.vercel.app/

### Desktop

https://github.com/user-attachments/assets/8f41776c-b718-4fd2-8afe-942e54db5d62

### Mobile

https://github.com/user-attachments/assets/43e45ee0-a282-4204-a08b-088e40edcd96

## Installation

### npm

```bash
npm install svelte-image-viewer
```

### pnpm

```bash
pnpm add svelte-image-viewer
```

### bun

```bash
bun add svelte-image-viewer
```

## Getting Started

### `ImageViewer` component

The `ImageViewer` component is a simple image viewer that displays an image with pan, zoom, and rotation capabilities.

```svelte
<script>
  import { ImageViewer } from "svelte-image-viewer";
</script>

<div
  style="position: relative; height: 512px; user-select: none; border: 1px solid white;"
>
  <ImageViewer src="https://picsum.photos/256" />
</div>
```

#### Props

| Prop                    | Type      | Default     | Description                                                                                                                                                                                                                                   |
| ----------------------- | --------- | ----------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `src`                   | `string`  | Required    | Image source URL.                                                                                                                                                                                                                             |
| `alt`                   | `string`  | `undefined` | Image alternative text.                                                                                                                                                                                                                       |
| `targetOffsetX`         | `number`  | `0`         | Horizontal pan target, in pixels.                                                                                                                                                                                                             |
| `targetOffsetY`         | `number`  | `0`         | Vertical pan target, in pixels.                                                                                                                                                                                                               |
| `targetScale`           | `number`  | `1`         | Zoom target.                                                                                                                                                                                                                                  |
| `minScale`              | `number`  | `0.5`       | Minimum zoom scale. With `confine`, the zoom can go below it when the content only fits at a smaller scale.                                                                                                                                   |
| `maxScale`              | `number`  | `3`         | Maximum zoom scale.                                                                                                                                                                                                                           |
| `smoothing`             | `number`  | `0.25`      | Animation smoothing for pan, zoom, and rotation changes.                                                                                                                                                                                      |
| `scaleSmoothing`        | `number`  | `500`       | Wheel zoom speed: each wheel event multiplies the zoom by `1 - deltaY / scaleSmoothing`, clamped to `minScale` and `maxScale`. Higher values zoom more slowly.                                                                                |
| `confine`               | `boolean` | `false`     | Keeps the content within the viewer, using its rotated bounding box: the zoom is capped where the content fits and the pan is clamped. A zoom that a rotation or a smaller viewer limited comes back once a later rotation or size allows it. |
| `targetRotation`        | `number`  | `0`         | Rotation target, in degrees (clockwise). Written by twist gestures and `rotate()`; it accumulates past 360 and is never normalised (five clockwise 90° turns give `450`).                                                                     |
| `rotateOnTwist`         | `boolean` | `true`      | Whether twisting two fingers rotates the content.                                                                                                                                                                                             |
| `twistThreshold`        | `number`  | `15`        | Degrees two fingers must twist before rotation starts, so a pinch-zoom does not tilt the content.                                                                                                                                             |
| `rotationStep`          | `number`  | `90`        | Snap step for `rotate()`, and for two-finger rotation when `snapRotationOnRelease` is on, in degrees.                                                                                                                                         |
| `snapRotationOnRelease` | `boolean` | `false`     | When a two-finger gesture that rotated the content is released, snaps the rotation to the nearest multiple of `rotationStep` around the fingers' last midpoint. A pinch that only zoomed is left as it is.                                    |

#### Methods

| Method                           | Description                                                                                                                         |
| -------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------- |
| `rotate(degrees = rotationStep)` | Rotates the image around its centre to the next multiple of `degrees`: clockwise if positive, anticlockwise if negative.            |
| `scaleImageToFit()`              | Centres the image and zooms it to fit the viewer, using its bounding box at `targetRotation`, clamped to `minScale` and `maxScale`. |
| `getContainer()`                 | Returns the viewer's container element.                                                                                             |
| `getImage()`                     | Returns the image element.                                                                                                          |

### `Viewer` component

The `Viewer` component displays its children inside a container with pan, zoom, and rotation capabilities.

```svelte
<script>
  import { Viewer } from "svelte-image-viewer";
</script>

<div
  style="position: relative; height: 512px; user-select: none; border: 1px solid white;"
>
  <Viewer>
    <img src="https://picsum.photos/256" alt="" style="display: block;" />
  </Viewer>
</div>
```

#### Props

| Prop                    | Type      | Default | Description                                                                                                                                                                                                                                   |
| ----------------------- | --------- | ------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `targetOffsetX`         | `number`  | `0`     | Horizontal pan target, in pixels.                                                                                                                                                                                                             |
| `targetOffsetY`         | `number`  | `0`     | Vertical pan target, in pixels.                                                                                                                                                                                                               |
| `targetScale`           | `number`  | `1`     | Zoom target.                                                                                                                                                                                                                                  |
| `minScale`              | `number`  | `0.5`   | Minimum zoom scale. With `confine`, the zoom can go below it when the content only fits at a smaller scale.                                                                                                                                   |
| `maxScale`              | `number`  | `3`     | Maximum zoom scale.                                                                                                                                                                                                                           |
| `smoothing`             | `number`  | `0.25`  | Animation smoothing for pan, zoom, and rotation changes.                                                                                                                                                                                      |
| `scaleSmoothing`        | `number`  | `500`   | Wheel zoom speed: each wheel event multiplies the zoom by `1 - deltaY / scaleSmoothing`, clamped to `minScale` and `maxScale`. Higher values zoom more slowly.                                                                                |
| `confine`               | `boolean` | `false` | Keeps the content within the viewer, using its rotated bounding box: the zoom is capped where the content fits and the pan is clamped. A zoom that a rotation or a smaller viewer limited comes back once a later rotation or size allows it. |
| `targetRotation`        | `number`  | `0`     | Rotation target, in degrees (clockwise). Written by twist gestures and `rotate()`; it accumulates past 360 and is never normalised (five clockwise 90° turns give `450`).                                                                     |
| `rotateOnTwist`         | `boolean` | `true`  | Whether twisting two fingers rotates the content.                                                                                                                                                                                             |
| `twistThreshold`        | `number`  | `15`    | Degrees two fingers must twist before rotation starts, so a pinch-zoom does not tilt the content.                                                                                                                                             |
| `rotationStep`          | `number`  | `90`    | Snap step for `rotate()`, and for two-finger rotation when `snapRotationOnRelease` is on, in degrees.                                                                                                                                         |
| `snapRotationOnRelease` | `boolean` | `false` | When a two-finger gesture that rotated the content is released, snaps the rotation to the nearest multiple of `rotationStep` around the fingers' last midpoint. A pinch that only zoomed is left as it is.                                    |

#### Methods

| Method                           | Description                                                                                                                           |
| -------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------- |
| `rotate(degrees = rotationStep)` | Rotates the content around its centre to the next multiple of `degrees`: clockwise if positive, anticlockwise if negative.            |
| `scaleContentToFit()`            | Centres the content and zooms it to fit the viewer, using its bounding box at `targetRotation`, clamped to `minScale` and `maxScale`. |
| `getContainer()`                 | Returns the viewer's container element.                                                                                               |
| `getContent()`                   | Returns the element that wraps the content.                                                                                           |

## Compatibility

These components utilise Svelte's [Attachments](https://svelte.dev/docs/svelte/@attach), which were introduced in Svelte 5.29.

## Support

If you find this project useful, consider supporting it by buying me a coffee:

[![ko-fi](https://ko-fi.com/img/githubbutton_sm.svg)](https://ko-fi.com/Q5Q361YW5)

Your support is appreciated. Thank you!
