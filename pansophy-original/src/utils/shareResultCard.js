// Shareable result card art for Personality Prism.
//
// Everything here is plain data + Canvas 2D drawing so the card layout can be
// unit tested without a browser. The React button and dialog live in
// components/results/ShareResultCard.jsx and call these helpers.

export const SHARE_CARD_WIDTH = 1080;
export const SHARE_CARD_HEIGHT = 1350;
export const SHARE_SITE_URL = 'https://personalityprism.org';
export const SHARE_SITE_LABEL = 'personalityprism.org';
export const SHARE_LOGO_PATH = '/pansophy-logo.png';

// Brand palette, taken from index.css (cream 251 246 237, espresso 58 46 39,
// terracotta 192 87 59) plus the gold and sage accents in tailwind.config.js.
export const CARD_COLORS = {
  cream: '#FBF6ED',
  espresso: '#3A2E27',
  terracotta: '#C0573B',
  gold: '#C9A24B',
  sage: '#7F8B6A',
  line: 'rgba(58, 46, 39, 0.14)',
  muted: 'rgba(58, 46, 39, 0.66)',
  soft: 'rgba(58, 46, 39, 0.06)',
};

export const TEXT_LIMITS = {
  framework: 40,
  typeName: 52,
  tagline: 64,
  description: 220,
  highlight: 64,
  dimensionLabel: 28,
};

function cleanText(value, limit) {
  const text = String(value ?? '').replace(/\s+/g, ' ').trim();
  if (!text) return '';
  return text.length > limit ? `${text.slice(0, limit - 1).trimEnd()}…` : text;
}

function clampPercent(value) {
  const number = Number(value);
  if (!Number.isFinite(number)) return 0;
  return Math.min(100, Math.max(0, Math.round(number)));
}

