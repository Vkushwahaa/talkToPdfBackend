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

const fs = require("fs");
const { PDFParse } = require("pdf-parse");

async function extractPDFText(filePath) {
  try {
    const dataBuffer = fs.readFileSync(filePath);

    // FIX: Convert Buffer to Uint8Array as required by v2
    const uint8Array = new Uint8Array(dataBuffer);

    // Initialize the parser with the data object
    const parser = new PDFParse({ data: uint8Array });

    const result = await parser.getText();

    // In v2, the result usually contains the text property
    return result.text;
  } catch (error) {
    console.error("Error in extractPDFText:", error);
    throw error;
  }
}

module.exports = {
  extractPDFText,
};
