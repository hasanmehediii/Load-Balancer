const httpProxy = require("http-proxy");

const proxy = httpProxy.createProxyServer({
  ws: true,
  changeOrigin: true
});

proxy.on("error", (err, req, res) => {

  console.log("Proxy Error:", err.message);

  if (!res.headersSent) {
    res.writeHead(500, {
      "Content-Type": "text/plain"
    });
  }

  res.end("Proxy Error");
});

module.exports = proxy;