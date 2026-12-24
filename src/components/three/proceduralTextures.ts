import * as THREE from 'three';

/** Crisp white rounded-square LPG flame decal matching the red domestic cylinder */
export function createLpgDecalTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d')!;
  ctx.clearRect(0, 0, 512, 512);

  const x = 96;
  const y = 96;
  const w = 320;
  const h = 320;
  const r = 42;
  ctx.lineWidth = 20;
  ctx.strokeStyle = '#ffffff';
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
  ctx.stroke();

  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.moveTo(256, 132);
  ctx.bezierCurveTo(286, 178, 326, 204, 322, 250);
  ctx.bezierCurveTo(318, 286, 290, 304, 256, 304);
  ctx.bezierCurveTo(222, 304, 194, 286, 190, 250);
  ctx.bezierCurveTo(186, 212, 218, 194, 226, 166);
  ctx.bezierCurveTo(234, 192, 240, 194, 242, 182);
  ctx.bezierCurveTo(244, 168, 250, 148, 256, 132);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = '#b91c1c';
  ctx.beginPath();
  ctx.moveTo(256, 226);
  ctx.bezierCurveTo(270, 248, 284, 260, 280, 280);
  ctx.bezierCurveTo(277, 296, 266, 302, 256, 302);
  ctx.bezierCurveTo(246, 302, 235, 296, 232, 280);
  ctx.bezierCurveTo(228, 262, 244, 248, 256, 226);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 94px Inter, Arial, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('LPG', 256, 358);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

/** Draws the live curved blue OLED display on the LEAKX Smart Gas Regulator */
export function drawRegulatorLcd(
  canvas: HTMLCanvasElement,
  gasPercent: number,
  valveOpen: boolean,
  batteryPercent: number,
  estimatedDays: number | null
): void {
  const ctx = canvas.getContext('2d')!;
  const W = canvas.width;
  const H = canvas.height;

  const grad = ctx.createLinearGradient(0, 0, W, H);
  grad.addColorStop(0, '#0c2d6e');
  grad.addColorStop(0.5, '#1d4ed8');
  grad.addColorStop(1, '#0b2254');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, W, H);

  ctx.strokeStyle = 'rgba(125, 211, 252, 0.55)';
  ctx.lineWidth = 4;
  ctx.strokeRect(6, 6, W - 12, H - 12);

  ctx.fillStyle = '#e0f2fe';
  ctx.font = 'bold 20px monospace';
  ctx.textAlign = 'left';
  ctx.fillText(`${Math.round(batteryPercent)}% BAT  ↓↑ ▮▮▮`, 22, 32);

  ctx.textAlign = 'right';
  ctx.fillStyle = valveOpen ? '#67e8f9' : '#fbbf24';
  ctx.fillText(valveOpen ? 'VALVE: OPEN' : 'VALVE: SHUT', W - 22, 32);

  const bx = 24;
  const by = 52;
  const bw = 260;
  const bh = 46;
  ctx.strokeStyle = '#bae6fd';
  ctx.lineWidth = 3.5;
  ctx.beginPath();
  ctx.roundRect(bx, by, bw, bh, 14);
  ctx.stroke();

  ctx.fillStyle = '#bae6fd';
  ctx.fillRect(bx + bw + 3, by + 13, 10, 20);

  const fillW = Math.max(8, ((bw - 14) * Math.max(0, Math.min(100, gasPercent))) / 100);
  const barGrad = ctx.createLinearGradient(bx + 7, 0, bx + 7 + fillW, 0);
  if (gasPercent <= 20) {
    barGrad.addColorStop(0, '#f97316');
    barGrad.addColorStop(1, '#ef4444');
  } else {
    barGrad.addColorStop(0, '#0284c7');
    barGrad.addColorStop(1, '#38bdf8');
  }
  ctx.fillStyle = barGrad;
  ctx.beginPath();
  ctx.roundRect(bx + 7, by + 7, fillW, bh - 14, 8);
  ctx.fill();

  ctx.fillStyle = '#f8fafc';
  ctx.font = 'bold 39px Arial, sans-serif';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText(`${Math.round(gasPercent)}% Gas Cylinder`, 316, by + bh / 2 + 1);

  ctx.fillStyle = '#bae6fd';
  ctx.font = '600 18px monospace';
  ctx.textBaseline = 'alphabetic';
  ctx.fillText('LEAKX SMART REG  ·  BLE LINK', 24, H - 18);
  ctx.textAlign = 'right';
  ctx.fillText(estimatedDays !== null ? `EST: ${estimatedDays} DAYS` : 'LIVE TELEMETRY', W - 22, H - 18);
}

/** Polar degree graduation texture for the calibration stage platform */
export function createPolarBaseTexture(): THREE.CanvasTexture {
  const size = 1024;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  const cx = size / 2;
  const cy = size / 2;

  ctx.fillStyle = '#18202c';
  ctx.fillRect(0, 0, size, size);

  [0.22, 0.42, 0.62, 0.82, 0.94].forEach((f, idx) => {
    ctx.beginPath();
    ctx.arc(cx, cy, (size / 2) * f, 0, Math.PI * 2);
    ctx.strokeStyle = idx === 3 ? 'rgba(34, 211, 238, 0.4)' : 'rgba(148, 163, 184, 0.16)';
    ctx.lineWidth = idx === 3 ? 2.5 : 1.5;
    ctx.stroke();
  });

  for (let deg = 0; deg < 360; deg += 5) {
    const rad = (deg * Math.PI) / 180;
    const isMajor = deg % 45 === 0;
    const isMed = deg % 15 === 0;
    const outer = size * 0.47;
    const inner = isMajor ? size * 0.43 : isMed ? size * 0.448 : size * 0.458;

    ctx.beginPath();
    ctx.moveTo(cx + Math.cos(rad) * inner, cy + Math.sin(rad) * inner);
    ctx.lineTo(cx + Math.cos(rad) * outer, cy + Math.sin(rad) * outer);
    ctx.strokeStyle = isMajor ? 'rgba(34, 211, 238, 0.62)' : 'rgba(148, 163, 184, 0.28)';
    ctx.lineWidth = isMajor ? 2.5 : 1.2;
    ctx.stroke();

    if (deg % 90 === 0) {
      const tx = cx + Math.cos(rad) * (size * 0.39);
      const ty = cy + Math.sin(rad) * (size * 0.39);
      ctx.save();
      ctx.translate(tx, ty);
      ctx.fillStyle = 'rgba(125, 211, 252, 0.85)';
      ctx.font = 'bold 26px monospace';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(`${deg}°`, 0, 0);
      ctx.restore();
    }
  }

  ctx.strokeStyle = 'rgba(148, 163, 184, 0.14)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(cx - size * 0.46, cy);
  ctx.lineTo(cx + size * 0.46, cy);
  ctx.moveTo(cx, cy - size * 0.46);
  ctx.lineTo(cx, cy + size * 0.46);
  ctx.stroke();

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

/** Subtle stippled bump map for red powder-coated LPG steel */
export function createPowderCoatBumpTexture(): THREE.CanvasTexture {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  const img = ctx.createImageData(size, size);
  for (let i = 0; i < img.data.length; i += 4) {
    const v = 112 + Math.floor(Math.random() * 32);
    img.data[i] = v;
    img.data[i + 1] = v;
    img.data[i + 2] = v;
    img.data[i + 3] = 255;
  }
  ctx.putImageData(img, 0, 0);
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(4, 4);
  return tex;
}
