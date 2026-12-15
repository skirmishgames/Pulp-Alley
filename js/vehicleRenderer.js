// vehicleRenderer.js
// Draws Vehicle Cards onto a canvas at 300 dpi in one of three sizes
// (see VEH_CARD_SIZES in vehicleData.js) and one of three styles:
//   classical - aged paper, slab-serif name on an ink band, deco corners
//   modern    - white spec sheet, condensed caps, hazard stripe
//   scifi     - pale blueprint grid, cut-corner panels, HUD brackets
// Plain script. Uses roundedRectPath and hexToRgba from cardRenderer.js
// and advDrawImageCover / advHash / advRng from adventureRenderer.js.

const VEH_INK = { classical: '#2b1d12', modern: '#141414', scifi: '#0e2232' };

function vehFonts(style) {
  if (style === 'modern') return { name: (px) => `700 ${px}px Oswald, sans-serif`, label: (px) => `700 ${px}px Inter, sans-serif`, value: (px) => `700 ${px}px Oswald, sans-serif`, caps: true };
  if (style === 'scifi') return { name: (px) => `700 ${px}px Rajdhani, sans-serif`, label: (px) => `700 ${px}px Rajdhani, sans-serif`, value: (px) => `700 ${px}px Rajdhani, sans-serif`, caps: true };
  return { name: (px) => `400 ${px}px "Alfa Slab One", serif`, label: (px) => `700 ${px}px Oswald, sans-serif`, value: (px) => `400 ${px}px "Alfa Slab One", serif`, caps: false };
}

function vehSpaced(ctx, text, x, y, spacing, align) {
  // Letter-spaced text. align: 'left' | 'center' | 'right'
  const chars = [...text];
  const widths = chars.map(c => ctx.measureText(c).width);
  const total = widths.reduce((a, b) => a + b, 0) + spacing * Math.max(0, chars.length - 1);
  let cx = align === 'center' ? x - total / 2 : align === 'right' ? x - total : x;
  const prev = ctx.textAlign; ctx.textAlign = 'left';
  chars.forEach((c, i) => { ctx.fillText(c, cx, y); cx += widths[i] + spacing; });
  ctx.textAlign = prev;
  return total;
}
function vehSpacedWidth(ctx, text, spacing) {
  return [...text].reduce((a, c) => a + ctx.measureText(c).width, 0) + spacing * Math.max(0, [...text].length - 1);
}

function vehChamfer(ctx, x, y, w, h, c, corners) {
  // corners: which corners to cut, default top-left and bottom-right
  const k = corners || { tl: 1, tr: 0, br: 1, bl: 0 };
  ctx.beginPath();
  ctx.moveTo(x + (k.tl ? c : 0), y);
  ctx.lineTo(x + w - (k.tr ? c : 0), y);
  if (k.tr) ctx.lineTo(x + w, y + c);
  ctx.lineTo(x + w, y + h - (k.br ? c : 0));
  if (k.br) ctx.lineTo(x + w - c, y + h);
  ctx.lineTo(x + (k.bl ? c : 0), y + h);
  if (k.bl) ctx.lineTo(x, y + h - c);
  ctx.lineTo(x, y + (k.tl ? c : 0));
  if (k.tl) ctx.lineTo(x + c, y);
  ctx.closePath();
}

// Rich text: segments [{t, bold, italic}] wrapped into lines of word tokens.
function vehWrapRich(ctx, segments, maxW, fontFn) {
  const words = [];
  segments.forEach(s => String(s.t).split(/(\s+)/).forEach(w => { if (w && !/^\s+$/.test(w)) words.push({ t: w, bold: !!s.bold, italic: !!s.italic }); }));
  const lines = [];
  let line = [], lineW = 0;
  ctx.font = fontFn(false, false);
  const space = ctx.measureText(' ').width;
  words.forEach(w => {
    ctx.font = fontFn(w.bold, w.italic);
    const ww = ctx.measureText(w.t).width;
    if (line.length && lineW + space + ww > maxW) { lines.push(line); line = []; lineW = 0; }
    line.push({ ...w, w: ww });
    lineW += (line.length > 1 ? space : 0) + ww;
  });
  if (line.length) lines.push(line);
  return { lines, space };
}
function vehDrawRichLines(ctx, wrapped, x, y, lineH, fontFn) {
  wrapped.lines.forEach((line, i) => {
    let cx = x;
    line.forEach((w, j) => {
      ctx.font = fontFn(w.bold, w.italic);
      ctx.fillText(w.t, cx, y + i * lineH);
      cx += w.w + (j < line.length - 1 ? wrapped.space : 0);
    });
  });
}

