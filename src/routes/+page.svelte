<script lang="ts">
  import "../app.css";
  import ImageViewer from "#/lib/components/ImageViewer.svelte";
  import Viewer from "#/lib/components/Viewer.svelte";

  let imageViewer = $state<ImageViewer>();

  let imageViewerOffsetXTarget = $state(0);
  let imageViewerOffsetYTarget = $state(0);
  let imageViewerScaleTarget = $state(1.0);
  let imageViewerConfine = $state(false);

  let viewer = $state<Viewer>();

  let viewerOffsetXTarget = $state(0);
  let viewerOffsetYTarget = $state(0);
  let viewerScaleTarget = $state(1.0);
  let viewerConfine = $state(false);

  function fitImageViewer() {
    imageViewer?.scaleImageToFit();
  }

  function fitViewer() {
    viewer?.scaleContentToFit();
  }

  function resetImageViewer() {
    imageViewerOffsetXTarget = 0;
    imageViewerOffsetYTarget = 0;
    imageViewerScaleTarget = 1;
    imageViewerConfine = false;
  }

  function resetViewer() {
    viewerOffsetXTarget = 0;
    viewerOffsetYTarget = 0;
    viewerScaleTarget = 1;
    viewerConfine = false;
  }
</script>

<main>
  <h1>Welcome to Svelte Image Viewer!</h1>
  <p>
    This is a simple image viewer component that supports panning and zooming.
  </p>
  <p>
    Visit <a href="https://github.com/abdelfattahradwan/svelte-image-viewer"
      >the GitHub repository</a
    > to read the documentation
  </p>
  <h2>Image Viewer</h2>
  <div
    style="position: relative; height: 512px; user-select: none; border: 1px solid white;"
  >
    <ImageViewer
      bind:this={imageViewer}
      src="https://picsum.photos/256"
      bind:targetOffsetX={imageViewerOffsetXTarget}
      bind:targetOffsetY={imageViewerOffsetYTarget}
      bind:targetScale={imageViewerScaleTarget}
      confine={imageViewerConfine}
    />
    <div
      style="display: flex; flex-direction: column; gap: 1rem; position: absolute; top: 1rem; inset-inline-start: 1rem;"
    >
      <div>Target X = {imageViewerOffsetXTarget.toFixed(2)}</div>
      <div>Target Y = {imageViewerOffsetYTarget.toFixed(2)}</div>
      <div>Target Scale = {imageViewerScaleTarget.toFixed(2)}</div>
      <button
        type="button"
        onclick={fitImageViewer}
        style="padding: 0.5rem 1rem;"
      >
        Fit
      </button>
      <button
        type="button"
        onclick={() => (imageViewerConfine = !imageViewerConfine)}
        style="padding: 0.5rem 1rem;"
      >
        {imageViewerConfine ? "Disable Confinement" : "Enable Confinement"}
      </button>
      <button
        type="button"
        onclick={resetImageViewer}
        style="padding: 0.5rem 1rem;"
      >
        Reset
      </button>
    </div>
  </div>
  <h2>Viewer</h2>
  <div
    style="position: relative; height: 512px; user-select: none; border: 1px solid white;"
  >
    <Viewer
      bind:this={viewer}
      bind:targetOffsetX={viewerOffsetXTarget}
      bind:targetOffsetY={viewerOffsetYTarget}
      bind:targetScale={viewerScaleTarget}
      confine={viewerConfine}
    >
      <img src="https://picsum.photos/256" alt="" style="display: block;" />
    </Viewer>
    <div
      style="display: flex; flex-direction: column; gap: 1rem; position: absolute; top: 1rem; inset-inline-start: 1rem;"
    >
      <div>Target X = {viewerOffsetXTarget.toFixed(2)}</div>
      <div>Target Y = {viewerOffsetYTarget.toFixed(2)}</div>
      <div>Target Scale = {viewerScaleTarget.toFixed(2)}</div>
      <button type="button" onclick={fitViewer} style="padding: 0.5rem 1rem;">
        Fit
      </button>
      <button
        type="button"
        onclick={() => (viewerConfine = !viewerConfine)}
        style="padding: 0.5rem 1rem;"
      >
        {viewerConfine ? "Disable Confinement" : "Enable Confinement"}
      </button>
      <button type="button" onclick={resetViewer} style="padding: 0.5rem 1rem;">
        Reset
      </button>
    </div>
  </div>
</main>
