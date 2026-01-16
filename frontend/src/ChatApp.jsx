import React, { useState, useEffect, useRef } from 'react';
import './App.css';
import { MdSend } from "react-icons/md";
import { MdContentCopy,MdSubdirectoryArrowLeft   } from "react-icons/md";
import { FaRegThumbsDown, FaRegThumbsUp } from "react-icons/fa";
import { BiSolidUpArrowCircle  } from "react-icons/bi";
import ReactMarkdown from "react-markdown";

export default function ChatApp() {
  const [messages, setMessages] = useState([]);
  const [inputMessage, setInputMessage] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef(null);
  const API_URL = 'http://localhost:5000';

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  useEffect(() => {
    loadHistory();
  }, []);

  const loadHistory = async () => {
    try {
      const response = await fetch(`${API_URL}/history`);
      const data = await response.json();
      setMessages(data.history);
    } catch (error) {
      console.error('Error loading history:', error);
    }
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter') {
      sendMessage();
    }
  };

  const sendMessage = async () => {
    const message = inputMessage.trim();
    if (!message || isLoading) return;

    setInputMessage('');
    setIsLoading(true);

    setMessages(prev => [...prev, { role: 'user', content: message }]);

    try {
      const response = await fetch(`${API_URL}/chat`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ message })
      });

      const data = await response.json();
      setMessages(prev => [...prev, { role: 'assistant', content: data.content }]);

    } catch (error) {
      console.error('Error:', error);
      setMessages(prev => [...prev, { 
        role: 'assistant', 
        content: 'Sorry, there was an error processing your message.' 
      }]);
    } finally {
      setIsLoading(false);
    }
  };

  const clearHistory = async () => {
    if (!window.confirm('Clear chat history?')) return;

    try {
      await fetch(`${API_URL}/clear`, { method: 'POST' });
      setMessages([]);
    } catch (error) {
      console.error('Error clearing history:', error);
    }
  };

  return (
    <div>
     <h2 className='name'>manguniManoGPT</h2>
      
      
      <div className='content' style={{ height: '100%', overflowY: 'auto', padding: '10px 100px 100px 100px', marginBottom: '10px' }}>
        {messages.map((msg, index) => (
          <div key={index} style={{ textAlign: msg.role === 'user' ? 'right' : 'left' }}>
            
            
            
              <div className={`msg-wrap ${msg.role}`}>
                <div className='msg'>
                  <ReactMarkdown>{msg.content}</ReactMarkdown>
                </div>
                
              </div>
              <div className='copy' style={{display :msg.role === 'user' ? 'none' : 'flex'}}>
                
                <MdContentCopy size={18} />
                <MdSend size={18} />
                <FaRegThumbsUp/>
                <FaRegThumbsDown/>
                
              </div>
              
            
            
          </div>
        ))}
        {isLoading && <div>Loading...</div>}
        <div ref={messagesEndRef} />
      </div>

      <div className='inputBox'>
        <input
          type="text"
        
          value={inputMessage}
          onChange={(e) => setInputMessage(e.target.value)}
          onKeyPress={handleKeyPress}
          placeholder="Ask anything..."
          disabled={isLoading}
          
        />
        <button onClick={sendMessage} disabled={isLoading || !inputMessage.trim()}>
          <BiSolidUpArrowCircle color='black'/>
        </button>
      </div>
    </div>
  );
}