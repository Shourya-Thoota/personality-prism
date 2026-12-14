import React from 'react';
import { motion } from "framer-motion";
import { Link } from "react-router-dom";
import { createPageUrl } from "@/utils";
import { personalityTypes } from "../test/personalityData";
import { profileDetailUrl } from "@/utils/profileLookup";
import { ArrowRight, Sparkles } from "lucide-react";

// Just show 8 representative types — 2 per group
const FEATURED_TYPES = ['INTJ', 'ENTP', 'INFJ', 'ENFP', 'ISTJ', 'ESFJ', 'ISTP', 'ESTP'];

export default function PersonalityPreview() {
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
          <p className="text-xs font-bold tracking-[0.2em] uppercase text-violet-500 mb-3">Four Preferences Profile</p>
          <h2 className="text-3xl sm:text-4xl font-bold text-gray-900 mb-3">16 Self-Reflection Profiles</h2>
          <p className="text-gray-500 max-w-lg mx-auto">Each type has unique strengths, challenges, and ways of engaging with the world. Which one are you?</p>
        </motion.div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-10">
          {FEATURED_TYPES.map((code, i) => {
            const data = personalityTypes[code];
            return (
              <motion.div
                key={code}
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.35, delay: i * 0.05 }}
                viewport={{ once: true }}
              >
                <Link to={profileDetailUrl(code)} data-card-link>
                  <div className="group bg-white border border-gray-100 hover:border-transparent hover:shadow-lg rounded-2xl p-5 text-center transition-all duration-200">
                    <div
                      className="w-12 h-12 rounded-xl mx-auto mb-3 flex items-center justify-center text-white shadow-sm group-hover:scale-105 transition-transform"
                      style={{ background: `linear-gradient(135deg, ${data.color}, ${data.color}cc)` }}
                    >
                      <Sparkles className="w-5 h-5" />
                    </div>
                    <p className="text-sm font-bold text-gray-900">{data.name}</p>
                    <p className="text-xs text-gray-400 mt-0.5 line-clamp-1">{data.tagline.split('—')[0].trim()}</p>
                  </div>
                </Link>
              </motion.div>
            );
          })}
        </div>

        <div className="text-center">
          <Link to={createPageUrl('Types')} className="inline-flex items-center gap-2 text-sm font-semibold text-violet-600 hover:text-violet-700 transition-colors">
            See all 16 types <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </div>
    </section>
  );
}