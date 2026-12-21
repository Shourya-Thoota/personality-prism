import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import GenericScaleResults from '@/components/results/GenericScaleResults';
import { readStoredScaleResult } from '@/utils/resultStorage';

const scaleNames = { D: "Dominance", I: "Influence", S: "Steadiness", C: "Conscientiousness" };

const styleDescriptions = {
  D: "You are a results-driven, decisive leader who takes charge and moves fast. You thrive on challenges, competition, and getting things done. Your direct communication style may occasionally come across as blunt.",
  I: "You are an enthusiastic, people-oriented communicator who inspires others. You build connections effortlessly and bring energy to every room. Focus on follow-through to maximize your impact.",
  S: "You are a steady, reliable, and supportive team player who values stability and harmony. You build deep trust over time. Embracing change more readily can unlock new opportunities for growth.",
  C: "You are analytical, precise, and quality-focused. You bring thoroughness and critical thinking to every situation. Balancing your high standards with decisiveness will accelerate your effectiveness.",
};

export default function DiscResults() {
  const navigate = useNavigate();
  const [results, setResults] = useState(null);

  useEffect(() => {
    const stored = readStoredScaleResult('disc_results', Object.keys(scaleNames));
    if (stored) setResults(stored);
    else navigate('/DiscTest');
  }, [navigate]);

  if (!results) return <div className="min-h-screen flex items-center justify-center"><div className="w-10 h-10 border-4 border-terracotta border-t-transparent rounded-full animate-spin" /></div>;

  const dominant = results.dominant_style || Object.entries(results.percentages).sort((a,b)=>b[1]-a[1])[0][0];
  const insights = [
    `Your dominant DISC style is ${scaleNames[dominant]} — ${styleDescriptions[dominant]}`,
    `Most people are a blend of styles. Your secondary style adds nuance to how you adapt in different situations.`,
    `The four communication styles are a practical lens for team dynamics and collaboration.`,
  ];

  return (
    <GenericScaleResults
      title="Four Communication Styles"
      subtitle="4 Behavioral Styles Assessment"
      accentColor="amber"
      scores={results.scores}
      percentages={results.percentages}
      scaleNames={scaleNames}
      description="This assessment measures four behavioral dimensions that define how you communicate, lead, and collaborate. Understanding your style unlocks more effective relationships and teamwork."
      storageKey="disc_results"
      testPage="DiscTest"
      insights={insights}
      dominantLabel={`${scaleNames[dominant]} style (${results.percentages[dominant]}%)`}
    />
  );
}
