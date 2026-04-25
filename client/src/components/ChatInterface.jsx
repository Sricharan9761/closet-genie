import React, { useState, useRef, useEffect } from 'react';
import axios from 'axios';
import { Send, Loader2, Bot, User } from 'lucide-react';
import ReactMarkdown from 'react-markdown';

const ChatInterface = ({ apiBaseUrl }) => {
  const [messages, setMessages] = useState([
    { role: 'assistant', content: 'Hi there! I am your AI Wardrobe Stylist. Ask me what to wear!' }
  ]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!input.trim() || isLoading) return;

    const userMessage = input;
    setInput('');
    setMessages(prev => [...prev, { role: 'user', content: userMessage }]);
    setIsLoading(true);

    try {
      const response = await axios.post(`${apiBaseUrl}/recommendations`, { query: userMessage });
      
      setMessages(prev => [...prev, { 
        role: 'assistant', 
        content: response.data.recommendation,
        contextItems: response.data.contextItems 
      }]);
    } catch (error) {
      console.error(error);
      setMessages(prev => [...prev, { role: 'assistant', content: 'Sorry, I encountered an error generating your recommendation.' }]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex flex-col h-full bg-white dark:bg-slate-900 transition-colors">
      <div className="flex-1 overflow-y-auto p-5 space-y-6">
        {messages.map((msg, idx) => (
          <div key={idx} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
            <div className={`flex max-w-[85%] ${msg.role === 'user' ? 'flex-row-reverse' : 'flex-row'} gap-3`}>
              <div className={`flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center shadow-sm ${msg.role === 'user' ? 'bg-primary-600 text-white' : 'bg-gradient-to-br from-primary-100 to-primary-200 text-primary-700'}`}>
                {msg.role === 'user' ? <User className="w-5 h-5" /> : <Bot className="w-5 h-5" />}
              </div>
              
              <div className={`flex flex-col ${msg.role === 'user' ? 'items-end' : 'items-start'}`}>
                <div className={`p-4 rounded-2xl shadow-sm border transition-colors ${msg.role === 'user' ? 'bg-primary-600 text-white rounded-tr-sm border-primary-700 dark:bg-primary-500 dark:border-primary-600' : 'bg-slate-50 text-slate-800 rounded-tl-sm border-slate-100 dark:bg-slate-800 dark:text-slate-200 dark:border-slate-700'}`}>
                  <div className="text-sm leading-relaxed [&>p]:mb-2 [&>p:last-child]:mb-0 [&>h3]:font-bold [&>h3]:text-lg [&>h3]:mb-2 [&>ul]:list-disc [&>ul]:pl-5 [&>ul]:mb-2 [&>li]:mb-1 [&_strong]:font-bold">
                    <ReactMarkdown>{msg.content}</ReactMarkdown>
                  </div>
                </div>
                
                {msg.contextItems && msg.contextItems.length > 0 && (
                  <div className="mt-3 flex gap-2 flex-wrap bg-white dark:bg-slate-800 p-2 rounded-xl border border-slate-100 dark:border-slate-700 shadow-sm transition-colors">
                    {msg.contextItems.map((item, i) => (
                      item.imageUrl && (
                        <div key={i} className="w-14 h-14 rounded-lg overflow-hidden border border-slate-200 dark:border-slate-600 group relative">
                          <img src={`http://localhost:5000${item.imageUrl}`} alt={item.type} className="w-full h-full object-cover" />
                           <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity">
                              <span className="text-[10px] text-white font-medium">{item.type}</span>
                           </div>
                        </div>
                      )
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        ))}
        {isLoading && (
          <div className="flex justify-start">
             <div className="flex gap-3">
              <div className="w-8 h-8 rounded-full bg-gradient-to-br from-primary-100 to-primary-200 dark:from-primary-900 dark:to-primary-800 text-primary-700 dark:text-primary-300 flex items-center justify-center shadow-sm transition-colors">
                <Bot className="w-5 h-5" />
              </div>
              <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800 text-slate-800 dark:text-slate-200 rounded-tl-sm border border-slate-100 dark:border-slate-700 shadow-sm flex items-center gap-2 transition-colors">
                <Loader2 className="w-4 h-4 animate-spin text-primary-600 dark:text-primary-400" />
                <span className="text-sm text-slate-500 dark:text-slate-400">Styling an outfit...</span>
              </div>
            </div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      <div className="p-4 border-t border-slate-100 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 transition-colors">
        <form onSubmit={handleSubmit} className="flex gap-3 max-w-full">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="E.g., What should I wear for a date?"
            className="flex-1 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white rounded-full px-5 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500 dark:focus:ring-primary-500/40 dark:focus:border-primary-500 transition-all shadow-sm placeholder:text-slate-400 dark:placeholder:text-slate-500"
            disabled={isLoading}
          />
          <button
            type="submit"
            disabled={!input.trim() || isLoading}
            className="bg-primary-600 text-white w-12 h-12 rounded-full flex items-center justify-center hover:bg-primary-700 transition-colors disabled:bg-primary-300 disabled:cursor-not-allowed shadow-md shadow-primary-600/20 flex-shrink-0"
          >
            <Send className="w-5 h-5 -ml-0.5" />
          </button>
        </form>
      </div>
    </div>
  );
};

export default ChatInterface;
