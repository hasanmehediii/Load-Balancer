const express = require("express");
const { createProxyMiddleware } = require("http-proxy-middleware");
const axios = require("axios");

const app = express();

let servers = [
  {
    url: "http://localhost:3001",
    alive: true
  },
  {
    url: "http://localhost:3002",
    alive: true
  },
  {
    url: "http://localhost:3003",
    alive: true
  }
];

let current = 0;

async function healthCheck() {

  for (let server of servers) {

    try {

      await axios.get(server.url + "/health");

      server.alive = true;

    } catch (err) {

      server.alive = false;

      console.log(`${server.url} is DOWN`);
    }
  }
}

setInterval(healthCheck, 5000);

app.use((req, res, next) => {

  const activeServers = servers.filter(s => s.alive);

  if (activeServers.length === 0) {
    return res.status(503).send("No backend servers available");
  }

  const target = activeServers[current % activeServers.length].url;

  current++;

  console.log(`Forwarding to ${target}`);

  createProxyMiddleware({
    target,
    changeOrigin: true
  })(req, res, next);

});

app.listen(8080, () => {
  console.log("Load Balancer running on port 8080");
});