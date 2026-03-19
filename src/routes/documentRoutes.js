const express = require("express");

const router = express.Router();

const {
  listDocuments,
  deleteDocument,
  getDocumentById,
} = require("../controllers/documentController");

const { requireAuth } = require("../middleware/authMiddleware");

router.get("/", requireAuth, listDocuments);

router.get("/:id", requireAuth, getDocumentById);

router.delete("/:id", requireAuth, deleteDocument);

module.exports = router;
