const express = require("express");

const app = express();

app.get("/", (req, res) => {
  res.send("Response from Backend Server 3");
});

app.get("/health", (req, res) => {
  res.status(200).json({ status: "healthy" });
});

app.listen(3003, () => {
  console.log("Backend 3 running on port 3003");
});