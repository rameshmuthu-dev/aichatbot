// src/App.js

import React from 'react';
import Chatbot from './components/Chatbot';
import './index.css'; // Ensure this points to your file containing Tailwind imports!

const App = () => {
  return (
    // Sets a light gray background for the whole page
    <div className="App min-h-screen bg-gray-100">
      <Chatbot />
    </div>
  );
};

export default App;