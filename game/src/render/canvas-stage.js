export function createStage(canvas) {
  const dpr = window.devicePixelRatio || 1;
  canvas.width = canvas.width * dpr;
  canvas.height = canvas.height * dpr;
  const ctx = canvas.getContext('2d');
  ctx.scale(dpr, dpr);
  return {
    ctx,
    width: canvas.width / dpr,
    height: canvas.height / dpr
  };
}