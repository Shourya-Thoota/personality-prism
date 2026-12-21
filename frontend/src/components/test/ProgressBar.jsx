import React from 'react';
import { motion } from "framer-motion";

export default function ProgressBar({ current, total, answeredCount }) {
  const percentage = (answeredCount / total) * 100;
  const questionsLeft = total - answeredCount;
  const estimatedTimeLeft = Math.ceil((questionsLeft * 10) / 60);

  return (
    <div className="mx-auto mb-8 hidden w-full max-w-3xl md:block">
      <div className="flex justify-between items-center mb-2">
        <div className="flex items-center gap-3">
          <span className="text-sm font-medium text-espresso/60">
            {answeredCount} of {total} answered
          </span>
          {questionsLeft > 0 && (
            <span className="text-xs px-2 py-1 rounded-full bg-terracotta/10 text-terracotta font-medium">
              ~{estimatedTimeLeft} min left
            </span>
          )}
        </div>
        <span className="text-sm font-bold text-terracotta">{Math.round(percentage)}%</span>
      </div>

      <div
        className="relative h-2 bg-border rounded-full overflow-hidden"
        role="progressbar"
        aria-label="Assessment completion"
        aria-valuemin={0}
        aria-valuemax={total}
        aria-valuenow={answeredCount}
        aria-valuetext={`${answeredCount} of ${total} questions answered`}
      >
        <motion.div
          className="absolute inset-y-0 left-0 bg-terracotta rounded-full"
          initial={{ width: 0 }}
          animate={{ width: `${percentage}%` }}
          transition={{ duration: 0.3, ease: "easeOut" }}
        />
      </div>

      <div className="relative mt-2">
        {[25, 50, 75, 100].map((milestone) => (
          <div
            key={milestone}
            className="absolute -top-1"
            style={{ left: `${milestone}%`, transform: 'translateX(-50%)' }}
          >
            <div
              className={`w-1.5 h-1.5 rounded-full transition-colors duration-300 ${
                percentage >= milestone ? 'bg-terracotta' : 'bg-border'
              }`}
            />
          </div>
        ))}
      </div>
    </div>
  );
}
