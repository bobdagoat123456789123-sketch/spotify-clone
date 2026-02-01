import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Activity, Brain, Scan, Stethoscope, ChevronRight } from 'lucide-react';
import { Button } from '@/components/ui/button';

const LandingPage = () => {
  const navigate = useNavigate();
  const [particles, setParticles] = useState([]);

  useEffect(() => {
    // Generate random particles
    const newParticles = Array.from({ length: 20 }, (_, i) => ({
      id: i,
      left: Math.random() * 100,
      top: Math.random() * 100,
      delay: Math.random() * 6
    }));
    setParticles(newParticles);
  }, []);

  return (
    <div className="min-h-screen relative overflow-hidden">
      {/* Floating particles */}
      {particles.map(p => (
        <div
          key={p.id}
          className="particle"
          style={{
            left: `${p.left}%`,
            top: `${p.top}%`,
            animationDelay: `${p.delay}s`
          }}
        />
      ))}

      {/* Hero Section */}
      <div className="relative z-10 container mx-auto px-6 pt-20 pb-32">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
          className="text-center max-w-5xl mx-auto"
        >
          {/* Logo/Icon */}
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ delay: 0.2, type: "spring", stiffness: 200 }}
            className="flex justify-center mb-8"
          >
            <div className="relative">
              <div className="absolute inset-0 bg-cyan-500 blur-3xl opacity-30 animate-pulse-glow" />
              <Activity className="w-20 h-20 text-cyan-400 relative" strokeWidth={1.5} />
            </div>
          </motion.div>

          {/* Heading */}
          <h1 className="text-5xl sm:text-6xl lg:text-7xl font-bold mb-6 neon-glow">
            Medical AI Agent
          </h1>
          <p className="text-xl sm:text-2xl text-slate-300 mb-4 font-light">
            Advanced Multimodal Chest X-Ray Analysis
          </p>
          <p className="text-lg text-slate-400 mb-12 max-w-3xl mx-auto">
            Powered by ReAct reasoning, multi-tool orchestration, and vision-language models.
            Supporting 8 Indian languages with voice assistance.
          </p>

          {/* CTA Button */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.5 }}
            data-testid="start-analysis-btn"
          >
            <Button
              onClick={() => navigate('/upload')}
              className="btn-medical text-lg px-8 py-6 group"
              size="lg"
              data-testid="start-btn"
            >
              Start Analysis
              <ChevronRight className="ml-2 w-5 h-5 group-hover:translate-x-1 transition-transform" />
            </Button>
          </motion.div>
        </motion.div>

        {/* Features Grid */}
        <motion.div
          initial={{ opacity: 0, y: 50 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.7, duration: 0.8 }}
          className="grid md:grid-cols-3 gap-8 mt-24 max-w-6xl mx-auto"
        >
          {[
            {
              icon: Brain,
              title: "ReAct Agent",
              description: "Multi-step reasoning with dynamic tool selection",
              color: "cyan"
            },
            {
              icon: Scan,
              title: "Multimodal Analysis",
              description: "Disease classification, segmentation, VQA, and report generation",
              color: "purple"
            },
            {
              icon: Stethoscope,
              title: "Voice + Multilingual",
              description: "Speech input/output in 8 Indian languages",
              color: "blue"
            }
          ].map((feature, idx) => {
            const Icon = feature.icon;
            return (
              <motion.div
                key={idx}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.9 + idx * 0.1 }}
                className="glass-panel p-8 hover:scale-105 transition-transform duration-300"
                data-testid={`feature-${idx}`}
              >
                <div className={`inline-block p-4 rounded-xl bg-${feature.color}-500/10 mb-4`}>
                  <Icon className={`w-8 h-8 text-${feature.color}-400`} />
                </div>
                <h3 className="text-xl font-semibold mb-3">{feature.title}</h3>
                <p className="text-slate-400 leading-relaxed">{feature.description}</p>
              </motion.div>
            );
          })}
        </motion.div>

        {/* Stats */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1.2 }}
          className="flex justify-center gap-16 mt-20 flex-wrap"
        >
          {[
            { label: "Pathologies", value: "18+" },
            { label: "Languages", value: "8" },
            { label: "AI Tools", value: "5+" }
          ].map((stat, idx) => (
            <div key={idx} className="text-center" data-testid={`stat-${idx}`}>
              <div className="text-4xl font-bold neon-glow mb-2">{stat.value}</div>
              <div className="text-slate-400">{stat.label}</div>
            </div>
          ))}
        </motion.div>
      </div>
    </div>
  );
};

export default LandingPage;