// src/components/Chatbot.jsx

import React, { useState, useEffect, useRef } from 'react';
import ReactMarkdown from 'react-markdown'; 
import { sendChatPrompt, fetchChatHistory } from '../services/ChatService';

const Chatbot = () => {
    const [messages, setMessages] = useState([]);
    const [input, setInput] = useState('');
    const [loading, setLoading] = useState(false);
    const chatDisplayRef = useRef(null); 

    // Auto-scroll to the bottom when new messages arrive
    useEffect(() => {
        if (chatDisplayRef.current) {
            chatDisplayRef.current.scrollTop = chatDisplayRef.current.scrollHeight;
        }
    }, [messages]);

    // Load History and Trigger Initial Greeting
    useEffect(() => {
        const loadHistory = async () => {
            const history = await fetchChatHistory(); // Newest to Oldest from DB
            
            // 1. Array must be sorted Oldest to Newest for chronological display
            const reversedHistory = [...history].reverse(); 

            // 2. Map the reversed history into a single, flat message array.
            //    Each history object {question, answer} becomes two items in the messages state.
            const formattedMessages = reversedHistory.flatMap(item => [
                { type: 'user', text: item.question }, 
                { type: 'ai', text: item.answer }     
            ]);

            setMessages(formattedMessages); 

            // If no history is found, trigger the AI's special greeting/guidance
            if (formattedMessages.length === 0) {
                 handleInitialGreeting();
            }
        };

        loadHistory();
    }, []);
    
    // Function to manually send a "Hello" prompt to trigger AI guidance logic
    const handleInitialGreeting = async () => {
        setLoading(true);
        const aiAnswer = await sendChatPrompt("Hello"); 
        setMessages(prevMessages => [...prevMessages, { type: 'ai', text: aiAnswer }]);
        setLoading(false);
    }
    
    // Handle User Input Submission
    const handleSend = async (e) => {
        e.preventDefault();
        if (!input.trim() || loading) return;

        const userMessage = input.trim();
        
        // Add user message to state IMMEDIATELY.
        setMessages(prevMessages => [...prevMessages, { type: 'user', text: userMessage }]);
        setInput('');
        setLoading(true);

        try {
            // Call the backend service
            const aiAnswer = await sendChatPrompt(userMessage);

            // Add AI response to state. This ensures the Q&A is paired correctly in the state.
            setMessages(prevMessages => [...prevMessages, { type: 'ai', text: aiAnswer }]);
        } catch (error) {
            setMessages(prevMessages => [...prevMessages, { type: 'ai', text: "Error: Could not connect to the AI service. Check the console." }]);
        } finally {
            setLoading(false);
        }
    };

    // Helper function to dynamically apply Tailwind classes for message alignment
    const getMessageClasses = (type) => {
        if (type === 'user') {
            return 'justify-end'; 
        }
        return 'justify-start'; 
    };

    // Helper function to dynamically apply Tailwind classes for bubble styling
    const getBubbleClasses = (type) => {
        // Common styles for both
        let base = 'max-w-[75%] p-3 rounded-xl shadow-md text-sm leading-relaxed';

        if (type === 'user') {
            // Specific styles for user
            return base + ' bg-green-200 text-gray-900 rounded-br-none';
        }
        // Specific styles for AI
        return base + ' bg-white text-gray-800 border border-gray-100 rounded-tl-none';
    };

    return (
        // Main Container: Centered, fixed size, shadow
        <div className="max-w-md h-[80vh] mx-auto mt-10 flex flex-col rounded-xl shadow-2xl bg-gray-50 overflow-hidden">
            
            {/* Header */}
            <header className="p-4 bg-indigo-600 text-white text-center">
                <h1 className="text-xl font-semibold">E-Commerce AI Assistant 🛍️</h1>
                <p className="text-sm opacity-90">Ask about prices, stock, or descriptions of our products.</p>
            </header>

            {/* Chat Display Area */}
            <div className="flex-grow p-4 overflow-y-auto space-y-4" ref={chatDisplayRef}>
                {messages.map((msg, index) => (
                    // Message Row: Aligns left or right
                    <div key={index} className={`flex ${getMessageClasses(msg.type)}`}>
                        {/* Message Bubble: Tailwind styled bubble */}
                        <div className={getBubbleClasses(msg.type)}>
                            {/* Renders the AI's markdown response (bold, new lines) */}
                            <ReactMarkdown>{msg.text}</ReactMarkdown>
                        </div>
                    </div>
                ))}
                
                {/* Typing/Loading Indicator */}
                {loading && (
                    <div className="flex justify-start">
                        <div className="bg-gray-200 text-gray-600 p-3 rounded-xl shadow-md text-sm italic">
                            Typing...
                        </div>
                    </div>
                )}
            </div>

            {/* Input Form */}
            <form className="flex p-4 border-t border-gray-200 bg-white" onSubmit={handleSend}>
                <input
                    type="text"
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                    placeholder="Ask a product question..."
                    disabled={loading}
                    // Tailwind for input field
                    className="flex-grow p-3 border border-gray-300 rounded-full mr-2 focus:ring-indigo-500 focus:border-indigo-500 disabled:bg-gray-100"
                />
                <button 
                    type="submit" 
                    disabled={loading}
                    // Tailwind for send button
                    className="px-5 py-2 bg-indigo-600 text-white rounded-full hover:bg-indigo-700 transition duration-150 disabled:bg-indigo-300"
                >
                    {loading ? 'Sending...' : 'Send'}
                </button>
            </form>
        </div>
    );
};

export default Chatbot;