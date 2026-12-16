// dividerRenderer.js
// Draws one binder divider card on a canvas at 750 x 1050 (2.5 x 3.5 in at
// 300 dpi, standard card size). Six styles, two per theme:
//   pulp:   'pulpParchment' (the original dividers), 'pulpMagazine'
//   modern: 'modernSplit', 'modernTactical'
//   retro:  'retroHud', 'retroPanel'   (retro sci-fi)
//   space:  'spaceStarfield', 'spaceBriefing'   (space opera)
// A divider is { title, subtitle, color, icon } where icon is a key of DIVIDER_ICONS.

const DIV_W = 750, DIV_H = 1050;

function divIcon(ctx, key, cx, cy, size, fill) {
  const paths = (typeof DIVIDER_ICONS !== 'undefined' && DIVIDER_ICONS[key]) || [];
  ctx.save();
  ctx.translate(cx - size / 2, cy - size / 2);
  ctx.scale(size / 512, size / 512);
  ctx.fillStyle = fill;
  for (const d of paths) ctx.fill(new Path2D(d));
  ctx.restore();
}

function divFitText(ctx, text, maxW, size, font) {
  let s = size;
  do { ctx.font = font.replace('{s}', s); s -= 2; } while (ctx.measureText(text).width > maxW && s > 20);
  return s + 2;
}

function divSpaced(ctx, text, x, y, spacing) {
  // Letter-spaced text centred on x.
  const chars = [...text];
  const w = chars.reduce((a, c) => a + ctx.measureText(c).width, 0) + spacing * (chars.length - 1);
  let cx = x - w / 2;
  const align = ctx.textAlign; ctx.textAlign = 'center';
  for (const c of chars) { ctx.fillText(c, cx + ctx.measureText(c).width / 2, y); cx += ctx.measureText(c).width + spacing; }
  ctx.textAlign = align;
  return w;
}

// Every font and weight the styles use, so callers can wait for them before drawing.
const DIVIDER_FONTS = ['500 40px Inter', '600 40px Inter', '700 40px Inter', '800 40px Inter', '700 40px Oswald',
  '600 40px Oswald', '400 40px "Alfa Slab One"', '600 40px Rajdhani', '700 40px Rajdhani'];
function loadDividerFonts() { return Promise.all(DIVIDER_FONTS.map(f => document.fonts.load(f))); }

function divHexPath(ctx, cx, cy, r) {
  ctx.beginPath();
  for (let i = 0; i < 6; i++) {
    const a = Math.PI / 6 + i * Math.PI / 3;
    const x = cx + r * Math.cos(a), y = cy + r * Math.sin(a);
    i ? ctx.lineTo(x, y) : ctx.moveTo(x, y);
  }
  ctx.closePath();
}

function divCutRect(ctx, x, y, w, h, c) {
  ctx.beginPath();
  ctx.moveTo(x + c, y); ctx.lineTo(x + w - c, y); ctx.lineTo(x + w, y + c); ctx.lineTo(x + w, y + h - c);
  ctx.lineTo(x + w - c, y + h); ctx.lineTo(x + c, y + h); ctx.lineTo(x, y + h - c); ctx.lineTo(x, y + c); ctx.closePath();
}

function divMix(hex, other, t) {
  const p = (h) => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
  const a = p(hex), b = p(other);
  return '#' + a.map((v, i) => Math.round(v + (b[i] - v) * t).toString(16).padStart(2, '0')).join('');
}