// ---------------------------------------------------------------- backgrounds
function vehDrawBackground(ctx, W, H, style, accent, u, seed) {
  const ink = VEH_INK[style];
  if (style === 'classical') {
    const g = ctx.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0, '#f1e3c3'); g.addColorStop(1, '#e5cfa2');
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    const rnd = advRng(seed || 7);
    for (let i = 0; i < 1400 * u; i++) {
      ctx.fillStyle = `rgba(80,52,20,${0.03 + rnd() * 0.06})`;
      const r = (0.6 + rnd() * 1.8) * u;
      ctx.beginPath(); ctx.arc(rnd() * W, rnd() * H, r, 0, Math.PI * 2); ctx.fill();
    }
    ctx.strokeStyle = ink; ctx.lineWidth = 4 * u;
    ctx.strokeRect(12 * u, 12 * u, W - 24 * u, H - 24 * u);
    ctx.lineWidth = 1.5 * u;
    ctx.strokeRect(20 * u, 20 * u, W - 40 * u, H - 40 * u);
  } else if (style === 'modern') {
    ctx.fillStyle = '#fafaf8'; ctx.fillRect(0, 0, W, H);
    ctx.strokeStyle = 'rgba(20,20,20,0.25)'; ctx.lineWidth = 3 * u;
    ctx.strokeRect(1.5 * u, 1.5 * u, W - 3 * u, H - 3 * u);
  } else {
    // Hull plating: a cool steel wash, a few long panel seams, chevrons in
    // two corners, ruler rails down the sides and bolts at the corners.
    const g = ctx.createLinearGradient(0, 0, W, H);
    g.addColorStop(0, '#f5f8fa'); g.addColorStop(1, '#e4ecf1');
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    ctx.strokeStyle = 'rgba(14,34,50,0.07)'; ctx.lineWidth = 2 * u;
    [[0.0, 0.30, 1.0, 0.22], [0.0, 0.70, 1.0, 0.78], [0.62, 0.0, 0.48, 1.0]].forEach(([x1, y1, x2, y2]) => {
      ctx.beginPath(); ctx.moveTo(x1 * W, y1 * H); ctx.lineTo(x2 * W, y2 * H); ctx.stroke();
    });
    ctx.fillStyle = hexToRgba(accent, 0.10);
    for (let i = 0; i < 4; i++) {
      const o = i * 26 * u;
      ctx.beginPath(); ctx.moveTo(W - 150 * u + o, 22 * u); ctx.lineTo(W - 136 * u + o, 22 * u); ctx.lineTo(W - 136 * u + o - 40 * u, 62 * u); ctx.lineTo(W - 150 * u + o - 40 * u, 62 * u); ctx.closePath(); ctx.fill();
      ctx.beginPath(); ctx.moveTo(40 * u + o, H - 22 * u); ctx.lineTo(54 * u + o, H - 22 * u); ctx.lineTo(94 * u + o, H - 62 * u); ctx.lineTo(80 * u + o, H - 62 * u); ctx.closePath(); ctx.fill();
    }
    ctx.strokeStyle = 'rgba(14,34,50,0.22)'; ctx.lineWidth = 1.5 * u;
    for (let ty = 80 * u, k = 0; ty < H - 80 * u; ty += 20 * u, k++) {
      const tl = k % 5 === 0 ? 10 * u : 5 * u;
      ctx.beginPath(); ctx.moveTo(23 * u, ty); ctx.lineTo(23 * u + tl, ty); ctx.moveTo(W - 23 * u, ty); ctx.lineTo(W - 23 * u - tl, ty); ctx.stroke();
    }
    ctx.strokeStyle = ink; ctx.lineWidth = 4 * u;
    vehChamfer(ctx, 12 * u, 12 * u, W - 24 * u, H - 24 * u, 34 * u, { tl: 1, tr: 1, br: 1, bl: 1 }); ctx.stroke();
    ctx.strokeStyle = accent; ctx.lineWidth = 1.5 * u;
    vehChamfer(ctx, 20 * u, 20 * u, W - 40 * u, H - 40 * u, 30 * u, { tl: 1, tr: 1, br: 1, bl: 1 }); ctx.stroke();
    ctx.fillStyle = ink;
    [[46, 46], [W / u - 46, H / u - 46]].forEach(([bx, by]) => {
      ctx.beginPath();
      for (let i = 0; i < 6; i++) { const a = Math.PI / 6 + i * Math.PI / 3; ctx[i ? 'lineTo' : 'moveTo'](bx * u + Math.cos(a) * 6 * u, by * u + Math.sin(a) * 6 * u); }
      ctx.closePath(); ctx.fill();
    });
  }
}

