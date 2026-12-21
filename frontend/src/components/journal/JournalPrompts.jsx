import React, { useState, useEffect } from 'react';
import { motion } from "framer-motion";
import { Sparkles, Loader2, RefreshCw } from "lucide-react";
import { api } from '@/lib/apiClient';
import { Button } from "@/components/ui/button";

export default function JournalPrompts({ onPromptSelect }) {
  const [prompts, setPrompts] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    generatePrompts();
  }, []);

  const generatePrompts = async () => {
    setLoading(true);
    try {
      const response = await api.post('/ai/journal-prompts', {});
      setPrompts(Array.isArray(response?.prompts) && response.prompts.length ? response.prompts : null);
    } catch (error) {
      console.error('Failed to generate prompts:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-terracotta/10 rounded-2xl p-6 mb-6 border border-terracotta/20"
      >
        <div className="flex items-center justify-center gap-3 text-terracotta">
          <Loader2 className="w-5 h-5 animate-spin" />
          <p className="font-medium">Generating personalized prompts...</p>
        </div>
      </motion.div>
    );
  }

  if (!prompts) return null;

  const categoryColors = {
    reflection: 'from-blue-500 to-blue-600',
    growth: 'from-emerald-500 to-emerald-600',
    insight: 'from-terracotta to-terracotta/80',
    challenge: 'from-orange-500 to-orange-600',
    gratitude: 'from-pink-500 to-pink-600',
    goal: 'from-indigo-500 to-indigo-600'
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="mb-6"
    >
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <Sparkles className="w-5 h-5 text-terracotta" />
          <h2 className="font-heading text-lg font-semibold text-espresso">Today's Journal Prompts</h2>
        </div>
        <Button
          onClick={generatePrompts}
          variant="ghost"
          size="sm"
          className="text-terracotta hover:text-terracotta/80"
        >
          <RefreshCw className="w-4 h-4 mr-2" />
          Refresh
        </Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {prompts.map((prompt, index) => (
          <motion.button
            key={index}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.1 }}
            onClick={() => onPromptSelect(prompt)}
            className="bg-card rounded-xl p-5 border border-border hover:border-terracotta/40 hover:shadow-lg transition-all text-left group"
          >
            <div className={`w-10 h-10 rounded-lg bg-gradient-to-br ${categoryColors[prompt.category]} flex items-center justify-center mb-3`}>
              <Sparkles className="w-5 h-5 text-white" />
            </div>
            <p className="text-gray-900 font-medium mb-2 group-hover:text-terracotta transition-colors">
              {prompt.text}
            </p>
            <span className="text-xs text-espresso/60 capitalize">{prompt.category}</span>
          </motion.button>
        ))}
      </div>
    </motion.div>
  );
}
