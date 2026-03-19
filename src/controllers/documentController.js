const supabase = require("../config/supabaseClient");

async function listDocuments(req, res) {
  try {
    console.log("Current User:", req.user);
    const userId = req.user.userId;
    console.log(userId);

    const { data, error } = await supabase
      .from("documents")
      .select("id, title, filename, num_pages, created_at")
      .eq("uploaded_by", userId)
      .order("created_at", { ascending: false });

    if (error) {
      throw error;
    }

    res.json({
      documents: data,
    });
  } catch (err) {
    console.error(err);

    res.status(500).json({
      error: "Failed to fetch documents",
    });
  }
}

async function deleteDocument(req, res) {
  try {
    const documentId = req.params.id;
    const userId = req.user.userId;

    // 1️⃣ verify ownership
    const { data: doc, error: fetchError } = await supabase
      .from("documents")
      .select("*")
      .eq("id", documentId)
      .eq("uploaded_by", userId)
      .single();

    if (fetchError || !doc) {
      return res.status(404).json({
        error: "Document not found",
      });
    }

    // 2️⃣ delete chunks
    const { error: chunkError } = await supabase
      .from("chunks")
      .delete()
      .eq("document_id", documentId);

    if (chunkError) throw chunkError;

    // 3️⃣ delete file from storage
    const { error: storageError } = await supabase.storage
      .from("pdfs")
      .remove([doc.supabase_path]);

    if (storageError) throw storageError;

    // 4️⃣ delete document record
    const { error: docError } = await supabase
      .from("documents")
      .delete()
      .eq("id", documentId);

    if (docError) throw docError;

    res.json({
      message: "Document deleted successfully",
    });
  } catch (err) {
    console.error(err);

    res.status(500).json({
      error: "Failed to delete document",
    });
  }
}

async function getDocumentById(req, res) {
  try {
    const documentId = req.params.id;
    const userId = req.user.userId;

    // 1️⃣ verify ownership
    const { data: document, error } = await supabase
      .from("documents")
      .select("id, title, filename, num_pages, created_at")
      .eq("id", documentId)
      .eq("uploaded_by", userId)
      .single();

    if (error || !document) {
      return res.status(404).json({
        error: "Document not found",
      });
    }

    // 2️⃣ get chunk count
    const { count, error: countError } = await supabase
      .from("chunks")
      .select("*", { count: "exact", head: true })
      .eq("document_id", documentId);

    if (countError) throw countError;

    res.json({
      document,
      chunkCount: count,
    });
  } catch (err) {
    console.error(err);

    res.status(500).json({
      error: "Failed to fetch document",
    });
  }
}
module.exports = {
  listDocuments,
  deleteDocument,
  getDocumentById,
};
