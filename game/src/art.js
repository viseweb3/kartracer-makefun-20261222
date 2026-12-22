// All artwork for Sunset Sprocket Grand Prix is drawn with canvas shapes at runtime:
// karts (rear view, helmeted drivers), trackside sprites, sky, hills and item boxes.
// No image files, no network requests — every pixel is procedural and original.

export function shade(hex, f) {
  const n = parseInt(hex.slice(1), 16);
  const r = Math.min(255, Math.max(0, Math.round(((n >> 16) & 255) * f)));
  const g = Math.min(255, Math.max(0, Math.round(((n >> 8) & 255) * f)));
  const b = Math.min(255, Math.max(0, Math.round((n & 255) * f)));
  return `rgb(${r},${g},${b})`;
}

function rr(ctx, x, y, w, h, r) {
  r = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

/**
 * Draw a kart from behind, centred on (x, y) where y is the ground contact line.
 * `w` is the kart's full width in pixels. opts: {steer:-1..1, drift:-1..1, flame:0..1,
 * spin:radians, shield:bool, star:bool, suit:hex, helmet:hex, number, name, bounce}
 */
export function drawKart(ctx, x, y, w, body, opts = {}) {
  const u = w / 100; // design unit: kart is 100 wide, ~78 tall
  const steer = opts.steer || 0;
  const drift = opts.drift || 0;
  ctx.save();
  ctx.translate(x, y - (opts.bounce || 0));
  if (opts.spin) ctx.rotate(opts.spin);
  ctx.rotate(drift * 0.16);
  ctx.scale(1, 1);
  // ground shadow
  ctx.fillStyle = 'rgba(20,8,30,0.35)';
  ctx.beginPath(); ctx.ellipse(0, 2 * u, 52 * u, 9 * u, 0, 0, Math.PI * 2); ctx.fill();
  const lean = steer * 4 * u + drift * 6 * u;
  ctx.translate(lean * 0.4, 0);

  // exhaust flames (behind everything)
  const flame = opts.flame || 0;
  if (flame > 0.05) {
    for (const sx of [-26, 26]) {
      const fl = (26 + flame * 46) * u * (0.85 + 0.3 * Math.sin(performance.now() / 28 + sx));
      const grad = ctx.createLinearGradient(0, -16 * u, 0, -16 * u + fl);
      grad.addColorStop(0, 'rgba(255,240,170,0.95)');
      grad.addColorStop(0.35, 'rgba(255,150,40,0.9)');
      grad.addColorStop(1, 'rgba(255,60,20,0)');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.moveTo((sx - 7) * u, -18 * u);
      ctx.lineTo((sx + 7) * u, -18 * u);
      ctx.lineTo(sx * u, -18 * u + fl);
      ctx.closePath(); ctx.fill();
    }
  }

  // rear wheels (big, chunky)
  for (const sx of [-1, 1]) {
    const wx = sx * 40 * u, wy = -17 * u, ww = 21 * u, wh = 34 * u;
    ctx.fillStyle = '#191922';
    rr(ctx, wx - ww / 2, wy - wh / 2, ww, wh, 7 * u); ctx.fill();
    ctx.fillStyle = '#2c2c3a';
    rr(ctx, wx - ww / 2 + 3 * u, wy - wh / 2 + 3 * u, ww - 6 * u, wh - 6 * u, 5 * u); ctx.fill();
    // tyre tread stripes
    ctx.fillStyle = 'rgba(255,255,255,0.14)';
    for (let i = 0; i < 4; i++) ctx.fillRect(wx - ww / 2 + 2 * u, wy - wh / 2 + (4 + i * 8) * u, ww - 4 * u, 2.4 * u);
    // hub
    ctx.fillStyle = '#e8e4da';
    ctx.beginPath(); ctx.ellipse(wx, wy + 2 * u, 6 * u, 8 * u, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = shade(body, 0.75);
    ctx.beginPath(); ctx.ellipse(wx, wy + 2 * u, 3 * u, 4.4 * u, 0, 0, Math.PI * 2); ctx.fill();
  }
  // front wheels peeking out
  for (const sx of [-1, 1]) {
    const wx = sx * (34 + steer * sx * 2) * u;
    ctx.fillStyle = '#191922';
    rr(ctx, wx - 6 * u, -30 * u, 12 * u, 20 * u, 5 * u); ctx.fill();
    ctx.fillStyle = '#e8e4da';
    ctx.beginPath(); ctx.ellipse(wx, -20 * u, 3.4 * u, 4.6 * u, 0, 0, Math.PI * 2); ctx.fill();
  }

  // chassis / rear bodywork
  const bodyGrad = ctx.createLinearGradient(0, -52 * u, 0, -8 * u);
  bodyGrad.addColorStop(0, shade(body, 1.25));
  bodyGrad.addColorStop(0.55, body);
  bodyGrad.addColorStop(1, shade(body, 0.62));
  ctx.fillStyle = bodyGrad;
  ctx.beginPath();
  ctx.moveTo(-38 * u, -12 * u);
  ctx.quadraticCurveTo(-40 * u, -34 * u, -30 * u, -40 * u);
  ctx.lineTo(-16 * u, -44 * u);
  ctx.lineTo(16 * u, -44 * u);
  ctx.lineTo(30 * u, -40 * u);
  ctx.quadraticCurveTo(40 * u, -34 * u, 38 * u, -12 * u);
  ctx.quadraticCurveTo(0, -5 * u, -38 * u, -12 * u);
  ctx.closePath(); ctx.fill();
  // side pods
  for (const sx of [-1, 1]) {
    ctx.fillStyle = shade(body, 0.85);
    rr(ctx, sx * 30 * u - 9 * u, -30 * u, 18 * u, 15 * u, 6 * u); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.85)';
    rr(ctx, sx * 30 * u - 9 * u, -30 * u, 18 * u, 4.5 * u, 2 * u); ctx.fill();
  }
  // racing stripe
  ctx.fillStyle = 'rgba(255,255,255,0.9)';
  ctx.beginPath();
  ctx.moveTo(-6 * u, -44 * u); ctx.lineTo(6 * u, -44 * u);
  ctx.lineTo(8 * u, -10 * u); ctx.lineTo(-8 * u, -10 * u);
  ctx.closePath(); ctx.fill();
  // number plate
  ctx.fillStyle = '#fff7e8';
  rr(ctx, -13 * u, -34 * u, 26 * u, 19 * u, 4 * u); ctx.fill();
  ctx.strokeStyle = shade(body, 0.6); ctx.lineWidth = 1.6 * u; ctx.stroke();
  ctx.fillStyle = '#23202e';
  ctx.font = `900 ${15 * u}px "Arial Black", Arial, sans-serif`;
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText(String(opts.number ?? ''), 0, -24 * u);
  // exhaust pipes
  for (const sx of [-26, 26]) {
    ctx.fillStyle = '#8f93a3';
    rr(ctx, sx * u - 6 * u, -20 * u, 12 * u, 8 * u, 3 * u); ctx.fill();
    ctx.fillStyle = '#33333f';
    ctx.beginPath(); ctx.ellipse(sx * u, -13 * u, 4.6 * u, 2.6 * u, 0, 0, Math.PI * 2); ctx.fill();
  }
  // rear wing / spoiler on struts
  ctx.fillStyle = shade(body, 0.55);
  ctx.fillRect(-20 * u, -58 * u, 5 * u, 15 * u);
  ctx.fillRect(15 * u, -58 * u, 5 * u, 15 * u);
  const wingGrad = ctx.createLinearGradient(0, -68 * u, 0, -54 * u);
  wingGrad.addColorStop(0, shade(body, 1.3)); wingGrad.addColorStop(1, shade(body, 0.7));
  ctx.fillStyle = wingGrad;
  rr(ctx, -42 * u, -67 * u, 84 * u, 13 * u, 5 * u); ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.92)';
  ctx.font = `900 ${8.5 * u}px Arial, sans-serif`;
  ctx.fillText('SPROCKET', 0, -60.2 * u);
  for (const sx of [-1, 1]) { // wing endplates
    ctx.fillStyle = shade(body, 0.8);
    rr(ctx, sx * 42 * u - 3 * u, -71 * u, 6 * u, 20 * u, 2.5 * u); ctx.fill();
  }

  // seat + driver torso
  ctx.fillStyle = '#26222f';
  rr(ctx, -17 * u, -62 * u, 34 * u, 26 * u, 8 * u); ctx.fill();
  const suit = opts.suit || shade(body, 0.8);
  const torsoGrad = ctx.createLinearGradient(0, -78 * u, 0, -48 * u);
  torsoGrad.addColorStop(0, shade(suit, 1.2)); torsoGrad.addColorStop(1, shade(suit, 0.7));
  ctx.fillStyle = torsoGrad;
  ctx.beginPath();
  ctx.moveTo(-15 * u, -46 * u);
  ctx.quadraticCurveTo(-17 * u, -70 * u, -9 * u, -74 * u);
  ctx.lineTo(9 * u, -74 * u);
  ctx.quadraticCurveTo(17 * u, -70 * u, 15 * u, -46 * u);
  ctx.closePath(); ctx.fill();
  // suit stripe + arms reaching to wheel
  ctx.fillStyle = 'rgba(255,255,255,0.85)';
  ctx.fillRect(-3.4 * u, -74 * u, 6.8 * u, 27 * u);
  ctx.strokeStyle = shade(suit, 0.9); ctx.lineWidth = 8 * u; ctx.lineCap = 'round';
  for (const sx of [-1, 1]) {
    ctx.beginPath();
    ctx.moveTo(sx * 13 * u, -68 * u);
    ctx.quadraticCurveTo(sx * 22 * u, -60 * u, sx * 15 * u, -52 * u);
    ctx.stroke();
    ctx.fillStyle = '#fff7e8'; // glove
    ctx.beginPath(); ctx.arc(sx * 15 * u, -52 * u, 4.6 * u, 0, Math.PI * 2); ctx.fill();
  }
  // steering wheel hint
  ctx.strokeStyle = '#1d1b26'; ctx.lineWidth = 3.4 * u;
  ctx.beginPath(); ctx.ellipse(steer * 3 * u, -54 * u, 13 * u, 6.5 * u, steer * 0.35, 0, Math.PI * 2); ctx.stroke();

  // helmet (the star of the rear view)
  const helmet = opts.helmet || body;
  const hx = lean * 0.7, hy = -84 * u, hr = 15.5 * u;
  const hGrad = ctx.createRadialGradient(hx - 6 * u, hy - 7 * u, 3 * u, hx, hy, hr * 1.25);
  hGrad.addColorStop(0, shade(helmet, 1.45));
  hGrad.addColorStop(0.55, helmet);
  hGrad.addColorStop(1, shade(helmet, 0.55));
  ctx.fillStyle = hGrad;
  ctx.beginPath(); ctx.arc(hx, hy, hr, 0, Math.PI * 2); ctx.fill();
  // helmet centre stripe + side flashes
  ctx.save();
  ctx.beginPath(); ctx.arc(hx, hy, hr, 0, Math.PI * 2); ctx.clip();
  ctx.fillStyle = 'rgba(255,255,255,0.95)';
  ctx.fillRect(hx - 4.4 * u, hy - hr, 8.8 * u, hr * 2);
  ctx.fillStyle = shade(helmet, 0.65);
  ctx.fillRect(hx - hr, hy + 6 * u, hr * 2, 4.6 * u);
  ctx.fillStyle = 'rgba(255,255,255,0.5)';
  ctx.beginPath(); ctx.ellipse(hx - 7 * u, hy - 8 * u, 5.5 * u, 3.4 * u, -0.6, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
  ctx.strokeStyle = 'rgba(20,10,30,0.35)'; ctx.lineWidth = 1.4 * u;
  ctx.beginPath(); ctx.arc(hx, hy, hr, 0, Math.PI * 2); ctx.stroke();

  // bubble shield
  if (opts.shield) {
    const sg = ctx.createRadialGradient(0, -55 * u, 8 * u, 0, -48 * u, 62 * u);
    sg.addColorStop(0, 'rgba(160,230,255,0.05)');
    sg.addColorStop(0.8, 'rgba(120,210,255,0.16)');
    sg.addColorStop(1, 'rgba(170,235,255,0.5)');
    ctx.fillStyle = sg;
    ctx.beginPath(); ctx.ellipse(0, -46 * u, 58 * u, 56 * u, 0, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = 'rgba(190,240,255,0.75)'; ctx.lineWidth = 2 * u; ctx.stroke();
    ctx.fillStyle = 'rgba(255,255,255,0.65)';
    ctx.beginPath(); ctx.ellipse(-30 * u, -82 * u, 12 * u, 6 * u, -0.7, 0, Math.PI * 2); ctx.fill();
  }
  // star-magnet aura
  if (opts.star) {
    ctx.strokeStyle = 'rgba(255,215,80,0.85)'; ctx.lineWidth = 3 * u;
    ctx.setLineDash([9 * u, 7 * u]);
    ctx.lineDashOffset = -performance.now() / 22;
    ctx.beginPath(); ctx.ellipse(0, -46 * u, 60 * u, 58 * u, 0, 0, Math.PI * 2); ctx.stroke();
    ctx.setLineDash([]);
  }
  ctx.restore();

  // name tag (screen-space, unrotated)
  if (opts.name && w > 46) {
    ctx.save();
    ctx.font = `700 ${Math.max(11, w * 0.11)}px Arial, sans-serif`;
    const tw = ctx.measureText(opts.name).width + 14;
    const ty = y - w * 1.12;
    ctx.fillStyle = 'rgba(18,10,34,0.62)';
    rr(ctx, x - tw / 2, ty - 11, tw, 21, 10); ctx.fill();
    ctx.fillStyle = '#fff';
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(opts.name, x, ty);
    ctx.restore();
  }
}

// ---------- trackside sprites ----------
// Each sprite is drawn with its base at (x, y), `s` = height in pixels.
export function drawSprite(ctx, kind, x, y, s, pal, seed = 0) {
  ctx.save();
  ctx.translate(x, y);
  const u = s / 100;
  if (kind === 'palm') {
    ctx.strokeStyle = '#7a5230'; ctx.lineWidth = 6 * u; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(9 * u, -52 * u, 20 * u, -82 * u); ctx.stroke();
    ctx.strokeStyle = 'rgba(0,0,0,0.18)'; ctx.lineWidth = 2 * u;
    for (let i = 1; i < 6; i++) { ctx.beginPath(); ctx.moveTo((i * 2.6 - 3) * u, -i * 14 * u); ctx.lineTo((i * 2.6 + 3) * u, -i * 14 * u); ctx.stroke(); }
    const tx = 20 * u, ty = -84 * u;
    for (let i = 0; i < 7; i++) {
      const a = -Math.PI * 0.95 + i * (Math.PI * 0.95 / 6) + (seed % 5) * 0.03;
      const len = (44 - Math.abs(i - 3) * 4) * u;
      const ex = tx + Math.cos(a) * len, ey = ty + Math.sin(a) * len * 0.55 + 16 * u;
      ctx.strokeStyle = i % 2 ? '#1e8a4c' : '#27a85c'; ctx.lineWidth = 5.5 * u;
      ctx.beginPath(); ctx.moveTo(tx, ty);
      ctx.quadraticCurveTo(tx + Math.cos(a) * len * 0.6, ty + Math.sin(a) * len * 0.42 - 8 * u, ex, ey);
      ctx.stroke();
    }
    ctx.fillStyle = '#8a5a2b';
    for (const dx of [-5, 4]) { ctx.beginPath(); ctx.arc(tx + dx * u, ty + 5 * u, 4.6 * u, 0, Math.PI * 2); ctx.fill(); }
  } else if (kind === 'pine') {
    ctx.fillStyle = '#5d4028'; ctx.fillRect(-3.4 * u, -22 * u, 6.8 * u, 22 * u);
    const layers = [[46, -14], [38, -40], [29, -64], [19, -86]];
    layers.forEach(([half, top], i) => {
      ctx.fillStyle = ['#14532d', '#17603a', '#1c7046', '#228553'][i];
      ctx.beginPath();
      ctx.moveTo(-half * u, (top + 26) * u);
      ctx.lineTo(0, top * u);
      ctx.lineTo(half * u, (top + 26) * u);
      ctx.quadraticCurveTo(0, (top + 34) * u, -half * u, (top + 26) * u);
      ctx.closePath(); ctx.fill();
    });
    ctx.fillStyle = 'rgba(255,190,120,0.35)';
    ctx.beginPath(); ctx.moveTo(0, -86 * u); ctx.lineTo(19 * u, -60 * u); ctx.lineTo(2 * u, -58 * u); ctx.closePath(); ctx.fill();
  } else if (kind === 'grandstand') {
    // stepped stand full of colourful crowd dots, roof + banner
    ctx.fillStyle = '#4a3a63'; ctx.fillRect(-95 * u, -8 * u, 190 * u, 8 * u);
    for (let row = 0; row < 5; row++) {
      ctx.fillStyle = ['#6b548c', '#755e99', '#8068a6', '#8b72b3', '#967cc0'][row];
      ctx.fillRect((-88 + row * 4) * u, (-26 - row * 13) * u, (176 - row * 8) * u, 14 * u);
      for (let i = 0; i < 26; i++) {
        const cx = (-82 + row * 4 + i * 6.6 + ((seed * 7 + row * 13 + i * 29) % 4)) * u;
        const cy = (-30 - row * 13) * u;
        ctx.fillStyle = ['#ffd166', '#ef476f', '#06d6a0', '#4cc9f0', '#f8f4ec', '#ff8c42'][(seed + row * 3 + i * 7) % 6];
        ctx.beginPath(); ctx.arc(cx, cy, 2.7 * u, 0, Math.PI * 2); ctx.fill();
        ctx.fillRect(cx - 2.4 * u, cy + 2 * u, 4.8 * u, 4.6 * u);
      }
    }
    ctx.fillStyle = '#3c2f55';
    ctx.fillRect(-92 * u, -108 * u, 7 * u, 30 * u); ctx.fillRect(85 * u, -108 * u, 7 * u, 30 * u);
    const roof = ctx.createLinearGradient(0, -122 * u, 0, -104 * u);
    roof.addColorStop(0, pal.accent); roof.addColorStop(1, shade(pal.accent, 0.7));
    ctx.fillStyle = roof;
    ctx.beginPath();
    ctx.moveTo(-104 * u, -104 * u); ctx.lineTo(-88 * u, -124 * u);
    ctx.lineTo(88 * u, -124 * u); ctx.lineTo(104 * u, -104 * u);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#fff7e8';
    ctx.font = `900 ${13 * u}px Arial, sans-serif`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText('SPROCKET GP', 0, -113 * u);
  } else if (kind === 'banner') {
    // overhead gantry is drawn separately; this is a trackside billboard
    ctx.fillStyle = '#3a3350';
    ctx.fillRect(-52 * u, -46 * u, 6 * u, 46 * u); ctx.fillRect(46 * u, -46 * u, 6 * u, 46 * u);
    const g = ctx.createLinearGradient(0, -92 * u, 0, -44 * u);
    g.addColorStop(0, pal.accent); g.addColorStop(1, shade(pal.accent, 0.65));
    ctx.fillStyle = g; rr(ctx, -72 * u, -94 * u, 144 * u, 50 * u, 6 * u); ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.85)'; ctx.lineWidth = 2.4 * u;
    rr(ctx, -66 * u, -88 * u, 132 * u, 38 * u, 4 * u); ctx.stroke();
    ctx.fillStyle = '#fff';
    ctx.font = `900 ${19 * u}px "Arial Black", Arial, sans-serif`;
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(['TURBO PEPPER', 'SUNSET GP', 'DRIFT!', 'GO GO GO'][(seed) % 4], 0, -69 * u);
  } else if (kind === 'sign') {
    ctx.fillStyle = '#54486e'; ctx.fillRect(-2.6 * u, -52 * u, 5.2 * u, 52 * u);
    ctx.fillStyle = '#ffb703';
    ctx.save(); ctx.translate(0, -64 * u); ctx.rotate(Math.PI / 4);
    rr(ctx, -17 * u, -17 * u, 34 * u, 34 * u, 4 * u); ctx.fill();
    ctx.restore();
    ctx.fillStyle = '#23202e';
    ctx.font = `900 ${24 * u}px Arial, sans-serif`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(seed % 2 ? '›' : '‹', 0, -64 * u);
  } else if (kind === 'rock') {
    ctx.fillStyle = '#7d748c';
    ctx.beginPath();
    ctx.moveTo(-30 * u, 0); ctx.lineTo(-20 * u, -26 * u); ctx.lineTo(-4 * u, -40 * u);
    ctx.lineTo(16 * u, -34 * u); ctx.lineTo(30 * u, -12 * u); ctx.lineTo(30 * u, 0);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#9a90ab';
    ctx.beginPath();
    ctx.moveTo(-20 * u, -26 * u); ctx.lineTo(-4 * u, -40 * u); ctx.lineTo(8 * u, -18 * u); ctx.lineTo(-8 * u, -12 * u);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = 'rgba(255,180,110,0.4)';
    ctx.beginPath(); ctx.moveTo(-4 * u, -40 * u); ctx.lineTo(16 * u, -34 * u); ctx.lineTo(10 * u, -20 * u); ctx.closePath(); ctx.fill();
  } else if (kind === 'lamp') {
    ctx.strokeStyle = '#3c3654'; ctx.lineWidth = 4.6 * u; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, -88 * u);
    ctx.quadraticCurveTo(0, -98 * u, (seed % 2 ? -20 : 20) * u, -98 * u); ctx.stroke();
    const lx = (seed % 2 ? -22 : 22) * u;
    const glow = ctx.createRadialGradient(lx, -96 * u, 1, lx, -96 * u, 26 * u);
    glow.addColorStop(0, 'rgba(255,230,160,0.95)');
    glow.addColorStop(0.25, 'rgba(255,200,110,0.55)');
    glow.addColorStop(1, 'rgba(255,180,90,0)');
    ctx.fillStyle = glow;
    ctx.beginPath(); ctx.arc(lx, -96 * u, 26 * u, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#fff3cf';
    ctx.beginPath(); ctx.arc(lx, -96 * u, 5 * u, 0, Math.PI * 2); ctx.fill();
  } else if (kind === 'tire') {
    for (let i = 0; i < 3; i++) {
      ctx.fillStyle = i % 2 ? '#f2ede2' : pal.accent;
      rr(ctx, -20 * u, (-14 - i * 13) * u, 40 * u, 14 * u, 6 * u); ctx.fill();
      ctx.fillStyle = 'rgba(0,0,0,0.16)';
      rr(ctx, -20 * u, (-5 - i * 13) * u, 40 * u, 5 * u, 2 * u); ctx.fill();
    }
  } else if (kind === 'flower') {
    ctx.strokeStyle = '#1e7a46'; ctx.lineWidth = 2.4 * u;
    for (let i = -2; i <= 2; i++) {
      ctx.beginPath(); ctx.moveTo(i * 7 * u, 0);
      ctx.quadraticCurveTo(i * 9 * u, -14 * u, i * 11 * u, -24 * u); ctx.stroke();
      ctx.fillStyle = ['#ff5d8f', '#ffd166', '#c77dff', '#ff8c42', '#4cc9f0'][(seed + i + 5) % 5];
      for (let p = 0; p < 5; p++) {
        const a = p / 5 * Math.PI * 2;
        ctx.beginPath();
        ctx.arc(i * 11 * u + Math.cos(a) * 4.4 * u, -27 * u + Math.sin(a) * 4.4 * u, 3.6 * u, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.fillStyle = '#fff3b0';
      ctx.beginPath(); ctx.arc(i * 11 * u, -27 * u, 3 * u, 0, Math.PI * 2); ctx.fill();
    }
  } else if (kind === 'cactus') {
    ctx.fillStyle = '#1f8a54';
    rr(ctx, -7 * u, -72 * u, 14 * u, 72 * u, 7 * u); ctx.fill();
    rr(ctx, -26 * u, -52 * u, 11 * u, 30 * u, 5 * u); ctx.fill();
    rr(ctx, -26 * u, -30 * u, 20 * u, 10 * u, 5 * u); ctx.fill();
    rr(ctx, 15 * u, -60 * u, 11 * u, 34 * u, 5 * u); ctx.fill();
    rr(ctx, 6 * u, -36 * u, 20 * u, 10 * u, 5 * u); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.25)';
    rr(ctx, -4 * u, -70 * u, 3.4 * u, 66 * u, 2 * u); ctx.fill();
    ctx.fillStyle = '#ff5d8f';
    ctx.beginPath(); ctx.arc(0, -76 * u, 5.4 * u, 0, Math.PI * 2); ctx.fill();
  }
  ctx.restore();
}

/** Glowing rotating item box: a translucent cube with a star, drawn at (x, y) size s. */
export function drawItemBox(ctx, x, y, s, t) {
  const bob = Math.sin(t * 3.2 + x * 0.01) * s * 0.07;
  const cy = y - s * 0.62 + bob;
  const wob = Math.sin(t * 2.4 + x * 0.013) * 0.16;
  ctx.save();
  ctx.translate(x, cy);
  ctx.rotate(wob);
  // glow
  const glow = ctx.createRadialGradient(0, 0, s * 0.1, 0, 0, s * 1.05);
  glow.addColorStop(0, 'rgba(255,220,120,0.55)');
  glow.addColorStop(1, 'rgba(255,180,60,0)');
  ctx.fillStyle = glow;
  ctx.beginPath(); ctx.arc(0, 0, s * 1.05, 0, Math.PI * 2); ctx.fill();
  // cube faces (isometric-ish)
  const a = s * 0.5, b = s * 0.26;
  const faces = [
    { pts: [[-a, -b], [0, -a], [a, -b], [0, 0]], fill: 'rgba(255,214,90,0.92)' },        // top
    { pts: [[-a, -b], [0, 0], [0, a], [-a, b]], fill: 'rgba(255,150,50,0.92)' },          // left
    { pts: [[a, -b], [0, 0], [0, a], [a, b]], fill: 'rgba(240,90,60,0.92)' },             // right
  ];
  for (const f of faces) {
    ctx.fillStyle = f.fill;
    ctx.beginPath();
    f.pts.forEach(([px, py], i) => i ? ctx.lineTo(px, py) : ctx.moveTo(px, py));
    ctx.closePath(); ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,240,0.9)'; ctx.lineWidth = Math.max(1.2, s * 0.035); ctx.stroke();
  }
  // star emblem
  ctx.fillStyle = '#fff7e0';
  ctx.beginPath();
  for (let i = 0; i < 10; i++) {
    const r = i % 2 ? s * 0.13 : s * 0.3;
    const ang = -Math.PI / 2 + i * Math.PI / 5;
    const px = Math.cos(ang) * r, py = Math.sin(ang) * r * 0.92 + s * 0.02;
    i ? ctx.lineTo(px, py) : ctx.moveTo(px, py);
  }
  ctx.closePath(); ctx.fill();
  ctx.restore();
  // ground glow pool
  ctx.fillStyle = 'rgba(255,200,90,0.3)';
  ctx.beginPath(); ctx.ellipse(x, y, s * 0.55, s * 0.13, 0, 0, Math.PI * 2); ctx.fill();
}

/** Soap slick hazard on the road surface. */
export function drawSoap(ctx, x, y, w) {
  ctx.save();
  ctx.translate(x, y);
  const g = ctx.createRadialGradient(0, 0, 2, 0, 0, w * 0.55);
  g.addColorStop(0, 'rgba(190,240,255,0.85)');
  g.addColorStop(0.7, 'rgba(120,200,255,0.55)');
  g.addColorStop(1, 'rgba(120,200,255,0)');
  ctx.fillStyle = g;
  ctx.beginPath(); ctx.ellipse(0, 0, w * 0.55, w * 0.17, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.9)';
  for (const [dx, dy, r] of [[-0.3, -0.05, 0.07], [0.05, -0.1, 0.1], [0.32, -0.03, 0.06], [-0.08, 0.03, 0.05]]) {
    ctx.beginPath(); ctx.ellipse(dx * w, dy * w, r * w, r * w * 0.62, 0, 0, Math.PI * 2); ctx.fill();
  }
  ctx.restore();
}
