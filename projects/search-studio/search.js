(function (global) {
  'use strict';

  const ALGORITHMS = {
    dfs: { label: 'Depth-First Search', frontier: 'stack' },
    bfs: { label: 'Breadth-First Search', frontier: 'queue' },
    dijkstra: { label: "Dijkstra's Algorithm", frontier: 'priority queue' },
    greedy: { label: 'Greedy Best-First Search', frontier: 'priority queue' },
    astar: { label: 'A* Search', frontier: 'priority queue' },
  };

  const NEIGHBORS = [
    { dx: 0, dy: -1, name: 'up' },
    { dx: 1, dy: 0, name: 'right' },
    { dx: 0, dy: 1, name: 'down' },
    { dx: -1, dy: 0, name: 'left' },
  ];

  function keyOf(point) {
    return point.x + ',' + point.y;
  }

  function parseKey(key) {
    const parts = key.split(',');
    return { x: Number(parts[0]), y: Number(parts[1]) };
  }

  function clonePoint(point) {
    return { x: point.x, y: point.y };
  }

  function cloneEntry(entry) {
    return {
      x: entry.x,
      y: entry.y,
      g: entry.g,
      h: entry.h,
      f: entry.f,
      order: entry.order,
    };
  }

  function heuristic(a, goal) {
    return Math.abs(a.x - goal.x) + Math.abs(a.y - goal.y);
  }

  function formatPoint(point) {
    if (!point) return '—';
    return 'r' + (point.y + 1) + ' c' + (point.x + 1);
  }

  function isOpen(grid, x, y) {
    return Boolean(grid[y]) && grid[y][x] === 0;
  }

  function reconstruct(parents, startKey, targetKey) {
    const path = [];
    let cursor = targetKey;
    const guard = new Set();

    while (cursor && !guard.has(cursor)) {
      guard.add(cursor);
      path.push(parseKey(cursor));
      if (cursor === startKey) break;
      cursor = parents.get(cursor);
    }

    path.reverse();
    return path;
  }

  function comparePriority(a, b, algorithm) {
    if (algorithm === 'greedy') {
      return a.h - b.h || a.order - b.order;
    }
    if (algorithm === 'dijkstra') {
      return a.g - b.g || a.order - b.order;
    }
    return a.f - b.f || a.h - b.h || a.order - b.order;
  }

  function solve(grid, start, goal, algorithm) {
    if (!ALGORITHMS[algorithm]) {
      throw new Error('Unknown search algorithm: ' + algorithm);
    }
    if (!grid || !grid.length || !grid[0]) {
      throw new Error('A non-empty grid is required.');
    }

    const startKey = keyOf(start);
    const goalKey = keyOf(goal);
    const frontier = [];
    const inFrontier = new Map();
    const discovered = new Set([startKey]);
    const visited = new Set();
    const parents = new Map();
    const snapshots = [];

    let order = 0;
    let peakFrontier = 1;
    let found = false;
    let finalPath = [];
    let current = null;

    const startH = heuristic(start, goal);
    const startEntry = {
      x: start.x,
      y: start.y,
      g: 0,
      h: startH,
      f: startH,
      order: order++,
    };

    frontier.push(startEntry);
    inFrontier.set(startKey, startEntry);

    function makeSnapshot(action, message) {
      const visibleFrontier = algorithm === 'bfs' || algorithm === 'dfs'
        ? frontier.map(cloneEntry)
        : frontier.slice().sort((a, b) => comparePriority(a, b, algorithm)).map(cloneEntry);

      return {
        action: action,
        message: message,
        frontier: visibleFrontier,
        visited: Array.from(visited),
        current: current ? cloneEntry(current) : null,
        trail: current ? reconstruct(parents, startKey, keyOf(current)) : [clonePoint(start)],
        path: finalPath.map(clonePoint),
        found: found,
        stats: {
          visited: visited.size,
          frontier: frontier.length,
          path: finalPath.length ? finalPath.length - 1 : 0,
        },
      };
    }

    snapshots.push(makeSnapshot(
      'init',
      '初始化：把 ' + formatPoint(start) + ' 放进 ' + ALGORITHMS[algorithm].frontier + '。'
    ));

    while (frontier.length) {
      let entry;

      if (algorithm === 'dfs') {
        entry = frontier.pop();
      } else if (algorithm === 'bfs') {
        entry = frontier.shift();
      } else {
        let bestIndex = 0;
        for (let i = 1; i < frontier.length; i += 1) {
          if (comparePriority(frontier[i], frontier[bestIndex], algorithm) < 0) {
            bestIndex = i;
          }
        }
        entry = frontier.splice(bestIndex, 1)[0];
      }

      const currentKey = keyOf(entry);
      inFrontier.delete(currentKey);

      if (visited.has(currentKey)) continue;

      visited.add(currentKey);
      current = entry;

      if (currentKey === goalKey) {
        found = true;
        finalPath = reconstruct(parents, startKey, goalKey);
        snapshots.push(makeSnapshot(
          'found',
          '到达目标 ' + formatPoint(goal) + ' · 回溯出 ' + (finalPath.length - 1) + ' 步路径。'
        ));
        break;
      }

      const directions = algorithm === 'dfs' ? NEIGHBORS.slice().reverse() : NEIGHBORS;
      const added = [];
      let updated = 0;

      for (let i = 0; i < directions.length; i += 1) {
        const direction = directions[i];
        const nx = entry.x + direction.dx;
        const ny = entry.y + direction.dy;

        if (!isOpen(grid, nx, ny)) continue;
        if (visited.has(nx + ',' + ny)) continue;

        const neighborKey = nx + ',' + ny;
        const nextG = entry.g + 1;
        const existing = inFrontier.get(neighborKey);

        if (existing) {
          if (nextG < existing.g) {
            existing.g = nextG;
            existing.f = nextG + existing.h;
            parents.set(neighborKey, currentKey);
            updated += 1;
          }
          continue;
        }

        if (discovered.has(neighborKey)) continue;

        const nextH = heuristic({ x: nx, y: ny }, goal);
        const child = {
          x: nx,
          y: ny,
          g: nextG,
          h: nextH,
          f: nextG + nextH,
          order: order++,
        };

        discovered.add(neighborKey);
        parents.set(neighborKey, currentKey);
        inFrontier.set(neighborKey, child);
        frontier.push(child);
        added.push(cloneEntry(child));
      }

      peakFrontier = Math.max(peakFrontier, frontier.length);

      let detail = 'frontier +' + added.length;
      if (added.length === 0 && updated > 0) {
        detail = '更新了 ' + updated + ' 条更短路径';
      } else if (added.length === 0) {
        detail = '没有新邻居';
      }

      const score = algorithm === 'greedy'
        ? 'h=' + entry.h
        : algorithm === 'astar'
          ? 'f=' + entry.f
          : 'g=' + entry.g;
      const takeAction = algorithm === 'dfs'
        ? 'stack.pop()'
        : algorithm === 'bfs'
          ? 'queue.dequeue()'
          : 'extract_min()';

      snapshots.push(makeSnapshot(
        'expand',
        takeAction + ' → ' + formatPoint(entry) + ' (' + score + ') · ' + detail
      ));
    }

    if (!found) {
      current = null;
      snapshots.push(makeSnapshot(
        'exhausted',
        'frontier 已空，没有找到通往目标的路径。'
      ));
    }

    return {
      algorithm: algorithm,
      snapshots: snapshots,
      found: found,
      path: finalPath.map(clonePoint),
      pathLength: finalPath.length ? finalPath.length - 1 : null,
      visited: visited.size,
      peakFrontier: peakFrontier,
    };
  }

  function compareAll(grid, start, goal) {
    return Object.keys(ALGORITHMS).map((algorithm) => {
      const result = solve(grid, start, goal, algorithm);
      return {
        algorithm: algorithm,
        found: result.found,
        pathLength: result.pathLength,
        visited: result.visited,
        peakFrontier: result.peakFrontier,
      };
    });
  }

  const api = {
    ALGORITHMS: ALGORITHMS,
    NEIGHBORS: NEIGHBORS,
    solve: solve,
    compareAll: compareAll,
    heuristic: heuristic,
    formatPoint: formatPoint,
  };

  global.SearchLab = api;
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = api;
  }
})(typeof window !== 'undefined' ? window : globalThis);