// ---------------------------------------------------------------- header
// Returns the y below the header.
function vehDrawHeader(ctx, W, style, accent, u, name, typeLine, serial) {
  const F = vehFonts(style);
  const ink = VEH_INK[style];
  const shown = name || 'Unnamed Vehicle';
  if (style === 'classical') {
    const x = 30 * u, y = 30 * u, w = W - 60 * u, h = 104 * u, r = 14 * u;
    ctx.fillStyle = ink;
    ctx.beginPath();
    ctx.moveTo(x + r, y); ctx.lineTo(x + w - r, y);
    ctx.arc(x + w, y, r, Math.PI, Math.PI / 2, true);
    ctx.lineTo(x + w, y + h - r);
    ctx.arc(x + w, y + h, r, -Math.PI / 2, Math.PI, true);
    ctx.lineTo(x + r, y + h);
    ctx.arc(x, y + h, r, 0, -Math.PI / 2, true);
    ctx.lineTo(x, y + r);
    ctx.arc(x, y, r, Math.PI / 2, 0, true);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#f3e6c8'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    const px = advFitFont(ctx, shown, w - 60 * u, 62 * u, 30 * u, F.name);
    ctx.font = F.name(px); ctx.fillText(shown, W / 2, y + h / 2 + 3 * u);
    // type ribbon
    const ry = y + h + 8 * u, rh = 40 * u;
    ctx.fillStyle = accent;
    ctx.beginPath();
    ctx.moveTo(x + 22 * u, ry); ctx.lineTo(x + w - 22 * u, ry); ctx.lineTo(x + w - 8 * u, ry + rh / 2); ctx.lineTo(x + w - 22 * u, ry + rh);
    ctx.lineTo(x + 22 * u, ry + rh); ctx.lineTo(x + 8 * u, ry + rh / 2); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#f6ead0';
    let tp = 24 * u; ctx.font = F.label(tp);
    while (tp > 14 * u && vehSpacedWidth(ctx, typeLine.toUpperCase(), 3 * u) > w - 80 * u) { tp -= 1; ctx.font = F.label(tp); }
    vehSpaced(ctx, typeLine.toUpperCase(), W / 2, ry + rh / 2 + 1 * u, 3 * u, 'center');
    return ry + rh + 14 * u;
  }
  if (style === 'modern') {
    const h = 132 * u;
    ctx.fillStyle = ink; ctx.fillRect(0, 0, W, h);
    ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic';
    ctx.fillStyle = '#ffffff';
    const up = shown.toUpperCase();
    const px = advFitFont(ctx, up, W - 70 * u, 66 * u, 30 * u, F.name);
    ctx.font = F.name(px); ctx.fillText(up, 34 * u, 78 * u);
    ctx.fillStyle = 'rgba(255,255,255,0.62)';
    let tp = 22 * u; ctx.font = F.label(tp);
    while (tp > 13 * u && vehSpacedWidth(ctx, typeLine.toUpperCase(), 3 * u) > W - 70 * u) { tp -= 1; ctx.font = F.label(tp); }
    vehSpaced(ctx, typeLine.toUpperCase(), 35 * u, 113 * u, 3 * u, 'left');
    // hazard stripe
    const sy = h, sh = 16 * u;
    ctx.save();
    ctx.beginPath(); ctx.rect(0, sy, W, sh); ctx.clip();
    ctx.fillStyle = accent; ctx.fillRect(0, sy, W, sh);
    ctx.fillStyle = ink;
    for (let x = -sh; x < W + sh; x += 34 * u) {
      ctx.beginPath(); ctx.moveTo(x, sy + sh); ctx.lineTo(x + 14 * u, sy + sh); ctx.lineTo(x + 14 * u + sh, sy); ctx.lineTo(x + sh, sy); ctx.closePath(); ctx.fill();
    }
    ctx.restore();
    return sy + sh;
  }
  // scifi
  const x = 30 * u, y = 30 * u, w = W - 60 * u, h = 118 * u;
  ctx.fillStyle = ink;
  vehChamfer(ctx, x, y, w, h, 26 * u); ctx.fill();
  ctx.fillStyle = accent; ctx.fillRect(x + 26 * u, y + h - 6 * u, w * 0.42, 6 * u);
  ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic';
  ctx.fillStyle = '#ffffff';
  const up = shown.toUpperCase();
  ctx.font = F.name(64 * u);
  let px = 64 * u;
  while (px > 30 * u && vehSpacedWidth(ctx, up, 2 * u) > w - 60 * u) { px -= 2; ctx.font = F.name(px); }
  vehSpaced(ctx, up, x + 30 * u, y + 66 * u, 2 * u, 'left');
  ctx.fillStyle = accent;
  let tp = 24 * u; ctx.font = F.label(tp);
  const tl = typeLine.toUpperCase();
  const serialW = (() => { ctx.font = F.label(18 * u); return vehSpacedWidth(ctx, serial, 2 * u); })();
  ctx.font = F.label(tp);
  while (tp > 14 * u && vehSpacedWidth(ctx, tl, 3 * u) > w - 90 * u - serialW) { tp -= 1; ctx.font = F.label(tp); }
  vehSpaced(ctx, tl, x + 31 * u, y + 98 * u, 3 * u, 'left');
  ctx.fillStyle = 'rgba(255,255,255,0.45)'; ctx.font = F.label(18 * u);
  vehSpaced(ctx, serial, x + w - 26 * u, y + 98 * u, 2 * u, 'right');
  return y + h + 16 * u;
}

