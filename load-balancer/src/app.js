require("dotenv").config();

const express = require("express");
const http = require("http");
const path = require("path");
const morgan = require("morgan");
const WebSocket = require("ws");

const servers = require("./config/servers");
const healthCheck = require("./services/healthCheck");
const getLeastConnectionServer = require("./algorithms/leastConnection");
const proxy = require("./proxy/proxyServer");
const pathRoutes = require("./routes/pathRoutes");

const app = express();

app.use(morgan("dev"));

const server = http.createServer(app);
const wss = new WebSocket.Server({ server });

function broadcastLog(message) {

  wss.clients.forEach(client => {

    if (client.readyState === WebSocket.OPEN) {
      client.send(message);
    }

  });
}

app.get("/dashboard", (req, res) => {
  res.sendFile(path.join(__dirname, "public", "dashboard.html"));
});

setInterval(() => {
  healthCheck(servers, broadcastLog);
}, 5000);

app.use((req, res) => {

  let target = null;

  for (const routePath in pathRoutes) {

    if (req.url.startsWith(routePath)) {
      target = pathRoutes[routePath];
      break;
    }
  }

  let selectedServer;

  if (target) {

    selectedServer = servers.find(
      server => server.url === target
    );

  } else {
    selectedServer = getLeastConnectionServer(servers);
  }
  if (!selectedServer) {

    const errorMessage =
      `[${new Date().toLocaleTimeString()}] ` +
      `No active backend servers available`;

    console.log(errorMessage);

    broadcastLog(errorMessage);

    return res.status(503).send(errorMessage);
  }
  selectedServer.connections++;

  const logMessage =
    `[${new Date().toLocaleTimeString()}] ` +
    `${req.method} ${req.url} → ${selectedServer.url} ` +
    `(Connections: ${selectedServer.connections})`;

  console.log(logMessage);

  broadcastLog(logMessage);
  proxy.web(req, res, {
    target: selectedServer.url
  });


  res.on("finish", () => {
    selectedServer.connections--;

    const finishMessage =
      `[${new Date().toLocaleTimeString()}] ` +
      `Completed ${req.method} ${req.url} ← ${selectedServer.url} ` +
      `(Connections: ${selectedServer.connections})`;

    console.log(finishMessage);

    broadcastLog(finishMessage);
  });
});

server.on("upgrade", (req, socket, head) => {

  const selectedServer = getLeastConnectionServer(servers);

  if (!selectedServer) {

    socket.destroy();

    return;
  }

  const wsMessage =
    `[${new Date().toLocaleTimeString()}] ` +
    `WebSocket Connection → ${selectedServer.url}`;

  console.log(wsMessage);

  broadcastLog(wsMessage);

  proxy.ws(req, socket, head, {
    target: selectedServer.url
  });
});

wss.on("connection", () => {

  const message =
    `[${new Date().toLocaleTimeString()}] ` +
    `Dashboard Client Connected`;

  console.log(message);

  broadcastLog(message);
});

const PORT = process.env.PORT || 8080;

server.listen(PORT, () => {

  console.log(
    `Load Balancer running on http://localhost:${PORT}`
  );

  console.log(
    `Dashboard running on http://localhost:${PORT}/dashboard`
  );
});