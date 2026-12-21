import { personalityTypes } from '../test/personalityData';
import { createReportKit, PDF_COLORS } from './pdfReportKit';

const PREFERENCE_PAIRS = [
  ['Extraversion', 'Introversion', 'extraversion', 'introversion'],
  ['Intuition', 'Sensing', 'intuition', 'sensing'],
  ['Thinking', 'Feeling', 'thinking', 'feeling'],
  ['Judging', 'Perceiving', 'judging', 'perceiving'],
];

function preferenceStrength(left, right) {
  const difference = Math.abs(Number(left || 0) - Number(right || 0));
  if (difference < 8) return 'Balanced preference';
  if (difference < 20) return 'Moderate preference';
  return 'Clear preference';
}

export const generateResultsPDF = (results) => {
  const personalityType = results?.personalityType || results?.personality_type;
  const variant = results?.variant;
  const scores = results?.scores || {};
  const type = personalityTypes[personalityType];

  if (!type || !personalityType) {
    throw new Error('A complete Four Preferences Profile result is required to create the report.');
  }

  const resultCode = `${personalityType}${variant ? `-${variant}` : ''}`;
  const report = createReportKit({
    title: 'Four Preferences Profile Report',
    subtitle: 'A clear summary of your four preference pairs and personal reflection profile.',
    accent: PDF_COLORS.terracotta,
  });

  report.callout('Your profile', resultCode, `${type.name} — ${type.tagline}`);

  report.section('Profile overview', 'At a glance');
  report.paragraph(type.description, { size: 10 });

  report.section('Your preference pairs', 'Score profile');
  PREFERENCE_PAIRS.forEach(([leftLabel, rightLabel, leftKey, rightKey]) => {
    report.pairBar({
      leftLabel,
      rightLabel,
      leftValue: scores[leftKey],
      rightValue: scores[rightKey],
    });
    report.paragraph(preferenceStrength(scores[leftKey], scores[rightKey]), { size: 7.8, gap: 3 });
  });

  report.section('Strengths to build on', 'Reflection');
  report.bulletList(type.strengths || []);

  report.section('Growth edges to watch', 'Reflection');
  report.bulletList(type.weaknesses || []);

  if (type.careers?.length) {
    report.section('Work environments to explore', 'Ideas, not prescriptions');
    report.paragraph('These examples are prompts for exploration. Interests, skills, values, opportunity, and experience matter more than a four-letter profile.');
    report.bulletList(type.careers.slice(0, 10));
  }

  report.note('Treat this result as one lens, not a diagnosis or fixed identity. Personality can look different across situations and over time. Revisit the scores that feel useful and ignore what does not fit your lived experience.');
  report.finalize(`personalityprism-${resultCode.toLowerCase()}-report.pdf`);
};