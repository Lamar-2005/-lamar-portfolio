import * as THREE from 'three';

/*
 * Title cards for the cinema screen, drawn like the cards between scenes of an old film:
 * the title card, the brief, and the credits at the end.
 */

const W = 1920;
const H = 1080;

function wrap(g, text, x, y, maxW, lineH, maxLines = 8) {
  const words = String(text || '').split(/\s+/);
  let line = '';
  let lines = 0;
  for (let i = 0; i < words.length; i += 1) {
    const test = line ? `${line} ${words[i]}` : words[i];
    if (g.measureText(test).width > maxW && line) {
      if (lines === maxLines - 1) {
        g.fillText(`${line}…`, x, y);
        return y + lineH;
      }
      g.fillText(line, x, y);
      line = words[i];
      y += lineH;
      lines += 1;
    } else line = test;
  }
  if (line) g.fillText(line, x, y);
  return y + lineH;
}

function canvas() {
  const c = document.createElement('canvas');
  c.width = W;
  c.height = H;
  const g = c.getContext('2d');
  // warm dark card with a soft vignette and a thin inset border, like a printed intertitle
  const grad = g.createRadialGradient(W / 2, H / 2, 100, W / 2, H / 2, W * 0.7);
  grad.addColorStop(0, '#24151a');
  grad.addColorStop(1, '#0b0607');
  g.fillStyle = grad;
  g.fillRect(0, 0, W, H);
  g.strokeStyle = 'rgba(239,230,214,0.35)';
  g.lineWidth = 3;
  g.strokeRect(60, 60, W - 120, H - 120);
  return { c, g };
}

function texture(c) {
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export async function fontsReady() {
  if (!document.fonts) return;
  await Promise.all([
    document.fonts.load('italic 700 120px "Bodoni Moda"'),
    document.fonts.load('800 60px "Archivo Variable"'),
    document.fonts.load('40px Archivo'),
  ]).catch(() => {});
}

export function titleCard(p, color) {
  const { c, g } = canvas();
  g.textAlign = 'center';
  g.fillStyle = color;
  g.font = '800 54px "Archivo Variable", Arial, sans-serif';
  g.fillText(`${p.channel} · ${(p.category?.name || '').toUpperCase()}`, W / 2, 330);
  g.fillStyle = '#efe6d6';
  g.font = 'italic 700 150px "Bodoni Moda", Didot, serif';
  wrap(g, p.title, W / 2, 520, W - 360, 160, 2);
  g.fillStyle = 'rgba(239,230,214,0.75)';
  g.font = '44px Archivo, Arial, sans-serif';
  g.fillText([p.type?.name, p.year].filter(Boolean).join('  ·  '), W / 2, 760);
  g.fillStyle = color;
  g.font = '800 36px "Archivo Variable", Arial, sans-serif';
  g.fillText('A LAMAR SHEHAB PRODUCTION', W / 2, 900);
  return texture(c);
}

export function briefCard(p, color) {
  const { c, g } = canvas();
  g.textAlign = 'left';
  g.fillStyle = color;
  g.font = '800 50px "Archivo Variable", Arial, sans-serif';
  g.fillText('THE BRIEF', 170, 220);
  g.fillStyle = '#efe6d6';
  g.font = 'italic 54px "Bodoni Moda", Didot, serif';
  let y = wrap(g, `“${p.description || p.summary || ''}”`, 170, 330, W - 340, 72, 5);
  const raw = (p.objectives || '').replace(/\.$/, '');
  const goals = (raw.includes(';') ? raw.split(/\s*;\s*/) : raw.split(/,\s*|\s+and\s+(?=[a-z])/i))
    .map((s) => s.trim())
    .filter(Boolean)
    .slice(0, 4);
  if (goals.length) {
    y += 30;
    g.fillStyle = color;
    g.font = '800 40px "Archivo Variable", Arial, sans-serif';
    g.fillText('THE GOAL', 170, y);
    y += 64;
    g.fillStyle = 'rgba(239,230,214,0.85)';
    g.font = '38px Archivo, Arial, sans-serif';
    goals.forEach((goal, i) => {
      y = wrap(g, `${String(i + 1).padStart(2, '0')}   ${goal.charAt(0).toUpperCase()}${goal.slice(1)}`, 170, y, W - 340, 50, 2);
    });
  }
  return texture(c);
}

export function creditsCard(p, color) {
  const { c, g } = canvas();
  g.textAlign = 'center';
  g.fillStyle = '#efe6d6';
  g.font = 'italic 700 110px "Bodoni Moda", Didot, serif';
  g.fillText('Credits', W / 2, 270);
  const rows = [
    ['DIRECTED BY', 'Lamar Shehab'],
    ['ROLE', p.role],
    ['CLIENT', p.client?.name],
    ['YEAR', p.year],
    ['MADE', p.deliverables],
  ].filter(([, v]) => v);
  let y = 420;
  rows.forEach(([k, v]) => {
    g.textAlign = 'right';
    g.fillStyle = color;
    g.font = '800 40px "Archivo Variable", Arial, sans-serif';
    g.fillText(k, W / 2 - 40, y);
    g.textAlign = 'left';
    g.fillStyle = '#efe6d6';
    g.font = '42px Archivo, Arial, sans-serif';
    y = wrap(g, v, W / 2 + 40, y, W / 2 - 220, 54, 3) + 30;
  });
  if (p.outcomes) {
    g.textAlign = 'center';
    g.fillStyle = 'rgba(239,230,214,0.7)';
    g.font = 'italic 38px "Bodoni Moda", Didot, serif';
    wrap(g, p.outcomes.split(/(?<=[.!?])\s/)[0], W / 2, Math.max(y + 30, 880), W - 400, 50, 2);
  }
  return texture(c);
}
