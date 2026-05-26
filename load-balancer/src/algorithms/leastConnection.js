function getLeastConnectionServer(servers) {

  const activeServers = servers.filter(server => server.alive);

  if (activeServers.length === 0) {
    return null;
  }

  activeServers.sort((a, b) => a.connections - b.connections);

  return activeServers[0];
}

module.exports = getLeastConnectionServer;