// ---------------------------------------------------------------- image
function vehDrawImageBox(ctx, box, style, accent, u, img, data, placeholder, typeName) {
  const ink = VEH_INK[style];
  const { x, y, w, h } = box;
  ctx.save();
  if (style === 'scifi') { vehChamfer(ctx, x, y, w, h, 22 * u, { tl: 0, tr: 1, br: 0, bl: 1 }); ctx.clip(); }
  else { ctx.beginPath(); ctx.rect(x, y, w, h); ctx.clip(); }
  if (img && img.width) {
    if (data.sepia) ctx.filter = style === 'classical' ? 'sepia(0.85) contrast(1.05)' : 'sepia(0.6)';
    advDrawImageCover(ctx, img, x, y, w, h, data.imgZoom, data.imgX, data.imgY);
    ctx.filter = 'none';
  } else {
    // No image: a drawing of the vehicle on a backdrop in the card's style.
    vehDrawIconBackdrop(ctx, box, style, accent, u);
    const pad = 14 * u;
    drawVehicleIcon(ctx, style, data.presetId, { x: x + pad, y: y + pad, w: w - pad * 2, h: h - pad * 2 }, accent);
  }
  ctx.restore();
  // frame
  if (style === 'classical') {
    ctx.strokeStyle = ink; ctx.lineWidth = 4 * u; ctx.strokeRect(x, y, w, h);
    // deco fans in the corners
    const fan = (cx, cy, a0) => {
      const R = 34 * u;
      ctx.fillStyle = ink;
      ctx.beginPath(); ctx.moveTo(cx, cy); ctx.arc(cx, cy, R, a0, a0 + Math.PI / 2); ctx.closePath(); ctx.fill();
      ctx.strokeStyle = '#e9d6ad'; ctx.lineWidth = 2 * u;
      for (let k = 1; k <= 4; k++) {
        const a = a0 + (Math.PI / 2) * (k / 5);
        ctx.beginPath(); ctx.moveTo(cx + Math.cos(a) * 7 * u, cy + Math.sin(a) * 7 * u); ctx.lineTo(cx + Math.cos(a) * (R - 5 * u), cy + Math.sin(a) * (R - 5 * u)); ctx.stroke();
      }
      ctx.beginPath(); ctx.arc(cx, cy, R - 5 * u, a0, a0 + Math.PI / 2); ctx.stroke();
    };
    fan(x, y, 0); fan(x + w, y, Math.PI / 2); fan(x + w, y + h, Math.PI); fan(x, y + h, -Math.PI / 2);
  } else if (style === 'scifi') {
    ctx.strokeStyle = ink; ctx.lineWidth = 2.5 * u;
    vehChamfer(ctx, x, y, w, h, 22 * u, { tl: 0, tr: 1, br: 0, bl: 1 }); ctx.stroke();
    ctx.strokeStyle = accent; ctx.lineWidth = 5 * u;
    const L = 38 * u, o = 9 * u;
    ctx.beginPath();
    ctx.moveTo(x + o, y + o + L); ctx.lineTo(x + o, y + o); ctx.lineTo(x + o + L, y + o);
    ctx.moveTo(x + w - o - L, y + h - o); ctx.lineTo(x + w - o, y + h - o); ctx.lineTo(x + w - o, y + h - o - L);
    ctx.stroke();
  }
}

