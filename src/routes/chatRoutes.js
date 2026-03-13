const express = require("express");

const router = express.Router();

const { askQuestion } = require("../controllers/chatController");

const { requireAuth } = require("../middleware/authMiddleware");

router.post("/ask", requireAuth, askQuestion);

module.exports = router;
