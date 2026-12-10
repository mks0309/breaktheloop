/**
 * Generates a tactile Swiss-typography thermal receipt PNG (900x1500)
 * summarizing the user's BREAK THE LOOP record for sharing or archiving.
 */

const CATEGORIES_LIST = [
  'Physical',
  'Mental',
  'Social',
  'Creative',
  'Courage',
  'Discipline',
  'Exploration',
  'Learning',
];

function wrapLines(ctx, text, maxWidth) {
  const words = text.split(' ');
  const lines = [];
  let cur = '';
  for (const w of words) {
    const test = cur ? `${cur} ${w}` : w;
    if (ctx.measureText(test).width > maxWidth && cur) {
      lines.push(cur);
      cur = w;
    } else {
      cur = test;
    }
  }
  if (cur) lines.push(cur);
  return lines;
}

export async function downloadLoopReceipt({
  history = [],
  currentStreak = 0,
  longestStreak = 0,
  totalCompleted = 0,
}) {
  if (document.fonts && document.fonts.ready) {
    await document.fonts.ready;
  }

  const width = 900;
  const height = 1500;
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) return false;

  const rootStyles = getComputedStyle(document.documentElement);
  const accentHex = rootStyles.getPropertyValue('--accent').trim() || '#C8FF00';

  // Dark slate receipt background
  ctx.fillStyle = '#0A0A0D';
  ctx.fillRect(0, 0, width, height);

  // Subtle card frame
  const pad = 64;
  ctx.strokeStyle = 'rgba(255,255,255,0.12)';
  ctx.lineWidth = 2;
  ctx.strokeRect(pad, pad, width - pad * 2, height - pad * 2);

  const innerX = pad + 56;
  const innerW = width - innerX * 2;
  let y = pad + 88;

  // Header
  ctx.font = '700 34px "Space Grotesk", system-ui, sans-serif';
  ctx.fillStyle = '#F4F4F0';
  ctx.fillText('BREAK THE LOOP', innerX, y);
  const bw = ctx.measureText('BREAK THE LOOP').width;
  ctx.fillStyle = accentHex;
  ctx.fillText('.', innerX + bw + 2, y);

  ctx.font = '500 20px "JetBrains Mono", monospace';
  ctx.fillStyle = '#7A7A84';
  const receiptTag = 'LOOP RECEIPT';
  ctx.fillText(receiptTag, innerX + innerW - ctx.measureText(receiptTag).width, y - 4);

  y += 38;
  const stamp = new Date()
    .toLocaleString('en-US', { month: 'short', day: '2-digit', year: 'numeric' })
    .toUpperCase();
  ctx.font = '400 19px "JetBrains Mono", monospace';
  ctx.fillStyle = '#5A5A64';
  ctx.fillText(`ISSUED ${stamp}`, innerX, y);

  // Dashed divider
  const drawDashed = (lineY) => {
    ctx.save();
    ctx.setLineDash([6, 6]);
    ctx.strokeStyle = 'rgba(255,255,255,0.16)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(innerX, lineY);
    ctx.lineTo(innerX + innerW, lineY);
    ctx.stroke();
    ctx.restore();
  };

  y += 34;
  drawDashed(y);

  // Big Metrics Row
  y += 64;
  const stats = [
    { label: 'STREAK', value: `${currentStreak}D` },
    { label: 'LOOPS BROKEN', value: String(totalCompleted) },
    { label: 'BEST RUN', value: `${longestStreak}D` },
  ];

  stats.forEach((st, i) => {
    const x = innerX + i * (innerW / 3);
    ctx.font = '500 18px "JetBrains Mono", monospace';
    ctx.fillStyle = '#6A6A74';
    ctx.fillText(st.label, x, y);

    ctx.font = '700 56px "Space Grotesk", system-ui, sans-serif';
    ctx.fillStyle = i === 0 ? accentHex : '#F4F4F0';
    ctx.fillText(st.value, x, y + 66);
  });

  y += 110;
  drawDashed(y);

  // Category Breakdown
  y += 54;
  ctx.font = '500 19px "JetBrains Mono", monospace';
  ctx.fillStyle = '#8A8A94';
  ctx.fillText('DIMENSION SPECTRUM', innerX, y);
  y += 36;

  const counts = Object.fromEntries(CATEGORIES_LIST.map((c) => [c, 0]));
  for (const h of history) {
    if (counts[h.category] !== undefined) counts[h.category] += 1;
  }
  const maxC = Math.max(1, ...Object.values(counts));

  CATEGORIES_LIST.forEach((cat) => {
    const c = counts[cat];
    ctx.font = '500 20px "JetBrains Mono", monospace';
    ctx.fillStyle = c > 0 ? '#F4F4F0' : '#5A5A64';
    ctx.fillText(cat.toUpperCase(), innerX, y);

    // Bar track
    const barX = innerX + 210;
    const barW = innerW - 280;
    ctx.fillStyle = 'rgba(255,255,255,0.07)';
    ctx.fillRect(barX, y - 14, barW, 12);

    if (c > 0) {
      ctx.fillStyle = accentHex;
      ctx.fillRect(barX, y - 14, Math.max(12, (c / maxC) * barW), 12);
    }

    const numStr = String(c).padStart(2, '0');
    ctx.fillStyle = c > 0 ? accentHex : '#5A5A64';
    ctx.fillText(numStr, innerX + innerW - ctx.measureText(numStr).width, y);

    y += 42;
  });

  y += 16;
  drawDashed(y);

  // Latest Completed Action + Reflection
  y += 54;
  ctx.font = '500 19px "JetBrains Mono", monospace';
  ctx.fillStyle = '#8A8A94';
  ctx.fillText('LATEST BREAKTHROUGH', innerX, y);
  y += 44;

  const latest = history[0];
  if (latest) {
    ctx.font = '700 32px "Space Grotesk", system-ui, sans-serif';
    ctx.fillStyle = '#F4F4F0';
    const hLines = wrapLines(ctx, `“${latest.headline}”`, innerW).slice(0, 2);
    hLines.forEach((ln) => {
      ctx.fillText(ln, innerX, y);
      y += 42;
    });

    const reflectionText = latest.reflection
      ? `Note: “${latest.reflection}”`
      : latest.mission;
    ctx.font = '400 22px "Inter", system-ui, sans-serif';
    ctx.fillStyle = '#8A8A94';
    const mLines = wrapLines(ctx, reflectionText, innerW).slice(0, 3);
    y += 6;
    mLines.forEach((ln) => {
      ctx.fillText(ln, innerX, y);
      y += 32;
    });
  } else {
    ctx.font = '400 24px "Inter", system-ui, sans-serif';
    ctx.fillStyle = '#6A6A74';
    ctx.fillText('First loop waiting to be broken.', innerX, y);
  }

  // Minimalist Swiss Barcode Footer
  const barTop = height - pad - 145;
  drawDashed(barTop - 28);

  let bx = innerX;
  const seed = totalCompleted * 17 + currentStreak * 31 + 137;
  for (let i = 0; i < 48 && bx < innerX + innerW - 10; i += 1) {
    const w = ((seed + i * 29) % 4) * 2 + 2;
    const gap = ((seed + i * 13) % 3) * 3 + 4;
    ctx.fillStyle = i % 9 === 0 ? accentHex : 'rgba(244,244,240,0.65)';
    ctx.fillRect(bx, barTop, w, 46);
    bx += w + gap;
  }

  ctx.font = '500 18px "JetBrains Mono", monospace';
  ctx.fillStyle = '#7A7A84';
  ctx.fillText('ONE DAY. ONE ACTION. A DIFFERENT YOU.', innerX, barTop + 88);

  const link = document.createElement('a');
  link.download = `break-the-loop-receipt.png`;
  link.href = canvas.toDataURL('image/png');
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);

  return true;
}
