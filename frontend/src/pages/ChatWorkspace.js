import React, { useState, useEffect, useRef } from 'react';
import { useParams, useLocation, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Send, Mic, MicOff, Loader2, ArrowLeft, 
  Languages, Settings, BarChart3, Image as ImageIcon 
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import axios from 'axios';
import VoiceAssistant from '@/components/VoiceAssistant';
import ReasoningTimeline from '@/components/ReasoningTimeline';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

const ChatWorkspace = () => {
  const { sessionId } = useParams();
  const location = useLocation();
  const navigate = useNavigate();
  const [messages, setMessages] = useState([]);
  const [inputText, setInputText] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [language, setLanguage] = useState('en');
  const [languages, setLanguages] = useState({});
  const [imageId, setImageId] = useState(location.state?.imageId || null);
  const [showVoice, setShowVoice] = useState(false);
  const [showReasoning, setShowReasoning] = useState(false);
  const [currentReasoning, setCurrentReasoning] = useState([]);
  const messagesEndRef = useRef(null);

  useEffect(() => {
    loadLanguages();
    loadChatHistory();
  }, []);

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const loadLanguages = async () => {
    try {
      const response = await axios.get(`${API}/languages`);
      setLanguages(response.data.languages);
    } catch (error) {
      console.error('Failed to load languages:', error);
    }
  };

  const loadChatHistory = async () => {
    try {
      const response = await axios.get(`${API}/chat-history/${sessionId}`);
      setMessages(response.data.messages);
    } catch (error) {
      console.error('Failed to load chat history:', error);
    }
  };

  const sendMessage = async (text) => {
    if (!text.trim()) return;

    const userMessage = {
      role: 'user',
      content: text,
      timestamp: new Date().toISOString()
    };
    setMessages(prev => [...prev, userMessage]);
    setInputText('');
    setIsLoading(true);

    try {
      const response = await axios.post(`${API}/analyze`, {
        session_id: sessionId,
        query: text,
        language: language,
        image_id: imageId
      });

      const assistantMessage = {
        role: 'assistant',
        content: response.data.answer,
        timestamp: new Date().toISOString()
      };
      setMessages(prev => [...prev, assistantMessage]);
      setCurrentReasoning(response.data.reasoning_history);
    } catch (error) {
      console.error('Failed to send message:', error);
      const errorMessage = {
        role: 'assistant',
        content: 'Sorry, I encountered an error. Please try again.',
        timestamp: new Date().toISOString()
      };
      setMessages(prev => [...prev, errorMessage]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    sendMessage(inputText);
  };

  const handleVoiceText = (text) => {
    sendMessage(text);
  };

  return (
    <div className="min-h-screen relative flex flex-col">
      {/* Header */}
      <div className="glass-panel mx-6 mt-6 p-4 flex items-center justify-between relative z-10">
        <div className="flex items-center gap-4">
          <Button
            variant="ghost"
            onClick={() => navigate('/upload')}
            className="text-cyan-400 hover:text-cyan-300"
            data-testid="back-btn"
          >
            <ArrowLeft className="w-5 h-5" />
          </Button>
          <h1 className="text-xl font-semibold">Medical Analysis</h1>
        </div>

        <div className="flex items-center gap-4">
          {/* Language Selector */}
          <Select value={language} onValueChange={setLanguage}>
            <SelectTrigger className="w-40" data-testid="language-selector">
              <Languages className="w-4 h-4 mr-2" />
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {Object.entries(languages).map(([code, name]) => (
                <SelectItem key={code} value={code}>
                  {name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          {/* Voice Toggle */}
          <Button
            variant="outline"
            onClick={() => setShowVoice(!showVoice)}
            className={showVoice ? 'text-cyan-400 border-cyan-400' : ''}
            data-testid="voice-btn"
          >
            {showVoice ? <Mic className="w-4 h-4" /> : <MicOff className="w-4 h-4" />}
          </Button>

          {/* Reasoning Toggle */}
          <Button
            variant="outline"
            onClick={() => setShowReasoning(!showReasoning)}
            className={showReasoning ? 'text-cyan-400 border-cyan-400' : ''}
            data-testid="reasoning-btn"
          >
            <Settings className="w-4 h-4" />
          </Button>

          {/* Results Dashboard */}
          <Button
            variant="outline"
            onClick={() => navigate(`/results/${sessionId}`)}
            data-testid="results-btn"
          >
            <BarChart3 className="w-4 h-4" />
          </Button>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 flex gap-6 p-6 overflow-hidden">
        {/* Chat Area */}
        <div className="flex-1 flex flex-col">
          {/* Messages */}
          <div className="flex-1 overflow-y-auto mb-6 space-y-4" data-testid="chat-messages">
            {imageId && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="flex justify-center mb-6"
              >
                <div className="glass-panel p-4 inline-flex items-center gap-3">
                  <ImageIcon className="w-5 h-5 text-cyan-400" />
                  <span className="text-sm">X-ray image attached</span>
                </div>
              </motion.div>
            )}

            <AnimatePresence>
              {messages.map((msg, idx) => (
                <motion.div
                  key={idx}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
                  data-testid={`message-${msg.role}`}
                >
                  <div className={`chat-bubble ${msg.role}`}>
                    <div className="text-sm opacity-60 mb-1">
                      {msg.role === 'user' ? 'You' : 'AI Agent'}
                    </div>
                    <div className="leading-relaxed">{msg.content}</div>
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>

            {isLoading && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="flex justify-start"
              >
                <div className="chat-bubble assistant flex items-center gap-3">
                  <Loader2 className="w-5 h-5 animate-spin text-cyan-400" />
                  <span>Analyzing...</span>
                </div>
              </motion.div>
            )}

            <div ref={messagesEndRef} />
          </div>

          {/* Voice Assistant */}
          {showVoice && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 20 }}
              className="mb-6"
            >
              <VoiceAssistant language={language} onTranscript={handleVoiceText} />
            </motion.div>
          )}

          {/* Input */}
          <form onSubmit={handleSubmit} className="glass-panel p-4">
            <div className="flex gap-3">
              <Input
                value={inputText}
                onChange={(e) => setInputText(e.target.value)}
                placeholder="Ask about the X-ray..."
                className="flex-1 bg-transparent border-cyan-400/30 focus:border-cyan-400"
                disabled={isLoading}
                data-testid="chat-input"
              />
              <Button
                type="submit"
                disabled={isLoading || !inputText.trim()}
                className="btn-medical"
                data-testid="send-btn"
              >
                <Send className="w-5 h-5" />
              </Button>
            </div>
          </form>
        </div>

        {/* Reasoning Panel */}
        {showReasoning && (
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 20 }}
            className="w-96 glass-panel p-6 overflow-y-auto"
            data-testid="reasoning-panel"
          >
            <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
              <Settings className="w-5 h-5 text-cyan-400" />
              Agent Reasoning
            </h3>
            <ReasoningTimeline steps={currentReasoning} />
          </motion.div>
        )}
      </div>
    </div>
  );
};

export default ChatWorkspace;