function vehDrawIconBackdrop(ctx, box, style, accent, u) {
  const { x, y, w, h } = box;
  const cx = x + w / 2, cy = y + h * 0.62;
  const R = Math.hypot(w, h);
  if (style === 'classical') {
    ctx.fillStyle = '#ead7ae'; ctx.fillRect(x, y, w, h);
    // sunburst rays
    ctx.fillStyle = 'rgba(158,90,40,0.10)';
    for (let i = 0; i < 24; i += 2) {
      const a0 = (i / 24) * Math.PI * 2, a1 = ((i + 1) / 24) * Math.PI * 2;
      ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx + Math.cos(a0) * R, cy + Math.sin(a0) * R); ctx.lineTo(cx + Math.cos(a1) * R, cy + Math.sin(a1) * R); ctx.closePath(); ctx.fill();
    }
    ctx.strokeStyle = 'rgba(43,29,18,0.35)'; ctx.lineWidth = 2 * u;
    const gy = y + h * 0.86;
    for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.moveTo(x + w * (0.08 + i * 0.03), gy + i * 6 * u); ctx.lineTo(x + w * (0.92 - i * 0.03), gy + i * 6 * u); ctx.stroke(); }
  } else if (style === 'modern') {
    ctx.fillStyle = '#e9ecee'; ctx.fillRect(x, y, w, h);
    ctx.fillStyle = hexToRgba(accent, 0.16);
    ctx.beginPath(); ctx.arc(cx, y + h * 0.48, Math.min(w, h) * 0.46, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = 'rgba(20,20,20,0.10)';
    ctx.fillRect(x, y + h * 0.86, w, 3 * u);
    for (let i = x + 10 * u; i < x + w; i += 46 * u) ctx.fillRect(i, y + h * 0.92, 24 * u, 3 * u);
  } else {
    const g = ctx.createRadialGradient(cx, cy, 0, cx, cy, Math.max(w, h) * 0.7);
    g.addColorStop(0, '#ffffff'); g.addColorStop(1, '#dfe9ef');
    ctx.fillStyle = g; ctx.fillRect(x, y, w, h);
    ctx.strokeStyle = hexToRgba(accent, 0.22); ctx.lineWidth = 1.5 * u;
    for (let r = 40 * u; r < R; r += 46 * u) { ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.stroke(); }
    ctx.strokeStyle = 'rgba(14,34,50,0.18)';
    ctx.lineWidth = 2 * u;
    for (let i = -8; i <= 8; i++) {
      const tx = cx + i * 24 * u, tl = i % 4 === 0 ? 12 * u : 6 * u;
      ctx.beginPath(); ctx.moveTo(tx, y + h - 4 * u); ctx.lineTo(tx, y + h - 4 * u - tl); ctx.stroke();
    }
  }
}

// ---------------------------------------------------------------- stat tiles
function vehDrawTile(ctx, box, style, accent, u, label, value) {
  const F = vehFonts(style);
  const ink = VEH_INK[style];
  const { x, y, w, h } = box;
  if (style === 'classical') {
    ctx.fillStyle = 'rgba(255,248,230,0.65)'; ctx.fillRect(x, y, w, h);
    ctx.strokeStyle = ink; ctx.lineWidth = 3 * u; ctx.strokeRect(x, y, w, h);
    ctx.lineWidth = 1 * u; ctx.strokeRect(x + 5 * u, y + 5 * u, w - 10 * u, h - 10 * u);
  } else if (style === 'modern') {
    ctx.fillStyle = '#eceef0'; ctx.fillRect(x, y, w, h);
    ctx.fillStyle = accent; ctx.fillRect(x, y, w, 6 * u);
  } else {
    ctx.fillStyle = 'rgba(255,255,255,0.75)';
    vehChamfer(ctx, x, y, w, h, 14 * u); ctx.fill();
    ctx.strokeStyle = ink; ctx.lineWidth = 2.5 * u; ctx.stroke();
  }
  ctx.textAlign = 'center'; ctx.textBaseline = 'alphabetic';
  ctx.fillStyle = style === 'scifi' ? accent : style === 'modern' ? 'rgba(20,20,20,0.6)' : ink;
  let lp = 19 * u; ctx.font = F.label(lp);
  while (lp > 10 * u && vehSpacedWidth(ctx, label.toUpperCase(), 2 * u) > w - 14 * u) { lp -= 1; ctx.font = F.label(lp); }
  vehSpaced(ctx, label.toUpperCase(), x + w / 2, y + 30 * u, 2 * u, 'center');
  ctx.fillStyle = ink;
  const vp = advFitFont(ctx, String(value), w - 16 * u, (style === 'classical' ? 46 : 54) * u, 22 * u, F.value);
  ctx.font = F.value(vp);
  ctx.fillText(String(value), x + w / 2, y + h - 16 * u);
}

