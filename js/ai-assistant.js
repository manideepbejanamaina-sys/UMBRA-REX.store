(function () {
  const ORDER_WEB_APP = "https://script.google.com/macros/s/AKfycbyFYpuZzqwFIaBjktdIIWOEOAoDDhjZ_qrno2EWaOdCE8tTV3iqgSFnFM0ootktIH16/exec";

  const KNOWLEDGE = [
    {
      keys: ["price", "cost", "rate", "how much", "pricing", "fee", "charge"],
      answer: "Here are our all-inclusive prices (with FREE pan-India shipping):<br>• <strong>180 GSM Regular Fit Tee:</strong> ₹899<br>• <strong>240 GSM Oversized Tee:</strong> ₹949<br>• <strong>300 GSM TriLayer Sweatshirt:</strong> ₹1,249<br>• <strong>260 GSM TriLayer Joggers / Baggy Pants:</strong> ₹1,299<br>• <strong>300 GSM TriLayer Hoodie:</strong> ₹1,349<br>• <strong>400 GSM Oversized Hoodie:</strong> ₹1,649<br><em>Add-ons: DTG Print (+₹30/pc), Front + Back Print (+₹150/pc).</em>"
    },
    {
      keys: ["size", "chest", "length", "fit", "measurement", "small", "medium", "large", "xl", "xxl"],
      answer: "<strong>Oversized Tee (240 GSM) Chest/Length (inches):</strong><br>• <strong>S:</strong> 42\" Chest | 27.5\" Length<br>• <strong>M:</strong> 44\" Chest | 28.5\" Length<br>• <strong>L:</strong> 46\" Chest | 29.5\" Length<br>• <strong>XL:</strong> 48\" Chest | 30.5\" Length<br>• <strong>XXL:</strong> 50\" Chest | 31.5\" Length<br><em>Tip: Pick your regular size for a true drop-shoulder oversized drape.</em>"
    },
    {
      keys: ["track", "tracking", "status", "where is my order", "awb", "courier", "dispatch"],
      answer: "You can check live production and courier AWB status anytime using your Order Reference ID (e.g. <strong>UR-1005</strong>) or 10-digit mobile number:<br><a href='" + ORDER_WEB_APP + "?page=track' target='_blank' style='color:#f4df9a;font-weight:bold;text-decoration:underline;'>Open Live Order Tracker -></a>"
    },
    {
      keys: ["delivery", "shipping", "days", "long", "time", "hyderabad", "india", "cod", "cash on delivery"],
      answer: "<strong>Pan-India Shipping:</strong> 100% FREE shipping on all orders! Custom garments are printed & dispatched in <strong>2–3 working days</strong> and delivered across India in <strong>5–8 working days</strong> (2–4 days within Hyderabad). All custom orders are prepaid via UPI/PhonePe."
    },
    {
      keys: ["design", "upload", "artwork", "copyright", "logo", "nike", "anime", "marvel", "png", "jpg", "file"],
      answer: "<strong>Custom Artwork Rules:</strong> Upload a high-resolution <strong>PNG or JPG</strong> (300 DPI recommended). Only 100% original artwork, custom typography, or graphics you own rights to are permitted. Copyrighted brand logos (Nike, Adidas, Marvel, DC, anime characters) or blurry screenshots are automatically blocked by our AI checker."
    },
    {
      keys: ["return", "refund", "exchange", "cancel", "defect", "damage"],
      answer: "<strong>Custom Return & Refund Policy:</strong> Because every piece is custom-printed to order, garments are non-returnable for size changes. However, if your item arrives damaged, defective, or misprinted, email us within <strong>48 hours of delivery</strong> with an unboxing video for a <strong>100% free replacement or full refund</strong>."
    },
    {
      keys: ["bulk", "college", "fest", "club", "team", "wholesale", "discount", "50", "100"],
      answer: "<strong>Bulk & College Fest Orders:</strong> Yes! You can add any <strong>N quantity</strong> directly inside our <a href='" + ORDER_WEB_APP + "' target='_blank' style='color:#f4df9a;font-weight:bold;text-decoration:underline;'>Custom Order Cart</a>, or reach out via our <strong>Contact Us</strong> section for custom 20+ piece club/fest batches."
    },
    {
      keys: ["gsm", "fabric", "cotton", "quality", "dtf", "dtg", "wash"],
      answer: "<strong>Fabric & Print Quality:</strong> We use 100% super-combed bio-washed cotton (180–240 GSM Tees, 260 GSM Joggers/Pants, 300 GSM TriLayer Fleece, and 400 GSM Heavyweight Hoodies). Wash inside-out in cold water; never iron directly over the print."
    }
  ];

  const style = document.createElement("style");
  style.textContent = `
    #ur-ai-fab {
      position: fixed; left: 18px; bottom: 18px; z-index: 9998;
      background: #141419; color: #f4df9a; border: 1px solid #d4af37;
      border-radius: 999px; padding: 12px 18px; font-family: inherit;
      font-weight: 700; font-size: 13.5px; cursor: pointer;
      box-shadow: 0 10px 28px rgba(0,0,0,0.65); display: flex; align-items: center; gap: 8px;
    }
    #ur-ai-box {
      position: fixed; left: 18px; bottom: 72px; z-index: 9999;
      width: min(370px, calc(100vw - 36px)); max-height: 74vh;
      background: #121218; border: 1px solid #d4af37; border-radius: 14px;
      box-shadow: 0 18px 48px rgba(0,0,0,0.8); display: none; flex-direction: column; overflow: hidden;
    }
    #ur-ai-msgs {
      padding: 14px; overflow-y: auto; flex: 1; display: flex; flex-direction: column; gap: 10px; font-size: 13px; line-height: 1.5;
    }
    .ur-msg-bot {
      background: #1d1d26; color: #f5f2eb; padding: 10px 12px; border-radius: 10px 10px 10px 2px; border: 1px solid #30303d; align-self: flex-start; max-width: 90%;
    }
    .ur-msg-user {
      background: linear-gradient(135deg, #f4df9a, #d4af37); color: #09090b; font-weight: 600; padding: 9px 12px; border-radius: 10px 10px 2px 10px; align-self: flex-end; max-width: 85%;
    }
    .ur-chips {
      display: flex; flex-wrap: wrap; gap: 6px; padding: 8px 12px; border-top: 1px solid #262630; background: #16161d;
    }
    .ur-chip {
      background: #23232e; color: #f4df9a; border: 1px solid #594514; border-radius: 999px;
      padding: 4px 10px; font-size: 11.5px; cursor: pointer;
    }
  `;
  document.head.appendChild(style);

  const fab = document.createElement("button");
  fab.id = "ur-ai-fab";
  fab.type = "button";
  fab.innerHTML = "✦ Ask UMBRA AI";
  document.body.appendChild(fab);

  const box = document.createElement("div");
  box.id = "ur-ai-box";
  box.innerHTML = `
    <div style="background:#181611;padding:12px 14px;border-bottom:1px solid #594514;display:flex;justify-content:space-between;align-items:center;">
      <div>
        <div style="color:#f4df9a;font-weight:700;font-size:13.5px;letter-spacing:0.5px;">UMBRA REX • AI CONCIERGE</div>
        <div style="color:#4ade80;font-size:11px;">● Instant Support Online</div>
      </div>
      <button type="button" id="ur-ai-close" style="background:none;border:none;color:#aaa;font-size:18px;cursor:pointer;">✕</button>
    </div>
    <div id="ur-ai-msgs">
      <div class="ur-msg-bot">Welcome to <strong>UMBRA REX</strong>! Ask me anything about prices, GSM fabric, sizing, custom artwork rules, delivery time, or order tracking.</div>
    </div>
    <div class="ur-chips">
      <button type="button" class="ur-chip" data-q="What are your prices?">Prices</button>
      <button type="button" class="ur-chip" data-q="Show size chart">Size Chart</button>
      <button type="button" class="ur-chip" data-q="Custom design rules">Design Rules</button>
      <button type="button" class="ur-chip" data-q="Track my order">Track Order</button>
      <button type="button" class="ur-chip" data-q="Delivery time & returns">Delivery & Returns</button>
    </div>
    <form id="ur-ai-form" style="display:flex;border-top:1px solid #333;background:#1a1a22;">
      <input type="text" id="ur-ai-input" placeholder="Ask a question..." autocomplete="off" style="flex:1;padding:11px 12px;border:none;background:transparent;color:#fff;font-size:13px;outline:none;" />
      <button type="submit" style="background:#d4af37;color:#09090b;border:none;padding:0 16px;font-weight:bold;cursor:pointer;">Send</button>
    </form>
  `;
  document.body.appendChild(box);

  const msgsEl = document.getElementById("ur-ai-msgs");
  const inputEl = document.getElementById("ur-ai-input");

  function findReply(text) {
    const q = text.toLowerCase();
    for (let i = 0; i < KNOWLEDGE.length; i++) {
      const item = KNOWLEDGE[i];
      for (let k = 0; k < item.keys.length; k++) {
        if (q.includes(item.keys[k])) return item.answer;
      }
    }
    return "I can help with <strong>prices (₹899–₹1,649)</strong>, <strong>size charts</strong>, <strong>custom design upload rules</strong>, <strong>pan-India delivery (5–8 days)</strong>, and <strong>live order tracking</strong>! Tap any quick topic below or <a href='" + ORDER_WEB_APP + "' target='_blank' style='color:#f4df9a;font-weight:bold;text-decoration:underline;'>open our Custom Order Form -></a>.";
  }

  function handleUserQuestion(q) {
    const clean = q.trim();
    if (!clean) return;
    const uDiv = document.createElement("div");
    uDiv.className = "ur-msg-user";
    uDiv.textContent = clean;
    msgsEl.appendChild(uDiv);

    const bDiv = document.createElement("div");
    bDiv.className = "ur-msg-bot";
    bDiv.innerHTML = findReply(clean);
    msgsEl.appendChild(bDiv);
    msgsEl.scrollTop = msgsEl.scrollHeight;
  }

  fab.addEventListener("click", () => {
    box.style.display = (box.style.display === "flex") ? "none" : "flex";
    if (box.style.display === "flex") inputEl.focus();
  });
  document.getElementById("ur-ai-close").addEventListener("click", () => { box.style.display = "none"; });

  box.querySelectorAll(".ur-chip").forEach((chip) => {
    chip.addEventListener("click", () => handleUserQuestion(chip.getAttribute("data-q")));
  });

  document.getElementById("ur-ai-form").addEventListener("submit", (e) => {
    e.preventDefault();
    const val = inputEl.value;
    inputEl.value = "";
    handleUserQuestion(val);
  });
})();
