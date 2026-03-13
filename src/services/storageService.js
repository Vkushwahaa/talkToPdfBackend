const fs = require("fs");
const supabase = require("../config/supabaseClient");

async function uploadPDFToStorage(filePath, fileName) {
  const fileBuffer = fs.readFileSync(filePath);

  const { data, error } = await supabase.storage
    .from("pdfs")
    .upload(fileName, fileBuffer, {
      contentType: "application/pdf",
    });

  if (error) {
    throw error;
  }

  return data;
}

module.exports = {
  uploadPDFToStorage,
};
