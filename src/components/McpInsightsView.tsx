import React, { useState, useRef, useEffect } from 'react';
import { Server, Settings, Loader2, Bot, User, Sparkles, Send, AlertCircle } from 'lucide-react';
import ReactMarkdown from 'react-markdown';

export default function McpInsightsView() {
  const [mcpUrl, setMcpUrl] = useState('http://192.168.169.2:8088/mcp');
  const [connected, setConnected] = useState(false);
  const [isConnecting, setIsConnecting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [messages, setMessages] = useState<{role: 'user' | 'model', text: string}[]>([{
    role: 'model',
    text: 'Hello! I am connected to the MCP server. What would you like to know about your mainframe assessment?'
  }]);
  const [chatInput, setChatInput] = useState('');
  const [isChatting, setIsChatting] = useState(false);
  
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleConnect = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsConnecting(true);
    setError(null);
    try {
      const res = await fetch('/api/mcp/connect', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ mcpUrl })
      });
      
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to connect');
      
      setConnected(true);
    } catch (err: any) {
      setError(err.message);
      setConnected(false);
    } finally {
      setIsConnecting(false);
    }
  };

  const handleChatSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!chatInput.trim() || isChatting) return;

    const userMessage = chatInput.trim();
    setChatInput('');
    
    const newMessages = [...messages, { role: 'user' as const, text: userMessage }];
    setMessages(newMessages);
    setIsChatting(true);

    try {
      const res = await fetch('/api/mcp/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ mcpUrl, messages: newMessages })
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
    <div className="space-y-6 h-[calc(100vh-8rem)] flex flex-col">
      {/* Connection Panel */}
      <div className="glass-panel p-6 rounded-2xl flex-shrink-0">
        <h2 className="text-xl font-bold font-display text-slate-100 flex items-center mb-4">
          <Server className="h-6 w-6 text-indigo-400 mr-2" />
          MAT MCP Server Connection
        </h2>
        <p className="text-sm text-slate-400 mb-6">
          Connect to your Mainframe Assessment Tool (MAT) VM instance via Model Context Protocol (MCP) to access AI-driven insights directly within this dashboard.
        </p>
        
        <form onSubmit={handleConnect} className="flex gap-4 items-end">
          <div className="flex-grow space-y-2">
            <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">MAT VM URL</label>
            <input 
              type="text" 
              value={mcpUrl}
              onChange={(e) => setMcpUrl(e.target.value)}
              placeholder="http://192.168.169.2:8088/mcp"
              className="w-full bg-slate-900/50 border border-slate-700 text-slate-200 rounded-lg px-4 py-2 text-sm focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition-all font-mono"
              required
            />
          </div>
          <button 
            type="submit" 
            disabled={isConnecting || connected}
            className={`px-6 py-2 rounded-lg text-sm font-medium transition-colors flex items-center h-10 disabled:opacity-50 ${connected ? 'bg-emerald-600 hover:bg-emerald-500 text-white' : 'bg-indigo-600 hover:bg-indigo-500 text-white'}`}
          >
            {isConnecting ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : <Settings className="h-4 w-4 mr-2" />}
            {isConnecting ? 'Connecting...' : connected ? 'Connected' : 'Connect'}
          </button>
        </form>
        
        {error && (
          <div className="mt-4 p-3 bg-red-950/30 border border-red-500/20 rounded-lg flex items-start text-red-400 text-sm">
            <AlertCircle className="h-4 w-4 mr-2 mt-0.5 flex-shrink-0" />
            <p>{error}</p>
          </div>
        )}
      </div>

      {/* AI Chat Interface */}
      {connected && (
        <div className="glass-panel rounded-2xl overflow-hidden flex flex-col flex-grow min-h-0">
          <div className="p-4 border-b border-slate-800 bg-slate-900/30 flex items-center justify-between">
            <div className="flex items-center text-slate-200 font-bold">
              <Sparkles className="h-5 w-5 text-indigo-400 mr-2" />
              Gemini Assessment Assistant
            </div>
          </div>
          
          <div className="flex-grow overflow-y-auto p-6 space-y-6 min-h-0">
            {messages.map((msg, idx) => (
              <div key={idx} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                <div className={`flex max-w-[80%] ${msg.role === 'user' ? 'flex-row-reverse' : 'flex-row'}`}>
                  <div className={`flex-shrink-0 h-8 w-8 rounded-full flex items-center justify-center ${msg.role === 'user' ? 'bg-indigo-600 ml-3' : 'bg-slate-700 mr-3'}`}>
                    {msg.role === 'user' ? <User className="h-5 w-5 text-white" /> : <Bot className="h-5 w-5 text-indigo-300" />}
                  </div>
                  <div className={`p-4 rounded-2xl ${msg.role === 'user' ? 'bg-indigo-600 text-white rounded-tr-sm' : 'bg-slate-800 text-slate-200 rounded-tl-sm border border-slate-700'}`}>
                    {msg.role === 'user' ? (
                      <div className="text-sm whitespace-pre-wrap">{msg.text}</div>
                    ) : (
                      <div className="text-sm prose prose-invert prose-sm max-w-none prose-p:leading-relaxed prose-pre:bg-slate-900 prose-pre:border prose-pre:border-slate-700 markdown-body">
                        <ReactMarkdown>{msg.text}</ReactMarkdown>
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
                  <div className="p-4 rounded-2xl bg-slate-800 text-slate-200 rounded-tl-sm border border-slate-700 flex items-center space-x-2">
                    <div className="w-2 h-2 bg-indigo-400 rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
                    <div className="w-2 h-2 bg-indigo-400 rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
                    <div className="w-2 h-2 bg-indigo-400 rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
                    <span className="text-xs text-slate-400 ml-2">Gemini is querying MCP...</span>
                  </div>
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          <div className="p-4 bg-slate-900/50 border-t border-slate-800">
            <form onSubmit={handleChatSubmit} className="relative">
              <input
                type="text"
                value={chatInput}
                onChange={(e) => setChatInput(e.target.value)}
                placeholder="Ask about your mainframe assessment data..."
                className="w-full bg-slate-950 border border-slate-700 text-slate-200 rounded-xl pl-4 pr-12 py-4 text-sm focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500"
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
      )}
    </div>
  );
}
