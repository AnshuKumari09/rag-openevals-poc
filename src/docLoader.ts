import mammoth from "mammoth";

/**
 * Reads a DOCX file and returns plain text.
 */
export async function loadDoc(filePath: string): Promise<string> {
  try {
    const result = await mammoth.extractRawText({
      path: filePath,
    });

    return result.value;
  } catch (err) {
    console.error("Error loading document:", err);
    throw err;
  }
}