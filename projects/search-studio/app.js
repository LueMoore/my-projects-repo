(function () {
  'use strict';

  const DEFAULT_ROWS = [
    '#########################',
    '#.....####...##.###.....#',
    '#..........####.........#',
    '#..........#######......#',
    '#...###.......#####.....#',
    '#........###..#####.....#',
    '#........###..###.......#',
    '#.S............##.....G.#',
    '#....####..#....####....#',
    '#...............####....#',
    '#..##......#########....#',
    '#..##......#########....#',
    '#..........##....###....#',
    '#.......................#',
    '#########################',
  ];

  const PLAY_ICON = '<svg viewBox="0 0 12 12" aria-hidden="true"><path d="M3 1.45 10.45 6 3 10.55Z"/></svg>';
  const PAUSE_ICON = '<svg viewBox="0 0 12 12" aria-hidden="true"><path d="M2.5 1.5h2.8v9H2.5zM6.7 1.5h2.8v9H6.7z"/></svg>';

  const ALGO_META = {
    dfs: {
      short: 'DFS',
      title: 'Depth-First Search',
      kicker: 'DFS / STACK',
      codeTag: 'stack',
      guarantee: 'Finds a path',
      frontierLabel: 'FRONTIER · STACK',
      color: '#ff6565',
      rgb: '255,101,101',
      score: 'g',
      show: { g: true, h: false, f: false },
      summary: '沿一条分支一直走到底，撞墙才回头。它一定会把可能的地方试完，但先找到的路径不一定最短。',
      code: [
        'stack ← [start]',
        'while stack is not empty:',
        '    node ← stack.pop()',
        '    if node = goal: return path',
        '    for neighbor in neighbors(node):',
        '        if neighbor not seen:',
        '            stack.push(neighbor)',
      ],
      active: { init: 0, expand: 2, found: 3, exhausted: 1 },
      note: 'stack 是 LIFO：最后被发现的节点，下一步最先被弹出。',
      decisionBadge: 'LIFO',
      decisionFormula: 'next = stack.pop()',
      decisionDetail: '后进先出：最近压入 stack 的节点，下一步最先被扩展。',
      decisionMode: 'stack',
    },
    bfs: {
      short: 'BFS',
      title: 'Breadth-First Search',
      kicker: 'BFS / QUEUE',
      codeTag: 'queue',
      guarantee: 'Shortest path',
      frontierLabel: 'FRONTIER · QUEUE',
      color: '#58a6ff',
      rgb: '88,166,255',
      score: 'g',
      show: { g: true, h: false, f: false },
      summary: '像水波一样一层层向外扩散。先看完距离为 1 的节点，再看距离为 2 的节点，所以第一次到达终点就是最短路径。',
      code: [
        'queue ← [start]',
        'while queue is not empty:',
        '    node ← queue.dequeue()',
        '    if node = goal: return path',
        '    for neighbor in neighbors(node):',
        '        if neighbor not seen:',
        '            queue.enqueue(neighbor)',
      ],
      active: { init: 0, expand: 2, found: 3, exhausted: 1 },
      note: 'queue 是 FIFO：先进入 frontier 的节点，先被扩展。',
      decisionBadge: 'FIFO',
      decisionFormula: 'next = queue.dequeue()',
      decisionDetail: '先进先出：最早进入 queue 的节点，下一步最先被扩展。',
      decisionMode: 'queue',
    },
    dijkstra: {
      short: 'Dijkstra',
      title: "Dijkstra's Algorithm",
      kicker: 'DIJKSTRA / MIN-HEAP',
      codeTag: 'g(n)',
      guarantee: 'Lowest cost',
      frontierLabel: 'FRONTIER · PRIORITY BY g',
      color: '#bd93ff',
      rgb: '189,147,255',
      score: 'g',
      show: { g: true, h: false, f: false },
      summary: '每次都取出已走代价 g(n) 最小的节点。它能处理不同边权；在这张等权网格上，结果会与 BFS 很像，但 frontier 是优先队列。',
      code: [
        'dist[start] ← 0',
        'heap ← [(0, start)]',
        'while heap is not empty:',
        '    node ← heap.extract_min()',
        '    if node = goal: return path',
        '    for neighbor in neighbors(node):',
        '        next ← dist[node] + edge_cost(node, neighbor)',
        '        if next < dist[neighbor]:',
        '            dist[neighbor] ← next',
        '            heap.insert((next, neighbor))',
      ],
      active: { init: 1, expand: 3, found: 4, exhausted: 2 },
      note: '本页所有边权都是 1，所以 Dijkstra 与 BFS 都得到最短步数；真正的差别是 Dijkstra 用 g 值优先队列选择下一个节点。',
      decisionBadge: 'MIN-HEAP',
      decisionFormula: 'next = argmin g(n)',
      decisionDetail: 'g(n) 是从起点到 n 的累计代价。g 相同时，先进入 frontier 的节点优先。',
      decisionMode: 'g',
    },
    greedy: {
      short: 'Greedy',
      title: 'Greedy Best-First Search',
      kicker: 'GREEDY / PRIORITY QUEUE',
      codeTag: 'h(n)',
      guarantee: 'Not optimal',
      frontierLabel: 'FRONTIER · PRIORITY BY h',
      color: '#ffc857',
      rgb: '255,200,87',
      score: 'h',
      show: { g: true, h: true, f: false },
      summary: '只盯着“离终点还有多远”的估计值 h(n)，每一步都挑看起来最近的节点。通常很快，但墙壁可能把它骗进弯路。',
      code: [
        'heap ← [(h(start), start)]',
        'while heap is not empty:',
        '    node ← heap.extract_min()',
        '    if node = goal: return path',
        '    for neighbor in neighbors(node):',
        '        if neighbor not seen:',
        '            heap.insert((h(neighbor), neighbor))',
      ],
      active: { init: 0, expand: 2, found: 3, exhausted: 1 },
      note: 'h(n) 是到终点的曼哈顿距离估计。贪心只看它，不统计已经走了多少步。',
      decisionBadge: 'MIN-HEAP',
      decisionFormula: 'next = argmin h(n)',
      decisionDetail: '只看 h(n)：到终点的曼哈顿距离。h 相同时，先进入 frontier 的节点优先。',
      decisionMode: 'h',
    },
    astar: {
      short: 'A*',
      title: 'A* Search',
      kicker: 'A* / f = g + h',
      codeTag: 'f(n)',
      guarantee: 'Shortest path*',
      frontierLabel: 'FRONTIER · PRIORITY BY f',
      color: '#46e3a2',
      rgb: '70,227,162',
      score: 'f',
      show: { g: true, h: true, f: true },
      summary: '同时考虑已经走过的代价 g(n) 和剩余距离的估计 h(n)，按 f = g + h 选择节点。既是 BFS 的最短保证，又借用了贪心的方向感。',
      code: [
        'heap ← [(f(start), start)]',
        'while heap is not empty:',
        '    node ← heap.extract_min()',
        '    if node = goal: return path',
        '    for neighbor in neighbors(node):',
        '        g ← g(node) + 1',
        '        f ← g + h(neighbor)',
        '        heap.insert((f, neighbor))',
      ],
      active: { init: 0, expand: 2, found: 3, exhausted: 1 },
      note: '*曼哈顿距离不会高估剩余步数，因此这里的 A* 能保证最短路径。',
      decisionBadge: 'MIN-HEAP',
      decisionFormula: 'next = argmin f(n) = g(n) + h(n)',
      decisionDetail: 'f 相同时先选 h 更小的节点，再按进入 frontier 的先后。',
      decisionMode: 'f',
    },
  };

  const state = {
    grid: null,
    start: { x: 2, y: 7 },
    goal: { x: 22, y: 7 },
    algorithm: 'bfs',
    trace: null,
    frame: 0,
    playing: false,
    timer: null,
    speed: 4,
    mode: 'wall',
    painting: false,
    paintValue: 1,
    cellEls: [],
    labelEls: [],
    heuristicEls: [],
    lineEls: [],
    userInteracted: false,
    autoTimer: null,
    compareShown: false,
  };

  const els = {};

  function init() {
    cacheElements();
    const map = parseMap(DEFAULT_ROWS);
    state.grid = map.grid;
    state.start = map.start;
    state.goal = map.goal;
    state.speed = Number(els.speedRange.value) || 4;
    buildBoard();
    bindEvents();
    selectAlgorithm('bfs', false);
    scheduleAutoDemo();
  }

  function cacheElements() {
    els.board = document.getElementById('board');
    els.boardTitle = document.getElementById('boardTitle');
    els.labKicker = document.getElementById('labKicker');
    els.runState = document.getElementById('runState');
    els.runStateText = document.getElementById('runStateText');
    els.boardMessage = document.getElementById('boardMessage');
    els.frameCounter = document.getElementById('frameCounter');
    els.progressBar = document.getElementById('progressBar');
    els.playBtn = document.getElementById('playBtn');
    els.playIcon = document.getElementById('playIcon');
    els.playLabel = document.getElementById('playLabel');
    els.stepBtn = document.getElementById('stepBtn');
    els.resetBtn = document.getElementById('resetBtn');
    els.newMazeBtn = document.getElementById('newMazeBtn');
    els.clearWallsBtn = document.getElementById('clearWallsBtn');
    els.speedRange = document.getElementById('speedRange');
    els.speedOutput = document.getElementById('speedOutput');
    els.algoTabs = Array.from(document.querySelectorAll('.algo-tab'));
    els.toolBtns = Array.from(document.querySelectorAll('.tool-btn'));
    els.algoKicker = document.getElementById('algoKicker');
    els.guarantee = document.getElementById('guarantee');
    els.sideTitle = document.getElementById('sideTitle');
    els.sideSummary = document.getElementById('sideSummary');
    els.visitedStat = document.getElementById('visitedStat');
    els.frontierStat = document.getElementById('frontierStat');
    els.pathStat = document.getElementById('pathStat');
    els.currentCoord = document.getElementById('currentCoord');
    els.currentG = document.getElementById('currentG');
    els.currentH = document.getElementById('currentH');
    els.currentF = document.getElementById('currentF');
    els.metricEls = {
      g: document.querySelector('[data-metric="g"]'),
      h: document.querySelector('[data-metric="h"]'),
      f: document.querySelector('[data-metric="f"]'),
    };
    els.frontierLabel = document.getElementById('frontierLabel');
    els.frontierCount = document.getElementById('frontierCount');
    els.frontierList = document.getElementById('frontierList');
    els.heuristicLegend = document.getElementById('heuristicLegend');
    els.decisionBadge = document.getElementById('decisionBadge');
    els.decisionFormula = document.getElementById('decisionFormula');
    els.decisionPick = document.getElementById('decisionPick');
    els.decisionDetail = document.getElementById('decisionDetail');
    els.codeTag = document.getElementById('codeTag');
    els.pseudocode = document.getElementById('pseudocode');
    els.codeNote = document.getElementById('codeNote');
    els.compareBtn = document.getElementById('compareBtn');
    els.compareBody = document.getElementById('compareBody');
  }

  function parseMap(rows) {
    let start = null;
    let goal = null;
    const grid = rows.map((row, y) => row.split('').map((char, x) => {
      if (char === 'S') {
        start = { x, y };
        return 0;
      }
      if (char === 'G') {
        goal = { x, y };
        return 0;
      }
      return char === '#' ? 1 : 0;
    }));

    return {
      grid,
      start: start || { x: 2, y: 7 },
      goal: goal || { x: 22, y: 7 },
    };
  }

  function buildBoard() {
    const rows = state.grid.length;
    const cols = state.grid[0].length;
    state.cellEls = [];
    state.labelEls = [];
    state.heuristicEls = [];
    els.board.style.setProperty('--cols', cols);
    els.board.setAttribute('aria-rowcount', String(rows));
    els.board.setAttribute('aria-colcount', String(cols));
    els.board.textContent = '';

    const fragment = document.createDocumentFragment();
    for (let y = 0; y < rows; y += 1) {
      const rowEls = [];
      const rowLabels = [];
      const rowHeuristics = [];
      for (let x = 0; x < cols; x += 1) {
        const cell = document.createElement('div');
        cell.className = 'cell';
        cell.dataset.x = String(x);
        cell.dataset.y = String(y);
        cell.setAttribute('role', 'gridcell');
        cell.setAttribute('aria-label', 'row ' + (y + 1) + ', column ' + (x + 1));

        const label = document.createElement('span');
        label.className = 'cell-label';
        label.setAttribute('aria-hidden', 'true');
        cell.appendChild(label);

        const heuristic = document.createElement('span');
        heuristic.className = 'cell-heuristic';
        heuristic.setAttribute('aria-hidden', 'true');
        cell.appendChild(heuristic);

        fragment.appendChild(cell);
        rowEls.push(cell);
        rowLabels.push(label);
        rowHeuristics.push(heuristic);
      }
      state.cellEls.push(rowEls);
      state.labelEls.push(rowLabels);
      state.heuristicEls.push(rowHeuristics);
    }
    els.board.appendChild(fragment);
  }

  function bindEvents() {
    els.algoTabs.forEach((tab) => {
      tab.addEventListener('click', () => {
        markInteraction();
        selectAlgorithm(tab.dataset.algo, true);
      });
    });

    els.playBtn.addEventListener('click', () => {
      markInteraction();
      play();
    });
    els.stepBtn.addEventListener('click', () => {
      markInteraction();
      step();
    });
    els.resetBtn.addEventListener('click', () => {
      markInteraction();
      resetTrace();
    });
    els.newMazeBtn.addEventListener('click', () => {
      markInteraction();
      newMaze();
    });
    els.clearWallsBtn.addEventListener('click', () => {
      markInteraction();
      clearWalls();
    });
    els.compareBtn.addEventListener('click', () => {
      markInteraction();
      runComparison();
    });

    els.toolBtns.forEach((button) => {
      button.addEventListener('click', () => {
        markInteraction();
        setMode(button.dataset.tool);
      });
    });

    els.speedRange.addEventListener('input', () => {
      markInteraction();
      state.speed = Number(els.speedRange.value);
      els.speedOutput.textContent = state.speed + '×';
      if (state.playing) {
        startTimer();
      }
    });

    els.board.addEventListener('pointerdown', onBoardPointerDown);
    els.board.addEventListener('pointermove', onBoardPointerMove);
    window.addEventListener('pointerup', onBoardPointerUp);
    window.addEventListener('pointercancel', onBoardPointerUp);
    els.board.addEventListener('contextmenu', onBoardContextMenu);

    document.addEventListener('keydown', onKeyDown);
    document.addEventListener('pointerdown', markInteraction, { once: true });
    document.addEventListener('keydown', markInteraction, { once: true });
  }

  function selectAlgorithm(algorithm, shouldResetStatus) {
    if (!ALGO_META[algorithm]) return;
    stopTimer();
    state.playing = false;
    state.algorithm = algorithm;
    state.trace = null;
    state.frame = 0;
    const meta = ALGO_META[algorithm];

    document.documentElement.style.setProperty('--accent', meta.color);
    document.documentElement.style.setProperty('--accent-rgb', meta.rgb);
    els.algoTabs.forEach((tab) => {
      tab.setAttribute('aria-pressed', String(tab.dataset.algo === algorithm));
    });

    els.labKicker.textContent = 'SEARCH LAB · ' + meta.short;
    els.boardTitle.textContent = meta.title;
    els.algoKicker.textContent = meta.kicker;
    els.guarantee.textContent = meta.guarantee;
    els.sideTitle.textContent = meta.title;
    els.sideSummary.textContent = meta.summary;
    els.frontierLabel.textContent = meta.frontierLabel;
    els.codeTag.textContent = meta.codeTag;
    els.codeNote.textContent = meta.note;
    els.decisionBadge.textContent = meta.decisionBadge;
    els.decisionFormula.textContent = meta.decisionFormula;
    els.decisionDetail.textContent = meta.decisionDetail;
    els.heuristicLegend.hidden = algorithm !== 'greedy' && algorithm !== 'astar';
    Object.keys(meta.show).forEach((key) => {
      els.metricEls[key].hidden = !meta.show[key];
    });

    renderPseudocode(meta);
    ensureTrace();
    render();
    if (shouldResetStatus) setRunState('Ready', 'ready');
    updatePlayButton();
  }

  function renderPseudocode(meta) {
    els.pseudocode.textContent = '';
    state.lineEls = meta.code.map((line, index) => {
      const lineEl = document.createElement('div');
      lineEl.className = 'code-line';
      const number = document.createElement('span');
      number.className = 'code-num';
      number.textContent = String(index + 1);
      const text = document.createElement('span');
      text.className = 'code-text';
      text.textContent = line;
      lineEl.appendChild(number);
      lineEl.appendChild(text);
      els.pseudocode.appendChild(lineEl);
      return lineEl;
    });
  }

  function ensureTrace() {
    if (!state.trace) {
      state.trace = SearchLab.solve(state.grid, state.start, state.goal, state.algorithm);
      state.frame = 0;
    }
  }

  function makePreviewFrame() {
    const h = SearchLab.heuristic(state.start, state.goal);
    return {
      action: 'init',
      message: '地图已修改 · 按 Run 重新搜索。',
      frontier: [{ x: state.start.x, y: state.start.y, g: 0, h: h, f: h }],
      visited: [],
      current: null,
      trail: [{ x: state.start.x, y: state.start.y }],
      path: [],
      found: false,
      stats: { visited: 0, frontier: 1, path: 0 },
    };
  }

  function currentFrame() {
    if (!state.trace) return makePreviewFrame();
    return state.trace.snapshots[state.frame];
  }

  function makeKey(x, y) {
    return x + ',' + y;
  }

  function render() {
    const frame = currentFrame();
    const meta = ALGO_META[state.algorithm];
    const visited = new Set(frame.visited.map((p) => makeKey(p.x, p.y)));
    const frontier = new Set(frame.frontier.map((p) => makeKey(p.x, p.y)));
    const trail = new Set(frame.trail.map((p) => makeKey(p.x, p.y)));
    const path = new Set(frame.path.map((p) => makeKey(p.x, p.y)));
    const currentKey = frame.current ? makeKey(frame.current.x, frame.current.y) : '';
    const startKey = makeKey(state.start.x, state.start.y);
    const goalKey = makeKey(state.goal.x, state.goal.y);
    const showHeuristic = state.algorithm === 'greedy' || state.algorithm === 'astar';

    for (let y = 0; y < state.grid.length; y += 1) {
      for (let x = 0; x < state.grid[y].length; x += 1) {
        const key = makeKey(x, y);
        const cell = state.cellEls[y][x];
        const label = state.labelEls[y][x];
        const heuristicEl = state.heuristicEls[y][x];
        const classes = ['cell'];
        let text = '';
        let heuristicText = '';

        if (state.grid[y][x] === 1) {
          classes.push('is-wall');
        } else {
          if (showHeuristic) {
            heuristicText = 'h' + SearchLab.heuristic({ x: x, y: y }, state.goal);
          }
          if (visited.has(key)) classes.push('is-visited');
          if (trail.has(key)) classes.push('is-trail');
          if (frontier.has(key)) classes.push('is-frontier');
          if (path.has(key)) classes.push('is-path');
          if (key === startKey) {
            classes.push('is-start');
            text = 'S';
          }
          if (key === goalKey) {
            classes.push('is-goal');
            text = 'G';
          }
          if (key === currentKey) classes.push('is-current');
        }

        cell.className = classes.join(' ');
        label.textContent = text;
        heuristicEl.textContent = heuristicText;
      }
    }

    updateReadout(frame, meta);
    updateStatus(frame);
    updatePlayButton();
  }

  function updateReadout(frame, meta) {
    els.visitedStat.textContent = String(frame.stats.visited);
    els.frontierStat.textContent = String(frame.frontier.length);
    els.pathStat.textContent = frame.found ? String(frame.stats.path) : '—';
    els.currentCoord.textContent = frame.current ? SearchLab.formatPoint(frame.current) : '—';
    els.currentG.textContent = frame.current ? String(frame.current.g) : '—';
    els.currentH.textContent = frame.current ? String(frame.current.h) : '—';
    els.currentF.textContent = frame.current ? String(frame.current.f) : '—';
    els.frontierCount.textContent = String(frame.frontier.length);
    renderFrontier(frame.frontier, meta);
    updateDecision(frame, meta);

    const activeLine = meta.active[frame.action];
    state.lineEls.forEach((line, index) => {
      line.classList.toggle('is-active', index === activeLine);
    });
  }

  function renderFrontier(entries, meta) {
    els.frontierList.textContent = '';
    if (!entries.length) {
      const empty = document.createElement('span');
      empty.className = 'frontier-empty';
      empty.textContent = 'frontier is empty';
      els.frontierList.appendChild(empty);
      return;
    }

    const limit = 9;
    let visible = entries;
    let omitted = 0;
    if (entries.length > limit) {
      omitted = entries.length - limit;
      visible = state.algorithm === 'dfs' ? entries.slice(-limit) : entries.slice(0, limit);
    }

    if (omitted > 0 && state.algorithm === 'dfs') {
      const more = document.createElement('span');
      more.className = 'frontier-more';
      more.textContent = '+' + omitted + ' earlier';
      els.frontierList.appendChild(more);
    }

    visible.forEach((entry, index) => {
      const chip = document.createElement('span');
      chip.className = 'frontier-chip';
      const isNext = state.algorithm === 'dfs' ? index === visible.length - 1 : index === 0;
      if (isNext) chip.classList.add('is-next');

      const coord = document.createElement('b');
      coord.textContent = 'r' + (entry.y + 1) + 'c' + (entry.x + 1);
      const score = document.createElement('em');
      score.textContent = meta.score + ' ' + entry[meta.score];
      chip.appendChild(coord);
      chip.appendChild(score);
      els.frontierList.appendChild(chip);
    });

    if (omitted > 0 && state.algorithm !== 'dfs') {
      const more = document.createElement('span');
      more.className = 'frontier-more';
      more.textContent = '+' + omitted + ' more';
      els.frontierList.appendChild(more);
    }
  }

  function updateDecision(frame, meta) {
    if (!frame.current) {
      els.decisionPick.textContent = '—';
      return;
    }

    const point = SearchLab.formatPoint(frame.current);
    const current = frame.current;
    if (meta.decisionMode === 'f') {
      els.decisionPick.textContent = point + ' · f ' + current.f + ' = g ' + current.g + ' + h ' + current.h;
    } else if (meta.decisionMode === 'g') {
      els.decisionPick.textContent = point + ' · g ' + current.g;
    } else if (meta.decisionMode === 'h') {
      els.decisionPick.textContent = point + ' · h ' + current.h;
    } else {
      els.decisionPick.textContent = point + ' · g ' + current.g;
    }
  }

  function updateStatus(frame) {
    const last = state.trace ? state.trace.snapshots.length - 1 : 0;
    const total = String(last).padStart(3, '0');
    const step = String(state.frame).padStart(3, '0');
    els.boardMessage.textContent = frame.message;
    els.frameCounter.textContent = 'STEP ' + step + ' / ' + total;
    const progress = last > 0 ? Math.min(100, (state.frame / last) * 100) : 0;
    els.progressBar.style.width = progress + '%';
  }

  function updatePlayButton() {
    const last = state.trace ? state.trace.snapshots.length - 1 : 0;
    const atEnd = Boolean(state.trace) && state.frame >= last;
    els.playIcon.innerHTML = state.playing ? PAUSE_ICON : PLAY_ICON;
    els.playLabel.textContent = state.playing ? 'Pause' : atEnd ? 'Replay' : 'Run';
  }

  function setRunState(text, type) {
    els.runState.dataset.state = type;
    els.runStateText.textContent = text;
  }

  function play() {
    markInteraction();
    if (state.playing) {
      pause();
      return;
    }
    ensureTrace();
    const last = state.trace.snapshots.length - 1;
    if (state.frame >= last) state.frame = 0;
    state.playing = true;
    setRunState('Running', 'running');
    render();
    startTimer();
  }

  function startTimer() {
    stopTimer();
    const delay = Math.max(35, Math.round(260 / state.speed));
    state.timer = window.setInterval(() => {
      if (!state.playing) return;
      const last = state.trace.snapshots.length - 1;
      if (state.frame >= last) {
        finishPlayback();
        return;
      }
      state.frame += 1;
      render();
      if (state.frame >= last) finishPlayback();
    }, delay);
  }

  function stopTimer() {
    if (state.timer) {
      window.clearInterval(state.timer);
      state.timer = null;
    }
  }

  function pause() {
    if (!state.playing) return;
    state.playing = false;
    stopTimer();
    render();
    setRunState('Paused', 'paused');
  }

  function finishPlayback() {
    state.playing = false;
    stopTimer();
    render();
    if (state.trace && state.trace.found) {
      setRunState('Complete', 'complete');
    } else {
      setRunState('No path', 'paused');
    }
  }

  function step() {
    markInteraction();
    if (state.playing) pause();
    ensureTrace();
    const last = state.trace.snapshots.length - 1;
    if (state.frame >= last) {
      setRunState(state.trace.found ? 'Complete' : 'No path', state.trace.found ? 'complete' : 'paused');
      return;
    }
    state.frame += 1;
    render();
    if (state.frame >= last) {
      setRunState(state.trace.found ? 'Complete' : 'No path', state.trace.found ? 'complete' : 'paused');
    } else {
      setRunState('Paused', 'paused');
    }
  }

  function resetTrace() {
    markInteraction();
    state.playing = false;
    stopTimer();
    state.trace = SearchLab.solve(state.grid, state.start, state.goal, state.algorithm);
    state.frame = 0;
    render();
    setRunState('Ready', 'ready');
  }

  function setMode(mode) {
    if (!['wall', 'start', 'goal'].includes(mode)) return;
    state.mode = mode;
    els.board.dataset.tool = mode;
    els.toolBtns.forEach((button) => {
      const active = button.dataset.tool === mode;
      button.classList.toggle('is-active', active);
      button.setAttribute('aria-pressed', String(active));
    });
  }

  function cellFromEvent(event) {
    const target = event.target.closest ? event.target.closest('.cell') : null;
    if (target) return target;
    const element = document.elementFromPoint(event.clientX, event.clientY);
    return element && element.closest ? element.closest('.cell') : null;
  }

  function onBoardPointerDown(event) {
    if (event.button !== 0) return;
    markInteraction();
    const cell = cellFromEvent(event);
    if (!cell) return;
    event.preventDefault();
    const x = Number(cell.dataset.x);
    const y = Number(cell.dataset.y);

    if (state.mode === 'wall') {
      if ((x === state.start.x && y === state.start.y) || (x === state.goal.x && y === state.goal.y)) return;
      state.painting = true;
      state.paintValue = state.grid[y][x] ? 0 : 1;
      paintWall(x, y);
      if (els.board.setPointerCapture) {
        try { els.board.setPointerCapture(event.pointerId); } catch (error) { /* noop */ }
      }
      return;
    }

    if (state.grid[y][x] === 1) return;
    if (state.mode === 'start') {
      if (x === state.goal.x && y === state.goal.y) return;
      if (x === state.start.x && y === state.start.y) return;
      state.start = { x: x, y: y };
    } else if (state.mode === 'goal') {
      if (x === state.start.x && y === state.start.y) return;
      if (x === state.goal.x && y === state.goal.y) return;
      state.goal = { x: x, y: y };
    }
    completeMapEdit('Map edited');
  }

  function onBoardPointerMove(event) {
    if (!state.painting || state.mode !== 'wall') return;
    const cell = cellFromEvent(event);
    if (!cell) return;
    const x = Number(cell.dataset.x);
    const y = Number(cell.dataset.y);
    if (state.grid[y][x] === state.paintValue) return;
    paintWall(x, y);
  }

  function onBoardPointerUp() {
    if (!state.painting) return;
    state.painting = false;
    completeMapEdit('Map edited');
  }

  function paintWall(x, y) {
    if ((x === state.start.x && y === state.start.y) || (x === state.goal.x && y === state.goal.y)) return;
    state.grid[y][x] = state.paintValue;
    state.trace = null;
    state.frame = 0;
    state.playing = false;
    stopTimer();
    render();
    setRunState('Editing', 'edited');
  }

  function onBoardContextMenu(event) {
    event.preventDefault();
    const cell = cellFromEvent(event);
    if (!cell || state.mode !== 'wall') return;
    const x = Number(cell.dataset.x);
    const y = Number(cell.dataset.y);
    if ((x === state.start.x && y === state.start.y) || (x === state.goal.x && y === state.goal.y)) return;
    state.grid[y][x] = 0;
    completeMapEdit('Wall removed');
  }

  function completeMapEdit(label) {
    state.playing = false;
    stopTimer();
    state.trace = SearchLab.solve(state.grid, state.start, state.goal, state.algorithm);
    state.frame = 0;
    render();
    setRunState(label, 'edited');
    resetComparison();
  }

  function clearWalls() {
    markInteraction();
    for (let y = 1; y < state.grid.length - 1; y += 1) {
      for (let x = 1; x < state.grid[y].length - 1; x += 1) {
        state.grid[y][x] = 0;
      }
    }
    completeMapEdit('Walls cleared');
  }

  function newMaze() {
    markInteraction();
    const result = generateMaze();
    state.grid = result.grid;
    state.start = result.start;
    state.goal = result.goal;
    state.playing = false;
    stopTimer();
    state.trace = null;
    state.frame = 0;
    ensureTrace();
    render();
    setRunState('New maze', 'ready');
    resetComparison();
  }

  function generateMaze() {
    const cols = 25;
    const rows = 15;
    const start = { x: 2, y: 7 };
    const goal = { x: 22, y: 7 };
    let best = null;

    for (let attempt = 0; attempt < 60; attempt += 1) {
      const grid = Array.from({ length: rows }, () => Array(cols).fill(0));
      for (let x = 0; x < cols; x += 1) {
        grid[0][x] = 1;
        grid[rows - 1][x] = 1;
      }
      for (let y = 0; y < rows; y += 1) {
        grid[y][0] = 1;
        grid[y][cols - 1] = 1;
      }

      const blockCount = 18 + randInt(0, 8);
      for (let i = 0; i < blockCount; i += 1) {
        const width = 1 + randInt(0, 3);
        const height = 1 + randInt(0, 2);
        const x = 2 + randInt(0, cols - 6);
        const y = 1 + randInt(0, rows - 4);
        if (
          x <= start.x + 2 && x + width - 1 >= start.x - 1 &&
          y <= start.y + 2 && y + height - 1 >= start.y - 1
        ) continue;
        if (
          x <= goal.x + 1 && x + width - 1 >= goal.x - 1 &&
          y <= goal.y + 2 && y + height - 1 >= goal.y - 1
        ) continue;
        for (let yy = y; yy < y + height && yy < rows - 1; yy += 1) {
          for (let xx = x; xx < x + width && xx < cols - 1; xx += 1) {
            grid[yy][xx] = 1;
          }
        }
      }

      clearArea(grid, start, 2);
      clearArea(grid, goal, 2);
      const distance = bfsDistance(grid, start, goal);
      if (distance < 0) continue;

      const candidate = { grid: grid, start: start, goal: goal, distance: distance };
      if (distance >= 24) return candidate;
      if (!best || Math.abs(distance - 30) < Math.abs(best.distance - 30)) best = candidate;
    }

    return best || { grid: parseMap(DEFAULT_ROWS).grid, start: start, goal: goal };
  }

  function clearArea(grid, point, radius) {
    for (let y = point.y - radius; y <= point.y + radius; y += 1) {
      for (let x = point.x - radius; x <= point.x + radius; x += 1) {
        if (grid[y] && grid[y][x] !== undefined && x > 0 && x < grid[0].length - 1 && y > 0 && y < grid.length - 1) {
          grid[y][x] = 0;
        }
      }
    }
  }

  function bfsDistance(grid, start, goal) {
    const visited = new Set([makeKey(start.x, start.y)]);
    const queue = [{ x: start.x, y: start.y, distance: 0 }];
    while (queue.length) {
      const point = queue.shift();
      if (point.x === goal.x && point.y === goal.y) return point.distance;
      for (let i = 0; i < SearchLab.NEIGHBORS.length; i += 1) {
        const direction = SearchLab.NEIGHBORS[i];
        const nx = point.x + direction.dx;
        const ny = point.y + direction.dy;
        if (!grid[ny] || grid[ny][nx] !== 0) continue;
        const key = makeKey(nx, ny);
        if (visited.has(key)) continue;
        visited.add(key);
        queue.push({ x: nx, y: ny, distance: point.distance + 1 });
      }
    }
    return -1;
  }

  function randInt(min, max) {
    return Math.floor(Math.random() * (max - min + 1)) + min;
  }

  function runComparison() {
    markInteraction();
    pauseIfPlaying();
    const results = SearchLab.compareAll(state.grid, state.start, state.goal);
    const ordered = ['bfs', 'dijkstra', 'dfs', 'greedy', 'astar'].map((algorithm) => results.find((result) => result.algorithm === algorithm));
    const foundPaths = ordered.filter((result) => result.found).map((result) => result.pathLength);
    const bestPath = foundPaths.length ? Math.min.apply(null, foundPaths) : null;
    const maxVisited = Math.max.apply(null, ordered.map((result) => result.visited).concat([1]));
    const maxPath = Math.max.apply(null, ordered.map((result) => result.pathLength || 0).concat([1]));

    els.compareBody.textContent = '';
    const table = document.createElement('div');
    table.className = 'compare-table';

    ordered.forEach((result, index) => {
      const meta = ALGO_META[result.algorithm];
      const row = document.createElement('div');
      row.className = 'compare-row';
      row.style.setProperty('--row-color', meta.color);
      row.style.setProperty('--delay', String(index * 45) + 'ms');

      const algo = document.createElement('div');
      algo.className = 'compare-algo';
      algo.innerHTML = '<i aria-hidden="true"></i><span><b>' + meta.short + '</b><small>' + meta.codeTag + '</small></span>';

      const path = makeMetric('Path', result.found ? result.pathLength : '—', result.found ? (result.pathLength / maxPath) * 100 : 0, meta.color);
      const visited = makeMetric('Visited', result.visited, (result.visited / maxVisited) * 100, meta.color);
      const verdict = document.createElement('span');
      verdict.className = 'compare-verdict';
      if (!result.found) {
        verdict.classList.add('is-fail');
        verdict.textContent = 'No path';
      } else if (result.pathLength === bestPath) {
        verdict.classList.add('is-best');
        verdict.textContent = 'Shortest';
      } else {
        verdict.classList.add('is-long');
        verdict.textContent = '+' + (result.pathLength - bestPath) + ' steps';
      }

      row.appendChild(algo);
      row.appendChild(path);
      row.appendChild(visited);
      row.appendChild(verdict);
      table.appendChild(row);
    });

    els.compareBody.appendChild(table);

    const bfs = results.find((result) => result.algorithm === 'bfs');
    const dijkstra = results.find((result) => result.algorithm === 'dijkstra');
    const astar = results.find((result) => result.algorithm === 'astar');
    const greedy = results.find((result) => result.algorithm === 'greedy');
    const insight = document.createElement('p');
    insight.className = 'compare-insight';
    if (bfs && astar && bfs.found && astar.found) {
      const saved = bfs.visited - astar.visited;
      const pathNote = astar.pathLength === bfs.pathLength
        ? 'BFS 与 A* 都找到了 ' + bfs.pathLength + ' 步的最短路径'
        : 'A* 的路径长度为 ' + astar.pathLength + ' 步，BFS 为 ' + bfs.pathLength + ' 步';
      const savedNote = saved >= 0
        ? '，A* 少访问了 ' + saved + ' 个节点。'
        : '，但这次 A* 多访问了 ' + Math.abs(saved) + ' 个节点。';
      let dijkstraNote = '';
      if (dijkstra && dijkstra.found && dijkstra.visited === bfs.visited && dijkstra.pathLength === bfs.pathLength) {
        dijkstraNote = ' Dijkstra 与 BFS 同为 ' + dijkstra.pathLength + ' 步 / ' + dijkstra.visited + ' 次访问——这是等权图上的典型结果。';
      } else if (dijkstra && dijkstra.found) {
        dijkstraNote = ' Dijkstra 找到了 ' + dijkstra.pathLength + ' 步路径，访问了 ' + dijkstra.visited + ' 个节点。';
      }
      insight.textContent = pathNote + savedNote + dijkstraNote + (greedy && greedy.pathLength > bfs.pathLength ? ' 贪心这次多绕了 ' + (greedy.pathLength - bfs.pathLength) + ' 步。' : '');
    } else {
      insight.textContent = '当前地图没有让所有算法都到达终点。清除一部分墙，再比较一次。';
    }
    els.compareBody.appendChild(insight);
    els.compareBtn.textContent = 'Run again';
    state.compareShown = true;
  }

  function makeMetric(label, value, width, color) {
    const metric = document.createElement('div');
    metric.className = 'compare-metric';
    const name = document.createElement('span');
    name.textContent = label;
    const number = document.createElement('b');
    number.textContent = String(value);
    const track = document.createElement('div');
    track.className = 'metric-track';
    const fill = document.createElement('span');
    fill.className = 'metric-fill';
    fill.style.width = Math.max(0, Math.min(100, width)) + '%';
    fill.style.background = color;
    track.appendChild(fill);
    metric.appendChild(name);
    metric.appendChild(number);
    metric.appendChild(track);
    return metric;
  }

  function resetComparison() {
    if (!state.compareShown) return;
    state.compareShown = false;
    els.compareBtn.textContent = 'Run all five';
    els.compareBody.innerHTML = '<div class="compare-empty"><span class="empty-glyph" aria-hidden="true">↗</span><div><strong>地图已改变，比较结果已过期</strong><p>重新运行五种算法，看看新的地图会偏爱谁。</p></div></div>';
  }

  function pauseIfPlaying() {
    if (state.playing) pause();
  }

  function onKeyDown(event) {
    const tag = event.target && event.target.tagName;
    if (tag === 'INPUT' || tag === 'BUTTON' || tag === 'TEXTAREA' || tag === 'SELECT') return;
    if (event.code === 'Space') {
      event.preventDefault();
      play();
    } else if (event.key === 'ArrowRight') {
      event.preventDefault();
      step();
    } else if (event.key.toLowerCase() === 'r') {
      resetTrace();
    }
  }

  function scheduleAutoDemo() {
    if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    state.autoTimer = window.setTimeout(() => {
      if (!state.userInteracted && state.frame === 0) play();
    }, 1300);
  }

  function markInteraction() {
    state.userInteracted = true;
    if (state.autoTimer) {
      window.clearTimeout(state.autoTimer);
      state.autoTimer = null;
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init, { once: true });
  } else {
    init();
  }
})();
