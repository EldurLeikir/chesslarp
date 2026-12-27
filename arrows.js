/* Chess.com-style arrows and square highlights.
   Right-drag: arrow. Right-click: highlight. Left-click on the board: clear.
   Shift = green, Ctrl/Cmd = orange-red, Alt = blue. */
(() => {
  const board = document.getElementById('board');
  if (!board) return;

  const NS = 'http://www.w3.org/2000/svg';
  const ARROW = { base: '#ffaa00', shift: '#9fcf3f', ctrl: '#f8553f', alt: '#48c1f9' };
  const MARK  = { base: '#eb6150', shift: '#acce59', ctrl: '#ffaa00', alt: '#52b0dc' };

  const arrows = new Map(); // "fx,fy,tx,ty" -> colour key
  const marks = new Map();  // "x,y" -> colour key
  let start = null, end = null, key = 'base';

  function makeLayer(z) {
    const svg = document.createElementNS(NS, 'svg');
    svg.setAttribute('viewBox', '0 0 8 8');
    svg.style.cssText =
      `position:absolute;inset:0;width:100%;height:100%;pointer-events:none;z-index:${z}`;
    return svg;
  }
  const markLayer = makeLayer(1);   // under the pieces
  const arrowLayer = makeLayer(5);  // over pieces and move hints
  const squares = document.getElementById('squares');
  if (squares) squares.after(markLayer); else board.prepend(markLayer);
  board.append(arrowLayer);

  function el(name, attrs, parent) {
    const node = document.createElementNS(NS, name);
    for (const k in attrs) node.setAttribute(k, attrs[k]);
    parent.append(node);
    return node;
  }

  // Screen square (0-7, 0-7) under the pointer, or null if off the board.
  function squareAt(e) {
    const r = board.getBoundingClientRect();
    const x = Math.floor((e.clientX - r.left) / r.width * 8);
    const y = Math.floor((e.clientY - r.top) / r.height * 8);
    return x >= 0 && x < 8 && y >= 0 && y < 8 ? { x, y } : null;
  }

  const colourKey = e =>
    e.shiftKey ? 'shift' : (e.ctrlKey || e.metaKey) ? 'ctrl' : e.altKey ? 'alt' : 'base';

  function drawArrow(id, colour) {
    const [fx, fy, tx, ty] = id.split(',').map(Number);
    const pts = [{ x: fx + 0.5, y: fy + 0.5 }];
    const dx = Math.abs(tx - fx), dy = Math.abs(ty - fy);
    // Knight moves bend: long leg first.
    if (dx * dy === 2) {
      pts.push(dx > dy ? { x: tx + 0.5, y: fy + 0.5 } : { x: fx + 0.5, y: ty + 0.5 });
    }
    pts.push({ x: tx + 0.5, y: ty + 0.5 });

    const unit = (a, b) => {
      const len = Math.hypot(b.x - a.x, b.y - a.y);
      return { x: (b.x - a.x) / len, y: (b.y - a.y) / len };
    };
    const first = unit(pts[0], pts[1]);
    pts[0] = { x: pts[0].x + first.x * 0.36, y: pts[0].y + first.y * 0.36 };

    const tip = pts[pts.length - 1];
    const dir = unit(pts[pts.length - 2], tip);
    const neck = { x: tip.x - dir.x * 0.4, y: tip.y - dir.y * 0.4 };
    const shaft = [...pts.slice(0, -1), neck];

    const g = el('g', { opacity: 0.8 }, arrowLayer);
    el('polyline', {
      points: shaft.map(p => `${p.x},${p.y}`).join(' '),
      fill: 'none', stroke: colour, 'stroke-width': 0.21
    }, g);
    el('polygon', {
      points: [
        `${tip.x},${tip.y}`,
        `${neck.x - dir.y * 0.27},${neck.y + dir.x * 0.27}`,
        `${neck.x + dir.y * 0.27},${neck.y - dir.x * 0.27}`
      ].join(' '),
      fill: colour
    }, g);
  }

  function render() {
    markLayer.replaceChildren();
    arrowLayer.replaceChildren();
    for (const [id, k] of marks) {
      const [x, y] = id.split(',').map(Number);
      el('rect', { x, y, width: 1, height: 1, fill: MARK[k], opacity: 0.8 }, markLayer);
    }
    for (const [id, k] of arrows) drawArrow(id, ARROW[k]);
    // Live preview while dragging
    if (start && end && (start.x !== end.x || start.y !== end.y)) {
      drawArrow(`${start.x},${start.y},${end.x},${end.y}`, ARROW[key]);
    }
  }

  function clear() {
    arrows.clear();
    marks.clear();
    start = end = null;
    render();
  }

  // Drawing the same thing twice removes it; a new colour replaces it.
  function toggle(map, id, k) {
    if (map.get(id) === k) map.delete(id); else map.set(id, k);
  }

  // Listen on the parent in the capture phase, so right-clicks never
  // reach the game code and pick up a piece.
  const wrap = board.parentElement;
  wrap.addEventListener('pointerdown', e => {
    if (e.button === 0) { clear(); return; }
    if (e.button !== 2) return;
    e.preventDefault();
    e.stopPropagation();
    start = end = squareAt(e);
    key = colourKey(e);
  }, true);

  for (const type of ['mousedown', 'mouseup']) {
    wrap.addEventListener(type, e => {
      if (e.button === 2) e.stopPropagation();
    }, true);
  }
  wrap.addEventListener('contextmenu', e => e.preventDefault(), true);

  window.addEventListener('pointermove', e => {
    if (!start) return;
    const sq = squareAt(e);
    if (sq?.x === end?.x && sq?.y === end?.y) return;
    end = sq;
    render();
  });

  window.addEventListener('pointerup', e => {
    if (e.button !== 2 || !start) return;
    const to = squareAt(e);
    if (to) {
      if (to.x === start.x && to.y === start.y) toggle(marks, `${to.x},${to.y}`, key);
      else toggle(arrows, `${start.x},${start.y},${to.x},${to.y}`, key);
    }
    start = end = null;
    render();
  });

  // Old drawings make no sense after these.
  for (const id of ['btn-resign', 'btn-undo', 'btn-flip', 'btn-change-bot', 'mode-1v1', 'mode-bot']) {
    document.getElementById(id)?.addEventListener('click', clear);
  }
})();
