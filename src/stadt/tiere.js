// Hunde und Katzen in der Stadt, im selben Comic-Stil wie die Figuren (Seitenansicht).
// s = Figurenmaßstab wie bei drawAvatar (eine Figur ist etwa 72 s hoch).

export const HUNDE = [
  { name: 'Bello', fell: '#c58b4e', ohr: '#8a5a2b', gross: 1 },
  { name: 'Luna', fell: '#2b2b2b', ohr: '#111', gross: 0.85 },
  { name: 'Keks', fell: '#f2e3c9', ohr: '#d8b98a', gross: 0.7 },
  { name: 'Rocky', fell: '#8f8f8f', ohr: '#5a5a5a', gross: 1.15 },
  { name: 'Frieda', fell: '#e3a76a', ohr: '#fff3e0', gross: 0.8 },
  { name: 'Wuffel', fell: '#ffffff', ohr: '#c9b7a0', gross: 0.65 },
];

function linie(ctx, f, w) {
  ctx.strokeStyle = f;
  ctx.lineWidth = w;
  ctx.lineCap = 'round';
}

// rechts = blickt nach rechts; lauf = Laufphase (Radiant), sitzt = sitzt und wedelt
export function zeichneHund(ctx, px, py, s, hund, { rechts = true, lauf = 0, laeuft = false, t = 0, freude = 0 } = {}) {
  const g = s * hund.gross * 1.5;
  ctx.save();
  ctx.translate(px, py);
  if (!rechts) ctx.scale(-1, 1);
  // Schatten
  ctx.fillStyle = 'rgba(0,0,0,0.18)';
  ctx.beginPath();
  ctx.ellipse(0, 0, 13 * g, 3 * g, 0, 0, Math.PI * 2);
  ctx.fill();
  const hop = laeuft ? Math.abs(Math.sin(lauf)) * 1.5 * g : freude ? Math.abs(Math.sin(t * 14)) * 3 * g : 0;
  ctx.translate(0, -hop);
  // Beine
  linie(ctx, hund.ohr, 3.2 * g);
  const sw = laeuft ? Math.sin(lauf) * 4 * g : 0;
  for (const [bx, ph] of [[-8, 1], [-5, -1], [6, -1], [9, 1]]) {
    ctx.beginPath();
    ctx.moveTo(bx * g, -9 * g);
    ctx.lineTo(bx * g + sw * ph, -1 * g);
    ctx.stroke();
  }
  // Schwanz (wedelt)
  const wedel = Math.sin(t * (freude ? 26 : 10)) * (freude ? 0.7 : 0.35);
  linie(ctx, hund.fell, 3 * g);
  ctx.beginPath();
  ctx.moveTo(-11 * g, -13 * g);
  ctx.quadraticCurveTo(-15 * g, -18 * g, -15 * g + wedel * 6 * g, -22 * g);
  ctx.stroke();
  // Körper
  ctx.fillStyle = hund.fell;
  ctx.strokeStyle = 'rgba(40,25,15,0.55)';
  ctx.lineWidth = 1.2 * g;
  ctx.beginPath();
  ctx.ellipse(0, -13 * g, 12 * g, 5.5 * g, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  // Kopf
  ctx.beginPath();
  ctx.ellipse(12 * g, -20 * g, 5.5 * g, 5 * g, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  // Schnauze
  ctx.beginPath();
  ctx.ellipse(17 * g, -18.5 * g, 3.2 * g, 2.4 * g, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#1a1a1a';
  ctx.beginPath();
  ctx.arc(19.6 * g, -19.2 * g, 1.1 * g, 0, Math.PI * 2);
  ctx.fill();
  // Auge
  ctx.beginPath();
  ctx.arc(13.5 * g, -21.5 * g, 0.9 * g, 0, Math.PI * 2);
  ctx.fill();
  // Ohr
  ctx.fillStyle = hund.ohr;
  ctx.beginPath();
  ctx.ellipse(9.5 * g, -20 * g + Math.sin(lauf) * 0.6 * g, 2 * g, 4 * g, 0.35, 0, Math.PI * 2);
  ctx.fill();
  // Halsband
  ctx.fillStyle = '#e23c3c';
  ctx.fillRect(7 * g, -18 * g, 2.2 * g, 4.5 * g);
  // Zunge, wenn er sich freut
  if (freude) {
    ctx.fillStyle = '#ff7a9a';
    ctx.beginPath();
    ctx.ellipse(17 * g, -15.6 * g, 1.2 * g, 1.8 * g, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
  // Punkt fürs Halsband (für die Leine), in Bildkoordinaten
  return [px + (rechts ? 8 : -8) * g, py - 16 * g - hop];
}

export function zeichneKatze(ctx, px, py, s, { rechts = true, lauf = 0, laeuft = false, t = 0, fell = '#e08a3c' } = {}) {
  const g = s * 1.1;
  ctx.save();
  ctx.translate(px, py);
  if (!rechts) ctx.scale(-1, 1);
  ctx.fillStyle = 'rgba(0,0,0,0.18)';
  ctx.beginPath();
  ctx.ellipse(0, 0, 10 * g, 2.5 * g, 0, 0, Math.PI * 2);
  ctx.fill();
  const sw = laeuft ? Math.sin(lauf) * 3.5 * g : 0;
  linie(ctx, fell, 2.6 * g);
  for (const [bx, ph] of [[-6, 1], [-3.5, -1], [5, -1], [7.5, 1]]) {
    ctx.beginPath();
    ctx.moveTo(bx * g, -7 * g);
    ctx.lineTo(bx * g + sw * ph, -0.8 * g);
    ctx.stroke();
  }
  // Schwanz hoch, leicht schwingend
  ctx.beginPath();
  ctx.moveTo(-9 * g, -10 * g);
  ctx.quadraticCurveTo(-16 * g, -14 * g, -13 * g + Math.sin(t * 3) * 2 * g, -24 * g);
  ctx.stroke();
  ctx.fillStyle = fell;
  ctx.beginPath();
  ctx.ellipse(0, -10.5 * g, 10 * g, 4.5 * g, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(10 * g, -15 * g, 4.6 * g, 0, Math.PI * 2);
  ctx.fill();
  // Ohren
  ctx.beginPath();
  ctx.moveTo(7 * g, -18 * g);
  ctx.lineTo(8 * g, -23 * g);
  ctx.lineTo(10.5 * g, -19 * g);
  ctx.moveTo(10.5 * g, -19 * g);
  ctx.lineTo(13 * g, -23 * g);
  ctx.lineTo(14 * g, -17.5 * g);
  ctx.fill();
  // Streifen
  ctx.strokeStyle = 'rgba(0,0,0,0.25)';
  ctx.lineWidth = 1.4 * g;
  for (const sx of [-4, -1, 2]) {
    ctx.beginPath();
    ctx.moveTo(sx * g, -14.5 * g);
    ctx.lineTo(sx * g + 1 * g, -10 * g);
    ctx.stroke();
  }
  // Augen
  ctx.fillStyle = '#c8e85a';
  ctx.beginPath();
  ctx.arc(11.5 * g, -16 * g, 1.1 * g, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#1a1a1a';
  ctx.fillRect(11.3 * g, -16.9 * g, 0.5 * g, 1.8 * g);
  ctx.fillStyle = '#ff9ab0';
  ctx.beginPath();
  ctx.arc(14.4 * g, -14.6 * g, 0.7 * g, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}
