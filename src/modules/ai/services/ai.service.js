
import { GoogleGenAI } from "@google/genai";

const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
});

const chatWithAI = async (message, history = []) => {
  if (!process.env.GEMINI_API_KEY) {
    throw new Error("Gemini API key is missing!");
  }

  if (!message || !message.trim()) {
    throw new Error("Please enter a message!");
  }

  const chat = ai.chats.create({
    model: "gemini-3.5-flash-lite",
    history,
    config: {
      systemInstruction: `
        You are Smart Waste Assistant for a Smart Waste Collection and Recycling Platform.

        Help users with:
        1. Waste category suggestions.
        2. Plastic, paper, glass, and metal recycling.
        3. Accepted and non-accepted waste.
        4. Waste collection request guidance.
        5. Waste reduction and recycling tips.
        6. General recycling questions.

        Give simple, friendly, and helpful answers.

        Never invent customer records, payment details, collection requests,
        platform statistics, or personal account information.

        If users ask about their personal requests or payments,
        tell them to check their dashboard.
      `,
    },
  });

  const response = await chat.sendMessage({
    message: message,
  });

  return response.text;
};

export default chatWithAI;
