const axios = require("axios");

async function healthCheck(servers, broadcastLog) {

  for (const server of servers) {

    try {

      await axios.get(`${server.url}/health`);

      if (!server.alive) {

        const message =
          `[${new Date().toLocaleTimeString()}] ` +
          `${server.url} is BACK ONLINE`;

        console.log(message);

        broadcastLog(message);
      }

      server.alive = true;

    } catch (err) {

      if (server.alive) {

        const message =
          `[${new Date().toLocaleTimeString()}] ` +
          `${server.url} went DOWN`;

        console.log(message);

        broadcastLog(message);
      }

      server.alive = false;
    }
  }
}

module.exports = healthCheck;