// ---------------------------------------------------------------- reliability
function vehDrawReliability(ctx, box, style, accent, u, startDie) {
  const F = vehFonts(style);
  const ink = VEH_INK[style];
  const steps = ['d12', 'd10', 'd8', 'd6', 'Wreck'];
  const startIdx = Math.max(0, steps.indexOf(startDie));
  const { x, y, w, h } = box;
  ctx.textBaseline = 'middle';
  // label
  ctx.fillStyle = style === 'scifi' ? accent : ink;
  ctx.font = F.label(17 * u);
  const label = 'RELIABILITY';
  const lw = vehSpacedWidth(ctx, label, 2 * u);
  ctx.textAlign = 'left';
  vehSpaced(ctx, label, x, y + h / 2, 2 * u, 'left');
  const gx = x + lw + 14 * u, gw = w - lw - 14 * u, gap = 7 * u;
  const bw = (gw - gap * 4) / 5;
  steps.forEach((s, i) => {
    const bx = gx + i * (bw + gap);
    const dead = i < startIdx;
    const wreck = s === 'Wreck';
    ctx.save();
    if (style === 'scifi') vehChamfer(ctx, bx, y, bw, h, 10 * u);
    else { ctx.beginPath(); ctx.rect(bx, y, bw, h); }
    if (wreck) { ctx.fillStyle = style === 'modern' ? ink : accent; ctx.fill(); }
    else if (!dead) { ctx.fillStyle = style === 'classical' ? 'rgba(255,248,230,0.65)' : style === 'modern' ? '#eceef0' : 'rgba(255,255,255,0.8)'; ctx.fill(); }
    if (dead) {
      ctx.clip();
      ctx.strokeStyle = style === 'classical' ? 'rgba(43,29,18,0.25)' : 'rgba(20,30,40,0.18)'; ctx.lineWidth = 2 * u;
      for (let k = -h; k < bw; k += 9 * u) { ctx.beginPath(); ctx.moveTo(bx + k, y + h); ctx.lineTo(bx + k + h, y); ctx.stroke(); }
    }
    ctx.restore();
    ctx.save();
    if (style === 'scifi') vehChamfer(ctx, bx, y, bw, h, 10 * u); else { ctx.beginPath(); ctx.rect(bx, y, bw, h); }
    ctx.strokeStyle = dead ? (style === 'classical' ? 'rgba(43,29,18,0.35)' : 'rgba(20,30,40,0.3)') : ink;
    ctx.lineWidth = (style === 'classical' ? 3 : 2.5) * u;
    if (style === 'modern' && !wreck && !dead) { /* flat tile, no outline */ } else ctx.stroke();
    ctx.restore();
    ctx.textAlign = 'center';
    ctx.fillStyle = wreck ? '#ffffff' : dead ? (style === 'classical' ? 'rgba(43,29,18,0.38)' : 'rgba(20,30,40,0.32)') : ink;
    const txt = wreck ? 'WRECK' : s;
    const fp = wreck ? 17 * u : 28 * u;
    ctx.font = wreck ? F.label(fp) : F.value(fp);
    let p = fp;
    while (p > 10 * u && ctx.measureText(txt).width > bw - 8 * u) { p -= 1; ctx.font = wreck ? F.label(p) : F.value(p); }
    ctx.fillText(txt, bx + bw / 2, y + h / 2 + 1 * u);
  });
}

// ---------------------------------------------------------------- seats
// Passenger seats as circles to mark who is aboard. Returns height used.
function vehSeatsLayout(n, w, u) {
  const d = 30 * u, gap = 8 * u;
  const perRow = Math.max(1, Math.floor((w + gap) / (d + gap)));
  return { d, gap, perRow, rows: Math.ceil(n / perRow) };
}
function vehDrawSeats(ctx, x, y, w, n, style, accent, u, driverWord) {
  const F = vehFonts(style);
  const ink = VEH_INK[style];
  ctx.fillStyle = style === 'scifi' ? accent : ink;
  ctx.font = F.label(17 * u); ctx.textBaseline = 'middle'; ctx.textAlign = 'left';
  const label = 'SEATS';
  const lw = vehSpacedWidth(ctx, label, 2 * u);
  const L = vehSeatsLayout(n, w - lw - 14 * u, u);
  vehSpaced(ctx, label, x, y + L.d / 2, 2 * u, 'left');
  const sx = x + lw + 14 * u;
  for (let i = 0; i < n; i++) {
    const cx = sx + (i % L.perRow) * (L.d + L.gap) + L.d / 2;
    const cy = y + Math.floor(i / L.perRow) * (L.d + L.gap) + L.d / 2;
    ctx.beginPath(); ctx.arc(cx, cy, L.d / 2 - 1.5 * u, 0, Math.PI * 2);
    if (i === 0) {
      ctx.fillStyle = style === 'modern' ? accent : ink; ctx.fill();
      ctx.fillStyle = '#ffffff'; ctx.textAlign = 'center';
      ctx.font = F.label(15 * u); ctx.fillText(driverWord[0], cx, cy + 1 * u);
    } else {
      ctx.fillStyle = style === 'classical' ? 'rgba(255,248,230,0.65)' : '#ffffff'; ctx.fill();
      ctx.strokeStyle = ink; ctx.lineWidth = 2.5 * u; ctx.stroke();
    }
  }
  return L.rows * L.d + (L.rows - 1) * L.gap;
}