function slugify(value) {
  return String(value ?? '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

/** File name for the downloaded PNG, e.g. personality-prism-values-compass-stability-harbor.png */
export function shareFileName({ framework, typeName } = {}) {
  // The brand prefix is already in the name, so a framework of "Personality
  // Prism" must not repeat it: personality-prism-values-compass-<type>.png
  const body = [slugify(framework), slugify(typeName)]
    .filter(Boolean)
    .join('-')
    .replace(/^personality-prism-/, '');
  return `personality-prism-${body || 'result'}.png`;
}

/** The three strongest dimensions, highest first, as label/percent pairs. */
export function topDimensions(percentages, scaleNames, limit = 3) {
  if (!percentages || typeof percentages !== 'object') return [];
  const names = scaleNames && typeof scaleNames === 'object' ? scaleNames : {};
  return Object.entries(percentages)
    .filter(([, value]) => Number.isFinite(Number(value)))
    .map(([key, value]) => ({ key, label: cleanText(names[key] || key, TEXT_LIMITS.dimensionLabel), value: clampPercent(value) }))
    .sort((a, b) => b.value - a.value)
    .slice(0, Math.max(0, limit));
}

/**
 * Turn a stored assessment result into the text the card and the share sheet
 * use. Missing values fall back to neutral copy so a card never renders blank.
 */
export function buildShareCardModel({
  framework,
  typeName,
  tagline,
  description,
  highlights,
  percentages,
  scaleNames,
  url = SHARE_SITE_URL,
} = {}) {
  const frameworkName = cleanText(framework, TEXT_LIMITS.framework) || 'Personality Prism';
  const safeTypeName = cleanText(typeName, TEXT_LIMITS.typeName) || `Your ${frameworkName} result`;
  const safeTagline = cleanText(tagline, TEXT_LIMITS.tagline);
  const safeDescription = cleanText(description, TEXT_LIMITS.description);
  const safeHighlights = Array.isArray(highlights)
    ? highlights.map((item) => cleanText(item, TEXT_LIMITS.highlight)).filter(Boolean).slice(0, 3)
    : [];

  const shareTitle = `My ${frameworkName} result — ${safeTypeName}`;
  const shareText = `${shareTitle}${safeTagline ? `: ${safeTagline}` : ''}. Explore Personality Prism: ${url}`;

  return {
    frameworkName,
    typeName: safeTypeName,
    tagline: safeTagline,
    description: safeDescription,
    highlights: safeHighlights,
    dimensions: topDimensions(percentages, scaleNames),
    siteUrl: url,
    siteLabel: SHARE_SITE_LABEL,
    fileName: shareFileName({ framework: frameworkName, typeName: safeTypeName }),
    shareTitle,
    shareText,
  };
}

/**
 * Greedy word wrap for canvas text. The last line is trimmed with an ellipsis
 * when words remain, so text never spills outside the card.
 */
export function wrapCanvasText(ctx, text, maxWidth, maxLines = 3) {
  const words = String(text ?? '').trim().split(/\s+/).filter(Boolean);
  if (words.length === 0 || !ctx || typeof ctx.measureText !== 'function') return [];
  const limit = Math.max(1, maxLines);
  const lines = [];
  let index = 0;

  while (index < words.length && lines.length < limit) {
    let line = words[index];
    index += 1;
    while (index < words.length) {
      const candidate = `${line} ${words[index]}`;
      if (ctx.measureText(candidate).width > maxWidth) break;
      line = candidate;
      index += 1;
    }
    lines.push(line);
  }

  if (index < words.length && lines.length > 0) {
    let last = lines[lines.length - 1];
    while (last.length > 1 && ctx.measureText(`${last}…`).width > maxWidth) {
      last = last.slice(0, -1);
    }
    lines[lines.length - 1] = `${last.trimEnd()}…`;
  }

  return lines;
}

function roundedRect(ctx, x, y, width, height, radius) {
  const r = Math.min(radius, height / 2, width / 2);
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + width - r, y);
  ctx.quadraticCurveTo(x + width, y, x + width, y + r);
  ctx.lineTo(x + width, y + height - r);
  ctx.quadraticCurveTo(x + width, y + height, x + width - r, y + height);
  ctx.lineTo(x + r, y + height);
  ctx.quadraticCurveTo(x, y + height, x, y + height - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
  ctx.fill();
}

function setFont(ctx, weight, size, family = 'Georgia, "Times New Roman", serif') {
  ctx.font = `${weight} ${size}px ${family}`;
}

function drawLogo(ctx, logo, x, y, size) {
  if (logo) {
    ctx.drawImage(logo, x, y, size, size);
    return;
  }
  // Neutral placeholder: a terracotta disc with a cream "P", so a card still
  // looks deliberate when the logo image cannot load.
  ctx.fillStyle = CARD_COLORS.terracotta;
  roundedRect(ctx, x, y, size, size, size * 0.28);
  ctx.fillStyle = CARD_COLORS.cream;
  setFont(ctx, 'bold', Math.round(size * 0.56));
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('P', x + size / 2, y + size / 2);
  ctx.textAlign = 'left';
  ctx.textBaseline = 'alphabetic';
}

/**
 * Draw the full 1080x1350 card onto a 2D context. Returns true when drawing ran.
 * The caller owns the canvas and its export.
 */
export function drawShareCard(ctx, model, { width = SHARE_CARD_WIDTH, height = SHARE_CARD_HEIGHT, logo = null } = {}) {
  if (!ctx || !model) return false;
  const padding = Math.round(width * 0.074);
  const contentWidth = width - padding * 2;

  ctx.save();
  ctx.textAlign = 'left';
  ctx.textBaseline = 'alphabetic';
  ctx.fillStyle = CARD_COLORS.cream;
  ctx.fillRect(0, 0, width, height);
  ctx.fillStyle = CARD_COLORS.terracotta;
  ctx.fillRect(0, 0, width, Math.round(height * 0.013));

  // Header: logo and the brand name only. The name is centred on the logo mark
  // so no secondary "Assessments" line sits underneath it.
  const logoSize = Math.round(width * 0.085);
  const headerCenterY = padding + logoSize / 2;
  drawLogo(ctx, logo, padding, padding, logoSize);
  ctx.fillStyle = CARD_COLORS.espresso;
  setFont(ctx, '600', Math.round(width * 0.032));
  ctx.textBaseline = 'middle';
  ctx.fillText('Personality Prism', padding + logoSize + 26, headerCenterY);

  ctx.textAlign = 'right';
  ctx.fillStyle = CARD_COLORS.gold;
  setFont(ctx, '600', Math.round(width * 0.02), 'system-ui, sans-serif');
  ctx.fillText('RESEARCH BETA', width - padding, headerCenterY);
  ctx.textAlign = 'left';
  ctx.textBaseline = 'alphabetic';

  let y = padding + logoSize + Math.round(width * 0.075);
  ctx.fillStyle = CARD_COLORS.line;
  ctx.fillRect(padding, y - Math.round(width * 0.035), contentWidth, 2);

  // Framework name.
  ctx.fillStyle = CARD_COLORS.terracotta;
  setFont(ctx, 'bold', Math.round(width * 0.026), 'system-ui, sans-serif');
  ctx.fillText(model.frameworkName.toUpperCase(), padding, y + Math.round(width * 0.012));
  y += Math.round(width * 0.085);

  // Personality type name.
  ctx.fillStyle = CARD_COLORS.espresso;
  setFont(ctx, 'bold', Math.round(width * 0.075));
  const nameLines = wrapCanvasText(ctx, model.typeName, contentWidth, 2);
  for (const line of nameLines) {
    ctx.fillText(line, padding, y);
    y += Math.round(width * 0.082);
  }

  // Tagline.
  if (model.tagline) {
    y += Math.round(width * 0.008);
    ctx.fillStyle = CARD_COLORS.terracotta;
    setFont(ctx, '600', Math.round(width * 0.034));
    for (const line of wrapCanvasText(ctx, model.tagline, contentWidth, 2)) {
      ctx.fillText(line, padding, y);
      y += Math.round(width * 0.044);
    }
  }

  // Description.
  if (model.description) {
    y += Math.round(width * 0.022);
    ctx.fillStyle = CARD_COLORS.muted;
    setFont(ctx, '400', Math.round(width * 0.029), 'Georgia, "Times New Roman", serif');
    for (const line of wrapCanvasText(ctx, model.description, contentWidth, 5)) {
      ctx.fillText(line, padding, y);
      y += Math.round(width * 0.04);
    }
  }

  // Dimension bars follow the text with a clear gap, but never run past the
  // footer anchor, so short cards stay balanced and long ones stay safe.
  const footerHeight = Math.round(height * 0.15);
  const barRowHeight = Math.round(height * 0.062);
  const footerAnchoredTop = height - footerHeight - Math.round(height * 0.03) - barRowHeight * model.dimensions.length;
  const barTop = Math.min(footerAnchoredTop, y + Math.round(height * 0.06));
  let barY = barTop;
  ctx.fillStyle = CARD_COLORS.muted;
  setFont(ctx, 'bold', Math.round(width * 0.021), 'system-ui, sans-serif');
  ctx.fillText('TOP DIMENSIONS', padding, barY - Math.round(width * 0.026));

  for (const dimension of model.dimensions) {
    ctx.fillStyle = CARD_COLORS.muted;
    setFont(ctx, '500', Math.round(width * 0.026), 'system-ui, sans-serif');
    ctx.fillText(dimension.label, padding, barY + Math.round(width * 0.018));
    ctx.textAlign = 'right';
    ctx.fillStyle = CARD_COLORS.espresso;
    setFont(ctx, 'bold', Math.round(width * 0.026), 'system-ui, sans-serif');
    ctx.fillText(`${dimension.value}%`, width - padding, barY + Math.round(width * 0.018));
    ctx.textAlign = 'left';

    const trackY = barY + Math.round(width * 0.028);
    const trackHeight = Math.round(height * 0.009);
    ctx.fillStyle = CARD_COLORS.soft;
    roundedRect(ctx, padding, trackY, contentWidth, trackHeight, trackHeight / 2);
    if (dimension.value > 0) {
      ctx.fillStyle = CARD_COLORS.terracotta;
      roundedRect(ctx, padding, trackY, Math.max(trackHeight, (contentWidth * dimension.value) / 100), trackHeight, trackHeight / 2);
    }
    barY += barRowHeight;
  }

  // Footer watermark.
  const footerY = height - Math.round(height * 0.075);
  ctx.fillStyle = CARD_COLORS.line;
  ctx.fillRect(padding, height - footerHeight, contentWidth, 2);
  ctx.fillStyle = CARD_COLORS.espresso;
  setFont(ctx, '600', Math.round(width * 0.03));
  ctx.fillText(model.siteLabel, padding, footerY);
  ctx.textAlign = 'right';
  ctx.fillStyle = CARD_COLORS.muted;
  setFont(ctx, '400', Math.round(width * 0.021), 'system-ui, sans-serif');
  ctx.fillText('For self-reflection. Not a diagnosis.', width - padding, footerY);
  ctx.textAlign = 'left';
  ctx.restore();
  return true;
}

/** Create a canvas and draw the card on it. Returns null outside a browser. */
export function renderShareCard(model, {
  document: documentRef = globalThis.document,
  logo = null,
  width = SHARE_CARD_WIDTH,
  height = SHARE_CARD_HEIGHT,
} = {}) {
  const canvas = documentRef?.createElement?.('canvas');
  if (!canvas) return null;
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext?.('2d');
  if (!ctx) return null;
  drawShareCard(ctx, model, { width, height, logo });
  return canvas;
}

/**
 * Load the brand logo. Resolves null instead of rejecting, so a slow or broken
 * image never blocks the preview, download, or share.
 */
export function loadLogoImage(src = SHARE_LOGO_PATH, { ImageCtor = globalThis.Image, timeoutMs = 2500 } = {}) {
  return new Promise((resolve) => {
    if (typeof ImageCtor !== 'function') {
      resolve(null);
      return;
    }
    let settled = false;
    let timer = null;
    const finish = (value) => {
      if (settled) return;
      settled = true;
      if (timer) clearTimeout(timer);
      resolve(value);
    };
    if (typeof setTimeout === 'function') {
      timer = setTimeout(() => finish(null), timeoutMs);
      timer?.unref?.();
    }
    try {
      const image = new ImageCtor();
      image.onload = () => finish(image);
      image.onerror = () => finish(null);
      image.src = src;
    } catch {
      finish(null);
    }
  });
}

/** Turn a canvas into a PNG blob, with a data-URL fallback. */
export function canvasToBlob(canvas) {
  return new Promise((resolve) => {
    if (!canvas) {
      resolve(null);
      return;
    }
    if (typeof canvas.toBlob === 'function') {
      canvas.toBlob((blob) => resolve(blob || null), 'image/png');
      return;
    }
    try {
      const [meta, data] = String(canvas.toDataURL('image/png')).split(',');
      if (!data || !/base64/.test(meta || '') || typeof atob !== 'function') {
        resolve(null);
        return;
      }
      const binary = atob(data);
      const bytes = new Uint8Array(binary.length);
      for (let i = 0; i < binary.length; i += 1) bytes[i] = binary.charCodeAt(i);
      resolve(new Blob([bytes], { type: 'image/png' }));
    } catch {
      resolve(null);
    }
  });
}
