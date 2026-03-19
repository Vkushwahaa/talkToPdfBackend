const fs = require("fs");
const supabase = require("../config/supabaseClient");
const { extractPDFText } = require("../utils/pdfParser");
const { uploadPDFToStorage } = require("../services/storageService");
const { processDocument } = require("../services/ingestionService");

async function uploadPDF(req, res) {
  try {
    const file = req.file;

    if (!file) {
      return res.status(400).json({
        error: "No file uploaded",
      });
    }

    // 🔹 now returns pages instead of text
    const { pages, numPages } = await extractPDFText(file.path);

    const storage = await uploadPDFToStorage(file.path, file.filename);

    const { data, error } = await supabase
      .from("documents")
      .insert({
        uploaded_by: req.user.userId,
        filename: file.filename,
        supabase_path: storage.path,
        title: file.originalname,
        num_pages: numPages,
      })
      .select()
      .single();

    if (error) throw error;

    // 🔹 pass pages instead of text
    await processDocument(pages, data.id);

    // delete temp file
    await fs.promises.unlink(file.path);

    res.json({
      message: "PDF uploaded",
      document: data,
      pagesProcessed: pages.length,
      numPages,
    });
  } catch (err) {
    console.error(err);

    if (!res.headersSent) {
      res.status(500).json({
        error: "Upload failed",
      });
    }
  }
}

module.exports = {
  uploadPDF,
};
