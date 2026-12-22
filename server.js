'use strict';
const http = require('http');
const WebSocket = require('ws');
const PORT = Number(process.env.PORT || 10000);
const MAX_PLAYERS = 10;
const players = new Map();
const server = http.createServer((req, res) => {
  res.writeHead(200, { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' });
  res.end(JSON.stringify({ name: 'Open Arena Online', status: 'ok', players: players.size, maxPlayers: MAX_PLAYERS }));
});
const wss = new WebSocket.Server({ server, maxPayload: 4096 });
function send(ws, data) { if (ws.readyState === WebSocket.OPEN) ws.send(JSON.stringify(data)); }
function snapshot() {
  return [...players.values()].map(p => ({ id:p.id, name:p.name, skin:p.skin, x:p.x, z:p.z, yaw:p.yaw }));
}
function broadcast() {
  const data = { type:'state', players:snapshot() };
  for (const ws of wss.clients) send(ws, data);
}
function cleanText(v, max) { return typeof v === 'string' ? v.trim().slice(0, max) : ''; }
wss.on('connection', ws => {
  ws.isAlive = true;
  ws.on('pong', () => { ws.isAlive = true; });
  ws.on('message', raw => {
    let msg;
    try { msg = JSON.parse(raw.toString()); } catch { return send(ws, {type:'error', message:'Invalid message'}); }
    if (msg.type === 'join') {
      if (ws.playerId) return;
      if (players.size >= MAX_PLAYERS) return send(ws, {type:'full', message:'الغرفة ممتلئة (10/10).'});
      const id = cleanText(msg.id, 64);
      const name = cleanText(msg.name, 20);
      if (!id || !name) return send(ws, {type:'error', message:'Player ID and name are required'});
      if ([...players.values()].some(p => p.id === id)) return send(ws, {type:'error', message:'هذا المعرّف متصل مسبقاً.'});
      const player = { id, name, skin:/^#[0-9a-fA-F]{6}$/.test(msg.skin) ? msg.skin : '#596b43', x:0, z:0, yaw:0 };
      players.set(ws, player); ws.playerId = id;
      send(ws, {type:'welcome', id}); broadcast(); return;
    }
    if (msg.type === 'move' && ws.playerId) {
      const p = players.get(ws); if (!p) return;
      const n = v => Number.isFinite(Number(v)) ? Math.max(-10000, Math.min(10000, Number(v))) : 0;
      p.x = n(msg.x); p.z = n(msg.z); p.yaw = n(msg.yaw);
      broadcast();
    }
  });
  ws.on('close', () => { if (players.delete(ws)) broadcast(); });
  ws.on('error', () => { if (players.delete(ws)) broadcast(); });
});
const heartbeat = setInterval(() => {
  for (const ws of wss.clients) {
    if (!ws.isAlive) { ws.terminate(); continue; }
    ws.isAlive = false; ws.ping();
  }
}, 30000);
wss.on('close', () => clearInterval(heartbeat));
server.listen(PORT, '0.0.0.0', () => console.log(`Open Arena Online listening on ${PORT}; max ${MAX_PLAYERS}`));
