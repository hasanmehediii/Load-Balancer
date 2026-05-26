require("dotenv").config();

const backendUrls = process.env.BACKENDS.split(",");

const servers = backendUrls.map((url, index) => ({
  id: index + 1,
  url,
  alive: true,
  connections: 0
}));

module.exports = servers;