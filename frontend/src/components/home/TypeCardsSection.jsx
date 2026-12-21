import React from 'react';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import { ArrowRight, Brain, Star, BarChart2, Shield, Layers, TrendingUp, Users, FlaskConical } from 'lucide-react';
import { isMobileApp } from '@/utils/mobileApp';

const TESTS = [
  { id: 'mbti',       icon: Brain,       title: 'Four Preferences Profile',  subtitle: '16 Self-Reflection Profiles', color: '#7c3aed', bg: '#f5f3ff', page: 'MBTITest',      badge: 'Popular' },
  { id: 'enneagram',  icon: Star,        title: 'Nine Motivation Patterns',  subtitle: '9 Core Archetypes',           color: '#d97706', bg: '#fffbeb', page: 'EnneagramTest',  badge: 'Deep Insight' },
  { id: 'bigfive',    icon: BarChart2,   title: 'Big Five Trait Profile',    subtitle: 'Five Broad Traits',           color: '#059669', bg: '#f0fdf4', page: 'BigFiveTest',    badge: 'Trait View' },
  { id: 'hexaco',     icon: Shield,      title: 'Six-Domain Trait Profile',  subtitle: '6 Broad Factors',             color: '#0891b2', bg: '#f0f9ff', page: 'HexacoTest',     badge: 'Six Factors' },
  { id: 'disc',       icon: Users,       title: 'Four Communication Styles', subtitle: '4 Communication Lenses',      color: '#2563eb', bg: '#eff6ff', page: 'DiscTest',       badge: 'Team Dynamics' },
  { id: 'sixteenpf',  icon: Layers,      title: 'Detailed Trait Profile',     subtitle: '16 Trait Scales',             color: '#6d28d9', bg: '#f5f3ff', page: 'SixteenpfTest',  badge: 'Detailed' },
  { id: 'hpi',        icon: TrendingUp,  title: 'Workplace Traits Profile',   subtitle: 'Everyday Work Traits',        color: '#dc2626', bg: '#fef2f2', page: 'HpiTest',        badge: 'Work Style' },
  { id: 'wellbeing',  icon: FlaskConical,title: 'Wellbeing Self-Reflection', subtitle: 'Non-Clinical Check-In',       color: '#059669', bg: '#f0fdf4', page: 'MmpiTest',       badge: 'Reflection' },
];

function TestCard({ test, index }) {
  const Icon = test.icon;
  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      whileInView={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay: index * 0.06 }}
      viewport={{ once: true }}
      whileHover={{ y: -4, scale: 1.02 }}
    >
      <Link to={createPageUrl(test.page)} data-card-link>
        <div className="rounded-2xl overflow-hidden shadow-sm hover:shadow-lg transition-all duration-300 border border-white/80 cursor-pointer group">
          <div className="h-16 flex items-center justify-center gap-2" style={{ background: `linear-gradient(135deg, ${test.color}, ${test.color}cc)` }}>
            <Icon className="w-5 h-5 text-white/80" />
            <span className="text-white font-black text-lg tracking-wide">{test.title}</span>
          </div>
          <div className="px-3 py-3 text-center" style={{ background: test.bg }}>
            <p className="text-xs font-semibold text-gray-700 group-hover:text-gray-900 transition-colors">{test.subtitle}</p>
            <p className="text-[10px] font-bold mt-1 uppercase tracking-wide" style={{ color: test.color }}>{test.badge}</p>
          </div>
        </div>
      </Link>
    </motion.div>
  );
}

export default function TypeCardsSection() {
  const mobileApp = isMobileApp();

  return (
    <section className="py-16 px-4 sm:px-6 lg:px-8" style={{ background: '#fafafa' }}>
      <div className="max-w-5xl mx-auto">
        <motion.div
          className="text-center mb-10"
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          viewport={{ once: true }}
        >
          <p className="text-xs font-black tracking-[0.2em] uppercase text-violet-500 mb-2">8 FRAMEWORKS</p>
          <h2 className="text-2xl sm:text-3xl font-bold text-gray-900 mb-2">Choose Your Assessment</h2>
          <p className="text-gray-500 text-sm max-w-md mx-auto">Each framework reveals a different dimension of who you are. Explore one — or all of them.</p>
        </motion.div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {TESTS.map((test, i) => (
            <TestCard key={test.id} test={test} index={i} />
          ))}
        </div>

        <motion.div
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          transition={{ delay: 0.3 }}
          viewport={{ once: true }}
          className="text-center mt-8"
        >
          <Link to={createPageUrl('Test')} className="inline-flex items-center gap-2 text-sm font-semibold text-violet-600 hover:text-violet-700 transition-colors">
            {mobileApp ? 'View all assessments' : 'View all tests & unlock access'} <ArrowRight className="w-4 h-4" />
          </Link>
        </motion.div>
      </div>
    </section>
  );
}