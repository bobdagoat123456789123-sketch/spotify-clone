import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowLeft, Download, TrendingUp, Activity, CheckCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import axios from 'axios';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

const ResultsDashboard = () => {
  const { sessionId } = useParams();
  const navigate = useNavigate();
  const [messages, setMessages] = useState([]);
  const [analysis, setAnalysis] = useState(null);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const response = await axios.get(`${API}/chat-history/${sessionId}`);
      setMessages(response.data.messages);
      
      // Extract last assistant message as analysis
      const lastAssistant = response.data.messages
        .filter(m => m.role === 'assistant')
        .pop();
      
      if (lastAssistant) {
        setAnalysis({
          summary: lastAssistant.content,
          timestamp: lastAssistant.timestamp
        });
      }
    } catch (error) {
      console.error('Failed to load data:', error);
    }
  };

  const handleExport = () => {
    const content = messages.map(m => 
      `${m.role.toUpperCase()}: ${m.content}`
    ).join('\n\n');
    
    const blob = new Blob([content], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `medical-analysis-${sessionId}.txt`;
    a.click();
  };

  return (
    <div className="min-h-screen relative">
      <div className="container mx-auto px-6 py-12 relative z-10">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex items-center justify-between mb-12"
        >
          <Button
            variant="ghost"
            onClick={() => navigate(`/chat/${sessionId}`)}
            className="text-cyan-400 hover:text-cyan-300"
            data-testid="back-btn"
          >
            <ArrowLeft className="mr-2 w-5 h-5" />
            Back to Chat
          </Button>
          <h1 className="text-3xl font-bold neon-glow">Analysis Results</h1>
          <Button
            onClick={handleExport}
            className="btn-medical"
            data-testid="export-btn"
          >
            <Download className="mr-2 w-4 h-4" />
            Export
          </Button>
        </motion.div>

        {/* Summary Card */}
        {analysis && (
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.2 }}
            className="glass-panel p-8 mb-8"
            data-testid="analysis-summary"
          >
            <div className="flex items-start gap-4 mb-6">
              <div className="p-3 rounded-xl bg-green-500/10">
                <CheckCircle className="w-8 h-8 text-green-400" />
              </div>
              <div className="flex-1">
                <h2 className="text-2xl font-semibold mb-2">Analysis Complete</h2>
                <p className="text-slate-400">
                  Generated on {new Date(analysis.timestamp).toLocaleString()}
                </p>
              </div>
            </div>
            
            <div className="p-6 rounded-xl bg-slate-800/30 border border-cyan-400/20">
              <h3 className="text-lg font-semibold mb-3 text-cyan-400">Summary</h3>
              <p className="leading-relaxed text-slate-300">{analysis.summary}</p>
            </div>
          </motion.div>
        )}

        {/* Stats Grid */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          className="grid md:grid-cols-3 gap-6 mb-8"
        >
          {[
            {
              icon: Activity,
              label: 'Total Messages',
              value: messages.length,
              color: 'cyan'
            },
            {
              icon: TrendingUp,
              label: 'Analysis Steps',
              value: Math.floor(messages.length / 2),
              color: 'purple'
            },
            {
              icon: CheckCircle,
              label: 'Status',
              value: 'Complete',
              color: 'green'
            }
          ].map((stat, idx) => {
            const Icon = stat.icon;
            return (
              <div key={idx} className="glass-panel p-6" data-testid={`stat-${idx}`}>
                <div className="flex items-center gap-4">
                  <div className={`p-3 rounded-xl bg-${stat.color}-500/10`}>
                    <Icon className={`w-6 h-6 text-${stat.color}-400`} />
                  </div>
                  <div>
                    <div className="text-2xl font-bold">{stat.value}</div>
                    <div className="text-slate-400 text-sm">{stat.label}</div>
                  </div>
                </div>
              </div>
            );
          })}
        </motion.div>

        {/* Conversation History */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.6 }}
          className="glass-panel p-8"
        >
          <h2 className="text-2xl font-semibold mb-6">Conversation History</h2>
          <div className="space-y-4" data-testid="conversation-history">
            {messages.map((msg, idx) => (
              <div
                key={idx}
                className={`p-4 rounded-xl ${
                  msg.role === 'user'
                    ? 'bg-cyan-500/10 border border-cyan-400/20'
                    : 'bg-purple-500/10 border border-purple-400/20'
                }`}
              >
                <div className="text-sm font-semibold mb-2 opacity-60">
                  {msg.role === 'user' ? 'User' : 'AI Agent'}
                </div>
                <div className="leading-relaxed">{msg.content}</div>
              </div>
            ))}
          </div>
        </motion.div>
      </div>
    </div>
  );
};

export default ResultsDashboard;