import { createReportKit, PDF_COLORS } from './pdfReportKit';

const ACCENTS = {
  cyan: [63, 124, 133],
  violet: [108, 100, 139],
  red: [184, 75, 69],
  amber: [163, 110, 45],
  emerald: PDF_COLORS.sage,
};

function scoreBand(value) {
  const score = Number(value) || 0;
  if (score >= 65) return 'Higher expression in this result';
  if (score <= 35) return 'Lower expression in this result';
  return 'Middle range in this result';
}

export const generateScalesPDF = ({
  title,
  subtitle,
  description,
  percentages = {},
  scaleNames = {},
  insights = [],
  dominantLabel,
  accentColor = 'violet',
}) => {
  const accent = ACCENTS[accentColor] || PDF_COLORS.terracotta;
  const report = createReportKit({
    title: `${title} Report`,
    subtitle: subtitle || 'Personal assessment score profile',
    accent,
  });

  if (dominantLabel) {
    report.callout('Result summary', dominantLabel, 'Your clearest pattern in this assessment.');
  }

  if (description) {
    report.section('About this profile', 'Overview');
    report.paragraph(description, { size: 10 });
  }

  report.section('Your scale scores', 'Results');
  Object.entries(percentages)
    .filter(([, value]) => Number.isFinite(Number(value)))
    .sort((a, b) => Number(b[1]) - Number(a[1]))
    .forEach(([key, value]) => {
      report.scaleBar({
        label: scaleNames[key] || key,
        value,
        helper: scoreBand(value),
      });
    });

  if (insights?.length) {
    report.section('Reflection prompts', 'What to notice');
    report.bulletList(insights);
  }

  report.note('Scores describe how you answered this assessment today. They are educational, not clinical or diagnostic, and should not be used alone for hiring, treatment, or other high-stakes decisions.');
  report.finalize(`personalityprism-${String(title).replace(/[^a-z0-9]+/gi, '-').replace(/^-|-$/g, '').toLowerCase()}-report.pdf`);
};
