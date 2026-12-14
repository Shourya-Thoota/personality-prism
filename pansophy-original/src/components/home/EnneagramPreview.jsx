import React from 'react';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import { ArrowRight } from 'lucide-react';

const types = [
  { number: 1, name: 'Reformer', color: '#ef4444' },
  { number: 2, name: 'Helper', color: '#ec4899' },
  { number: 3, name: 'Achiever', color: '#f97316' },
  { number: 4, name: 'Individualist', color: '#eab308' },
  { number: 5, name: 'Investigator', color: '#22c55e' },
  { number: 6, name: 'Loyalist', color: '#14b8a6' },
  { number: 7, name: 'Enthusiast', color: '#3b82f6' },
  { number: 8, name: 'Challenger', color: '#6366f1' },
  { number: 9, name: 'Peacemaker', color: '#8b5cf6' },
];

export default function EnneagramPreview() {
  return (
    <section className="py-24 px-4 sm:px-6 lg:px-8 bg-gray-50">
      <div className="max-w-5xl mx-auto">
        <motion.div
          className="text-center mb-14"
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          viewport={{ once: true }}
        >
          <p className="text-xs font-bold tracking-[0.2em] uppercase text-amber-500 mb-3">Enneagram System</p>
          <h2 className="text-3xl sm:text-4xl font-bold text-gray-900 mb-3">Nine Core Archetypes</h2>
          <p className="text-gray-500 max-w-lg mx-auto">The Enneagram maps your core motivations and fears — not just behavior, but why you behave the way you do.</p>
        </motion.div>

        <div className="grid grid-cols-3 sm:grid-cols-9 gap-3 mb-10">
          {types.map((t, i) => (
            <motion.div
              key={t.number}
              initial={{ opacity: 0, scale: 0.9 }}
              whileInView={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.3, delay: i * 0.04 }}
              viewport={{ once: true }}
            >
              <Link to={createPageUrl(`EnneagramTypeDetail?type=${t.number}`)} data-card-link>
                <div className="group flex flex-col items-center gap-2 p-3 rounded-2xl border border-gray-100 hover:border-gray-200 bg-white hover:shadow-md transition-all duration-200 text-center">
                  <div
                    className="w-10 h-10 rounded-xl flex items-center justify-center text-white font-bold text-base group-hover:scale-110 transition-transform shadow-sm"
                    style={{ background: `linear-gradient(135deg, ${t.color}, ${t.color}cc)` }}
                  >
                    {t.number}
                  </div>
                  <p className="text-xs font-semibold text-gray-700 leading-tight">{t.name}</p>
                </div>
              </Link>
            </motion.div>
          ))}
        </div>

        <div className="text-center">
          <Link to={createPageUrl('EnneagramTypes')} className="inline-flex items-center gap-2 text-sm font-semibold text-amber-600 hover:text-amber-700 transition-colors">
            Explore Enneagram types <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </div>
    </section>
  );
}
