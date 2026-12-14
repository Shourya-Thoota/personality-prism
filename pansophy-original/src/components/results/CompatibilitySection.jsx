import React from 'react';
import { motion } from "framer-motion";
import { Heart } from "lucide-react";
import { personalityTypes } from "../test/personalityData";
import { Link } from "react-router-dom";
import { createPageUrl } from "@/utils";

const TypeBadge = ({ typeCode, size = "normal" }) => {
  const sizeClasses = size === "small" ? "h-11 w-11 text-xs md:h-10 md:w-10" : "w-12 h-12 text-sm";

  return (
    <Link to={createPageUrl(`TypeDetail?type=${typeCode}`)} data-card-link>
      <motion.div
        whileHover={{ scale: 1.1 }}
        className={`${sizeClasses} rounded-xl flex items-center justify-center text-cream font-bold cursor-pointer bg-terracotta shadow-md transition-shadow hover:shadow-lg`}
      >
        {typeCode}
      </motion.div>
    </Link>
  );
};

export default function CompatibilitySection({ personalityType }) {
  const type = personalityTypes[personalityType];
  const profilesToExplore = [...new Set([
    ...(type.compatibility?.best || []),
    ...(type.compatibility?.good || []),
    ...(type.compatibility?.challenging || []),
  ])].slice(0, 8);

  return (
    <motion.div
      className="rounded-[1.75rem] border border-border bg-card p-5 md:rounded-2xl md:p-8"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.7 }}
    >
      <div className="flex items-center gap-3 mb-6">
        <div className="w-12 h-12 rounded-xl flex items-center justify-center bg-terracotta/10">
          <Heart className="w-6 h-6 text-terracotta" />
        </div>
        <div>
          <h3 className="font-heading text-xl font-semibold text-espresso">Explore Other Communication Styles</h3>
          <p className="text-sm text-espresso/70 md:text-espresso/50">Preference codes do not predict relationship compatibility</p>
        </div>
      </div>

      <div className="flex flex-wrap gap-3">
        {profilesToExplore.map((profile) => (
          <TypeBadge key={profile} typeCode={profile} size="small" />
        ))}
      </div>

      <motion.p
        className="mt-6 text-center text-sm text-espresso/70 md:text-espresso/50"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.9 }}
      >
        Use these links to compare communication preferences—not to rank, approve, or reject a relationship.
      </motion.p>
    </motion.div>
  );
}
