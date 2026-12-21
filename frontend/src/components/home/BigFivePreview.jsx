import React from 'react';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import { ArrowRight } from 'lucide-react';

const traits = [
  { letter: 'O', name: 'Openness', description: 'Curiosity & imagination', color: '#059669' },
  { letter: 'C', name: 'Conscientiousness', description: 'Order & self-discipline', color: '#2563eb' },
  { letter: 'E', name: 'Extraversion', description: 'Energy & sociability', color: '#d97706' },
  { letter: 'A', name: 'Agreeableness', description: 'Compassion & cooperation', color: '#db2777' },
  { letter: 'N', name: 'Neuroticism', description: 'Emotional sensitivity', color: '#7c3aed' },
];

export default function BigFivePreview() {
  return (
    <section className="py-24 px-4 sm:px-6 lg:px-8 bg-white">
      <div className="max-w-5xl mx-auto">
        <motion.div
          className="text-center mb-14"
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          viewport={{ once: true }}
        >
          <p className="text-xs font-bold tracking-[0.2em] uppercase text-emerald-600 mb-3">Big Five · OCEAN Model</p>
          <h2 className="text-3xl sm:text-4xl font-bold text-gray-900 mb-3">The Science Standard</h2>
          <p className="text-gray-500 max-w-lg mx-auto">A widely studied trait model for reflecting on five broad dimensions of personality.</p>
        </motion.div>

        <div className="grid grid-cols-1 sm:grid-cols-5 gap-4 mb-10">
          {traits.map((t, i) => (
            <motion.div
              key={t.letter}
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.35, delay: i * 0.07 }}
              viewport={{ once: true }}
            >
              <div className="group bg-white border border-gray-100 hover:shadow-md rounded-2xl p-5 text-center transition-all duration-200 h-full">
                <div
                  className="w-12 h-12 rounded-xl mx-auto mb-3 flex items-center justify-center text-white text-lg font-black shadow-sm group-hover:scale-105 transition-transform"
                  style={{ background: `linear-gradient(135deg, ${t.color}, ${t.color}bb)` }}
                >
                  {t.letter}
                </div>
                <p className="text-sm font-bold text-gray-900">{t.name}</p>
                <p className="text-xs text-gray-400 mt-1 leading-snug">{t.description}</p>
              </div>
            </motion.div>
          ))}
        </div>

        <div className="text-center">
          <Link to={createPageUrl('BigFiveTypes')} className="inline-flex items-center gap-2 text-sm font-semibold text-emerald-600 hover:text-emerald-700 transition-colors">
            Learn about Big Five <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </div>
    </section>
  );
}
