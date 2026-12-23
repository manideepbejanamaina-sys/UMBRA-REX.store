(function () {
  const ORDER_WEB_APP = "https://script.google.com/macros/s/AKfycbyFYpuZzqwFIaBjktdIIWOEOAoDDhjZ_qrno2EWaOdCE8tTV3iqgSFnFM0ootktIH16/exec";

  const GARMENTS = [
    { id: "oversized-tee", name: "Oversized Tee (240 GSM)", price: "₹949", img: "./js/oversized-tee.jpg.jpg", zone: { x: 0.34, y: 0.28, w: 0.32, h: 0.38 } },
    { id: "classic-tee", name: "Regular Fit Tee (180 GSM)", price: "₹899", img: "./js/classic-tee.jpg.jpg", zone: { x: 0.35, y: 0.27, w: 0.30, h: 0.38 } },
    { id: "heavy-hoodie", name: "Oversized Hoodie (400 GSM)", price: "₹1,649", img: "./js/singlecolor-heavy-hoodie.jpg.jpg", zone: { x: 0.36, y: 0.33, w: 0.28, h: 0.28 } },
    { id: "trilayer-hoodie", name: "TriLayer Hoodie (300 GSM)", price: "₹1,349", img: "./js/heavy-hoodie.jpg (2).jpg", zone: { x: 0.36, y: 0.33, w: 0.28, h: 0.28 } },
    { id: "sweatshirt", name: "TriLayer Sweatshirt (300 GSM)", price: "₹1,249", img: "./js/sweatshirt.jpg.jpg", zone: { x: 0.35, y: 0.29, w: 0.30, h: 0.35 } },
    { id: "joggers", name: "TriLayer Joggers (260 GSM)", price: "₹1,299", img: "./js/joggers.jpg.jpg", zone: { x: 0.33, y: 0.28, w: 0.14, h: 0.22 } },
    { id: "baggy-pants", name: "Baggy Sweatpants (260 GSM)", price: "₹1,299", img: "./js/baggy-pants.jpg.jpg", zone: { x: 0.32, y: 0.28, w: 0.15, h: 0.22 } }
  ];

  const COLORS = [
    { name: "Black", hex: "#141519", light: false },
    { name: "White", hex: "#f4f4f6", light: true },
    { name: "Off White", hex: "#ece7dc", light: true },
    { name: "Navy Blue", hex: "#17233c", light: false },
    { name: "Royal Blue", hex: "#1d4ed8", light: false },
    { name: "Sky Blue", hex: "#7dd3fc", light: true },
    { name: "Olive Green", hex: "#3f4a36", light: false },
    { name: "Bottle Green", hex: "#143d29", light: false },
    { name: "Sage Green", hex: "#8fa38a", light: true },
    { name: "Lavender", hex: "#b8a9d6", light: true },
    { name: "Beige", hex: "#d6c5ad", light: true },
    { name: "Maroon", hex: "#581824", light: false },
    { name: "Mustard Yellow", hex: "#d49b27", light: true },
    { name: "Golden Yellow", hex: "#eab308", light: true },
    { name: "Coffee Brown", hex: "#473125", light: false },
    { name: "Dusty Pink", hex: "#d49ba7", light: true },
    { name: "Baby Pink", hex: "#f5c2d1", light: true },
    { name: "Charcoal Grey", hex: "#2e3138", light: false },
    { name: "Grey Melange", hex: "#9ca3af", light: true },
    { name: "Red", hex: "#b91c1c", light: false },
    { name: "Orange", hex: "#ea580c", light: false }
  ];

  const weaveCanvas = document.createElement("canvas");
  weaveCanvas.width = 24;
  weaveCanvas.height = 24;
  const wCtx = weaveCanvas.getContext("2d");
  wCtx.fillStyle = "rgba(255,255,255,0.04)";
  for (let y = 0; y < 24; y += 2) {
    for (let x = (y % 4 === 0 ? 0 : 1); x < 24; x += 2) wCtx.fillRect(x, y, 1, 1);
  }
  wCtx.fillStyle = "rgba(0,0,0,0.05)";
  for (let y = 1; y < 24; y += 2) {
    for (let x = (y % 4 === 1 ? 0 : 1); x < 24; x += 2) wCtx.fillRect(x, y, 1, 1);
  }

  function buildRealisticModal() {
    if (document.getElementById("ur-real-studio")) return;

    // Inject trigger banner right inside the inline Virtual Studio section too
    const studioTarget = document.getElementById("virtual-studio") || document.querySelector("canvas");
    if (studioTarget && !document.getElementById("ur-rs-inline-btn")) {
      const bar = document.createElement("div");
      bar.style.cssText = "text-align:center;margin:14px auto 18px;position:relative;z-index:5;";
      bar.innerHTML = `<button type="button" id="ur-rs-inline-btn" style="background:linear-gradient(135deg,#f4df9a,#d4af37);color:#09090b;border:none;border-radius:999px;padding:12px 24px;font-weight:800;font-size:13.5px;letter-spacing:0.6px;cursor:pointer;box-shadow:0 8px 24px rgba(212,175,55,0.35);">✦ OPEN PHOTO-REALISTIC FABRIC & 21-COLOR STUDIO</button>`;
      studioTarget.parentNode.insertBefore(bar, studioTarget);
    }

    const modal = document.createElement("div");
    modal.id = "ur-real-studio";
    modal.style.cssText = "position:fixed;inset:0;z-index:10000;background:rgba(5,6,8,0.94);backdrop-filter:blur(10px);display:none;align-items:center;justify-content:center;padding:16px;overflow-y:auto;";

    modal.innerHTML = `
      <div style="width:100%;max-width:920px;background:#111217;border:1px solid #d4af37;border-radius:16px;padding:22px;color:#f5f2eb;box-shadow:0 24px 70px rgba(0,0,0,0.9);">
        <div style="display:flex;justify-content:space-between;align-items:center;border-bottom:1px solid #2c2c38;padding-bottom:12px;margin-bottom:16px;">
          <div>
            <div style="color:#f4df9a;font-weight:700;font-size:17px;letter-spacing:1px;">UMBRA REX • PHOTO-REALISTIC GARMENT STUDIO</div>
            <div style="color:#9ca3af;font-size:12px;">Real cotton weave texture, fold shadows & ink absorption • Drag artwork on garment to position</div>
          </div>
          <button type="button" id="ur-rs-close" style="background:none;border:none;color:#aaa;font-size:22px;cursor:pointer;">✕</button>
        </div>

        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(300px,1fr));gap:20px;align-items:start;">
          <div style="background:#090a0d;border:1px solid #2a2a35;border-radius:12px;padding:12px;text-align:center;">
            <canvas id="ur-rs-canvas" width="520" height="580" style="width:100%;max-width:420px;height:auto;border-radius:8px;cursor:grab;background:#0d0e12;"></canvas>
            <div style="font-size:11.5px;color:#9ca3af;margin-top:8px;">Tip: Click & drag your artwork directly on the garment to move it</div>
          </div>

          <div style="display:flex;flex-direction:column;gap:12px;">
            <div>
              <label style="font-size:12px;color:#e5c76b;font-weight:bold;display:block;margin-bottom:4px;">1. Select Garment Silhouette</label>
              <select id="ur-rs-garment" style="width:100%;padding:10px;border-radius:8px;border:1px solid #3a3a48;background:#1b1c24;color:#fff;font-size:13px;">
                ${GARMENTS.map((g, i) => `<option value="${i}">${g.name} — ${g.price}</option>`).join("")}
              </select>
            </div>

            <div>
              <label style="font-size:12px;color:#e5c76b;font-weight:bold;display:block;margin-bottom:6px;">2. Select Qikink Fabric Shade (<span id="ur-rs-colname">Black</span>)</label>
              <div id="ur-rs-swatches" style="display:flex;flex-wrap:wrap;gap:6px;"></div>
            </div>

            <div>
              <label style="font-size:12px;color:#e5c76b;font-weight:bold;display:block;margin-bottom:4px;">3. Upload Your Custom Artwork (PNG / JPG)</label>
              <input type="file" id="ur-rs-upload" accept="image/png,image/jpeg" style="width:100%;padding:8px;border-radius:8px;border:1px solid #3a3a48;background:#1b1c24;color:#fff;font-size:12.5px;">
            </div>

            <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;">
              <div>
                <label style="font-size:11.5px;color:#ccc;display:block;">Artwork Scale (<span id="ur-rs-scaleval">100%</span>)</label>
                <input type="range" id="ur-rs-scale" min="35" max="155" value="100" style="width:100%;accent-color:#d4af37;">
              </div>
              <div>
                <label style="font-size:11.5px;color:#ccc;display:block;">Tilt / Angle (<span id="ur-rs-rotval">0°</span>)</label>
                <input type="range" id="ur-rs-rot" min="-30" max="30" value="0" style="width:100%;accent-color:#d4af37;">
              </div>
            </div>

            <div>
              <label style="font-size:11.5px;color:#ccc;display:block;">Ink Realistic Finish</label>
              <select id="ur-rs-finish" style="width:100%;padding:9px;border-radius:8px;border:1px solid #3a3a48;background:#1b1c24;color:#fff;font-size:12.5px;">
                <option value="dtf" selected>DTF Matte Press (Rich Vibrant Ink + Fabric Grain)</option>
                <option value="dtg">DTG Vintage Wash (Soft Ink Absorbed Into Cotton)</option>
              </select>
            </div>

            <div style="display:flex;gap:10px;margin-top:6px;">
              <button type="button" id="ur-rs-download" style="flex:1;padding:11px;border-radius:8px;border:1px solid #d4af37;background:#262011;color:#f4df9a;font-weight:bold;cursor:pointer;font-size:13px;">⬇ Download Realistic Preview</button>
              <a href="${ORDER_WEB_APP}" target="_blank" style="flex:1;padding:11px;border-radius:8px;background:#22c55e;color:#000;font-weight:bold;text-decoration:none;text-align:center;font-size:13px;">Order This Design -></a>
            </div>
          </div>
        </div>
      </div>
    `;
    document.body.appendChild(modal);

    const canvas = document.getElementById("ur-rs-canvas");
    const ctx = canvas.getContext("2d");
    let currentGarment = GARMENTS[0];
    let currentColor = COLORS[0];
    let baseImg = new Image();
    let artImg = null;
    let artOffset = { x: 0, y: 0 };
    let artScale = 1.0;
    let artRot = 0;
    let dragging = false;
    let dragStart = { x: 0, y: 0 };

    const swatchBox = document.getElementById("ur-rs-swatches");
    COLORS.forEach((c, idx) => {
      const b = document.createElement("button");
      b.type = "button";
      b.title = c.name;
      b.style.cssText = `width:24px;height:24px;border-radius:50%;background:${c.hex};border:${idx === 0 ? "2px solid #f4df9a" : "1px solid #555"};cursor:pointer;padding:0;`;
      b.addEventListener("click", () => {
        currentColor = c;
        document.getElementById("ur-rs-colname").textContent = c.name;
        swatchBox.querySelectorAll("button").forEach((el) => (el.style.border = "1px solid #555"));
        b.style.border = "2px solid #f4df9a";
        renderCanvas();
      });
      swatchBox.appendChild(b);
    });

    function loadGarmentImage() {
      baseImg = new Image();
      baseImg.crossOrigin = "anonymous";
baseImg.onload = renderCanvas;
baseImg.onerror = renderCanvas;
baseImg.src = currentGarment.img;
}
function renderCanvas() {
const W = canvas.width, H = canvas.height;
ctx.clearRect(0, 0, W, H);
const bg = ctx.createRadialGradient(W * 0.5, H * 0.42, 40, W * 0.5, H * 0.5, W * 0.72);
bg.addColorStop(0, "#1f212b");
bg.addColorStop(1, "#090a0e");
ctx.fillStyle = bg;
ctx.fillRect(0, 0, W, H);
const off = document.createElement("canvas");
off.width = W;
off.height = H;
const oCtx = off.getContext("2d");
if (baseImg && baseImg.complete && baseImg.naturalWidth > 0) {
const ratio = Math.min((W * 0.86) / baseImg.naturalWidth, (H * 0.88) / baseImg.naturalHeight);
const dw = baseImg.naturalWidth * ratio;
const dh = baseImg.naturalHeight * ratio;
const dx = (W - dw) / 2;
const dy = (H - dh) / 2;
oCtx.drawImage(baseImg, dx, dy, dw, dh);
oCtx.globalCompositeOperation = "source-atop";
oCtx.fillStyle = currentColor.hex;
oCtx.globalAlpha = currentColor.name === "Black" ? 0.55 : 0.78;
oCtx.fillRect(dx, dy, dw, dh);
oCtx.globalCompositeOperation = "multiply";
oCtx.globalAlpha = 0.88;
oCtx.drawImage(baseImg, dx, dy, dw, dh);
} else {
oCtx.fillStyle = currentColor.hex;
oCtx.beginPath();
oCtx.roundRect(W * 0.22, H * 0.14, W * 0.56, H * 0.72, 34);
oCtx.fill();
}
const pat = oCtx.createPattern(weaveCanvas, "repeat");
if (pat) {
oCtx.globalCompositeOperation = "source-atop";
oCtx.globalAlpha = 0.9;
oCtx.fillStyle = pat;
oCtx.fillRect(0, 0, W, H);
}
const shade = oCtx.createLinearGradient(W * 0.18, H * 0.15, W * 0.82, H * 0.85);
shade.addColorStop(0, "rgba(255,255,255,0.10)");
shade.addColorStop(0.5, "rgba(255,255,255,0.0)");
shade.addColorStop(1, "rgba(0,0,0,0.28)");
oCtx.globalCompositeOperation = "source-atop";
oCtx.globalAlpha = 1;
oCtx.fillStyle = shade;
oCtx.fillRect(0, 0, W, H);
ctx.save();
ctx.shadowColor = "rgba(0,0,0,0.65)";
ctx.shadowBlur = 26;
ctx.shadowOffsetY = 14;
ctx.drawImage(off, 0, 0);
ctx.restore();
const z = currentGarment.zone;
const cx = W * (z.x + z.w / 2) + artOffset.x;
const cy = H * (z.y + z.h / 2) + artOffset.y;
const maxW = W * z.w * artScale;
const maxH = H * z.h * artScale;
if (artImg && artImg.complete && artImg.naturalWidth > 0) {
const ar = Math.min(maxW / artImg.naturalWidth, maxH / artImg.naturalHeight);
const aw = artImg.naturalWidth * ar;
const ah = artImg.naturalHeight * ar;
const finish = document.getElementById("ur-rs-finish").value;
ctx.save();
ctx.translate(cx, cy);
ctx.rotate((artRot * Math.PI) / 180);
if (currentColor.light && finish === "dtg") {
ctx.globalCompositeOperation = "multiply";
ctx.globalAlpha = 0.92;
} else if (finish === "dtg") {
ctx.globalAlpha = 0.88;
} else {
ctx.globalAlpha = 0.96;
}
ctx.drawImage(artImg, -aw / 2, -ah / 2, aw, ah);
if (pat) {
ctx.globalCompositeOperation = "overlay";
ctx.globalAlpha = 0.45;
ctx.fillStyle = pat;
ctx.fillRect(-aw / 2, -ah / 2, aw, ah);
}
ctx.restore();
} else {
ctx.save();
ctx.strokeStyle = "rgba(244, 223, 154, 0.55)";
ctx.setLineDash([6, 4]);
ctx.lineWidth = 1.4;
ctx.strokeRect(W * z.x, H * z.y, W * z.w, H * z.h);
ctx.fillStyle = "rgba(244, 223, 154, 0.85)";
ctx.font = "12px Arial";
ctx.textAlign = "center";
ctx.fillText("UPLOAD ARTWORK TO PREVIEW", W * (z.x + z.w / 2), H * (z.y + z.h / 2));
ctx.restore();
}
}
canvas.addEventListener("mousedown", (e) => {
if (!artImg) return;
dragging = true;
canvas.style.cursor = "grabbing";
dragStart = { x: e.clientX - artOffset.x, y: e.clientY - artOffset.y };
});
window.addEventListener("mousemove", (e) => {
if (!dragging) return;
artOffset.x = e.clientX - dragStart.x;
artOffset.y = e.clientY - dragStart.y;
renderCanvas();
});
window.addEventListener("mouseup", () => {
dragging = false;
canvas.style.cursor = "grab";
});
document.getElementById("ur-rs-garment").addEventListener("change", (e) => {
currentGarment = GARMENTS[parseInt(e.target.value, 10) || 0];
artOffset = { x: 0, y: 0 };
loadGarmentImage();
});
document.getElementById("ur-rs-upload").addEventListener("change", (e) => {
const f = e.target.files[0];
if (!f) return;
const reader = new FileReader();
reader.onload = (ev) => {
artImg = new Image();
artImg.onload = () => { artOffset = { x: 0, y: 0 }; renderCanvas(); };
artImg.src = ev.target.result;
};
reader.readAsDataURL(f);
});
document.getElementById("ur-rs-scale").addEventListener("input", (e) => {
artScale = parseInt(e.target.value, 10) / 100;
document.getElementById("ur-rs-scaleval").textContent = e.target.value + "%";
renderCanvas();
});
document.getElementById("ur-rs-rot").addEventListener("input", (e) => {
artRot = parseInt(e.target.value, 10);
document.getElementById("ur-rs-rotval").textContent = e.target.value + "°";
renderCanvas();
});
document.getElementById("ur-rs-finish").addEventListener("change", renderCanvas);
document.getElementById("ur-rs-download").addEventListener("click", () => {
const link = document.createElement("a");
link.download = "UMBRA-REX-" + currentGarment.id + "-" + currentColor.name.replace(/\s+/g, "-") + ".png";
link.href = canvas.toDataURL("image/png");
link.click();
});
document.getElementById("ur-rs-close").addEventListener("click", () => { modal.style.display = "none"; });
modal.addEventListener("click", (e) => { if (e.target === modal) modal.style.display = "none"; });
const inlineBtn = document.getElementById("ur-rs-inline-btn");
if (inlineBtn) {
inlineBtn.addEventListener("click", () => {
modal.style.display = "flex";
loadGarmentImage();
});
}
document.addEventListener("click", (e) => {
const btn = e.target.closest("button, a");
if (!btn) return;
const txt = (btn.textContent || "").trim().toUpperCase();
if (txt === "OPEN VIRTUAL STUDIO" || txt === "REALISTIC STUDIO") {
e.preventDefault();
modal.style.display = "flex";
loadGarmentImage();
}
});
loadGarmentImage();
}
if (document.readyState === "loading") {
document.addEventListener("DOMContentLoaded", buildRealisticModal);
} else {
buildRealisticModal();
}
})();

