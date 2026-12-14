import { jsPDF } from 'jspdf';

export const PDF_COLORS = {
  espresso: [48, 34, 27],
  terracotta: [192, 87, 59],
  cream: [250, 246, 239],
  paper: [255, 255, 255],
  sage: [127, 139, 106],
  gold: [201, 162, 75],
  muted: [109, 99, 92],
  line: [226, 218, 207],
  soft: [246, 241, 233],
};

const clamp = (value) => Math.max(0, Math.min(100, Number(value) || 0));

const tint = (color, amount = 0.86) => color.map((channel) => Math.round(channel + (255 - channel) * amount));

export function createReportKit({ title, subtitle, accent = PDF_COLORS.terracotta }) {
  const pdf = new jsPDF({ unit: 'mm', format: 'a4', orientation: 'portrait' });
  const pageWidth = pdf.internal.pageSize.getWidth();
  const pageHeight = pdf.internal.pageSize.getHeight();
  const margin = 18;
  const contentWidth = pageWidth - margin * 2;
  const footerY = pageHeight - 12;
  let y = 0;

  const setFill = (color) => pdf.setFillColor(color[0], color[1], color[2]);
  const setDraw = (color) => pdf.setDrawColor(color[0], color[1], color[2]);

  const setText = (size, style = 'normal', color = PDF_COLORS.espresso) => {
    pdf.setFont('helvetica', style);
    pdf.setFontSize(size);
    pdf.setTextColor(color[0], color[1], color[2]);
  };

  const drawHeader = (continuation = false) => {
    setFill(PDF_COLORS.cream);
    pdf.rect(0, 0, pageWidth, pageHeight, 'F');
    setFill(accent);
    pdf.rect(0, 0, pageWidth, continuation ? 7 : 52, 'F');

    if (continuation) {
      setText(8, 'bold', PDF_COLORS.muted);
      pdf.text('PERSONALITY', margin, 17);
      setText(8, 'normal', PDF_COLORS.muted);
      pdf.text(title, pageWidth - margin, 17, { align: 'right' });
      setDraw(PDF_COLORS.line);
      pdf.line(margin, 21, pageWidth - margin, 21);
      y = 30;
      return;
    }

    setText(8, 'bold', PDF_COLORS.paper);
    pdf.text('PERSONALITY', margin, 12);
    setText(7.5, 'normal', PDF_COLORS.paper);
    pdf.text(
      new Date().toLocaleDateString(undefined, { year: 'numeric', month: 'long', day: 'numeric' }),
      pageWidth - margin,
      12,
      { align: 'right' },
    );
    setText(24, 'bold', PDF_COLORS.paper);
    pdf.text(title, margin, 31);
    setText(10, 'normal', PDF_COLORS.paper);
    const subtitleLines = pdf.splitTextToSize(subtitle || 'Personal assessment report', contentWidth - 4);
    pdf.text(subtitleLines.slice(0, 2), margin, 40);
    y = 64;
  };

  const ensureSpace = (height) => {
    if (y + height <= footerY - 5) return false;
    pdf.addPage();
    drawHeader(true);
    return true;
  };

  const section = (heading, eyebrow) => {
    ensureSpace(20);
    if (eyebrow) {
      setText(7, 'bold', accent);
      pdf.text(String(eyebrow).toUpperCase(), margin, y);
      y += 5;
    }
    setText(15, 'bold', PDF_COLORS.espresso);
    pdf.text(heading, margin, y);
    y += 4;
    setDraw(accent);
    pdf.setLineWidth(0.8);
    pdf.line(margin, y, margin + 15, y);
    setDraw(PDF_COLORS.line);
    pdf.setLineWidth(0.2);
    pdf.line(margin + 18, y, pageWidth - margin, y);
    y += 9;
  };

  const paragraph = (text, { size = 9.5, color = PDF_COLORS.muted, gap = 6 } = {}) => {
    if (!text) return;
    setText(size, 'normal', color);
    const lines = pdf.splitTextToSize(String(text), contentWidth);
    const lineHeight = size * 0.46;
    lines.forEach((line) => {
      ensureSpace(lineHeight + 2);
      pdf.text(line, margin, y);
      y += lineHeight;
    });
    y += gap;
  };

  const callout = (label, value, description) => {
    const descriptionLines = description ? pdf.splitTextToSize(String(description), contentWidth - 16) : [];
    const height = 23 + descriptionLines.length * 4.2;
    ensureSpace(height + 5);
    setFill(tint(accent, 0.91));
    setDraw(tint(accent, 0.68));
    pdf.roundedRect(margin, y, contentWidth, height, 4, 4, 'FD');
    setText(7, 'bold', accent);
    pdf.text(String(label).toUpperCase(), margin + 8, y + 8);
    setText(17, 'bold', PDF_COLORS.espresso);
    pdf.text(String(value), margin + 8, y + 16);
    if (descriptionLines.length) {
      setText(8.5, 'normal', PDF_COLORS.muted);
      pdf.text(descriptionLines, margin + 8, y + 23);
    }
    y += height + 8;
  };

  const pairBar = ({ leftLabel, rightLabel, leftValue, rightValue }) => {
    ensureSpace(21);
    const left = clamp(leftValue);
    const right = clamp(rightValue);
    const total = left + right || 100;
    const leftShare = (left / total) * 100;
    const barY = y + 8;

    setText(9, left >= right ? 'bold' : 'normal', left >= right ? accent : PDF_COLORS.muted);
    pdf.text(`${leftLabel}  ${Math.round(left)}%`, margin, y);
    setText(9, right > left ? 'bold' : 'normal', right > left ? accent : PDF_COLORS.muted);
    pdf.text(`${Math.round(right)}%  ${rightLabel}`, pageWidth - margin, y, { align: 'right' });

    setFill(PDF_COLORS.line);
    pdf.roundedRect(margin, barY, contentWidth, 5, 2.5, 2.5, 'F');
    if (leftShare > 0) {
      setFill(accent);
      pdf.roundedRect(margin, barY, Math.max(2, contentWidth * leftShare / 100), 5, 2.5, 2.5, 'F');
    }
    y += 20;
  };

  const scaleBar = ({ label, value, helper }) => {
    ensureSpace(helper ? 20 : 16);
    const percentage = clamp(value);
    setText(9.2, 'bold', PDF_COLORS.espresso);
    pdf.text(String(label), margin, y);
    setText(9.2, 'bold', accent);
    pdf.text(`${Math.round(percentage)}%`, pageWidth - margin, y, { align: 'right' });
    y += 4;
    setFill(PDF_COLORS.line);
    pdf.roundedRect(margin, y, contentWidth, 5, 2.5, 2.5, 'F');
    if (percentage > 0) {
      setFill(accent);
      pdf.roundedRect(margin, y, Math.max(2, contentWidth * percentage / 100), 5, 2.5, 2.5, 'F');
    }
    y += 8;
    if (helper) {
      setText(7.8, 'normal', PDF_COLORS.muted);
      pdf.text(String(helper), margin, y);
      y += 6;
    } else {
      y += 3;
    }
  };

  const bulletList = (items = []) => {
    items.filter(Boolean).forEach((item) => {
      setText(9.2, 'normal', PDF_COLORS.muted);
      const lines = pdf.splitTextToSize(String(item), contentWidth - 10);
      ensureSpace(lines.length * 4.5 + 5);
      setFill(accent);
      pdf.circle(margin + 2, y - 1.2, 1.2, 'F');
      pdf.text(lines, margin + 7, y);
      y += lines.length * 4.5 + 4;
    });
    y += 2;
  };

  const note = (text) => {
    const lines = pdf.splitTextToSize(String(text), contentWidth - 14);
    const height = 13 + lines.length * 4;
    ensureSpace(height + 4);
    setFill(PDF_COLORS.soft);
    setDraw(PDF_COLORS.line);
    pdf.roundedRect(margin, y, contentWidth, height, 3, 3, 'FD');
    setText(7, 'bold', PDF_COLORS.muted);
    pdf.text('HOW TO USE THIS REPORT', margin + 7, y + 7);
    setText(8.2, 'normal', PDF_COLORS.muted);
    pdf.text(lines, margin + 7, y + 13);
    y += height + 7;
  };

  const finalize = (filename) => {
    const pages = pdf.getNumberOfPages();
    for (let page = 1; page <= pages; page += 1) {
      pdf.setPage(page);
      setDraw(PDF_COLORS.line);
      pdf.line(margin, footerY - 3, pageWidth - margin, footerY - 3);
      setText(7.2, 'normal', PDF_COLORS.muted);
      pdf.text('Personality  |  Educational self-reflection', margin, footerY + 2);
      pdf.text(`${page} / ${pages}`, pageWidth - margin, footerY + 2, { align: 'right' });
    }
    pdf.save(filename);
  };

  drawHeader(false);

  return { pdf, section, paragraph, callout, pairBar, scaleBar, bulletList, note, finalize };
}
