import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import GenericScaleResults from '@/components/results/GenericScaleResults';
import { readStoredScaleResult } from '@/utils/resultStorage';

const scaleNames = {
  A: "Warmth", B: "Reasoning", C: "Emotional Stability", E: "Dominance",
  F: "Liveliness", G: "Rule-Consciousness", H: "Social Boldness", I: "Sensitivity",
  L: "Vigilance", M: "Abstractedness", N: "Privateness", O: "Apprehensiveness",
  Q1: "Openness to Change", Q2: "Self-Reliance", Q3: "Perfectionism", Q4: "Tension"
};

export default function SixteenpfResults() {
  const navigate = useNavigate();
  const [results, setResults] = useState(null);

  useEffect(() => {
    const stored = readStoredScaleResult('sixteenpf_results', Object.keys(scaleNames));
    if (stored) setResults(stored);
    else navigate('/SixteenpfTest');
  }, [navigate]);

  if (!results) return <div className="min-h-screen flex items-center justify-center"><div className="w-10 h-10 border-4 border-terracotta border-t-transparent rounded-full animate-spin" /></div>;

  const sorted = Object.entries(results.percentages).sort((a,b)=>b[1]-a[1]);
  const insights = [
    `Your top factor is ${scaleNames[sorted[0][0]]} (${sorted[0][1]}%), which is the most prominent driver of your behavior and personality.`,
    `The 16-factor view offers more detail than a broad five-factor summary while remaining an educational reflection tool.`,
    `Considering related scales together can help you form questions for further self-reflection.`,
    `These results are not validated for clinical, employment, or other high-stakes decisions.`,
  ];

  return (
    <GenericScaleResults
      title="16-Factor Traits"
      subtitle="Detailed Educational Trait Profile"
      accentColor="violet"
      scores={results.scores}
      percentages={results.percentages}
      scaleNames={scaleNames}
      description="This educational profile summarizes your responses across 16 everyday trait scales for self-reflection."
      storageKey="sixteenpf_results"
      testPage="SixteenpfTest"
      insights={insights}
    />
  );
}
