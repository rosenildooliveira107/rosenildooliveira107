import { GoogleGenAI } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

export const ocrService = {
  async extractTextFromImage(base64Image: string) {
    try {
      const response = await ai.models.generateContent({
        model: "gemini-3-flash-preview",
        contents: [
          {
            text: "Extraia TODO o texto desta imagem. Pode ser manuscrito ou impresso. Se for um esboço de sermão, tente identificar o Tema e os pontos principais. Responda APENAS com o texto extraído, formatado de forma legível em Português.",
          },
          {
            inlineData: {
              data: base64Image.split(',')[1],
              mimeType: "image/jpeg",
            },
          },
        ],
      });

      return response.text;
    } catch (error) {
      console.error("OCR Error:", error);
      throw new Error("Não foi possível processar a imagem.");
    }
  }
};
