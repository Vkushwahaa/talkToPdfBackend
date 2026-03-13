const express = require("express");
const router = express.Router();

const upload = require("../middleware/uploadMiddleware");
const { requireAuth } = require("../middleware/authMiddleware");

const { uploadPDF } = require("../controllers/pdfController");

router.post("/upload", requireAuth, upload.single("pdf"), uploadPDF);

module.exports = router;
