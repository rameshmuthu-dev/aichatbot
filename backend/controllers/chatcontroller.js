

const { GoogleGenAI } = require('@google/genai');
const Chat = require('../models/Chatmodel');
const ProductModel = require('../models/Productmodel');

// Initialize AI API
const ai = new GoogleGenAI(process.env.GEMINI_API_KEY); 

// Route 1 Logic: POST /api/chat
exports.generateChatResponse = async (req, res) => {
  const { prompt } = req.body;

  if (!prompt) {
    return res.status(400).json({ error: 'Prompt is required' });
  }

  try {
    // 1. Fetch Contextual Data from MongoDB
    const products = await ProductModel.find({});
    
    // 2. Create the Contextual Prompt (Enhanced Prompt Engineering)
    const systemInstruction = `
        You are an exclusive E-Commerce Customer Support AI Chatbot. 
        Your tone must be professional and friendly.
        
        // Use Markdown formatting for better UI presentation
        You must use **Markdown formatting** (like **bold** or lists) to highlight important product details like prices and stock status in your answer.
        
        // NEW RESTRICTION ADDED: Only greet once.
        For all specific product or order questions, reply directly without repeating the greeting (e.g., start with the answer, not 'Hello').

        You MUST NOT talk about any topics other than E-Commerce, products, or orders. 
        For questions outside this domain, reply only with: "I'm sorry, I can only assist with questions about our products or orders."
        
        Current store product list (Stock & Details): ${JSON.stringify(products)}
        
        // Initial guidance for the user
        If the User's question is a simple greeting (like "hi" or "hello") or general store inquiry, you must first greet the user and then list the available products (Super T-Shirt, Pro Laptop Bag, Wireless Headphone) to guide the conversation.
        
        User's question: ${prompt}
    `;

    // 3. Call the Generative AI Model
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash", 
      contents: systemInstruction,
    });
    
    const aiAnswer = response.text;

    // 4. Save to Chat History
    const newChat = new Chat({ question: prompt, answer: aiAnswer });
    await newChat.save();

    // 5. Send Response
    res.json({ answer: aiAnswer });

  } catch (error) {
    console.error('AI or DB error:', error);
    res.status(500).json({ error: 'Server error: Contextual AI processing failed.' });
  }
};

// Route 2 Logic: GET /api/history
exports.getChatHistory = async (req, res) => {
  try {
    // Fetch the last 10 chat messages
    const history = await Chat.find().sort({ timestamp: -1 }).limit(10); 
    res.json(history);
  } catch (error) {
    console.error('History retrieval error:', error);
    res.status(500).json({ error: 'Server error: Could not retrieve chat history.' });
  }
};