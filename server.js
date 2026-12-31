const { WebSocketServer } = require("ws");
const wss = new WebSocketServer({ port: process.env.PORT || 8080, maxPayload: 2048 });
let nextId = 1;

const pose = (a) => Array.isArray(a) && a.length === 7 && a.every(Number.isFinite);

function broadcast(from, msg) {
  const text = JSON.stringify(msg);
  for (const c of wss.clients) {
    if (c !== from && c.readyState === 1) c.send(text);
  }
}

wss.on("connection", (ws) => {
  if (wss.clients.size > 10) return ws.close();
  const id = nextId++;
  ws.on("message", (data) => {
    let m;
    try { m = JSON.parse(data); } catch { return; }
    if (!m || !pose(m.head) || !pose(m.left) || !pose(m.right)) return;
    if (!/^[0-9a-f]{6}$/i.test(m.color)) return;
    broadcast(ws, { id, head: m.head, left: m.left, right: m.right, color: m.color });
  });
  ws.on("close", () => broadcast(ws, { id, leave: true }));
  ws.on("error", () => {});
});
console.log("VR server running");
