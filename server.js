require("dotenv").config();

const express = require("express");

const authRoutes = require("./src/routes/authRoutes");
const uploadRoutes = require("./src/routes/uploadRoutes");
const chatRoutes = require("./src/routes/chatRoutes");
const pdfRoutes = require("./src/routes/pdfRoutes");
const documentRoutes = require("./src/routes/documentRoutes");

const app = express();

const PORT = process.env.PORT || 4000;

/* =========================
   Middlewares
========================= */

app.use(express.json());

/* =========================
   Health check
========================= */

app.get("/", (req, res) => {
  res.status(200).json({
    status: "ok",
    message: "RAG backend running",
  });
});

/* =========================
   Routes
========================= */

app.use("/api/auth", authRoutes);
app.use("/api/upload", uploadRoutes);
app.use("/api/chat", chatRoutes);
app.use("/api/pdf", pdfRoutes);
app.use("/api/documents", documentRoutes);

/* =========================
   Start server
========================= */

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
