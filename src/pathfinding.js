// Lightweight 4/8-direction A* grid pathfinder for THE PIXELVERSE
// Lets click-to-move glide cleanly around buildings, trees, bushes, pond, fountain & benches.

export function findPath(map, startX, startY, goalX, goalY, tileSize = 16, maxNodes = 700) {
  const cols = Math.ceil(map.width ? map.width / tileSize : 40);
  const rows = Math.ceil(map.height ? map.height / tileSize : 28);

  const toTile = (v) => Math.max(0, Math.floor(v / tileSize));
  const toCenter = (t) => t * tileSize + tileSize / 2;

  const isWalkable = (tx, ty) => {
    if (tx < 0 || ty < 0 || tx >= cols || ty >= rows) return false;
    return !map.isBlocked(toCenter(tx), toCenter(ty), 4.5);
  };

  let sx = toTile(startX);
  let sy = toTile(startY);
  let gx = toTile(goalX);
  let gy = toTile(goalY);

  // If clicked inside an obstacle, spiral to nearest walkable tile
  if (!isWalkable(gx, gy)) {
    let found = false;
    for (let rad = 1; rad <= 5 && !found; rad++) {
      for (let dy = -rad; dy <= rad && !found; dy++) {
        for (let dx = -rad; dx <= rad && !found; dx++) {
          if (Math.abs(dx) !== rad && Math.abs(dy) !== rad) continue;
          if (isWalkable(gx + dx, gy + dy)) {
            gx += dx;
            gy += dy;
            found = true;
          }
        }
      }
    }
    if (!found) return [];
  }

  // If start somehow overlaps a corner, allow stepping out
  const key = (x, y) => `${x},${y}`;
  const startKey = key(sx, sy);
  const goalKey = key(gx, gy);
  if (startKey === goalKey) return [{ x: toCenter(gx), y: toCenter(gy) }];

  const open = [{ x: sx, y: sy, g: 0, f: Math.hypot(gx - sx, gy - sy) }];
  const cameFrom = new Map();
  const gScore = new Map([[startKey, 0]]);
  const closed = new Set();

  const dirs = [
    [1, 0, 1], [-1, 0, 1], [0, 1, 1], [0, -1, 1],
    [1, 1, 1.414], [-1, 1, 1.414], [1, -1, 1.414], [-1, -1, 1.414],
  ];

  let visited = 0;
  while (open.length > 0 && visited < maxNodes) {
    visited++;
    let bestIdx = 0;
    for (let i = 1; i < open.length; i++) {
      if (open[i].f < open[bestIdx].f) bestIdx = i;
    }
    const cur = open.splice(bestIdx, 1)[0];
    const ck = key(cur.x, cur.y);
    if (ck === goalKey) {
      const path = [];
      let k = ck;
      let cx = cur.x;
      let cy = cur.y;
      while (k !== startKey) {
        path.push({ x: toCenter(cx), y: toCenter(cy) });
        const prev = cameFrom.get(k);
        if (!prev) break;
        cx = prev.x;
        cy = prev.y;
        k = key(cx, cy);
      }
      path.reverse();
      return path;
    }
    closed.add(ck);

    for (const [dx, dy, cost] of dirs) {
      const nx = cur.x + dx;
      const ny = cur.y + dy;
      const nk = key(nx, ny);
      if (closed.has(nk) || !isWalkable(nx, ny)) continue;
      // Prevent diagonal corner clipping through solid obstacles
      if (dx !== 0 && dy !== 0 && (!isWalkable(cur.x + dx, cur.y) || !isWalkable(cur.x, cur.y + dy))) {
        continue;
      }
      const ng = cur.g + cost;
      if (ng < (gScore.get(nk) ?? Infinity)) {
        cameFrom.set(nk, { x: cur.x, y: cur.y });
        gScore.set(nk, ng);
        const f = ng + Math.hypot(gx - nx, gy - ny);
        const existing = open.find((n) => n.x === nx && n.y === ny);
        if (existing) {
          existing.g = ng;
          existing.f = f;
        } else {
          open.push({ x: nx, y: ny, g: ng, f });
        }
      }
    }
  }

  return [];
}
