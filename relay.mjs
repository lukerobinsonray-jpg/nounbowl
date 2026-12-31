// A tiny stand-in relay for tests, with adjustable delay, jitter and outages. Four of them mimic the real four.
import {createRequire} from 'module'; const {WebSocketServer} = createRequire(process.env.WSDIR || '/home/claude/net/vendor/node_modules/')('ws');
export function relay(port, {delay = 60, jitter = 30} = {}) {
  const subs = new Map(), W = new WebSocketServer({port, handleProtocols: () => 'mqtt'}), R = {delay, jitter, down: false, count: 0, bytes: 0, big: 0, close: () => W.close(), kick: () => W.clients.forEach(c => c.terminate())};
  const len = n => { const o = []; do { let b = n % 128; n = n / 128 | 0; if (n) b |= 128; o.push(b); } while (n); return o; };
  W.on('connection', ws => {
    if (R.down) return ws.terminate(); let topic = null, last = 0;
    ws.on('message', d => {
      const t = d[0] >> 4; let i = 1, x; do x = d[i++]; while (x & 128); const b = d.subarray(i);
      if (t === 1) ws.send(Buffer.from([0x20, 2, 0, 0])); if (t === 12) ws.send(Buffer.from([0xD0, 0]));
      if (t === 8) { const l = b.readUInt16BE(2); topic = b.subarray(4, 4 + l).toString(); if (!subs.has(topic)) subs.set(topic, new Set()); subs.get(topic).add(ws); ws.send(Buffer.from([0x90, 3, b[0], b[1], 0])); }
      if (t === 3) { const l = b.readUInt16BE(0), to = b.subarray(2, 2 + l).toString(), out = Buffer.concat([Buffer.from([0x30, ...len(b.length)]), b]); R.count++; R.bytes += b.length; R.big = Math.max(R.big, b.length); for (const s of subs.get(to) || []) { const at = Math.max(s.q || 0, Date.now() + R.delay + Math.random() * R.jitter); s.q = at; setTimeout(() => s.readyState === 1 && !R.down && s.send(out), at - Date.now()); } }
    });
    ws.on('close', () => subs.get(topic)?.delete(ws));
  });
  return R;
}
