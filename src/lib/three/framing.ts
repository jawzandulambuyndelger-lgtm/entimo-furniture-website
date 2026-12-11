export function framedDistance(bounds: [number, number, number], aspect: number, fov = 35) {
  const vertical = (fov * Math.PI) / 180;
  const horizontal = 2 * Math.atan(Math.tan(vertical / 2) * aspect);
  const radius = Math.hypot(...bounds) / 2;
  return (radius / Math.sin(Math.min(vertical, horizontal) / 2)) * 1.04;
}
