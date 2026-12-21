/**
 * UMBRA REX — Interactive Virtual Garment Previewer
 * Lets customers virtually preview their own authorised artwork and monogram
 * on dark/royal apparel silhouettes across Front & Back views before ordering.
 */

const GARMENTS = {
  'oversized-tee': { label: 'Oversized Tee', printZone: { x: 0.34, y: 0.3, w: 0.32, h: 0.38 } },
  'classic-tee': { label: 'Classic Tee', printZone: { x: 0.35, y: 0.31, w: 0.3, h: 0.36 } },
  'heavyweight-hoodie': { label: 'Hoodie', printZone: { x: 0.35, y: 0.36, w: 0.3, h: 0.32 } },
  'crewneck-sweatshirt': { label: 'Sweatshirt', printZone: { x: 0.35, y: 0.32, w: 0.3, h: 0.36 } }
};

const FABRIC_SWATCHES = [
  { name: 'Obsidian Black', hex: '#121216', seam: '#25252e' },
  { name: 'Charcoal Slate', hex: '#282932', seam: '#3c3e4b' },
  { name: 'Royal Ivory', hex: '#ece7da', seam: '#cdc5b4' },
  { name: 'Deep Espresso', hex: '#271e1b', seam: '#3d302c' },
  { name: 'Royal Burgundy', hex: '#3d1520', seam: '#592332' },
  { name: 'Midnight Navy', hex: '#141d30', seam: '#243250' },
  { name: 'Forest Shadow', hex: '#16261f', seam: '#263f34' }
];

