// const fs = require("fs");
// const { PDFParse } = require("pdf-parse");

// console.log("Type of pdf:", typeof PDFParse);
// async function extractPDFText(filePath) {
//   const dataBuffer = fs.readFileSync(filePath);

//   const parser = new PDFParse(dataBuffer);
//   const result = await parser.getText();
//   return result;
// }

// module.exports = {
//   extractPDFText,
// };

// const fs = require("fs");
// const { PDFParse } = require("pdf-parse");

// async function extractPDFText(filePath) {
//   try {
//     const dataBuffer = await fs.promises.readFile(filePath);
//     const uint8Array = new Uint8Array(dataBuffer);

//     const parser = new PDFParse({ data: uint8Array });
//     const result = await parser.getText();

//     return {
//       pages: result.pages, // ← IMPORTANT
//       numPages: result.total,
//     };
//   } catch (error) {
//     console.error("Error in extractPDFText:", error);
//     throw error;
//   }
// }
// module.exports = {
//   extractPDFText,
// };

const fs = require("fs");
const { PDFParse } = require("pdf-parse");

async function extractPDFText(filePath) {
  try {
    const dataBuffer = await fs.promises.readFile(filePath);
    const uint8Array = new Uint8Array(dataBuffer);

    const parser = new PDFParse({ data: uint8Array });
    const result = await parser.getText();

    return {
      pages: result.pages.map((p, index) => ({
        page: index + 1,
        text: p.text,
      })),
      numPages: result.total,
    };
  } catch (error) {
    console.error("Error in extractPDFText:", error);
    throw error;
  }
}
module.exports = {
  extractPDFText,
};
