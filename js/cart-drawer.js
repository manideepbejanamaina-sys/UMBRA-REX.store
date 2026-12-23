(function () {
  const ORDER_WEB_APP = "https://script.google.com/macros/s/AKfycbyFYpuZzqwFIaBjktdIIWOEOAoDDhjZ_qrno2EWaOdCE8tTV3iqgSFnFM0ootktIH16/exec";
  const STORAGE_KEY = "umbra_rex_store_cart_v1";

  const ITEMS = [
    {
      name: "Regular Fit T-Shirt (180 GSM)",
      price: 899,
      colors: ["Black", "White", "Navy Blue", "Charcoal Melange", "Grey Melange", "Royal Blue", "Sky Blue", "Olive Green", "Bottle Green", "Mustard Yellow", "Golden Yellow", "Maroon", "Red", "Orange", "Baby Pink", "Lavender", "Beige"],
      sizes: ["XS", "S", "M", "L", "XL", "XXL", "3XL"]
    },
    {
      name: "Oversized T-Shirt (240 GSM)",
      price: 949,
      colors: ["Black", "White", "Navy Blue", "Olive Green", "Lavender", "Beige", "Off White", "Maroon", "Mustard Yellow", "Sage Green", "Coffee Brown", "Dusty Pink", "Charcoal Grey", "Royal Blue"],
      sizes: ["XS", "S", "M", "L", "XL", "XXL"]
    },
    {
      name: "TriLayer Sweatshirt (300 GSM)",
      price: 1249,
      colors: ["Black", "White", "Navy Blue", "Grey Melange", "Olive Green", "Maroon", "Lavender", "Beige", "Mustard Yellow"],
      sizes: ["S", "M", "L", "XL", "XXL"]
    },
    {
      name: "TriLayer Hoodie (300 GSM)",
      price: 1349,
      colors: ["Black", "White", "Navy Blue", "Grey Melange", "Olive Green", "Maroon", "Lavender", "Beige", "Royal Blue"],
      sizes: ["S", "M", "L", "XL", "XXL"]
    },
    {
      name: "Oversized Hoodie (400 GSM)",
      price: 1649,
      colors: ["Black", "White", "Navy Blue", "Olive Green", "Beige", "Lavender", "Maroon", "Charcoal Grey"],
      sizes: ["S", "M", "L", "XL", "XXL"]
    },
    {
      name: "TriLayer Comfort Joggers (260 GSM)",
      price: 1299,
      colors: ["Black", "Navy Blue", "Grey Melange", "Olive Green", "Charcoal Grey"],
      sizes: ["S", "M", "L", "XL", "XXL"]
    },
    {
      name: "Baggy Sweatpants (260 GSM)",
      price: 1299,
      colors: ["Black", "Navy Blue", "Grey Melange", "Olive Green", "Beige"],
      sizes: ["S", "M", "L", "XL", "XXL"]
    }
  ];

  function loadCart() {
    try { return JSON.parse(localStorage.getItem(STORAGE_KEY)) || []; } catch (e) { return []; }
  }
  function saveCart(cart) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(cart));
  }

  const style = document.createElement("style");
  style.textContent = `
    #ur-cart-fab {
      position: fixed; right: 18px; bottom: 18px; z-index: 9998;
      background: linear-gradient(135deg, #f4df9a, #d4af37); color: #09090b;
      border: none; border-radius: 999px; padding: 13px 20px;
      font-family: inherit; font-weight: 700; font-size: 14px; cursor: pointer;
      box-shadow: 0 10px 28px rgba(0,0,0,0.65); display: flex; align-items: center; gap: 8px;
    }
    #ur-cart-modal {
      position: fixed; inset: 0; z-index: 9999; background: rgba(0,0,0,0.78);
      display: none; align-items: center; justify-content: center; padding: 16px;
    }
    #ur-cart-panel {
      width: 100%; max-width: 480px; max-height: 88vh; overflow-y: auto;
      background: #121218; border: 1px solid #d4af37; border-radius: 14px;
      padding: 20px; color: #f6f3eb; font-family: inherit;
    }
    .ur-row { display: flex; gap: 8px; margin-top: 8px; }
    .ur-panel-input {
      width: 100%; padding: 9px 10px; border-radius: 8px;
      border: 1px solid #3a3a48; background: #1c1c24; color: #fff; font-size: 13px;
    }
    .ur-item-card {
      display: flex; justify-content: space-between; align-items: center;
      background: #1b1b22; border: 1px solid #30303d; border-radius: 8px;
      padding: 10px 12px; margin-top: 8px; font-size: 13px;
    }
  `;
  document.head.appendChild(style);

  const fab = document.createElement("button");
  fab.id = "ur-cart-fab";
  fab.type = "button";
  document.body.appendChild(fab);

  const modal = document.createElement("div");
  modal.id = "ur-cart-modal";
  modal.innerHTML = `
    <div id="ur-cart-panel">
      <div style="display:flex;justify-content:space-between;align-items:center;border-bottom:1px solid #333;padding-bottom:10px;">
        <strong style="color:#f4df9a;letter-spacing:1px;font-size:16px;">UMBRA REX • YOUR CART</strong>
        <button type="button" id="ur-cart-close" style="background:none;border:none;color:#aaa;font-size:20px;cursor:pointer;">✕</button>
      </div>

      <div style="margin-top:12px;">
        <label style="font-size:12px;color:#bbb;">Quick-Add Garment</label>
        <select id="ur-sel-item" class="ur-panel-input" style="margin-top:4px;">
          ${ITEMS.map((it, idx) => `<option value="${idx}">${it.name} — ₹${it.price}</option>`).join("")}
        </select>
        <div class="ur-row">
          <select id="ur-sel-color" class="ur-panel-input"></select>
          <select id="ur-sel-size" class="ur-panel-input"></select>
          <input type="number" id="ur-sel-qty" class="ur-panel-input" value="1" min="1" max="500" placeholder="Qty (N)">
        </div>
        <button type="button" id="ur-add-btn" style="width:100%;margin-top:10px;padding:10px;border-radius:8px;border:1px solid #d4af37;background:#292211;color:#f4df9a;font-weight:bold;cursor:pointer;">+ Add Piece(s) to Cart</button>
      </div>

      <div id="ur-cart-list" style="margin-top:14px;"></div>

      <div style="display:flex;justify-content:space-between;align-items:center;border-top:1px solid #4d3e14;margin-top:14px;padding-top:12px;">
        <span style="color:#e5c76b;font-weight:bold;font-size:13px;">ESTIMATED TOTAL</span>
        <strong id="ur-cart-total" style="font-size:20px;color:#fff;">₹0</strong>
      </div>

      <a id="ur-checkout-link" href="${ORDER_WEB_APP}" target="_blank" rel="noopener" style="display:block;text-align:center;margin-top:14px;padding:13px;border-radius:8px;background:#22c55e;color:#000;font-weight:bold;text-decoration:none;font-size:14px;">Upload Custom Artwork & Checkout -></a>
    </div>
  `;
  document.body.appendChild(modal);

  function syncOptionsForGarment() {
    const idx = parseInt(document.getElementById("ur-sel-item").value, 10) || 0;
    const item = ITEMS[idx];
    const colorSel = document.getElementById("ur-sel-color");
    const sizeSel = document.getElementById("ur-sel-size");

    colorSel.innerHTML = item.colors.map((c) => `<option value="${c}">${c}</option>`).join("");
    sizeSel.innerHTML = item.sizes.map((s) => `<option value="${s}" ${s === "L" ? "selected" : ""}>${s}</option>`).join("");
  }

  document.getElementById("ur-sel-item").addEventListener("change", syncOptionsForGarment);
  syncOptionsForGarment();

  function render() {
    const cart = loadCart();
    let totalPieces = 0;
    let totalAmount = 0;
    const listEl = document.getElementById("ur-cart-list");

    if (cart.length === 0) {
      listEl.innerHTML = `<p style="font-size:13px;color:#888;text-align:center;margin:12px 0;">Your cart is empty. Add any item & quantity above.</p>`;
    } else {
      listEl.innerHTML = cart.map((c, i) => {
        const sub = c.price * c.qty;
        totalPieces += c.qty;
        totalAmount += sub;
        return `
          <div class="ur-item-card">
            <div>
              <div style="font-weight:bold;">${c.qty}× ${c.name}</div>
              <div style="font-size:12px;color:#bbb;">${c.color} • Size ${c.size} • <span style="color:#f4df9a;">₹${sub.toLocaleString("en-IN")}</span></div>
            </div>
            <button type="button" data-rm="${i}" style="background:#7f1d1d;color:#fecaca;border:none;border-radius:6px;padding:5px 9px;cursor:pointer;font-size:12px;">✕</button>
          </div>`;
      }).join("");
    }

    fab.textContent = `🛒 Cart (${totalPieces})`;
    document.getElementById("ur-cart-total").textContent = "₹" + totalAmount.toLocaleString("en-IN");

    listEl.querySelectorAll("[data-rm]").forEach((btn) => {
      btn.addEventListener("click", function () {
        const idx = parseInt(this.getAttribute("data-rm"), 10);
        const updated = loadCart();
        updated.splice(idx, 1);
        saveCart(updated);
        render();
      });
    });
  }

  fab.addEventListener("click", () => { modal.style.display = "flex"; render(); });
  document.getElementById("ur-cart-close").addEventListener("click", () => { modal.style.display = "none"; });
  modal.addEventListener("click", (e) => { if (e.target === modal) modal.style.display = "none"; });

  document.getElementById("ur-add-btn").addEventListener("click", () => {
    const item = ITEMS[parseInt(document.getElementById("ur-sel-item").value, 10)];
    const color = document.getElementById("ur-sel-color").value;
    const size = document.getElementById("ur-sel-size").value;
    const qty = Math.max(1, parseInt(document.getElementById("ur-sel-qty").value, 10) || 1);
    const cart = loadCart();
    const existing = cart.find((c) => c.name === item.name && c.color === color && c.size === size);
    if (existing) {
      existing.qty += qty;
    } else {
      cart.push({ name: item.name, price: item.price, color, size, qty });
    }
    saveCart(cart);
    document.getElementById("ur-sel-qty").value = "1";
    render();
  });

  render();
})();
