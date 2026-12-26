export const uploadResume = async (req, res) => {
  let parser;

  try {
    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: "Please upload a PDF resume."
      });
    }

    // Minimal polyfills so pdfjs-dist loads cleanly in serverless runtimes
    // without requiring native @napi-rs/canvas for plain text extraction.
    if (typeof globalThis.DOMMatrix === "undefined") {
      globalThis.DOMMatrix = class DOMMatrix {};
    }
    if (typeof globalThis.ImageData === "undefined") {
      globalThis.ImageData = class ImageData {};
    }
    if (typeof globalThis.Path2D === "undefined") {
      globalThis.Path2D = class Path2D {};
    }

    const { PDFParse } = await import("pdf-parse");

    parser = new PDFParse({
      data: new Uint8Array(req.file.buffer)
    });

    const result = await parser.getText();
    const extractedText = result.text?.trim();

    if (!extractedText) {
      return res.status(400).json({
        success: false,
        message: "No readable text found. This PDF may be scanned."
      });
    }

    return res.status(200).json({
      success: true,
      message: "Resume uploaded and text extracted successfully.",
      data: {
        fileName: req.file.originalname,
        text: extractedText,
        characters: extractedText.length
      }
    });
  } catch (error) {
    console.error("PDF Extraction Error:", error);

    const isInvalidPdf = /invalid pdf|bad.*xref|password|corrupt|format/i.test(
      error.message || ""
    );

    return res.status(isInvalidPdf ? 400 : 500).json({
      success: false,
      message: isInvalidPdf
        ? "Invalid or unreadable PDF file. Please upload a valid PDF resume."
        : "Unable to extract text from PDF.",
      error: error.message
    });
  } finally {
    if (parser) {
      await parser.destroy().catch(() => {});
    }
  }
};
