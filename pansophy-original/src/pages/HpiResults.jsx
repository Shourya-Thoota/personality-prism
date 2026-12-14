import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import GenericScaleResults from '@/components/results/GenericScaleResults';
import { readStoredScaleResult } from '@/utils/resultStorage';

const scaleNames = {
  ADJ: "Adjustment", AMB: "Ambition", SOC: "Sociability",
  INT: "Interpersonal Sensitivity", PRU: "Prudence", INQ: "Inquisitiveness", LEA: "Learning Approach"
};

export default function HpiResults() {
  const navigate = useNavigate();
  const [results, setResults] = useState(null);

  useEffect(() => {
    const stored = readStoredScaleResult('hpi_results', Object.keys(scaleNames));
    if (stored) setResults(stored);
    else navigate('/HpiTest');
  }, [navigate]);

  if (!results) return <div className="min-h-screen flex items-center justify-center"><div className="w-10 h-10 border-4 border-terracotta border-t-transparent rounded-full animate-spin" /></div>;

  const sorted = Object.entries(results.percentages).sort((a,b)=>b[1]-a[1]);
  const insights = [
    `The Workplace Traits Profile is an independent educational reflection by Personality Prism. It is not the HPI or Hogan Personality Inventory, and Personality Prism is not affiliated with or authorized by Hogan Assessment Systems. These results are not validated for hiring, promotion, or employment decisions.`,
    `Your highest scale is ${scaleNames[sorted[0][0]]} (${sorted[0][1]}%), making it the strongest tendency in this response set.`,
    `The seven scales offer an educational lens on everyday workplace preferences.`,
    `Ambition (${results.percentages.AMB}%) and Prudence (${results.percentages.PRU}%) can be considered together when reflecting on pace and planning.`,
    `These results are not validated for hiring, ranking, promotion, or other employment decisions.`,
  ];

  return (
    <GenericScaleResults
      title="Workplace Traits Profile"
      subtitle="Seven Everyday Work Tendencies"
      accentColor="red"
      scores={results.scores}
      percentages={results.percentages}
      scaleNames={scaleNames}
      description="An independent educational inventory summarizing seven tendencies that may shape your everyday approach to work. Personality Prism is not affiliated with the HPI or Hogan Assessment Systems; results are not validated for hiring, promotion, or employment decisions."
      storageKey="hpi_results"
      testPage="HpiTest"
      insights={insights}
      dominantLabel={`Strongest: ${scaleNames[sorted[0][0]]} (${sorted[0][1]}%)`}
    />
  );
}
