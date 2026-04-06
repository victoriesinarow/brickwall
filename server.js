const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const path = require('path');

const app = express();
const server = http.createServer(app);
const io = new Server(server);

const isMobile = (ua = '') =>
  /Android|iPhone|iPad|iPod|Opera Mini|IEMobile|WPDesktop/i.test(ua);

app.get('/', (req, res) => {
  const ua   = req.headers['user-agent'] || '';
  const file = isMobile(ua) ? 'mobile.html' : 'index.html';
  res.sendFile(path.join(__dirname, 'public', file));
});

app.use(express.static(path.join(__dirname, 'public')));
app.use('/images', express.static(path.join(__dirname, 'images')));

app.get('/video/giant', (req, res) => {
  res.sendFile(path.resolve('C:/Users/mcull/Downloads/Giant.mov'));
});

// Grid from SVG — neighbor map precomputed from pixel overlap
const gridData    = require('./grid-data.json');
const NEIGHBOR_MAP = gridData.neighbors;
const validBricks  = new Set();
gridData.rows.forEach((row, r) => {
  row.bricks.forEach((_, c) => validBricks.add(`${c}_${r}`));
});

// brickId -> { fallen: bool, timer: Timeout | null }
const brickState = {};
// set of brick IDs on the perimeter of current holes (locked from falling)
const lockedBricks = new Set();
let userCount    = 0;
let groupCounter = 0;

function getSnapshot() {
  const snap = {};
  for (const [id, s] of Object.entries(brickState)) {
    snap[id] = { fallen: s.fallen };
  }
  return snap;
}

function getNeighborIds(brickId) {
  return NEIGHBOR_MAP[brickId] || [];
}

// Recompute the full perimeter: every unfallen brick adjacent to any fallen brick.
function recomputePerimeter() {
  lockedBricks.clear();
  for (const [id, state] of Object.entries(brickState)) {
    if (!state.fallen) continue;
    for (const nId of getNeighborIds(id)) {
      if (!brickState[nId]?.fallen) {
        lockedBricks.add(nId);
      }
    }
  }
}

io.on('connection', (socket) => {
  userCount++;
  console.log(`[+] ${socket.id} connected  (${userCount} online)`);
  io.emit('user-count', userCount);

  socket.emit('init-state', getSnapshot());
  socket.emit('perimeter-update', { lockedBrickIds: Array.from(lockedBricks) });

  socket.on('brick-click', ({ brickId, material } = {}) => {
    if (typeof brickId !== 'string') return;
    if (!validBricks.has(brickId)) return;
    if (brickState[brickId]?.fallen) return;
    if (lockedBricks.has(brickId)) return;  // perimeter-locked

    // Collect available (non-fallen, non-locked) neighbours
    const available = getNeighborIds(brickId).filter(id =>
      !brickState[id]?.fallen && !lockedBricks.has(id)
    );

    // Pick 3–6 of them at random
    const shuffled   = available.sort(() => Math.random() - 0.5);
    const takeCount  = Math.min(available.length, 3 + Math.floor(Math.random() * 4));
    const groupIds   = [brickId, ...shuffled.slice(0, takeCount)];
    const groupId    = `g${++groupCounter}`;
    const returnMat  = typeof material === 'string' ? material : 'brick';

    const delay = 5000 + Math.random() * 5000;
    const timer = setTimeout(() => {
      groupIds.forEach(id => {
        if (brickState[id]) { brickState[id].fallen = false; brickState[id].timer = null; }
      });
      io.emit('group-return', { brickIds: groupIds, material: returnMat });
      recomputePerimeter();
      io.emit('perimeter-update', { lockedBrickIds: Array.from(lockedBricks) });
    }, delay);

    groupIds.forEach(id => { brickState[id] = { fallen: true, timer }; });

    io.emit('group-fall', { groupId, brickIds: groupIds });
    recomputePerimeter();
    io.emit('perimeter-update', { lockedBrickIds: Array.from(lockedBricks) });
  });

  socket.on('latency-ping', () => socket.emit('latency-pong'));

  socket.on('disconnect', () => {
    userCount = Math.max(0, userCount - 1);
    console.log(`[-] ${socket.id} disconnected (${userCount} online)`);
    io.emit('user-count', userCount);
  });
});

const PORT = process.env.PORT || 3001;
server.listen(PORT, '0.0.0.0', () => {
  console.log(`\nBrick Wall running → http://localhost:${PORT}`);
  console.log('Other devices on your network can connect via your local IP.\n');
});
