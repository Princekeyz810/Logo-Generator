
import { GoogleGenAI, Type } from "@google/genai";

// Ensure the API key is available in the environment variables
if (!process.env.API_KEY) {
  throw new Error("API_KEY environment variable not set");
}

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

const logoSchema = {
  type: Type.OBJECT,
  properties: {
    svg_code: {
      type: Type.STRING,
      description: 'The raw, complete SVG code for the generated logo as a single string.',
    },
  },
  required: ['svg_code'],
};

export const generateLogoSvg = async (style: string): Promise<string> => {
  try {
    const prompt = `
      You are an expert vector logo designer. Your task is to generate the raw SVG code for a logo.

      **Logo Details:**
      - **Name:** Princekeyz
      - **Style Description:** ${style}

      **SVG Requirements:**
      1.  The output must be a single, complete, and valid SVG code string.
      2.  Do NOT include any markdown fences (like \`\`\`xml), explanations, or any text outside of the JSON object.
      3.  The SVG must have a transparent background.
      4.  The SVG should be scalable. Use a viewBox attribute (e.g., "0 0 100 100") and avoid fixed width/height attributes on the <svg> element itself.
      5.  For maximum flexibility, use 'currentColor' for fill and stroke colors where possible, so the logo can inherit its color from the parent text color on a website.
      6.  Ensure the SVG is visually clean, professional, and directly relates to the name "Princekeyz" and the style description. Think about incorporating symbols like a key, a crown, or the letter 'P'.
    `;

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: logoSchema,
        temperature: 0.8,
      },
    });

    const jsonString = response.text.trim();
    const result = JSON.parse(jsonString);

    if (result && typeof result.svg_code === 'string') {
      return result.svg_code;
    } else {
      throw new Error('Invalid SVG code format received from API.');
    }
  } catch (error) {
    console.error("Error generating logo with Gemini:", error);
    // Add more specific error messages if possible
    if (error instanceof Error && error.message.includes('SAFETY')) {
         throw new Error('The request was blocked due to safety settings. Please modify your style description.');
    }
    throw new Error('Failed to generate SVG logo. Please try again.');
  }
};
