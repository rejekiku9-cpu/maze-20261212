import { CAMERA } from '../render/camera.js';

let waypoint = null;
let waypointActive = false;

export function createMouseController(canvas) {
  canvas.addEventListener('click', (e) => {
    const rect = canvas.getBoundingClientRect();
    const px = e.clientX - rect.left;
    const py = e.clientY - rect.top;
    
    const cellX = Math.floor((px - CAMERA.offsetX) / CAMERA.TILE);
    const cellY = Math.floor((py - CAMERA.offsetY) / CAMERA.TILE);
    
    if (cellX >= 0 && cellX < 999 && cellY >= 0 && cellY < 999) {
      waypoint = { x: cellX, y: cellY };
      waypointActive = true;
    } else {
      waypoint = null;
      waypointActive = false;
    }
  });
}

export function consumeWaypoint() {
  const result = waypoint;
  waypoint = null;
  waypointActive = false;
  return result;
}