export function initVirtualStudio({ onToast }) {
  const canvas = document.getElementById('studio-canvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');

  const state = {
    garment: 'oversized-tee',
    view: 'front',
    swatch: FABRIC_SWATCHES[0],
    artworkImg: null,
    artworkName: '',
    rightsConfirmed: false,
    offsetX: 0,
    offsetY: 0,
    scale: 1,
    rotation: 0,
    opacity: 1,
    text: '',
    textColor: '#D4AF37',
    textFont: 'serif',
    preset: 'center',
    tiltEnabled: true,
    showGuide: true,
    dragging: false,
    dragStartX: 0,
    dragStartY: 0
  };

  // DOM bindings
  const garmentGroup = document.getElementById('studio-garment-buttons');
  const viewButtons = document.querySelectorAll('[data-studio-view]');
  const presetGroup = document.getElementById('studio-presets');
  const specPill = document.getElementById('studio-spec-pill');
  const canvasWrap = document.getElementById('studio-canvas-wrap');
  const swatchRow = document.getElementById('studio-swatches');
  const swatchLabel = document.getElementById('studio-swatch-name');
  const rightsCheck = document.getElementById('studio-rights-check');
  const fileInput = document.getElementById('studio-file-input');
  const clearArtBtn = document.getElementById('studio-clear-art');
  const scaleInput = document.getElementById('studio-scale');
  const rotateInput = document.getElementById('studio-rotate');
  const opacityInput = document.getElementById('studio-opacity');
  const textInput = document.getElementById('studio-text');
  const textColorSelect = document.getElementById('studio-text-color');
  const textFontSelect = document.getElementById('studio-text-font');
  const guideToggle = document.getElementById('studio-guide-toggle');
  const tiltToggle = document.getElementById('studio-tilt-toggle');
  const copySpecBtn = document.getElementById('studio-copy-spec');
  const resetBtn = document.getElementById('studio-reset');
  const downloadBtn = document.getElementById('studio-download');

  function updateSpecPill() {
    if (!specPill) return;
    const presetLabels = { center: 'Center Chest', crest: 'Left Crest', statement: 'Full Statement' };
    const viewLabel = state.view === 'front' ? 'Front' : 'Back';
    specPill.textContent = `${GARMENTS[state.garment].label} · ${state.swatch.name} · ${viewLabel} · ${presetLabels[state.preset] || 'Custom'}`;
  }

  // Render garment selector buttons
  garmentGroup.innerHTML = Object.entries(GARMENTS)
    .map(
      ([id, g]) =>
        `<button type="button" class="${id === state.garment ? 'is-active' : ''}" data-garment="${id}">${g.label}</button>`
    )
    .join('');

  garmentGroup.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-garment]');
    if (!btn) return;
    state.garment = btn.dataset.garment;
    garmentGroup.querySelectorAll('button').forEach((b) => b.classList.toggle('is-active', b === btn));
    draw();
  });

  viewButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      state.view = btn.dataset.studioView;
      viewButtons.forEach((b) => b.classList.toggle('is-active', b === btn));
      draw();
    });
  });

  // Render colour swatches
  swatchRow.innerHTML = FABRIC_SWATCHES.map(
    (sw, i) =>
      `<button type="button" class="swatch-btn ${i === 0 ? 'is-active' : ''}" data-swatch-idx="${i}" style="background:${sw.hex}" title="${sw.name}" aria-label="Select colour ${sw.name}"></button>`
  ).join('');
  swatchLabel.textContent = state.swatch.name;

  swatchRow.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-swatch-idx]');
    if (!btn) return;
    const idx = Number(btn.dataset.swatchIdx);
    state.swatch = FABRIC_SWATCHES[idx];
    swatchLabel.textContent = state.swatch.name;
    swatchRow.querySelectorAll('.swatch-btn').forEach((b) => b.classList.toggle('is-active', b === btn));
    draw();
  });

  rightsCheck.addEventListener('change', () => {
    state.rightsConfirmed = rightsCheck.checked;
    fileInput.disabled = !state.rightsConfirmed;
  });

  fileInput.addEventListener('change', (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!state.rightsConfirmed) {
      onToast('Please confirm artwork ownership or licence rights before uploading.', true);
      fileInput.value = '';
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        state.artworkImg = img;
        state.artworkName = file.name;
        state.offsetX = 0;
        state.offsetY = 0;
        state.scale = 1;
        state.rotation = 0;
        scaleInput.value = '1';
        rotateInput.value = '0';
        draw();
        onToast(`Previewing "${file.name}" on ${GARMENTS[state.garment].label} (${state.view}).`);
      };
      img.src = reader.result;
    };
    reader.readAsDataURL(file);
  });

  clearArtBtn.addEventListener('click', () => {
    state.artworkImg = null;
    state.artworkName = '';
    fileInput.value = '';
    draw();
  });

  scaleInput.addEventListener('input', () => {
    state.scale = Number(scaleInput.value);
    draw();
  });
  rotateInput.addEventListener('input', () => {
    state.rotation = Number(rotateInput.value);
    draw();
  });
  opacityInput.addEventListener('input', () => {
    state.opacity = Number(opacityInput.value);
    draw();
  });
  textInput.addEventListener('input', () => {
    state.text = textInput.value.slice(0, 28);
    draw();
  });
  presetGroup?.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-preset]');
    if (!btn) return;
    state.preset = btn.dataset.preset;
    presetGroup.querySelectorAll('button').forEach((b) => b.classList.toggle('is-active', b === btn));
    if (state.preset === 'center') {
      state.offsetX = 0;
      state.offsetY = -14;
      state.scale = 1;
    } else if (state.preset === 'crest') {
      state.offsetX = 48;
      state.offsetY = -44;
      state.scale = 0.55;
    } else if (state.preset === 'statement') {
      state.offsetX = 0;
      state.offsetY = 0;
      state.scale = 1.35;
    }
    scaleInput.value = String(state.scale);
    draw();
  });

  textColorSelect.addEventListener('change', () => {
    state.textColor = textColorSelect.value;
    draw();
  });
  textFontSelect?.addEventListener('change', () => {
    state.textFont = textFontSelect.value;
    draw();
  });
  guideToggle.addEventListener('change', () => {
    state.showGuide = guideToggle.checked;
    draw();
  });
  tiltToggle?.addEventListener('change', () => {
    state.tiltEnabled = tiltToggle.checked;
    if (!state.tiltEnabled) {
      canvas.style.transform = '';
    }
  });

  canvasWrap?.addEventListener('pointermove', (ev) => {
    if (!state.tiltEnabled || state.dragging) return;
    const rect = canvasWrap.getBoundingClientRect();
    const nx = (ev.clientX - rect.left) / rect.width - 0.5;
    const ny = (ev.clientY - rect.top) / rect.height - 0.5;
    canvas.style.transform = `rotateY(${(nx * 10).toFixed(2)}deg) rotateX(${(-ny * 8).toFixed(2)}deg)`;
  });
  canvasWrap?.addEventListener('pointerleave', () => {
    canvas.style.transform = '';
  });

  copySpecBtn?.addEventListener('click', async () => {
    const summary = `Garment: ${GARMENTS[state.garment].label} | Colour: ${state.swatch.name} | View: ${state.view.toUpperCase()} | Placement: ${state.preset}${state.text.trim() ? ` | Monogram: "${state.text.trim()}"` : ''}${state.artworkName ? ` | Artwork: ${state.artworkName}` : ''}`;
    try {
      await navigator.clipboard.writeText(summary);
      onToast('Design summary copied! Paste it into your SHOP NOW order form if helpful.');
    } catch {
      onToast(summary);
    }
  });

  resetBtn.addEventListener('click', () => {
    state.offsetX = 0;
    state.offsetY = 0;
    state.scale = 1;
    state.rotation = 0;
    state.opacity = 1;
    scaleInput.value = '1';
    rotateInput.value = '0';
    opacityInput.value = '1';
    draw();
  });

  downloadBtn.addEventListener('click', () => {
    const prevGuide = state.showGuide;
    state.showGuide = false;
    draw();
    const dataUrl = canvas.toDataURL('image/png');
    state.showGuide = prevGuide;
    draw();

    const a = document.createElement('a');
    a.href = dataUrl;
    a.download = `UMBRA-REX-${state.garment}-${state.view}-preview.png`;
    a.click();
    onToast('Mockup preview downloaded. You can reference it when placing your order via SHOP NOW.');
  });

  // Direct pointer drag inside print zone
  const getCanvasPoint = (ev) => {
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((ev.clientX - rect.left) / rect.width) * canvas.width,
      y: ((ev.clientY - rect.top) / rect.height) * canvas.height
    };
  };

  canvas.addEventListener('pointerdown', (ev) => {
    if (!state.artworkImg && !state.text) return;
    const pt = getCanvasPoint(ev);
    state.dragging = true;
    state.dragStartX = pt.x - state.offsetX;
    state.dragStartY = pt.y - state.offsetY;
    canvas.setPointerCapture(ev.pointerId);
  });

  canvas.addEventListener('pointermove', (ev) => {
    if (!state.dragging) return;
    const pt = getCanvasPoint(ev);
    state.offsetX = Math.max(-130, Math.min(130, pt.x - state.dragStartX));
    state.offsetY = Math.max(-150, Math.min(150, pt.y - state.dragStartY));
    draw();
  });

  const endDrag = () => {
    state.dragging = false;
  };
  canvas.addEventListener('pointerup', endDrag);
  canvas.addEventListener('pointercancel', endDrag);

  function drawGarmentSilhouette(W, H) {
    const { hex, seam } = state.swatch;
    const g = state.garment;
    const isHoodie = g === 'heavyweight-hoodie';
    const isSweat = g === 'crewneck-sweatshirt';
    const isOversized = g === 'oversized-tee';

    ctx.save();
    ctx.fillStyle = hex;
    ctx.strokeStyle = seam;
    ctx.lineWidth = 3;
    ctx.shadowColor = 'rgba(0,0,0,0.65)';
    ctx.shadowBlur = 28;
    ctx.shadowOffsetY = 14;

    ctx.beginPath();
    if (isHoodie || isSweat) {
      // Long-sleeve hoodie or crewneck silhouette
      ctx.moveTo(W * 0.34, H * 0.16);
      ctx.quadraticCurveTo(W * 0.5, H * (state.view === 'front' ? 0.23 : 0.18), W * 0.66, H * 0.16);
      ctx.lineTo(W * 0.84, H * 0.24);
      ctx.lineTo(W * 0.93, H * 0.66);
      ctx.lineTo(W * 0.82, H * 0.69);
      ctx.lineTo(W * 0.74, H * 0.42);
      ctx.lineTo(W * 0.73, H * 0.87);
      ctx.lineTo(W * 0.27, H * 0.87);
      ctx.lineTo(W * 0.26, H * 0.42);
      ctx.lineTo(W * 0.18, H * 0.69);
      ctx.lineTo(W * 0.07, H * 0.66);
      ctx.lineTo(W * 0.16, H * 0.24);
      ctx.closePath();
    } else {
      // Short-sleeve Tee silhouette (oversized drop-shoulder vs classic)
      const sleeveDrop = isOversized ? 0.47 : 0.43;
      const sleeveOut = isOversized ? 0.91 : 0.87;
      const torsoW = isOversized ? 0.24 : 0.22;
      ctx.moveTo(W * 0.36, H * 0.16);
      ctx.quadraticCurveTo(W * 0.5, H * (state.view === 'front' ? 0.25 : 0.19), W * 0.64, H * 0.16);
      ctx.lineTo(W * 0.82, H * 0.23);
      ctx.lineTo(W * sleeveOut, H * sleeveDrop);
      ctx.lineTo(W * (sleeveOut - 0.1), H * (sleeveDrop + 0.04));
      ctx.lineTo(W * (0.5 + torsoW), H * 0.41);
      ctx.lineTo(W * (0.5 + torsoW), H * 0.87);
      ctx.lineTo(W * (0.5 - torsoW), H * 0.87);
      ctx.lineTo(W * (0.5 - torsoW), H * 0.41);
      ctx.lineTo(W * (1 - sleeveOut + 0.1), H * (sleeveDrop + 0.04));
      ctx.lineTo(W * (1 - sleeveOut), H * sleeveDrop);
      ctx.lineTo(W * 0.18, H * 0.23);
      ctx.closePath();
    }
    ctx.fill();
    ctx.shadowColor = 'transparent';
    ctx.stroke();

    // Subtle studio lighting gradient over fabric
    const sheen = ctx.createLinearGradient(0, H * 0.12, W, H * 0.88);
    sheen.addColorStop(0, 'rgba(255,255,255,0.09)');
    sheen.addColorStop(0.45, 'rgba(255,255,255,0.01)');
    sheen.addColorStop(1, 'rgba(0,0,0,0.28)');
    ctx.fillStyle = sheen;
    ctx.fill();

    // Hoodie hood / pocket or collar ribbing details
    ctx.strokeStyle = seam;
    ctx.lineWidth = 2.5;
    if (isHoodie) {
      ctx.beginPath();
      ctx.moveTo(W * 0.34, H * 0.16);
      ctx.quadraticCurveTo(W * 0.5, H * 0.05, W * 0.66, H * 0.16);
      ctx.stroke();
      if (state.view === 'front') {
        // Drawstrings & kangaroo pocket outline
        ctx.beginPath();
        ctx.moveTo(W * 0.46, H * 0.22);
        ctx.lineTo(W * 0.46, H * 0.33);
        ctx.moveTo(W * 0.54, H * 0.22);
        ctx.lineTo(W * 0.54, H * 0.33);
        ctx.stroke();

        ctx.beginPath();
        ctx.moveTo(W * 0.34, H * 0.68);
        ctx.lineTo(W * 0.66, H * 0.68);
        ctx.lineTo(W * 0.69, H * 0.83);
        ctx.lineTo(W * 0.31, H * 0.83);
        ctx.closePath();
        ctx.stroke();
      }
    } else {
      // Ribbed collar
      ctx.beginPath();
      ctx.moveTo(W * 0.36, H * 0.175);
      ctx.quadraticCurveTo(W * 0.5, H * (state.view === 'front' ? 0.275 : 0.21), W * 0.64, H * 0.175);
      ctx.stroke();
    }

    // Subtle neck tag branding on back or inside collar
    ctx.fillStyle = 'rgba(212, 175, 55, 0.55)';
    ctx.font = '600 10px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('UMBRA REX', W * 0.5, H * (state.view === 'front' ? 0.23 : 0.22));
    ctx.restore();
  }

  function draw() {
    const W = canvas.width;
    const H = canvas.height;
    ctx.clearRect(0, 0, W, H);

    // Studio backdrop
    const bg = ctx.createRadialGradient(W * 0.5, H * 0.4, 40, W * 0.5, H * 0.5, W * 0.65);
    bg.addColorStop(0, '#1e1d26');
    bg.addColorStop(1, '#09090d');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, W, H);

    drawGarmentSilhouette(W, H);

    const zone = GARMENTS[state.garment].printZone;
    const zx = zone.x * W;
    const zy = zone.y * H;
    const zw = zone.w * W;
    const zh = zone.h * H;
    const cx = zx + zw / 2;
    const cy = zy + zh / 2;

    if (state.showGuide) {
      ctx.save();
      ctx.setLineDash([6, 6]);
      ctx.strokeStyle = 'rgba(212, 175, 55, 0.5)';
      ctx.lineWidth = 1.5;
      ctx.strokeRect(zx, zy, zw, zh);
      ctx.fillStyle = 'rgba(212, 175, 55, 0.72)';
      ctx.font = '600 11px sans-serif';
      ctx.textAlign = 'left';
      ctx.fillText(`PRINT ZONE (${state.view.toUpperCase()})`, zx, zy - 8);
      ctx.restore();
    }

    // Clip artwork & custom monogram inside garment body
    ctx.save();
    ctx.beginPath();
    ctx.rect(zx - 16, zy - 16, zw + 32, zh + 32);
    ctx.clip();

    ctx.translate(cx + state.offsetX, cy + state.offsetY);
    ctx.rotate((state.rotation * Math.PI) / 180);
    ctx.globalAlpha = state.opacity;

    if (state.artworkImg) {
      const ratio = Math.min((zw * 0.88) / state.artworkImg.width, (zh * 0.78) / state.artworkImg.height);
      const drawW = state.artworkImg.width * ratio * state.scale;
      const drawH = state.artworkImg.height * ratio * state.scale;
      ctx.drawImage(state.artworkImg, -drawW / 2, -drawH / 2, drawW, drawH);
    }

    if (state.text.trim()) {
      const textY = state.artworkImg ? zh * 0.34 : 0;
      ctx.fillStyle = state.textColor;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      const fontFamily =
        state.textFont === 'sans'
          ? '"Plus Jakarta Sans", "Inter", sans-serif'
          : '"Cinzel", Georgia, serif';
      ctx.font = `700 ${Math.round(22 * state.scale)}px ${fontFamily}`;
      ctx.fillText(state.text.trim(), 0, textY);
    }
    ctx.restore();

    updateSpecPill();

    // Watermark badge on preview
    ctx.save();
    ctx.fillStyle = 'rgba(246, 243, 235, 0.45)';
    ctx.font = '600 11px sans-serif';
    ctx.textAlign = 'right';
    ctx.fillText('UMBRA REX • VIRTUAL PREVIEW', W - 18, H - 16);
    ctx.restore();
  }

  draw();
}
