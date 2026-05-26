require("dotenv").config();

const pathRoutes = {
  "/api/chat": process.env.CHAT_SERVER,
  "/api/ai": process.env.AI_SERVER,
  "/api/users": process.env.USER_SERVER
};

module.exports = pathRoutes;