// ---------------------------------------------------------------- headings
function vehDrawHeading(ctx, x, y, w, style, accent, u, text) {
  const F = vehFonts(style);
  const ink = VEH_INK[style];
  ctx.textBaseline = 'middle';
  ctx.font = F.label(17 * u);
  if (style === 'classical') {
    ctx.fillStyle = ink;
    const tw = vehSpacedWidth(ctx, text, 3 * u);
    vehSpaced(ctx, text, x + w / 2, y, 3 * u, 'center');
    ctx.strokeStyle = ink; ctx.lineWidth = 1.5 * u;
    ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + w / 2 - tw / 2 - 12 * u, y);
    ctx.moveTo(x + w / 2 + tw / 2 + 12 * u, y); ctx.lineTo(x + w, y); ctx.stroke();
  } else if (style === 'modern') {
    ctx.fillStyle = accent; ctx.fillRect(x, y - 6 * u, 12 * u, 12 * u);
    ctx.fillStyle = ink; vehSpaced(ctx, text, x + 22 * u, y + 1 * u, 3 * u, 'left');
    ctx.fillStyle = 'rgba(20,20,20,0.15)';
    const tw = vehSpacedWidth(ctx, text, 3 * u);
    ctx.fillRect(x + 34 * u + tw, y, w - 34 * u - tw, 2 * u);
  } else {
    ctx.fillStyle = accent; vehSpaced(ctx, '// ' + text, x, y + 1 * u, 3 * u, 'left');
    const tw = vehSpacedWidth(ctx, '// ' + text, 3 * u);
    ctx.strokeStyle = 'rgba(14,34,50,0.35)'; ctx.lineWidth = 1.5 * u;
    ctx.beginPath(); ctx.moveTo(x + tw + 12 * u, y); ctx.lineTo(x + w, y); ctx.stroke();
  }
}

function vehSerial(data) {
  const h = advHash(String(data.name || '') + '|' + String(data.presetId || ''));
  const L = 'ABCDEFGHJKLMNPRSTVXZ';
  return `REG ${L[h % 20]}${L[(h >>> 5) % 20]}-${String(h % 1000).padStart(3, '0')}`;
}

