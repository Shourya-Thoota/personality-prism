import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import GenericScaleResults from '@/components/results/GenericScaleResults';
import { readStoredScaleResult } from '@/utils/resultStorage';

const scaleNames = {
  Hs: "Body Awareness", D: "Mood & Enjoyment", Hy: "Social Presentation",
  Pd: "Independence & Convention", Mf: "Interest Breadth", Pa: "Interpersonal Vigilance",
  Pt: "Worry & Self-Doubt", Sc: "Unconventional Thinking", Ma: "Energy & Pace", Si: "Social Energy Preference"
};

export default function MmpiResults() {
  const navigate = useNavigate();
  const [results, setResults] = useState(null);

  useEffect(() => {
    const stored = readStoredScaleResult('mmpi_results', Object.keys(scaleNames));
    if (stored) setResults(stored);
    else navigate('/MmpiTest');
  }, [navigate]);

  if (!results) return <div className="min-h-screen flex items-center justify-center"><div className="w-10 h-10 border-4 border-terracotta border-t-transparent rounded-full animate-spin" /></div>;

  const sorted = Object.entries(results.percentages).sort((a,b)=>b[1]-a[1]);
  const insights = [
    `Wellbeing Self-Reflection is an independent, non-clinical educational reflection by Personality Prism. It is not the MMPI or the Minnesota Multiphasic Personality Inventory, and Personality Prism is not affiliated with or authorized by the University of Minnesota Press. Results are for personal reflection only and are not a clinical diagnosis or psychological screen.`,
    `Not a crisis or medical service. If you have concerns about your mental health, please contact a qualified professional or, in an emergency, local emergency services.`,
    `Your most elevated scale is ${scaleNames[sorted[0][0]]} (${sorted[0][1]}%), which may reflect patterns worth exploring.`,
    `A higher or lower score is not automatically better. Compare each prompt with your context rather than treating it as a health judgment.`,
    `Look at patterns across several areas as questions for reflection; no single score establishes a condition or explains its cause.`,
  ];

  return (
    <GenericScaleResults
      title="Wellbeing Self-Reflection"
      subtitle="Independent Educational Reflection"
      accentColor="emerald"
      scores={results.scores}
      percentages={results.percentages}
      scaleNames={scaleNames}
      description="An independent educational inventory reflecting your answers across 10 wellbeing areas for personal reflection. Personality Prism is not affiliated with the MMPI or any proprietary instrument; this is not a clinical screen or diagnosis."
      storageKey="mmpi_results"
      testPage="MmpiTest"
      insights={insights}
    />
  );
}