const DIVIDER_STYLES = {
  pulpParchment(ctx, d) {
    const ink = '#2A1E14', cream = '#F3E4C4';
    ctx.fillStyle = '#EBD2A2'; ctx.fillRect(0, 0, DIV_W, DIV_H);
    const g = ctx.createRadialGradient(375, 420, 120, 375, 525, 720);
    g.addColorStop(0, 'rgba(255,248,230,0.55)'); g.addColorStop(1, 'rgba(150,100,40,0.18)');
    ctx.fillStyle = g; ctx.fillRect(0, 0, DIV_W, DIV_H);
    ctx.strokeStyle = ink; ctx.lineWidth = 4; ctx.strokeRect(30, 30, DIV_W - 60, DIV_H - 60);
    ctx.lineWidth = 2; ctx.strokeRect(44, 44, DIV_W - 88, DIV_H - 88);
    ctx.fillStyle = ink; ctx.textAlign = 'center'; ctx.textBaseline = 'alphabetic';
    ctx.font = '600 24px Inter'; const pw = divSpaced(ctx, 'PULP ALLEY', 375, 108, 6);
    ctx.fillRect(375 - pw / 2 - 100, 99, 80, 3); ctx.fillRect(375 + pw / 2 + 20, 99, 80, 3);
    divFitText(ctx, d.title.toUpperCase(), 600, 128, '700 {s}px Oswald');
    ctx.fillText(d.title.toUpperCase(), 375, 245);
    ctx.fillStyle = d.color; ctx.fillRect(330, 270, 90, 6);
    ctx.fillStyle = ink; ctx.font = '500 30px Inter'; ctx.fillText(d.subtitle, 375, 322);
    const cy = 580, R = 215;
    ctx.beginPath(); ctx.arc(375, cy, R + 12, 0, Math.PI * 2); ctx.fillStyle = ink; ctx.fill();
    ctx.beginPath(); ctx.arc(375, cy, R, 0, Math.PI * 2); ctx.fillStyle = d.color; ctx.fill();
    ctx.strokeStyle = 'rgba(243,228,196,0.55)'; ctx.lineWidth = 3;
    for (let i = 0; i < 60; i++) {
      const a = i * Math.PI / 30, r1 = R - 6, r2 = R - (i % 5 ? 18 : 28);
      ctx.beginPath(); ctx.moveTo(375 + r1 * Math.cos(a), cy + r1 * Math.sin(a)); ctx.lineTo(375 + r2 * Math.cos(a), cy + r2 * Math.sin(a)); ctx.stroke();
    }
    divIcon(ctx, d.icon, 375, cy, 270, cream);
    ctx.fillStyle = d.color; ctx.fillRect(0, 880, DIV_W, 100);
    ctx.fillStyle = cream; ctx.font = '600 24px Inter'; divSpaced(ctx, 'CARD DIVIDER', 375, 940, 7);
  },

  pulpMagazine(ctx, d) {
    const red = '#B3261E', ink = '#1B1410', paper = '#F6C431';
    ctx.fillStyle = paper; ctx.fillRect(0, 0, DIV_W, DIV_H);
    // Halftone dots in the corners
    ctx.fillStyle = 'rgba(180,90,10,0.28)';
    for (let y = 0; y < DIV_H; y += 22) for (let x = 0; x < DIV_W; x += 22) {
      const t = Math.max(0, 1 - Math.hypot(x - 760, y - 1060) / 520) + Math.max(0, 1 - Math.hypot(x + 10, y + 10) / 380);
      if (t > 0.02) { ctx.beginPath(); ctx.arc(x + (y / 22 % 2) * 11, y, 7 * Math.min(1, t), 0, Math.PI * 2); ctx.fill(); }
    }
    ctx.fillStyle = red; ctx.fillRect(0, 50, DIV_W, 230);
    ctx.fillStyle = ink; ctx.fillRect(0, 50, DIV_W, 10); ctx.fillRect(0, 270, DIV_W, 10);
    ctx.fillStyle = paper; ctx.textAlign = 'center'; ctx.font = '400 30px "Alfa Slab One"'; divSpaced(ctx, 'PULP ALLEY', 375, 112, 5);
    divFitText(ctx, d.title.toUpperCase(), 640, 110, '400 {s}px "Alfa Slab One"');
    ctx.fillStyle = ink; ctx.fillText(d.title.toUpperCase(), 379, 239);
    ctx.fillStyle = '#FFF4D6'; ctx.fillText(d.title.toUpperCase(), 375, 235);
    // Starburst with the icon
    const cx = 375, cy = 590, n = 18;
    ctx.beginPath();
    for (let i = 0; i < n * 2; i++) { const a = i * Math.PI / n - Math.PI / 2, r = i % 2 ? 205 : 255; ctx.lineTo(cx + r * Math.cos(a), cy + r * Math.sin(a)); }
    ctx.closePath(); ctx.fillStyle = ink; ctx.fill();
    ctx.beginPath(); ctx.arc(cx, cy, 190, 0, Math.PI * 2); ctx.fillStyle = d.color; ctx.fill();
    ctx.lineWidth = 6; ctx.strokeStyle = '#FFF4D6'; ctx.stroke();
    divIcon(ctx, d.icon, cx, cy, 250, '#FFF4D6');
    ctx.fillStyle = ink; ctx.fillRect(0, 900, DIV_W, 100);
    ctx.fillStyle = paper; ctx.font = '600 34px Oswald'; divSpaced(ctx, d.subtitle.toUpperCase(), 375, 963, 4);
  },

  modernSplit(ctx, d) {
    // Diagonal split: colour on top, concrete grey below, badge on the seam.
    ctx.fillStyle = '#D6D8DA'; ctx.fillRect(0, 0, DIV_W, DIV_H);
    ctx.fillStyle = 'rgba(0,0,0,0.04)';
    for (let i = 0; i < 900; i++) { const x = (i * 97) % DIV_W, y = (i * 211) % DIV_H; ctx.fillRect(x, y, 3, 3); }
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(DIV_W, 0); ctx.lineTo(DIV_W, 470); ctx.lineTo(0, 650); ctx.closePath();
    const g = ctx.createLinearGradient(0, 0, DIV_W, 600); g.addColorStop(0, divMix(d.color, '#ffffff', 0.1)); g.addColorStop(1, divMix(d.color, '#000000', 0.25));
    ctx.fillStyle = g; ctx.fill();
    ctx.textAlign = 'left'; ctx.fillStyle = 'rgba(255,255,255,0.8)'; ctx.font = '700 24px Inter'; divSpaced(ctx, 'PULP ALLEY', 160, 110, 8);
    ctx.fillStyle = '#FFFFFF'; divFitText(ctx, d.title.toUpperCase(), 610, 110, '800 {s}px Inter');
    ctx.textAlign = 'left'; ctx.fillText(d.title.toUpperCase(), 62, 235);
    ctx.fillStyle = 'rgba(255,255,255,0.85)'; ctx.font = '600 32px Inter'; ctx.fillText(d.subtitle, 66, 290);
    ctx.beginPath(); ctx.arc(375, 600, 180, 0, Math.PI * 2); ctx.fillStyle = '#1E2328'; ctx.fill();
    ctx.lineWidth = 10; ctx.strokeStyle = '#FFFFFF'; ctx.stroke();
    divIcon(ctx, d.icon, 375, 600, 230, '#FFFFFF');
    ctx.fillStyle = '#1E2328'; ctx.font = '800 24px Inter'; ctx.textAlign = 'center'; divSpaced(ctx, 'CARD DIVIDER', 375, 950, 10);
    ctx.fillStyle = d.color; ctx.fillRect(305, 975, 140, 6);
  },

  modernTactical(ctx, d) {
    // Field kit: khaki with corner brackets, stencil-style title, reticle.
    ctx.fillStyle = '#B9AE8E'; ctx.fillRect(0, 0, DIV_W, DIV_H);
    const ink = '#2C2A22';
    ctx.strokeStyle = ink; ctx.lineWidth = 10;
    [[50, 50, 1, 1], [700, 50, -1, 1], [50, 1000, 1, -1], [700, 1000, -1, -1]].forEach(([x, y, sx, sy]) => { ctx.beginPath(); ctx.moveTo(x + 70 * sx, y); ctx.lineTo(x, y); ctx.lineTo(x, y + 70 * sy); ctx.stroke(); });
    ctx.textAlign = 'center'; ctx.fillStyle = ink; ctx.font = '600 26px Oswald'; divSpaced(ctx, 'PULP ALLEY', 375, 120, 10);
    divFitText(ctx, d.title.toUpperCase(), 600, 130, '700 {s}px Oswald'); divSpaced(ctx, d.title.toUpperCase(), 375, 255, 6);
    ctx.font = '600 28px Oswald';
    const sub = d.subtitle.toUpperCase(), sw = [...sub].reduce((a, c) => a + ctx.measureText(c).width, 0) + 4 * (sub.length - 1);
    ctx.fillStyle = d.color; ctx.fillRect(375 - sw / 2 - 26, 285, sw + 52, 44);
    ctx.fillStyle = '#F3EEDF'; divSpaced(ctx, sub, 375, 317, 4);
    ctx.strokeStyle = ink; ctx.lineWidth = 6;
    ctx.beginPath(); ctx.arc(375, 640, 200, 0, Math.PI * 2); ctx.stroke();
    [[0, -1], [0, 1], [-1, 0], [1, 0]].forEach(([a, b]) => { ctx.beginPath(); ctx.moveTo(375 + a * 175, 640 + b * 175); ctx.lineTo(375 + a * 230, 640 + b * 230); ctx.stroke(); });
    ctx.beginPath(); ctx.arc(375, 640, 160, 0, Math.PI * 2); ctx.fillStyle = d.color; ctx.fill();
    divIcon(ctx, d.icon, 375, 640, 210, '#F3EEDF');
    ctx.fillStyle = ink; ctx.font = '600 24px Oswald'; divSpaced(ctx, 'CARD DIVIDER', 375, 950, 10);
  },

  retroHud(ctx, d) {
    const bg = '#0A1624', line = '#4FD1E8', glow = divMix(d.color, '#ffffff', 0.25);
    ctx.fillStyle = bg; ctx.fillRect(0, 0, DIV_W, DIV_H);
    // Grid
    ctx.strokeStyle = 'rgba(79,209,232,0.08)'; ctx.lineWidth = 2;
    for (let x = 0; x < DIV_W; x += 50) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, DIV_H); ctx.stroke(); }
    for (let y = 0; y < DIV_H; y += 50) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(DIV_W, y); ctx.stroke(); }
    divCutRect(ctx, 34, 34, DIV_W - 68, DIV_H - 68, 46); ctx.strokeStyle = line; ctx.lineWidth = 4; ctx.stroke();
    // Corner brackets
    ctx.lineWidth = 8;
    [[60, 60, 1, 1], [690, 60, -1, 1], [60, 990, 1, -1], [690, 990, -1, -1]].forEach(([x, y, sx, sy]) => {
      ctx.beginPath(); ctx.moveTo(x + 50 * sx, y + 20 * sy); ctx.lineTo(x + 20 * sx, y + 20 * sy); ctx.lineTo(x + 20 * sx, y + 50 * sy); ctx.stroke();
    });
    ctx.textAlign = 'center'; ctx.fillStyle = line; ctx.font = '600 26px Rajdhani'; divSpaced(ctx, '// PULP ALLEY //', 375, 128, 6);
    ctx.fillStyle = '#E6FBFF'; divFitText(ctx, d.title.toUpperCase(), 600, 120, '700 {s}px Rajdhani');
    ctx.fillText(d.title.toUpperCase(), 375, 240);
    ctx.fillStyle = glow; ctx.font = '600 32px Rajdhani'; divSpaced(ctx, d.subtitle.toUpperCase(), 375, 292, 3);
    divHexPath(ctx, 375, 590, 230); ctx.fillStyle = divMix(d.color, bg, 0.35); ctx.fill();
    ctx.strokeStyle = line; ctx.lineWidth = 5; ctx.stroke();
    divHexPath(ctx, 375, 590, 252); ctx.lineWidth = 2; ctx.strokeStyle = 'rgba(79,209,232,0.5)'; ctx.stroke();
    divIcon(ctx, d.icon, 375, 590, 260, '#E6FBFF');
    ctx.fillStyle = line; ctx.font = '600 24px Rajdhani'; divSpaced(ctx, 'CARD DIVIDER  ·  INDEX ' + String(d.index || 1).padStart(2, '0'), 375, 930, 5);
  },

  retroPanel(ctx, d) {
    const bg = '#E4E8EC', dark = '#1F2933', acc = d.color;
    ctx.fillStyle = bg; ctx.fillRect(0, 0, DIV_W, DIV_H);
    ctx.fillStyle = '#D3D9DF';
    for (let y = 340; y < 880; y += 18) ctx.fillRect(40, y, 18, 6), ctx.fillRect(692, y, 18, 6);
    divCutRect(ctx, 0, 60, DIV_W, 240, 0);
    ctx.beginPath(); ctx.moveTo(0, 60); ctx.lineTo(DIV_W - 90, 60); ctx.lineTo(DIV_W, 150); ctx.lineTo(DIV_W, 300); ctx.lineTo(90, 300); ctx.lineTo(0, 210); ctx.closePath();
    ctx.fillStyle = dark; ctx.fill();
    ctx.fillStyle = acc; ctx.fillRect(0, 300, DIV_W, 14);
    ctx.textAlign = 'center'; ctx.fillStyle = divMix(acc, '#ffffff', 0.3); ctx.font = '700 26px Rajdhani'; divSpaced(ctx, 'PULP ALLEY', 375, 118, 8);
    ctx.fillStyle = '#FFFFFF'; divFitText(ctx, d.title.toUpperCase(), 600, 116, '700 {s}px Rajdhani');
    ctx.fillText(d.title.toUpperCase(), 375, 232);
    ctx.fillStyle = '#9AA5B1'; ctx.font = '600 28px Rajdhani'; divSpaced(ctx, d.subtitle.toUpperCase(), 375, 278, 3);
    divHexPath(ctx, 375, 600, 225); ctx.fillStyle = '#FFFFFF'; ctx.fill(); ctx.lineWidth = 10; ctx.strokeStyle = dark; ctx.stroke();
    divHexPath(ctx, 375, 600, 195); ctx.lineWidth = 4; ctx.strokeStyle = acc; ctx.stroke();
    divIcon(ctx, d.icon, 375, 600, 250, dark);
    ctx.beginPath(); ctx.moveTo(90, 900); ctx.lineTo(DIV_W, 900); ctx.lineTo(DIV_W, 990); ctx.lineTo(0, 990); ctx.lineTo(0, 990); ctx.closePath();
    ctx.beginPath(); ctx.moveTo(0, 990); ctx.lineTo(60, 900); ctx.lineTo(DIV_W, 900); ctx.lineTo(DIV_W, 990); ctx.closePath();
    ctx.fillStyle = acc; ctx.fill();
    ctx.fillStyle = '#FFFFFF'; ctx.font = '700 26px Rajdhani'; divSpaced(ctx, 'CARD DIVIDER', 400, 955, 8);
  },

  spaceStarfield(ctx, d) {
    const bg = '#05070B', white = '#E9EEF2', grey = '#8A96A3';
    ctx.fillStyle = bg; ctx.fillRect(0, 0, DIV_W, DIV_H);
    // Fixed starfield, the same on every card
    let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    for (let i = 0; i < 260; i++) { const r = rnd() < 0.9 ? 1.4 : 2.6; ctx.fillStyle = `rgba(233,238,242,${0.25 + rnd() * 0.6})`; ctx.beginPath(); ctx.arc(rnd() * DIV_W, rnd() * DIV_H, r, 0, Math.PI * 2); ctx.fill(); }
    // Planet edge in the lower corner
    const g = ctx.createRadialGradient(820, 1240, 250, 820, 1240, 520);
    g.addColorStop(0, divMix(d.color, bg, 0.2)); g.addColorStop(1, divMix(d.color, bg, 0.75));
    ctx.beginPath(); ctx.arc(820, 1240, 470, 0, Math.PI * 2); ctx.fillStyle = g; ctx.fill();
    ctx.beginPath(); ctx.roundRect(36, 36, DIV_W - 72, DIV_H - 72, 28); ctx.strokeStyle = 'rgba(233,238,242,0.55)'; ctx.lineWidth = 3; ctx.stroke();
    ctx.textAlign = 'center'; ctx.fillStyle = grey; ctx.font = '600 24px Rajdhani'; divSpaced(ctx, 'PULP ALLEY', 375, 112, 14);
    ctx.fillStyle = white; divFitText(ctx, d.title.toUpperCase(), 600, 104, '700 {s}px Rajdhani');
    const tw = divSpaced(ctx, d.title.toUpperCase(), 375, 228, 10);
    ctx.fillStyle = d.color; ctx.fillRect(375 - 70, 256, 140, 5);
    ctx.fillStyle = grey; ctx.font = '600 28px Rajdhani'; divSpaced(ctx, d.subtitle.toUpperCase(), 375, 308, 5);
    // Targeting ring
    const cx = 375, cy = 600;
    ctx.beginPath(); ctx.arc(cx, cy, 190, 0, Math.PI * 2); ctx.fillStyle = divMix(d.color, bg, 0.45); ctx.fill();
    ctx.lineWidth = 12; ctx.strokeStyle = d.color;
    for (let i = 0; i < 4; i++) { ctx.beginPath(); ctx.arc(cx, cy, 218, i * Math.PI / 2 + 0.18, (i + 1) * Math.PI / 2 - 0.18); ctx.stroke(); }
    ctx.lineWidth = 3; ctx.strokeStyle = 'rgba(233,238,242,0.6)'; ctx.beginPath(); ctx.arc(cx, cy, 246, 0, Math.PI * 2); ctx.stroke();
    ctx.fillStyle = white; [0, 1, 2, 3].forEach(i => { const a = i * Math.PI / 2; ctx.fillRect(cx + 232 * Math.cos(a) - 3, cy + 232 * Math.sin(a) - 3, 6, 6); });
    divIcon(ctx, d.icon, cx, cy, 250, white);
    ctx.fillStyle = grey; ctx.font = '600 22px Rajdhani'; divSpaced(ctx, 'CARD DIVIDER', 375, 960, 12);
  },

  spaceBriefing(ctx, d) {
    const paper = '#ECE8E1', dark = '#2B2F33', grey = '#9A9C9E';
    ctx.fillStyle = paper; ctx.fillRect(0, 0, DIV_W, DIV_H);
    // Worn panel lines
    ctx.strokeStyle = 'rgba(43,47,51,0.12)'; ctx.lineWidth = 2;
    [[0, 360, DIV_W, 360], [0, 860, DIV_W, 860], [120, 360, 120, 860], [630, 360, 630, 860]].forEach(([a, b, c, e]) => { ctx.beginPath(); ctx.moveTo(a, b); ctx.lineTo(c, e); ctx.stroke(); });
    // Header plate
    ctx.beginPath(); ctx.roundRect(40, 50, DIV_W - 80, 270, 24); ctx.fillStyle = dark; ctx.fill();
    // Hazard stripes in the accent colour
    ctx.save(); ctx.beginPath(); ctx.roundRect(40, 50, DIV_W - 80, 270, 24); ctx.clip();
    ctx.fillStyle = d.color; for (let x = -60; x < DIV_W; x += 44) { ctx.beginPath(); ctx.moveTo(x, 320); ctx.lineTo(x + 22, 320); ctx.lineTo(x + 52, 290); ctx.lineTo(x + 30, 290); ctx.closePath(); ctx.fill(); }
    ctx.restore();
    ctx.textAlign = 'center'; ctx.fillStyle = grey; ctx.font = '700 24px Rajdhani'; divSpaced(ctx, 'PULP ALLEY', 375, 110, 12);
    ctx.fillStyle = '#F4F1EA'; divFitText(ctx, d.title.toUpperCase(), 580, 100, '700 {s}px Rajdhani');
    divSpaced(ctx, d.title.toUpperCase(), 375, 214, 8);
    ctx.fillStyle = grey; ctx.font = '600 26px Rajdhani'; divSpaced(ctx, d.subtitle.toUpperCase(), 375, 262, 4);
    // Icon in a rounded tile with rivets
    const x = 175, y = 400, s = 400;
    ctx.beginPath(); ctx.roundRect(x, y, s, s, 40); ctx.fillStyle = dark; ctx.fill();
    ctx.beginPath(); ctx.roundRect(x + 16, y + 16, s - 32, s - 32, 28); ctx.lineWidth = 4; ctx.strokeStyle = d.color; ctx.stroke();
    ctx.fillStyle = grey; [[x + 34, y + 34], [x + s - 34, y + 34], [x + 34, y + s - 34], [x + s - 34, y + s - 34]].forEach(([a, b]) => { ctx.beginPath(); ctx.arc(a, b, 7, 0, Math.PI * 2); ctx.fill(); });
    divIcon(ctx, d.icon, x + s / 2, y + s / 2, 270, '#F4F1EA');
    ctx.beginPath(); ctx.roundRect(40, 900, DIV_W - 80, 90, 20); ctx.fillStyle = d.color; ctx.fill();
    ctx.fillStyle = '#FFFFFF'; ctx.font = '700 26px Rajdhani'; divSpaced(ctx, 'CARD DIVIDER', 375, 956, 12);
  },
};

function drawDivider(canvas, divider, style) {
  canvas.width = DIV_W; canvas.height = DIV_H;
  const ctx = canvas.getContext('2d');
  ctx.save(); (DIVIDER_STYLES[style] || DIVIDER_STYLES.pulpParchment)(ctx, divider); ctx.restore();
  return canvas;
}
