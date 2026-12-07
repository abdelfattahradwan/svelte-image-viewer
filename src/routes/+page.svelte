<script lang="ts">
  import "../app.css";
  import ImageViewer from "#/lib/components/ImageViewer.svelte";
  import Viewer from "#/lib/components/Viewer.svelte";

  const rotationSteps = [22.5, 45, 90];

  let imageViewer = $state<ImageViewer>();

  let imageViewerOffsetXTarget = $state(0);
  let imageViewerOffsetYTarget = $state(0);
  let imageViewerScaleTarget = $state(1.0);
  let imageViewerRotationTarget = $state(0);
  let imageViewerRotationStep = $state(90);
  let imageViewerSnapRotationOnRelease = $state(false);
  let imageViewerConfine = $state(false);

  let viewer = $state<Viewer>();

  let viewerOffsetXTarget = $state(0);
  let viewerOffsetYTarget = $state(0);
  let viewerScaleTarget = $state(1.0);
  let viewerRotationTarget = $state(0);
  let viewerRotationStep = $state(90);
  let viewerSnapRotationOnRelease = $state(false);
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
    imageViewerRotationTarget = 0;
    imageViewerConfine = false;
  }

  function resetViewer() {
    viewerOffsetXTarget = 0;
    viewerOffsetYTarget = 0;
    viewerScaleTarget = 1;
    viewerRotationTarget = 0;
    viewerConfine = false;
  }
</script>

<main>
  <h1>Welcome to Svelte Image Viewer!</h1>
  <p>
    This is a simple image viewer component that supports panning, zooming, and
    rotating.
  </p>
  <p>
    Visit <a href="https://github.com/abdelfattahradwan/svelte-image-viewer">
      the GitHub repository
    </a> to read the documentation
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
      bind:targetRotation={imageViewerRotationTarget}
      rotationStep={imageViewerRotationStep}
      snapRotationOnRelease={imageViewerSnapRotationOnRelease}
      confine={imageViewerConfine}
    />
    <div
      style="display: flex; flex-direction: column; gap: 1rem; position: absolute; top: 1rem; inset-inline-start: 1rem;"
    >
      <div>Target X = {imageViewerOffsetXTarget.toFixed(2)}</div>
      <div>Target Y = {imageViewerOffsetYTarget.toFixed(2)}</div>
      <div>Target Scale = {imageViewerScaleTarget.toFixed(2)}</div>
      <div>Target Rotation = {imageViewerRotationTarget.toFixed(2)}°</div>
      <button
        type="button"
        onclick={fitImageViewer}
        style="padding: 0.5rem 1rem;"
      >
        Fit
      </button>
      <label>
        Rotation Step
        <select bind:value={imageViewerRotationStep}>
          {#each rotationSteps as step (step)}
            <option value={step}>{step}°</option>
          {/each}
        </select>
      </label>
      <button
        type="button"
        onclick={() => imageViewer?.rotate(-imageViewerRotationStep)}
        style="padding: 0.5rem 1rem;"
      >
        Rotate Anticlockwise
      </button>
      <button
        type="button"
        onclick={() => imageViewer?.rotate()}
        style="padding: 0.5rem 1rem;"
      >
        Rotate Clockwise
      </button>
      <button
        type="button"
        onclick={() =>
          (imageViewerSnapRotationOnRelease =
            !imageViewerSnapRotationOnRelease)}
        style="padding: 0.5rem 1rem;"
      >
        {imageViewerSnapRotationOnRelease
          ? "Disable Snap on Release"
          : "Enable Snap on Release"}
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
      bind:targetRotation={viewerRotationTarget}
      rotationStep={viewerRotationStep}
      snapRotationOnRelease={viewerSnapRotationOnRelease}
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
      <div>Target Rotation = {viewerRotationTarget.toFixed(2)}°</div>
      <button type="button" onclick={fitViewer} style="padding: 0.5rem 1rem;">
        Fit
      </button>
      <label>
        Rotation Step
        <select bind:value={viewerRotationStep}>
          {#each rotationSteps as step (step)}
            <option value={step}>{step}°</option>
          {/each}
        </select>
      </label>
      <button
        type="button"
        onclick={() => viewer?.rotate(-viewerRotationStep)}
        style="padding: 0.5rem 1rem;"
      >
        Rotate Anticlockwise
      </button>
      <button
        type="button"
        onclick={() => viewer?.rotate()}
        style="padding: 0.5rem 1rem;"
      >
        Rotate Clockwise
      </button>
      <button
        type="button"
        onclick={() =>
          (viewerSnapRotationOnRelease = !viewerSnapRotationOnRelease)}
        style="padding: 0.5rem 1rem;"
      >
        {viewerSnapRotationOnRelease
          ? "Disable Snap on Release"
          : "Enable Snap on Release"}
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