// ---------------------------------------------------------------- card
// data: the form data (see vehicles.js vehCollect). img: HTMLImageElement or null.
// opts.placeholder: show "UPLOAD IMAGE" when there is no image (editor only).
function renderVehicleCard(canvas, data, img, opts = {}) {
  const style = VEH_STYLES[data.style] ? data.style : 'classical';
  const sizeKey = data.cardSize && data.cardSize !== 'auto' && VEH_CARD_SIZES[data.cardSize] ? data.cardSize : vehAutoCardSize(+data.size || 1);
  const S = VEH_CARD_SIZES[sizeKey];
  const W = S.w, H = S.h, u = W / 750;
  canvas.width = W; canvas.height = H;
  const ctx = canvas.getContext('2d');
  const accent = /^#[0-9a-f]{6}$/i.test(data.accent || '') ? data.accent : VEH_STYLES[style].accent;
  const ink = VEH_INK[style];
  const F = vehFonts(style);
  const d = vehDerive(data);
  const cat = VEH_CATEGORIES[d.cat];
  const typeName = data.typeName || vehTypeLabel(data.presetId, style) || cat.unit;
  const typeLine = typeName;

  ctx.save();
  ctx.textBaseline = 'alphabetic';
  vehDrawBackground(ctx, W, H, style, accent, u, advHash(String(data.name || 'v')));
  let top = vehDrawHeader(ctx, W, style, accent, u, data.name, typeLine, vehSerial(data));

  const mx = style === 'modern' ? 34 * u : 40 * u;
  const innerW = W - mx * 2;
  const bottomPad = style === 'modern' ? 30 * u : 40 * u;
  const gap = 16 * u;

  // Fixed blocks under the image: tiles, reliability, seats.
  const tileH = 98 * u;
  const relH = 54 * u;
  const showSeats = d.pass <= 24;
  const seatsH = showSeats ? (() => { const tmp = vehSeatsLayout(d.pass, innerW - 90 * u, u); return tmp.rows * tmp.d + (tmp.rows - 1) * tmp.gap; })() : 0;
  const fixedH = tileH + gap + relH + (showSeats ? gap + seatsH : 0);

  // Text blocks: guns, rules, notes, quote. Fit by shrinking the body size.
  const showRules = data.showRules !== false;
  const ruleSegs = [];
  d.rules.forEach(r => ruleSegs.push(showRules ? [{ t: r.key + '.', bold: true }, { t: r.text }] : null));
  const keywordsOnly = !showRules && d.specials.length ? [{ t: d.specials.join(', ') + (d.isPlane ? ', Defense' : ''), bold: true }] : null;
  const notes = String(data.notes || '').trim();
  const quote = String(data.quote || '').trim();
  const bodyFont = (px) => (bold, italic) => `${italic ? 'italic ' : ''}${bold ? 700 : 400} ${px}px Inter, sans-serif`;
  const imgMin = Math.round(H * 0.22);
  const avail = H - top - bottomPad - fixedH - gap;

  let layout = null;
  for (let px = Math.round(27 * u); px >= Math.round(15 * u); px -= 1) {
    const lh = Math.round(px * 1.28);
    const bf = bodyFont(px);
    const blocks = [];
    if (d.guns.length) {
      const gunLines = d.guns.map(g => {
        const crewTxt = /^\d+$/.test(g.crew) ? `Crew ${g.crew}` : `${g.crew} fires`;
        const segs = [{ t: g.label + ':', bold: true }, { t: `Firepower ${g.firepower}, Reliability ${g.rel}, ${crewTxt}${g.keywords.length ? '. ' + g.keywords.join(', ') : ''}.` }];
        return vehWrapRich(ctx, segs, innerW, bf);
      });
      blocks.push({ kind: 'guns', head: 'GUNS', items: gunLines, h: 30 * u + gunLines.reduce((a, w) => a + w.lines.length * lh, 0) + (gunLines.length - 1) * 4 * u });
    }
    const ruleItems = [];
    if (showRules) d.rules.forEach(r => ruleItems.push(vehWrapRich(ctx, [{ t: r.key + '.', bold: true }, { t: r.text }], innerW, bf)));
    else if (keywordsOnly) ruleItems.push(vehWrapRich(ctx, keywordsOnly, innerW, bf));
    if (notes) ruleItems.push(vehWrapRich(ctx, [{ t: notes }], innerW, bf));
    if (ruleItems.length) blocks.push({ kind: 'rules', head: 'SPECIAL', items: ruleItems, h: 30 * u + ruleItems.reduce((a, w) => a + w.lines.length * lh, 0) + (ruleItems.length - 1) * 4 * u });
    let quoteW = null;
    if (quote) {
      quoteW = vehWrapRich(ctx, [{ t: '“' + quote + '”', italic: true }], innerW - 20 * u, bf);
      blocks.push({ kind: 'quote', items: [quoteW], h: quoteW.lines.length * lh });
    }
    const textH = blocks.reduce((a, b) => a + b.h, 0) + Math.max(0, blocks.length - 1) * gap;
    const imgH = avail - textH - (blocks.length ? gap : 0);
    layout = { px, lh, bf, blocks, imgH };
    if (imgH >= imgMin) break;
  }

  // Image
  const imgBox = style === 'modern'
    ? { x: 0, y: top, w: W, h: Math.max(60 * u, layout.imgH + gap * 0.5) }
    : { x: mx, y: top, w: innerW, h: Math.max(60 * u, layout.imgH) };
  if (style === 'modern') imgBox.h = Math.max(60 * u, layout.imgH);
  vehDrawImageBox(ctx, imgBox, style, accent, u, img, data, !!opts.placeholder, typeName);
  let y = imgBox.y + imgBox.h + gap;

  // Tiles
  const tiles = [['Size', d.size], ['Passengers', d.pass]];
  if (d.isPlane) tiles.push(['Defense', d.defense]);
  else tiles.push(['Armor', d.armor]);
  tiles.push(['Points', d.points]);
  const tg = 10 * u, tw = (innerW - tg * (tiles.length - 1)) / tiles.length;
  tiles.forEach((t, i) => vehDrawTile(ctx, { x: mx + i * (tw + tg), y, w: tw, h: tileH }, style, accent, u, t[0], t[1]));
  y += tileH + gap;

  vehDrawReliability(ctx, { x: mx, y, w: innerW, h: relH }, style, accent, u, d.rel);
  y += relH;
  if (showSeats) { y += gap; vehDrawSeats(ctx, mx, y, innerW, d.pass, style, accent, u, cat.driver); y += seatsH; }
  y += gap;

  // Text blocks
  ctx.textBaseline = 'alphabetic'; ctx.textAlign = 'left';
  layout.blocks.forEach(b => {
    if (b.kind === 'quote') {
      ctx.fillStyle = style === 'classical' ? 'rgba(43,29,18,0.8)' : 'rgba(20,24,30,0.7)';
      const yy = H - bottomPad - b.h + layout.lh * 0.78;
      vehDrawRichLines(ctx, b.items[0], mx + 10 * u, Math.max(y + layout.lh * 0.78, yy), layout.lh, layout.bf);
      y += b.h + gap;
      return;
    }
    vehDrawHeading(ctx, mx, y + 10 * u, innerW, style, accent, u, b.head);
    let yy = y + 30 * u + layout.lh * 0.78;
    ctx.fillStyle = ink; ctx.textBaseline = 'alphabetic';
    b.items.forEach(w => { vehDrawRichLines(ctx, w, mx, yy, layout.lh, layout.bf); yy += w.lines.length * layout.lh + 4 * u; });
    y += b.h + gap;
  });
  ctx.restore();
  return { sizeKey, derived: d };
}

function vehLoadFonts() {
  if (typeof advLoadFonts === 'function') return advLoadFonts();
  return Promise.resolve();
}
