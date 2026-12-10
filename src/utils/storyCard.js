/**
 * Generates a high-resolution 1080x1920 Swiss-editorial PNG story poster
 * for any BREAK THE LOOP challenge using HTML5 Canvas.
 */

function wrapText(ctx, text, maxWidth) {
  const words = text.split(' ');
  const lines = [];
  let current = '';

  for (const word of words) {
    const test = current ? `${current} ${word}` : word;
    if (ctx.measureText(test).width > maxWidth && current) {
      lines.push(current);
      current = word;
    } else {
      current = test;
    }
  }
  if (current) lines.push(current);
  return lines;
}

export async function downloadStoryCard(activity, { completed = false, streak = 0 } = {}) {
  if (!activity) return false;

  if (document.fonts && document.fonts.ready) {
    await document.fonts.ready;
  }

  const width = 1080;
  const height = 1920;
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) return false;

  // Sync with active studio accent theme
  const rootStyles = getComputedStyle(document.documentElement);
  const accentHex = rootStyles.getPropertyValue('--accent').trim() || '#C8FF00';
  const accentRgbRaw = rootStyles.getPropertyValue('--accent-rgb').trim() || '200 255 0';
  const accentRgbComma = accentRgbRaw.split(/\s+/).join(', ');

  // 1. Obsidian Background
  ctx.fillStyle = '#08080A';
  ctx.fillRect(0, 0, width, height);

  // 2. Subtle Studio Accent Radial Glow
  const glow = ctx.createRadialGradient(width * 0.5, height * 0.36, 40, width * 0.5, height * 0.36, 760);
  glow.addColorStop(0, `rgba(${accentRgbComma}, 0.10)`);
  glow.addColorStop(0.55, `rgba(${accentRgbComma}, 0.02)`);
  glow.addColorStop(1, 'rgba(8, 8, 10, 0)');
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, width, height);

  // 3. Subtle Background Ghost Typography
  ctx.save();
  ctx.font = '700 180px "Space Grotesk", system-ui, sans-serif';
  ctx.fillStyle = 'rgba(244, 244, 240, 0.025)';
  ctx.fillText('BREAK', -30, 380);
  ctx.fillText('LOOP', 560, 1580);
  ctx.restore();

  const padX = 96;
  const contentW = width - padX * 2;

  // 4. Top Brand Header
  ctx.font = '700 32px "Space Grotesk", system-ui, sans-serif';
  ctx.fillStyle = '#F4F4F0';
  ctx.fillText('BREAK THE LOOP', padX, 145);
  const brandWidth = ctx.measureText('BREAK THE LOOP').width;
  ctx.fillStyle = accentHex;
  ctx.fillText('.', padX + brandWidth + 2, 145);

  // Date stamp top-right
  const dateLabel = new Date()
    .toLocaleDateString('en-US', { month: 'short', day: '2-digit', year: 'numeric' })
    .toUpperCase();
  ctx.font = '500 24px "JetBrains Mono", monospace';
  ctx.fillStyle = '#7A7A84';
  const dateW = ctx.measureText(dateLabel).width;
  ctx.fillText(dateLabel, width - padX - dateW, 143);

  // Top hairline
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.12)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(padX, 195);
  ctx.lineTo(width - padX, 195);
  ctx.stroke();

  // 5. Status Eyebrow
  ctx.fillStyle = accentHex;
  ctx.fillRect(padX, 340, 56, 3);
  ctx.font = '500 26px "JetBrains Mono", monospace';
  ctx.fillStyle = '#8A8A94';
  ctx.fillText(completed ? 'LOOP BROKEN' : "TODAY'S CHALLENGE", padX + 76, 350);

  // 6. Emergent Keywords
  const kwText = activity.keywords.join('  +  ');
  ctx.font = '500 26px "JetBrains Mono", monospace';
  ctx.fillStyle = accentHex;
  ctx.fillText(kwText, padX, 425);

  // 7. Editorial Headline
  ctx.font = '700 96px "Space Grotesk", system-ui, sans-serif';
  ctx.fillStyle = '#F4F4F0';
  const headlineLines = wrapText(ctx, `“${activity.headline}”`, contentW);
  let cursorY = 550;
  for (const line of headlineLines) {
    ctx.fillText(line, padX, cursorY);
    cursorY += 108;
  }

  // 8. Mission Body
  cursorY += 36;
  ctx.font = '500 22px "JetBrains Mono", monospace';
  ctx.fillStyle = '#5A5A64';
  ctx.fillText('YOUR MISSION', padX, cursorY);
  cursorY += 56;

  ctx.font = '300 44px "Inter", system-ui, sans-serif';
  ctx.fillStyle = 'rgba(244, 244, 240, 0.94)';
  const missionLines = wrapText(ctx, activity.mission, contentW);
  for (const line of missionLines) {
    ctx.fillText(line, padX, cursorY);
    cursorY += 64;
  }

  // 9. Why This Matters Quote Bar
  cursorY += 48;
  ctx.font = '400 30px "Inter", system-ui, sans-serif';
  const whyLines = wrapText(ctx, activity.whyItMatters, contentW - 44);
  const barHeight = whyLines.length * 44 + 48;

  ctx.fillStyle = `rgba(${accentRgbComma}, 0.55)`;
  ctx.fillRect(padX, cursorY - 22, 4, barHeight);

  ctx.font = '500 21px "JetBrains Mono", monospace';
  ctx.fillStyle = accentHex;
  ctx.fillText('WHY THIS MATTERS', padX + 32, cursorY + 4);

  let whyY = cursorY + 52;
  ctx.font = '400 30px "Inter", system-ui, sans-serif';
  ctx.fillStyle = '#8A8A94';
  for (const line of whyLines) {
    ctx.fillText(line, padX + 32, whyY);
    whyY += 44;
  }

  // 10. Bottom Metadata Strip
  const metaY = 1540;
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.12)';
  ctx.beginPath();
  ctx.moveTo(padX, metaY);
  ctx.lineTo(width - padX, metaY);
  ctx.stroke();

  const cols = [
    { label: 'EST. TIME', value: `${activity.estimatedMinutes} MIN` },
    { label: 'CATEGORY', value: activity.category.toUpperCase() },
    { label: 'DIFFICULTY', value: activity.difficulty.toUpperCase() },
  ];

  cols.forEach((col, i) => {
    const x = padX + i * (contentW / 3);
    ctx.font = '500 21px "JetBrains Mono", monospace';
    ctx.fillStyle = '#5A5A64';
    ctx.fillText(col.label, x, metaY + 54);

    ctx.font = '600 32px "JetBrains Mono", monospace';
    ctx.fillStyle = i === 2 ? accentHex : '#F4F4F0';
    ctx.fillText(col.value, x, metaY + 104);
  });

  ctx.strokeStyle = 'rgba(255, 255, 255, 0.12)';
  ctx.beginPath();
  ctx.moveTo(padX, metaY + 148);
  ctx.lineTo(width - padX, metaY + 148);
  ctx.stroke();

  // 11. Footer Signature
  ctx.font = '500 24px "JetBrains Mono", monospace';
  ctx.fillStyle = '#7A7A84';
  ctx.fillText('ONE DAY. ONE ACTION. A DIFFERENT YOU.', padX, 1790);

  if (streak > 0) {
    const streakLabel = `${streak}D STREAK`;
    ctx.fillStyle = accentHex;
    const sw = ctx.measureText(streakLabel).width;
    ctx.fillText(streakLabel, width - padX - sw, 1790);
  }

  const dataUrl = canvas.toDataURL('image/png');
  const link = document.createElement('a');
  const slug = activity.category.toLowerCase().replace(/\s+/g, '-');
  link.download = `break-the-loop-${slug}.png`;
  link.href = dataUrl;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);

  return true;
}
