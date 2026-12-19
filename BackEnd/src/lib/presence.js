const connections = new Map();

function broadcast() {
  const data = JSON.stringify([...connections.keys()]);
  for (const clients of connections.values()) {
    for (const response of clients) response.write("data: " + data + "\n\n");
  }
}

export function streamPresence(req, res) {
  const userId = String(req.user._id);
  res.setHeader("Content-Type", "text/event-stream");
  res.setHeader("Cache-Control", "no-cache");
  res.setHeader("Connection", "keep-alive");
  res.flushHeaders();

  const clients = connections.get(userId) || new Set();
  clients.add(res);
  connections.set(userId, clients);
  broadcast();

  const keepAlive = setInterval(() => res.write(": keepalive\n\n"), 25000);
  res.on("close", () => {
    clearInterval(keepAlive);
    clients.delete(res);
    if (!clients.size) {
      connections.delete(userId);
      broadcast();
    }
  });
}
