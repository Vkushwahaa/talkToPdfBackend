const supabase = require("../config/supabaseClient");
const { extractPDFText } = require("../utils/pdfParser");
const { uploadPDFToStorage } = require("../services/storageService");
const { processDocument } = require("../services/ingestionService");
const upload = require("../middleware/uploadMiddleware");

async function uploadPDF(req, res) {
  try {
    const file = req.file;

    if (!file) {
      return res.status(400).json({
        error: "No file uploaded",
      });
    }

    const text = await extractPDFText(file.path);

    const storage = await uploadPDFToStorage(file.path, file.filename);

    const { data, error } = await supabase
      .from("documents")
      .insert({
        uploaded_by: req.user.userId,
        filename: file.filename,
        supabase_path: storage.path,
      })
      .select()
      .single();

    if (error) {
      throw error;
    }
    await processDocument(text, data.id);
    res.json({
      message: "PDF uploaded",
      document: data,
      extractedLength: text.length,
    });
  } catch (err) {
    console.error(err);

    res.status(500).json({
      error: "Upload failed",
    });
  }
}

module.exports = {
  uploadPDF,
};
