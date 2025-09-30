import React, { useState, useEffect, useRef } from 'react';
import io from 'socket.io-client';
import './App.css';

function App() {
  const [socket, setSocket] = useState(null);
  const [name, setName] = useState('');
  const [joined, setJoined] = useState(false);
  const [message, setMessage] = useState('');
  const [messages, setMessages] = useState([]);
  const messagesEndRef = useRef(null);

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  const handleJoin = () => {
    if (name.trim()) {
      const newSocket = io('http://localhost:3000');
      newSocket.emit('join', { name });
      setSocket(newSocket);
      setJoined(true);

      newSocket.on('message', (message) => {
        setMessages(prev => [...prev, message]);
      });

      newSocket.on('userJoined', (user) => {
        setMessages(prev => [...prev, { 
          content: `${user.name} joined the chat`, 
          user: { name: 'System' },
          isSystem: true
        }]);
      });
    }
  };

  const handleSendMessage = () => {
    if (message.trim() && socket) {
      socket.emit('sendMessage', { content: message });
      setMessage('');
    }
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter') {
      handleSendMessage();
    }
  };

  return (
    <div className="App">
      <header className="App-header">
        <h1>Real-time Chat App</h1>
        {!joined ? (
          <div className="join-container">
            <input
              type="text"
              placeholder="Enter your name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              onKeyPress={(e) => e.key === 'Enter' && handleJoin()}
            />
            <button onClick={handleJoin}>Join Chat</button>
          </div>
        ) : (
          <div className="chat-container">
            <div className="messages-container">
              {messages.map((msg, index) => (
                <div 
                  key={index} 
                  className={`message ${msg.isSystem ? 'system' : ''}`}
                >
                  {!msg.isSystem && <strong>{msg.user.name}: </strong>}
                  <span>{msg.content}</span>
                </div>
              ))}
              <div ref={messagesEndRef} />
            </div>
            <div className="input-container">
              <input
                type="text"
                placeholder="Type your message..."
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                onKeyPress={handleKeyPress}
              />
              <button onClick={handleSendMessage}>Send</button>
            </div>
          </div>
        )}
      </header>
    </div>
  );
}

export default App;