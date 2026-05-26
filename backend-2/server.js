const express = require("express");

const app = express();

app.get("/", (req, res) => {
  res.send("Response from Backend Server 2");
});

app.get("/health", (req, res) => {
  res.status(200).json({ status: "healthy" });
});

app.listen(3002, () => {
  console.log("Backend 2 running on port 3002");
});