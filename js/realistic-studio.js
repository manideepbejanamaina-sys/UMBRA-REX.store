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

  function mountInlineStudio() {
    const mount = document.getElementById("ur-realistic-inline-mount");
    if (!mount || document.getElementById("ur-rs-canvas")) return;

    mount.innerHTML =
      '<div style="background:rgba(15,16,22,0.92);border:1px solid #d4af37;border-radius:16px;padding:24px;color:#f5f2eb;box-shadow:0 24px 60px rgba(0,0,0,0.85);">' +
        '<div style="border-bottom:1px solid #2c2c38;padding-bottom:14px;margin-bottom:20px;">' +
          '<div style="color:#f4df9a;font-weight:800;font-size:19px;letter-spacing:1.2px;">UMBRA REX • PHOTO-REALISTIC GARMENT STUDIO</div>' +
          '<div style="color:#9ca3af;font-size:13px;margin-top:4px;">Real cotton weave texture, fold shadows &amp; ink absorption across all 21 Qikink shades • Drag artwork on garment to position</div>' +
        '</div>' +
        '<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(310px,1fr));gap:24px;align-items:start;">' +
          '<div style="background:#090a0d;border:1px solid #2a2a35;border-radius:12px;padding:14px;text-align:center;">' +
            '<canvas id="ur-rs-canvas" width="520" height="580" style="width:100%;max-width:440px;height:auto;border-radius:8px;cursor:grab;background:#0d0e12;"></canvas>' +
            '<div style="font-size:12px;color:#9ca3af;margin-top:10px;">Tip: Click &amp; drag your artwork directly on the garment to move it</div>' +
          '</div>' +
          '<div style="display:flex;flex-direction:column;gap:14px;">' +
            '<div>' +
              '<label style="font-size:12.5px;color:#e5c76b;font-weight:bold;display:block;margin-bottom:5px;">1. Select Garment Silhouette</label>' +
              '<select id="ur-rs-garment" style="width:100%;padding:11px;border-radius:8px;border:1px solid #3a3a48;background:#1b1c24;color:#fff;font-size:13.5px;">' +
                GARMENTS.map(function (g, i) { return '<option value="' + i + '">' + g.name + ' — ' + g.price + '</option>'; }).join("") +
              '</select>' +
            '</div>' +
            '<div>' +
              '<label style="font-size:12.5px;color:#e5c76b;font-weight:bold;display:block;margin-bottom:6px;">2. Select Qikink Fabric Shade (<span id="ur-rs-colname">Black</span>)</label>' +
              '<div id="ur-rs-swatches" style="display:flex;flex-wrap:wrap;gap:7px;"></div>' +
            '</div>' +
            '<div>' +
              '<label style="font-size:12.5px;color:#e5c76b;font-weight:bold;display:block;margin-bottom:5px;">3. Upload Your Custom Artwork (PNG / JPG)</label>' +
              '<input type="file" id="ur-rs-upload" accept="image/png,image/jpeg" style="width:100%;padding:9px;border-radius:8px;border:1px solid #3a3a48;background:#1b1c24;color:#fff;font-size:13px;">' +
            '</div>' +
            '<div style="display:grid;grid-template-columns:1fr 1fr;gap:12px;">' +
              '<div>' +
                '<label style="font-size:12px;color:#ccc;display:block;">Artwork Scale (<span id="ur-rs-scaleval">100%</span>)</label>' +
                '<input type="range" id="ur-rs-scale" min="35" max="155" value="100" style="width:100%;accent-color:#d4af37;">' +
              '</div>' +
              '<div>' +
                '<label style="font-size:12px;color:#ccc;display:block;">Tilt / Angle (<span id="ur-rs-rotval">0°</span>)</label>' +
                '<input type="range" id="ur-rs-rot" min="-30" max="30" value="0" style="width:100%;accent-color:#d4af37;">' +
              '</div>' +
            '</div>' +
            '<div>' +
              '<label style="font-size:12px;color:#ccc;display:block;margin-bottom:4px;">Ink Realistic Finish</label>' +
              '<select id="ur-rs-finish" style="width:100%;padding:10px;border-radius:8px;border:1px solid #3a3a48;background:#1b1c24;color:#fff;font-size:13px;">' +
                '<option value="dtf" selected>DTF Matte Press (Rich Vibrant Ink + Fabric Grain)</option>' +
                         '<option value="dtg">DTG Vintage Wash (Soft Ink Absorbed Into Cotton)</option>' +
          '</select>' +
        '</div>' +
        '<div>' +
          '<label style="font-size:12px;color:#e5c76b;font-weight:bold;display:block;margin-bottom:4px;">UMBRA REX Brand Logo Strip Position</label>' +
          '<select id="ur-rs-brandpos" style="width:100%;padding:10px;border-radius:8px;border:1px solid #3a3a48;background:#1b1c24;color:#fff;font-size:13px;">' +
            '<option value="lc" selected>Left Chest Crest (+₹70)</option>' +
            '<option value="nk">Back Neck Collar Strip (+₹70)</option>' +
            '<option value="sl">Right Sleeve Strip (+₹70)</option>' +
            '<option value="leg">Thigh / Leg Strip — Joggers &amp; Pants (+₹70)</option>' +
            '<option value="none">No Brand Strip (Included)</option>' +
          '</select>' +
        '</div>' +
            '<div style="display:flex;gap:10px;margin-top:8px;">' +
              '<button type="button" id="ur-rs-download" style="flex:1;padding:12px;border-radius:8px;border:1px solid #d4af37;background:#262011;color:#f4df9a;font-weight:bold;cursor:pointer;font-size:13px;">⬇ Download Realistic PNG</button>' +
              '<a href="' + ORDER_WEB_APP + '" target="_blank" rel="noopener" style="flex:1;padding:12px;border-radius:8px;background:#22c55e;color:#000;font-weight:bold;text-decoration:none;text-align:center;font-size:13px;">Order This Design -></a>' +
            '</div>' +
          '</div>' +
        '</div>' +
      '</div>';
    const canvas = document.getElementById("ur-rs-canvas");
    const ctx = canvas.getContext("2d");
    let currentGarment = GARMENTS[0];
    let currentColor = COLORS[0];
    let baseImg = new Image();
    let artImg = null;
    let brandStripImg = new Image();
    brandStripImg.crossOrigin = "anonymous";
    brandStripImg.src = "./js/umbra-logo-strip.png";
    brandStripImg.onload = function () { if (typeof renderCanvas === "function") renderCanvas(); };

    let artOffset = { x: 0, y: 0 };
    let artScale = 1.0;
    let artRot = 0;
    let dragging = false;
    let dragStart = { x: 0, y: 0 };

    const swatchBox = document.getElementById("ur-rs-swatches");
    COLORS.forEach(function (c, idx) {
      const b = document.createElement("button");
      b.type = "button";
      b.title = c.name;
      b.style.cssText = "width:26px;height:26px;border-radius:50%;background:" + c.hex + ";border:" + (idx === 0 ? "2px solid #f4df9a" : "1px solid #555") + ";cursor:pointer;padding:0;";
      b.addEventListener("click", function () {
        currentColor = c;
        document.getElementById("ur-rs-colname").textContent = c.name;
        swatchBox.querySelectorAll("button").forEach(function (el) { el.style.border = "1px solid #555"; });
        b.style.border = "2px solid #f4df9a";
        renderCanvas();
      });
      swatchBox.appendChild(b);
    });

        function loadGarmentImage() {
      renderCanvas();
    }

    function drawBlankGarmentSilhouette(oCtx, W, H, id) {
      oCtx.fillStyle = currentColor.hex;
      oCtx.beginPath();
      if (id.includes("joggers") || id.includes("pants")) {
        // Tailored Joggers / Baggy Sweatpants silhouette
        oCtx.moveTo(W * 0.34, H * 0.14);
        oCtx.lineTo(W * 0.66, H * 0.14);
        oCtx.lineTo(W * 0.72, H * 0.86);
        oCtx.lineTo(W * 0.54, H * 0.86);
        oCtx.lineTo(W * 0.50, H * 0.44);
        oCtx.lineTo(W * 0.46, H * 0.86);
        oCtx.lineTo(W * 0.28, H * 0.86);
        oCtx.closePath();
        oCtx.fill();
      } else {
        // Realistic Drop-Shoulder Tee / Hoodie / Sweatshirt silhouette
        oCtx.moveTo(W * 0.38, H * 0.14);
        oCtx.quadraticCurveTo(W * 0.50, H * 0.21, W * 0.62, H * 0.14); // Neckline
        oCtx.lineTo(W * 0.78, H * 0.21); // Right shoulder
        oCtx.lineTo(W * 0.90, id.includes("hoodie") || id.includes("sweatshirt") ? H * 0.68 : H * 0.44); // Right sleeve
        oCtx.lineTo(W * 0.77, id.includes("hoodie") || id.includes("sweatshirt") ? H * 0.70 : H * 0.47);
        oCtx.lineTo(W * 0.73, H * 0.36); // Right armpit
        oCtx.lineTo(W * 0.74, H * 0.86); // Right torso hem
        oCtx.lineTo(W * 0.26, H * 0.86); // Bottom hem
        oCtx.lineTo(W * 0.27, H * 0.36); // Left armpit
        oCtx.lineTo(W * 0.23, id.includes("hoodie") || id.includes("sweatshirt") ? H * 0.70 : H * 0.47);
        oCtx.lineTo(W * 0.10, id.includes("hoodie") || id.includes("sweatshirt") ? H * 0.68 : H * 0.44); // Left sleeve
        oCtx.lineTo(W * 0.22, H * 0.21); // Left shoulder
        oCtx.closePath();
        oCtx.fill();

        // Hood contour if Hoodie
        if (id.includes("hoodie")) {
          oCtx.beginPath();
          oCtx.ellipse(W * 0.50, H * 0.13, W * 0.13, H * 0.06, 0, Math.PI, 0);
          oCtx.fill();
        }
      }
    }

    function renderCanvas() {
      const W = canvas.width, H = canvas.height;
      ctx.clearRect(0, 0, W, H);

      // Clean studio backdrop
      const bg = ctx.createRadialGradient(W * 0.5, H * 0.45, 30, W * 0.5, H * 0.5, W * 0.72);
      bg.addColorStop(0, "#1d1f29");
      bg.addColorStop(1, "#090a0e");
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, W, H);

      const off = document.createElement("canvas");
      off.width = W;
      off.height = H;
      const oCtx = off.getContext("2d");

      drawBlankGarmentSilhouette(oCtx, W, H, currentGarment.id);

      // Cotton weave micro-texture
      const pat = oCtx.createPattern(weaveCanvas, "repeat");
      if (pat) {
        oCtx.globalCompositeOperation = "source-atop";
        oCtx.globalAlpha = 0.95;
        oCtx.fillStyle = pat;
        oCtx.fillRect(0, 0, W, H);
      }

      // Natural studio chest & drape fold shadows
      const drape = oCtx.createLinearGradient(W * 0.20, H * 0.15, W * 0.80, H * 0.85);
      drape.addColorStop(0, "rgba(255,255,255,0.12)");
      drape.addColorStop(0.35, "rgba(255,255,255,0.03)");
      drape.addColorStop(0.65, "rgba(0,0,0,0.12)");
      drape.addColorStop(1, "rgba(0,0,0,0.32)");
      oCtx.globalCompositeOperation = "source-atop";
      oCtx.globalAlpha = 1;
      oCtx.fillStyle = drape;
      oCtx.fillRect(0, 0, W, H);

      ctx.save();
      ctx.shadowColor = "rgba(0,0,0,0.7)";
      ctx.shadowBlur = 28;
      ctx.shadowOffsetY = 14;
      ctx.drawImage(off, 0, 0);
      ctx.restore();

          // 1. Draw UMBRA REX Brand Strip ONLY when selected in dropdown (hidden if "none")
      var brandPosEl = document.getElementById("ur-rs-brandpos");
      var brandPos = brandPosEl ? brandPosEl.value : "lc";
      if (brandPos && brandPos !== "none") {
        var coords = {
          lc:  { x: W * 0.57, y: H * 0.25, w: 54, h: 17 },
          nk:  { x: W * 0.45, y: H * 0.21, w: 52, h: 16 },
          sl:  { x: W * 0.15, y: H * 0.33, w: 46, h: 15 },
          leg: { x: W * 0.56, y: H * 0.38, w: 52, h: 17 }
        }[brandPos];

        if (coords) {
          ctx.save();
          if (brandStripImg && brandStripImg.complete && brandStripImg.naturalWidth > 0) {
            ctx.globalAlpha = 0.95;
            ctx.drawImage(brandStripImg, coords.x, coords.y, coords.w, coords.h);
          } else {
            ctx.fillStyle = "rgba(12, 13, 18, 0.92)";
            ctx.strokeStyle = "#d4af37";
            ctx.lineWidth = 1.1;
            ctx.fillRect(coords.x, coords.y, coords.w, coords.h);
            ctx.strokeRect(coords.x, coords.y, coords.w, coords.h);
            ctx.fillStyle = "#f4df9a";
            ctx.font = "bold 7.5px Arial";
            ctx.textAlign = "center";
            ctx.fillText("UMBRA REX", coords.x + coords.w / 2, coords.y + 11);
          }
          ctx.restore();
        }
      }

      // 2. Draw customer artwork filling the print zone cleanly inside the garment
      const z = currentGarment.zone;
      const boxW = W * z.w * artScale;
      const boxH = H * z.h * artScale;
      const cx = W * (z.x + z.w / 2) + artOffset.x;
      const cy = H * (z.y + z.h / 2) + artOffset.y;

      if (artImg && artImg.complete && artImg.naturalWidth > 0) {
        const finish = document.getElementById("ur-rs-finish").value;
        ctx.save();
        drawBlankGarmentSilhouette(ctx, W, H, currentGarment.id);
        ctx.clip();

        ctx.translate(cx, cy);
        ctx.rotate((artRot * Math.PI) / 180);
        if (currentColor.light && finish === "dtg") {
          ctx.globalCompositeOperation = "multiply";
          ctx.globalAlpha = 0.92;
        } else {
          ctx.globalAlpha = finish === "dtg" ? 0.90 : 0.98;
        }
        ctx.drawImage(artImg, -boxW / 2, -boxH / 2, boxW, boxH);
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
      
      canvas.addEventListener("mousedown", function (e) {
      if (!artImg) return;
      dragging = true;
      canvas.style.cursor = "grabbing";
      dragStart = { x: e.clientX - artOffset.x, y: e.clientY - artOffset.y };
    });
    window.addEventListener("mousemove", function (e) {
      if (!dragging) return;
      artOffset.x = e.clientX - dragStart.x;
      artOffset.y = e.clientY - dragStart.y;
      renderCanvas();
    });
    window.addEventListener("mouseup", function () {
      dragging = false;
      canvas.style.cursor = "grab";
    });

    document.getElementById("ur-rs-garment").addEventListener("change", function (e) {
      currentGarment = GARMENTS[parseInt(e.target.value, 10) || 0];
      artOffset = { x: 0, y: 0 };
      renderCanvas();
    });

    // Automatically remove solid white backgrounds from uploaded JPG/PNGs so only the artwork prints
    document.getElementById("ur-rs-upload").addEventListener("change", function (e) {
      const f = e.target.files[0];
      if (!f) return;
      const reader = new FileReader();
      reader.onload = function (ev) {
        const raw = new Image();
        raw.onload = function () {
          const tmp = document.createElement("canvas");
          const w = tmp.width = raw.naturalWidth;
          const h = tmp.height = raw.naturalHeight;
          const tCtx = tmp.getContext("2d");
          tCtx.drawImage(raw, 0, 0);
          const imgData = tCtx.getImageData(0, 0, w, h);
          const d = imgData.data;

          // Sample top-left corner pixel to remove white, cream, or off-white outer backgrounds
          const bgR = d[0], bgG = d[1], bgB = d[2];
          const isLightBg = (bgR > 195 && bgG > 195 && bgB > 190);

          if (isLightBg) {
            const visited = new Uint8Array(w * h);
            const stack = [0, w - 1, (h - 1) * w, h * w - 1];
            while (stack.length > 0) {
              const idx = stack.pop();
              if (idx < 0 || idx >= w * h || visited[idx]) continue;
              visited[idx] = 1;
              const p = idx * 4;
              const diff = Math.abs(d[p] - bgR) + Math.abs(d[p + 1] - bgG) + Math.abs(d[p + 2] - bgB);
              if (diff < 65) {
                d[p + 3] = 0;
                const x = idx % w, y = (idx / w) | 0;
                if (x > 0) stack.push(idx - 1);
                if (x < w - 1) stack.push(idx + 1);
                if (y > 0) stack.push(idx - w);
                if (y < h - 1) stack.push(idx + w);
              }
            }
            tCtx.putImageData(imgData, 0, 0);
          }

          artImg = new Image();
          artImg.onload = function () { artOffset = { x: 0, y: 0 }; renderCanvas(); };
          artImg.src = tmp.toDataURL("image/png");
        };
        raw.src = ev.target.result;
      };
      reader.readAsDataURL(f);
    });

    document.getElementById("ur-rs-scale").addEventListener("input", function (e) {
      artScale = parseInt(e.target.value, 10) / 100;
      document.getElementById("ur-rs-scaleval").textContent = e.target.value + "%";
      renderCanvas();
    });

    document.getElementById("ur-rs-rot").addEventListener("input", function (e) {
      artRot = parseInt(e.target.value, 10);
      document.getElementById("ur-rs-rotval").textContent = e.target.value + "°";
      renderCanvas();
    });

    document.getElementById("ur-rs-finish").addEventListener("change", renderCanvas);
    document.getElementById("ur-rs-brandpos").addEventListener("change", renderCanvas);
    document.getElementById("ur-rs-download").addEventListener("click", function () {
      const link = document.createElement("a");
      link.download = "UMBRA-REX-" + currentGarment.id + "-" + currentColor.name.replace(/\s+/g, "-") + ".png";
      link.href = canvas.toDataURL("image/png");
      link.click();
    });

    loadGarmentImage();
  }
  function upgradeCatalogueButtons() {
    document.querySelectorAll("button, a").forEach(function (el) {
      var txt = (el.textContent || "").trim().toUpperCase();
      if (txt === "TRY VIRTUAL PREVIEW" || txt === "VIRTUAL STUDIO" || txt === "OPEN VIRTUAL STUDIO") {
        el.textContent = txt.includes("OPEN") ? "OPEN REALISTIC STUDIO" : "TRY REALISTIC STUDIO";
        if (el.tagName === "A") el.setAttribute("href", "#realistic-studio");
        el.addEventListener("click", function (e) {
          e.preventDefault();
          var card = el.closest(".product-card, article, .card, div");
          var cardText = card ? (card.textContent || "").toLowerCase() : "";
          var sel = document.getElementById("ur-rs-garment");
          if (sel) {
            if (cardText.includes("regular fit")) sel.value = "1";
            else if (cardText.includes("400 gsm")) sel.value = "2";
            else if (cardText.includes("trilayer hoodie")) sel.value = "3";
            else if (cardText.includes("sweatshirt")) sel.value = "4";
            else if (cardText.includes("joggers")) sel.value = "5";
            else if (cardText.includes("baggy")) sel.value = "6";
            else sel.value = "0";
            sel.dispatchEvent(new Event("change"));
          }
          var target = document.getElementById("realistic-studio");
          if (target) target.scrollIntoView({ behavior: "smooth" });
        });
      }
    });
  }
  setTimeout(upgradeCatalogueButtons, 400);
  setTimeout(upgradeCatalogueButtons, 1500);

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", mountInlineStudio);
  } else {
    mountInlineStudio();
  }
})();


