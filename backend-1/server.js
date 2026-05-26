const express = require("express");

const app = express();

app.get("/", (req, res) => {
  res.send("Response from Backend Server 1");
});

app.get("/health", (req, res) => {
  res.status(200).json({ status: "healthy" });
});

app.listen(3001, () => {
  console.log("Backend 1 running on port 3001");
});