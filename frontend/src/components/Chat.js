import React, { useState, useRef, useEffect } from 'react';

const Message = ({ message, isCurrentUser }) => {
  const isAI = message.type === 'ai';
  const isSystem = message.type === 'system';
  
  if (isSystem) {
    return (
      <div className="mb-3 text-center">
        <div className="inline-block px-3 py-1 rounded-full bg-gray-100 text-gray-600 text-xs">
          {message.message}
        </div>
      </div>
    );
  }
  
  return (
    <div className={`mb-3 ${isCurrentUser && !isAI ? 'text-right' : 'text-left'}`}>
      <div className={`inline-block max-w-xs lg:max-w-md px-3 py-2 rounded-lg ${
        isAI 
          ? 'bg-purple-100 text-purple-800 border border-purple-200'
          : isCurrentUser 
          ? 'bg-blue-500 text-white' 
          : 'bg-gray-200 text-gray-800'
      }`}>
        {!isCurrentUser && !isAI && (
          <div className="text-xs text-gray-500 mb-1">{message.user}</div>
        )}
        {isAI && (
          <div className="text-xs text-purple-600 mb-1 font-semibold">
            🤖 AI Facilitator
          </div>
        )}
        <div className="text-sm">{message.message}</div>
        <div className={`text-xs mt-1 ${
          isAI 
            ? 'text-purple-500'
            : isCurrentUser 
            ? 'text-blue-200' 
            : 'text-gray-400'
        }`}>
          {new Date(message.timestamp).toLocaleTimeString([], { 
            hour: '2-digit', 
            minute: '2-digit' 
          })}
        </div>
      </div>
    </div>
  );
};

const Chat = ({ messages, onSendMessage, currentUser }) => {
  const [inputMessage, setInputMessage] = useState('');
  const messagesEndRef = useRef(null);
  const inputRef = useRef(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (inputMessage.trim()) {
      onSendMessage(inputMessage);
      setInputMessage('');
      inputRef.current?.focus();
    }
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSubmit(e);
    }
  };

  return (
    <div className="flex flex-col h-full">
      {/* Chat header */}
      <div className="bg-gray-50 px-4 py-3 border-b">
        <h2 className="text-lg font-semibold text-gray-800">Team Discussion</h2>
        <p className="text-xs text-gray-600">
          Share ideas and collaborate with AI facilitation
        </p>
      </div>

      {/* Messages area */}
      <div className="flex-1 overflow-y-auto px-4 py-3 space-y-2">
        {messages.length === 0 ? (
          <div className="text-center text-gray-500 mt-8">
            <div className="text-4xl mb-2">💬</div>
            <p className="text-sm">Start the conversation!</p>
            <p className="text-xs text-gray-400 mt-1">
              The AI facilitator will join to help guide your discussion
            </p>
          </div>
        ) : (
          messages.map((message) => (
            <Message
              key={message.id}
              message={message}
              isCurrentUser={message.user === currentUser}
            />
          ))
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Input area */}
      <div className="border-t bg-white p-4">
        <form onSubmit={handleSubmit} className="flex space-x-2">
          <textarea
            ref={inputRef}
            value={inputMessage}
            onChange={(e) => setInputMessage(e.target.value)}
            onKeyPress={handleKeyPress}
            placeholder="Share your thoughts, ask questions..."
            className="flex-1 resize-none rounded-lg border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            rows={2}
            maxLength={1000}
          />
          <button
            type="submit"
            disabled={!inputMessage.trim()}
            className="bg-blue-500 hover:bg-blue-600 disabled:bg-gray-300 disabled:cursor-not-allowed text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors"
          >
            Send
          </button>
        </form>
        <div className="text-xs text-gray-400 mt-2">
          {inputMessage.length}/1000 • Press Enter to send, Shift+Enter for new line
        </div>
      </div>
    </div>
  );
};

export default Chat;