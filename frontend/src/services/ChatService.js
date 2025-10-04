// src/services/ChatService.js

import { CHAT_URL, HISTORY_URL } from '../api';

/**
 * Sends a user prompt to the backend AI endpoint.
 */
export const sendChatPrompt = async (prompt) => {
    try {
        const response = await fetch(CHAT_URL, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({ prompt }),
        });

        if (!response.ok) {
            const errorData = await response.json().catch(() => ({ error: 'Unknown server error' }));
            throw new Error(`HTTP error! status: ${response.status} - ${errorData.error}`);
        }

        const data = await response.json();
        return data.answer;
    } catch (error) {
        console.error("Error sending chat prompt:", error);
        return "I'm sorry, I am facing a server issue and cannot respond right now. Please check the backend connection.";
    }
};

/**
 * Fetches the recent chat history from the backend.
 */
export const fetchChatHistory = async () => {
    try {
        const response = await fetch(HISTORY_URL);

        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }

        const history = await response.json();
        return history;
    } catch (error) {
        console.error("Error fetching chat history:", error);
        return [];
    }
};