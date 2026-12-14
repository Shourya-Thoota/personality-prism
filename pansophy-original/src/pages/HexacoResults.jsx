import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import GenericScaleResults from '@/components/results/GenericScaleResults';
import { readStoredScaleResult } from '@/utils/resultStorage';

const scaleNames = {
  H: "Honesty-Humility", E: "Emotionality", X: "Extraversion",
  A: "Agreeableness", C: "Conscientiousness", O: "Openness to Experience"
};

export default function HexacoResults() {
  const navigate = useNavigate();
  const [results, setResults] = useState(null);

  useEffect(() => {
    const stored = readStoredScaleResult('hexaco_results', Object.keys(scaleNames));
    if (stored) setResults(stored);
    else navigate('/HexacoTest');
  }, [navigate]);

  if (!results) return <div className="min-h-screen flex items-center justify-center"><div className="w-10 h-10 border-4 border-terracotta border-t-transparent rounded-full animate-spin" /></div>;

  const insights = [
    `Your highest dimension is ${scaleNames[Object.entries(results.percentages).sort((a,b)=>b[1]-a[1])[0][0]]}, which shapes how you engage with the world.`,
    `The six-factor model uniquely includes Honesty-Humility (H=${results.percentages.H}%), associated with ethical behavior in work settings.`,
    `Your Emotionality score (${results.percentages.E}%) reflects how you process and express emotions and depend on social support.`,
    `Combining all six factors gives a comprehensive picture for educational self-reflection.`,
  ];

  return (
    <GenericScaleResults
      title="Six-Domain Trait Profile"
      subtitle="6-Factor Personality Model"
      accentColor="cyan"
      scores={results.scores}
      percentages={results.percentages}
      scaleNames={scaleNames}
      description="This six-factor view extends five familiar trait dimensions by adding Honesty-Humility. Use it as an educational reflection lens."
      storageKey="hexaco_results"
      testPage="HexacoTest"
      insights={insights}
    />
  );
}
