(function () {
  const $ = s => document.querySelector(s);
  const C = Velora.cart, M = Velora.money, root = $("#checkoutRoot");
  const FREE_OVER = 150, STD = 12, EXP = 25; // sample shipping values
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

  const items = C.items().map(i => ({ ...i, p: Velora.find(i.id) })).filter(i => i.p);
  if (!items.length) {
    root.innerHTML = '<div class="cart-empty"><p>Your bag is empty.</p><a class="btn btn--solid" href="shop.html">Start shopping <span aria-hidden="true">→</span></a></div>';
    return;
  }
  const sub = items.reduce((n, i) => n + i.p.price * i.qty, 0);
  const shipCost = m => (m === "express" ? EXP : sub >= FREE_OVER ? 0 : STD);

  const fld = (id, label, extra = "", cls = "") =>
    `<div class="fld ${cls}"><label for="${id}">${label}</label><input id="${id}" name="${id}" ${extra} aria-describedby="${id}-err"><p class="err" id="${id}-err"></p></div>`;

  root.innerHTML = `
  <div class="checkout">
    <form id="coForm" novalidate>
      <h2>Contact</h2>
      <div class="grid2">${fld("email", "Email", 'type="email" autocomplete="email"')}${fld("phone", "Phone", 'type="tel" autocomplete="tel"')}</div>
      <h2>Shipping address</h2>
      <div class="grid2">${fld("first", "First name", 'autocomplete="given-name"')}${fld("last", "Last name", 'autocomplete="family-name"')}</div>
      ${fld("address", "Address", 'autocomplete="address-line1"')}
      <div class="grid3">${fld("city", "City", 'autocomplete="address-level2"')}${fld("state", "State / Region", 'autocomplete="address-level1"')}${fld("zip", "ZIP / PIN code", 'autocomplete="postal-code"')}</div>
      <div class="fld"><label for="country">Country</label>
        <select id="country" autocomplete="country-name"><option>United States</option><option>India</option><option>United Kingdom</option><option>Canada</option></select></div>
      <h2>Delivery</h2>
      <label class="opt box"><input type="radio" name="ship" value="standard" checked><span>Standard, 3 to 6 days</span><b id="stdPrice"></b></label>
      <label class="opt box"><input type="radio" name="ship" value="express"><span>Express, 1 to 2 days</span><b>${M(EXP)}</b></label>
      <h2>Payment</h2>
      <label class="opt box"><input type="radio" name="pay" value="cod" checked><span>Cash on delivery</span></label>
      <label class="opt box"><input type="radio" name="pay" value="online"><span>Card / UPI (online)</span></label>
      <p class="note">Online payment is a placeholder for now. We'll connect Razorpay or Stripe with the backend, so no card details are collected here.</p>
      <p class="err form-err" id="formErr" role="alert"></p>
      <button class="btn btn--solid place" type="submit">Place order <span aria-hidden="true">→</span></button>
    </form>
    <aside class="summary" aria-label="Order summary">
      <h2>Order summary</h2>
      <ul class="mini">${items.map(i => `<li><span class="mini__img"><img src="${i.p.image}" alt="" onerror="this.remove()"><em class="mini__q">${i.qty}</em></span><span class="mini__t">${esc(i.p.name)}<small>${esc(i.p.color)} / ${esc(i.size)}</small></span><b>${M(i.p.price * i.qty)}</b></li>`).join("")}</ul>
      <dl><div><dt>Subtotal</dt><dd>${M(sub)}</dd></div><div><dt>Shipping</dt><dd id="sShip"></dd></div><div class="tot"><dt>Total</dt><dd id="sTotal"></dd></div></dl>
      <a class="link" href="cart.html">← Edit bag</a>
    </aside>
  </div>`;

  const method = () => document.querySelector("input[name=ship]:checked").value;
  function totals() {
    const sc = shipCost(method());
    $("#stdPrice").textContent = sub >= FREE_OVER ? "Free" : M(STD);
    $("#sShip").textContent = sc ? M(sc) : "Free";
    $("#sTotal").textContent = M(sub + sc);
  }
  document.querySelectorAll("input[name=ship]").forEach(r => r.addEventListener("change", totals));
  totals();
  // If the customer is logged in, fill in what we already know.
  if (location.protocol.indexOf("http") === 0) {
    fetch("/api/auth/me").then(r => (r.ok ? r.json() : null)).then(u => {
      if (!u) return;
      const set = (id, val) => { const el = $("#" + id); if (el && !el.value) el.value = val; };
      const parts = u.name.split(" ");
      set("email", u.email); set("first", parts[0]); set("last", parts.slice(1).join(" "));
    }).catch(() => {});
  }

  // ---- validation ----
  const rules = {
    email: v => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v) || "Enter a valid email, like name@example.com.",
    phone: v => { const d = v.replace(/\D/g, ""); return (d.length >= 7 && d.length <= 15) || "Enter a valid phone number (7 to 15 digits)."; },
    first: v => v.length > 0 || "Enter your first name.",
    last: v => v.length > 0 || "Enter your last name.",
    address: v => v.length > 4 || "Enter your street address.",
    city: v => v.length > 0 || "Enter your city.",
    state: v => v.length > 0 || "Enter your state or region.",
    zip: v => /^[A-Za-z0-9 -]{3,10}$/.test(v) || "Enter a valid ZIP / PIN code."
  };
  function check(id) {
    const el = $("#" + id), r = rules[id](el.value.trim());
    $("#" + id + "-err").textContent = r === true ? "" : r;
    el.setAttribute("aria-invalid", String(r !== true));
    return r === true;
  }
  Object.keys(rules).forEach(id => $("#" + id).addEventListener("blur", () => check(id)));

  $("#coForm").addEventListener("submit", async e => {
    e.preventDefault();
    const bad = Object.keys(rules).filter(id => !check(id));
    if (bad.length) { $("#" + bad[0]).focus(); return; }
    const v = id => $("#" + id).value.trim();
    const m = method(), sc = shipCost(m);
    const btn = $(".place"), errBox = $("#formErr");
    errBox.textContent = ""; btn.disabled = true;
    const order = {
      id: "VEL-" + Date.now().toString(36).toUpperCase().slice(-6),
      date: new Date().toISOString(),
      status: "Pending",
      customer: { email: v("email"), phone: v("phone"), first: v("first"), last: v("last") },
      address: { line: v("address"), city: v("city"), state: v("state"), zip: v("zip"), country: $("#country").value },
      shipping: m, payment: document.querySelector("input[name=pay]:checked").value,
      items: items.map(i => ({ id: i.id, name: i.p.name, color: i.p.color, size: i.size, qty: i.qty, price: i.p.price })),
      subtotal: sub, shippingCost: sc, total: sub + sc
    };
    // When the backend is running, it saves the order and calculates the real prices.
    if (location.protocol.indexOf("http") === 0) {
      try {
        const res = await fetch("/api/orders", {
          method: "POST", headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ customer: order.customer, address: order.address, shipping: m, payment: order.payment, items: items.map(i => ({ id: i.id, size: i.size, qty: i.qty })) })
        });
        if (res.ok) {
          const s = await res.json();
          Object.assign(order, { id: s.id, subtotal: s.subtotal, shippingCost: s.shippingCost, total: s.total, saved: "server" });
        } else if (res.status !== 404 && res.status !== 405) {
          const d = await res.json().catch(() => ({}));
          errBox.textContent = typeof d.detail === "string" ? d.detail : "Please check your details and try again.";
          btn.disabled = false; return;
        }
      } catch (err) { /* no backend: fall back to a browser-only demo order */ }
    }
    if (order.saved !== "server") {
      try { const all = JSON.parse(localStorage.getItem("velora_orders")) || []; all.push(order); localStorage.setItem("velora_orders", JSON.stringify(all)); } catch (err) {}
    }
    C.clear();
    $("#coTitle").textContent = "Thank you, " + order.customer.first + ".";
    root.innerHTML = `
      <div class="done">
        <p class="eyebrow">Order confirmed</p>
        <h2>Order ${order.id}</h2>
        <p>We've received your order and will send updates to <b>${esc(order.customer.email)}</b>.</p>
        <dl class="done__d">
          <div><dt>Ship to</dt><dd>${esc(order.address.line)}, ${esc(order.address.city)}, ${esc(order.address.state)} ${esc(order.address.zip)}, ${esc(order.address.country)}</dd></div>
          <div><dt>Delivery</dt><dd>${order.shipping === "express" ? "Express" : "Standard"}</dd></div>
          <div><dt>Payment</dt><dd>${order.payment === "cod" ? "Cash on delivery" : "Online (pending)"}</dd></div>
          <div><dt>Total</dt><dd>${M(order.total)}</dd></div>
        </dl>
        <p class="note">${order.saved === "server" ? "Your order has been saved. You can follow it in the admin panel." : "This is a design demo, so no real order was placed and nothing will be shipped."}</p>
        <a class="btn btn--solid" href="shop.html">Continue shopping <span aria-hidden="true">→</span></a>
      </div>`;
    window.scrollTo({ top: 0 });
  });
})();
