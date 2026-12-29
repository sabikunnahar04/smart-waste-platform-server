
import chatWithAI from "../services/ai.service.js";

const sendMessage = async (req, res) => {
  try {
    const { message, history = [] } = req.body;

    const reply = await chatWithAI(message, history);

    res.status(200).json({
      success: true,
      message: "AI response generated successfully!",
      reply,
    });
  } catch (error) {
    console.error("AI Chat Error:", error);

    res.status(500).json({
      success: false,
      message: error.message || "Something went wrong with AI Assistant!",
    });
  }
};

export { sendMessage };
