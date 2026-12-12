export const CAMERA = {
  TILE: 42,
  offsetX: 24,
  offsetY: 110
};

export function worldToPixel(x, y) {
  return {
    px: x * CAMERA.TILE + CAMERA.TILE / 2,
    py: y * CAMERA.TILE + CAMERA.TILE / 2
  };
}

export function pixelToCell(px, py) {
  return {
    x: Math.floor(px / CAMERA.TILE),
    y: Math.floor(py / CAMERA.TILE)
  };
}

export function cellTopLeft(x, y) {
  return {
    bx: x * CAMERA.TILE + CAMERA.offsetX,
    by: y * CAMERA.TILE + CAMERA.offsetY
  };
}

export function cellCenter(x, y) {
  const tl = cellTopLeft(x, y);
  return { bx: tl.bx + CAMERA.TILE / 2, by: tl.by + CAMERA.TILE / 2 };
}

export const CANVAS_WIDTH = 960;
export const CANVAS_HEIGHT = 600;