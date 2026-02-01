import React from 'react';
import { motion } from 'framer-motion';
import { Brain, Wrench, Eye, CheckCircle } from 'lucide-react';

const ReasoningTimeline = ({ steps }) => {
  if (!steps || steps.length === 0) {
    return (
      <div className="text-slate-500 text-center py-8">
        No reasoning steps yet. Start analyzing!
      </div>
    );
  }

  const getIcon = (type) => {
    switch (type) {
      case 'thought':
        return Brain;
      case 'action':
        return Wrench;
      case 'observation':
        return Eye;
      case 'final_answer':
        return CheckCircle;
      default:
        return Brain;
    }
  };

  const getColor = (type) => {
    switch (type) {
      case 'thought':
        return 'cyan';
      case 'action':
        return 'purple';
      case 'observation':
        return 'blue';
      case 'final_answer':
        return 'green';
      default:
        return 'cyan';
    }
  };

  return (
    <div className="tool-timeline" data-testid="reasoning-timeline">
      {steps.map((step, idx) => {
        const Icon = getIcon(step.type);
        const color = getColor(step.type);

        return (
          <motion.div
            key={idx}
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: idx * 0.1 }}
            className="tool-step"
            data-testid={`step-${idx}`}
          >
            <div className="glass-panel p-4">
              <div className="flex items-center gap-2 mb-2">
                <Icon className={`w-4 h-4 text-${color}-400`} />
                <span className="text-sm font-semibold capitalize">
                  {step.type.replace('_', ' ')}
                </span>
              </div>

              {step.thought && (
                <div className="text-sm text-slate-300 mb-2">
                  <strong>Thought:</strong> {step.thought}
                </div>
              )}

              {step.tool && (
                <div className="text-sm text-slate-300 mb-2">
                  <strong>Tool:</strong> {step.tool}
                </div>
              )}

              {step.input && (
                <div className="text-xs text-slate-400 font-mono bg-slate-800/50 p-2 rounded mb-2">
                  {JSON.stringify(step.input, null, 2)}
                </div>
              )}

              {step.content && (
                <div className="text-sm text-slate-300">
                  {step.content}
                </div>
              )}

              <div className="text-xs text-slate-500 mt-2">
                {new Date(step.timestamp).toLocaleTimeString()}
              </div>
            </div>
          </motion.div>
        );
      })}
    </div>
  );
};

export default ReasoningTimeline;