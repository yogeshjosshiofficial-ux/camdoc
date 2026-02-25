import { GoogleGenAI } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || "" });

export async function performOCR(base64Image: string): Promise<string> {
  try {
    // Remove data:image/png;base64, prefix
    const base64Data = base64Image.split(',')[1];
    
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: [
        {
          parts: [
            { text: "Extract all text from this document image. Maintain the layout as much as possible using markdown. If there are tables, represent them as markdown tables." },
            {
              inlineData: {
                mimeType: "image/png",
                data: base64Data
              }
            }
          ]
        }
      ]
    });

    return response.text || "No text detected.";
  } catch (error) {
    console.error("OCR Error:", error);
    return "Failed to extract text.";
  }
}
