import React, { useState, useRef, useEffect } from 'react';
import { Send, Bot, User, Sparkles, X } from 'lucide-react';
import ReactMarkdown from 'react-markdown';
import rehypeRaw from 'rehype-raw';
import { motion, AnimatePresence } from 'motion/react';

interface GeminiAssistantProps {
  isOpen: boolean;
  onClose: () => void;
  dataset: any;
}

export default function GeminiAssistant({ isOpen, onClose, dataset }: GeminiAssistantProps) {
  const [messages, setMessages] = useState<{role: 'user' | 'model', text: string}[]>([{
    role: 'model',
    text: 'Hello! I am Gemini, your AI assessment assistant. What would you like to know about your mainframe data?'
  }]);
  const [chatInput, setChatInput] = useState('');
  const [isChatting, setIsChatting] = useState(false);
  const [isMobile, setIsMobile] = useState(false);
  const [width, setWidth] = useState(400);
  const [isDragging, setIsDragging] = useState(false);
  
  const chatContainerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const media = window.matchMedia('(max-width: 768px)');
    setIsMobile(media.matches);
    const listener = (e: MediaQueryListEvent) => setIsMobile(e.matches);
    media.addEventListener('change', listener);
    return () => media.removeEventListener('change', listener);
  }, []);

  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      if (!isDragging) return;
      const newWidth = window.innerWidth - e.clientX;
      setWidth(Math.max(300, Math.min(newWidth, window.innerWidth * 0.8)));
    };

    const handleMouseUp = () => setIsDragging(false);

    if (isDragging) {
      document.addEventListener('mousemove', handleMouseMove);
      document.addEventListener('mouseup', handleMouseUp);
    }

    return () => {
      document.removeEventListener('mousemove', handleMouseMove);
      document.removeEventListener('mouseup', handleMouseUp);
    };
  }, [isDragging]);

  useEffect(() => {
    if (chatContainerRef.current) {
      chatContainerRef.current.scrollTo({
        top: chatContainerRef.current.scrollHeight,
        behavior: 'smooth'
      });
    }
  }, [messages]);

  const handleChatSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!chatInput.trim() || isChatting) return;

    const userMessage = chatInput.trim();
    setChatInput('');
    
    const newMessages = [...messages, { role: 'user' as const, text: userMessage }];
    setMessages(newMessages);
    setIsChatting(true);

    try {
      const dataSummary = {
        recordCounts: dataset._counts,
        cics_sample: dataset.smf110?.slice(0, 5),
        db2_sample: dataset.smf101?.slice(0, 5),
        network_sample: dataset.smf119?.slice(0, 5),
        security_sample: dataset.smf80?.slice(0, 5),
        batch_sample: dataset.smf1415?.slice(0, 5),
        vsam_sample: dataset.smf64?.slice(0, 5),
      };

      const res = await fetch('/api/gemini/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          messages: newMessages,
          contextData: dataSummary 
        })
      });
      
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to chat');

      setMessages([...newMessages, { role: 'model', text: data.text }]);
    } catch (err: any) {
      setMessages([...newMessages, { role: 'model', text: `**Error:** ${err.message}` }]);
    } finally {
      setIsChatting(false);
    }
  };

  return (
    <motion.div 
      key="gemini-assistant"
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: 20 }}
      transition={{ type: "spring", damping: 25, stiffness: 200 }}
      style={{ width: isMobile ? '100%' : width }}
      className={
        isMobile
          ? "fixed inset-y-0 right-0 w-full sm:w-[400px] bg-slate-900 border-l border-slate-800 shadow-2xl z-50 flex flex-col"
          : "relative h-full bg-slate-900 border-l border-slate-800 shadow-2xl z-40 flex flex-col shrink-0 overflow-hidden"
      }
    >
      <div 
        className="absolute left-0 top-0 bottom-0 w-2 cursor-col-resize z-50 hover:bg-indigo-500/30"
        onMouseDown={() => setIsDragging(true)}
      />
      <div className="w-full h-full flex flex-col shrink-0">
        <div className="p-4 border-b border-slate-800 bg-slate-900 flex items-center justify-between shrink-0">
          <div className="flex items-center text-slate-200 font-bold">
            <Sparkles className="h-5 w-5 text-indigo-400 mr-2" />
            Gemini Assistant
          </div>
          <button 
            onClick={onClose}
            className="p-2 text-slate-400 hover:text-white hover:bg-slate-800 rounded-lg transition-colors"
          >
            <X className="h-5 w-5" />
          </button>
        </div>
        
        <div ref={chatContainerRef} className="flex-grow overflow-y-auto p-4 space-y-4">
          {messages.map((msg, idx) => (
            <div key={idx} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
              <div className={`flex max-w-[85%] ${msg.role === 'user' ? 'flex-row-reverse' : 'flex-row'}`}>
                <div className={`flex-shrink-0 h-8 w-8 rounded-full flex items-center justify-center ${msg.role === 'user' ? 'bg-indigo-600 ml-3' : 'bg-slate-700 mr-3'}`}>
                  {msg.role === 'user' ? <User className="h-5 w-5 text-white" /> : <Bot className="h-5 w-5 text-indigo-300" />}
                </div>
                <div className={`p-3 rounded-2xl ${msg.role === 'user' ? 'bg-indigo-600 text-white rounded-tr-sm' : 'bg-slate-800 text-slate-200 rounded-tl-sm border border-slate-700'}`}>
                  {msg.role === 'user' ? (
                    <div className="text-sm whitespace-pre-wrap">{msg.text}</div>
                  ) : (
                    <div className="text-sm prose prose-invert prose-sm max-w-none prose-p:leading-relaxed prose-pre:bg-slate-900 prose-pre:border prose-pre:border-slate-700 markdown-body">
                      <ReactMarkdown rehypePlugins={[rehypeRaw]}>{msg.text}</ReactMarkdown>
                    </div>
                  )}
                </div>
              </div>
            </div>
          ))}

          {isChatting && (
            <div className="flex justify-start">
              <div className="flex max-w-[80%] flex-row">
                <div className="flex-shrink-0 h-8 w-8 rounded-full flex items-center justify-center bg-slate-700 mr-3">
                  <Bot className="h-5 w-5 text-indigo-300" />
                </div>
                <div className="p-3 rounded-2xl bg-slate-800 text-slate-200 rounded-tl-sm border border-slate-700 flex items-center space-x-2">
                  <div className="w-2 h-2 bg-indigo-400 rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
                  <div className="w-2 h-2 bg-indigo-400 rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
                  <div className="w-2 h-2 bg-indigo-400 rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
                </div>
              </div>
            </div>
          )}
        </div>

        <div className="p-4 bg-slate-900 border-t border-slate-800 shrink-0">
          <form onSubmit={handleChatSubmit} className="relative">
            <input
              type="text"
              value={chatInput}
              onChange={(e) => setChatInput(e.target.value)}
              placeholder="Ask a question..."
              className="w-full bg-slate-950 border border-slate-700 text-slate-200 rounded-xl pl-4 pr-12 py-3 text-sm focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500"
              disabled={isChatting}
            />
            <button
              type="submit"
              disabled={!chatInput.trim() || isChatting}
              className="absolute right-2 top-1/2 -translate-y-1/2 p-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-lg disabled:opacity-50 disabled:hover:bg-indigo-600 transition-colors"
            >
              <Send className="h-4 w-4" />
            </button>
          </form>
        </div>
      </div>
    </motion.div>
  );
}
