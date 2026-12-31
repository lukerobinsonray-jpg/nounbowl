// Measures public message relays: can we connect, how fast, do messages arrive in order and complete?
const enc = new TextEncoder(), dec = new TextDecoder();
const len = n => { const o = []; do { let b = n % 128; n = Math.floor(n / 128); if (n) b |= 128; o.push(b); } while (n); return o; };
const str = s => { const b = enc.encode(s); return [b.length >> 8, b.length & 255, ...b]; };
const pkt = (h, ...p) => { const b = p.flat(); return new Uint8Array([h, ...len(b.length), ...b]); };
const B = {
  emqx: ['wss://broker.emqx.io:8084/mqtt'], hivemq: ['wss://broker.hivemq.com:8884/mqtt'], mosquitto: ['wss://test.mosquitto.org:8081/mqtt'],
  eclipse: ['wss://mqtt.eclipseprojects.io:443/mqtt'], eclipse8443: ['wss://mqtt.eclipseprojects.io/mqtt'], shiftr: ['wss://public.cloud.shiftr.io', 'public', 'public'], mqttdash: ['wss://mqtt-dashboard.com:8884/mqtt'], coreflux: ['wss://iot.coreflux.cloud:443/mqtt'], bevywise: ['wss://public-mqtt-broker.bevywise.com:8443/mqtt'], tyckr: ['wss://mqtt.tyckr.io:8084/mqtt'],
};
function client([url, u, p], topic, onmsg) {
  return new Promise((ok, no) => {
    const t0 = performance.now(), ws = new WebSocket(url, 'mqtt'); ws.binaryType = 'arraybuffer'; let buf = new Uint8Array(0); const id = 'nb' + Math.random().toString(36).slice(2, 12);
    const to = setTimeout(() => { no(new Error('timeout')); ws.close(); }, 9000);
    ws.onopen = () => ws.send(pkt(0x10, str('MQTT'), [4, 2 | (u ? 0xC0 : 0)], [0, 60], str(id), u ? str(u) : [], p ? str(p) : []));
    ws.onerror = e => no(new Error('error ' + (e.message || ''))); ws.onclose = e => { api.closed = e.code; no(new Error('closed ' + e.code)); };
    const api = {pub: b => ws.send(pkt(0x30, str(topic), [...b])), ping: () => ws.send(new Uint8Array([0xC0, 0])), end: () => ws.close(), ready: 0};
    ws.onmessage = e => {
      const n = new Uint8Array(e.data), b = new Uint8Array(buf.length + n.length); b.set(buf); b.set(n, buf.length); buf = b;
      for (;;) {
        if (buf.length < 2) return; let l = 0, m = 1, i = 1, x; do { x = buf[i++]; l += (x & 127) * m; m *= 128; } while (x & 128 && i < buf.length); if (buf.length < i + l) return;
        const h = buf[0], d = buf.slice(i, i + l); buf = buf.slice(i + l);
        if (h >> 4 === 2) { if (d[1]) return no(new Error('refused ' + d[1])); ws.send(pkt(0x82, [0, 1], str(topic), [0])); }
        if (h >> 4 === 9) { clearTimeout(to); api.ready = performance.now() - t0; ok(api); }
        if (h >> 4 === 3) { const tl = d[0] << 8 | d[1]; onmsg(d.slice(2 + tl)); }
      }
    };
  });
}
const sleep = ms => new Promise(r => setTimeout(r, ms)), HOLD = +(process.argv[2] || 60);
await Promise.all(Object.entries(B).map(async ([name, cfg]) => {
  const topic = 'nounbowl-probe/' + Math.random().toString(36).slice(2); const seen = new Map(), order = [];
  try {
    const a = await client(cfg, topic, () => {}), b = await client(cfg, topic, d => { const i = d[0] << 8 | d[1]; seen.set(i, performance.now()); order.push(i); });
    const sent = [], N = HOLD * 2; const pad = n => { const x = new Uint8Array(n); crypto.getRandomValues(x); return x; };
    for (let i = 0; i < N; i++) { const p = pad(i % 10 === 9 ? 9000 : 500); p[0] = i >> 8; p[1] = i & 255; sent[i] = performance.now(); if (a.closed) break; a.pub(p); if (i % 40 === 39) { a.ping(); b.ping(); } await sleep(i % 8 < 3 ? 90 : 700); }
    await sleep(2500); const lat = sent.map((t, i) => seen.has(i) ? seen.get(i) - t : null), ok = lat.filter(x => x != null).sort((x, y) => x - y), q = p => Math.round(ok[Math.floor(ok.length * p)] ?? -1);
    console.log(name.padEnd(12), 'connect', Math.round(a.ready), 'ms | arrived', ok.length + '/' + sent.length, '| ms p50', q(.5), 'p95', q(.95), 'max', Math.round(ok.at(-1)), '| in order', order.every((x, i) => !i || x > order[i - 1]), '| closed', a.closed || 'no', b.closed || 'no'); a.end(); b.end();
  } catch (e) { console.log(name.padEnd(12), 'FAILED', e.message); }
}));
process.exit(0);
