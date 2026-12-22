(function () {
  const $ = s => document.querySelector(s);
  const root = $("#accountRoot");
  const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const money = Velora.money;

  async function call(path, method, json) {
    const r = await fetch("/api/" + path, { method, headers: json ? { "Content-Type": "application/json" } : {}, body: json ? JSON.stringify(json) : undefined });
    const d = await r.json().catch(() => ({}));
    if (!r.ok) { const e = new Error(typeof d.detail === "string" ? d.detail : "Please check the details and try again."); e.status = r.status; throw e; }
    return d;
  }

  if (location.protocol.indexOf("http") !== 0) {
    root.innerHTML = '<p class="empty">Accounts need the backend. Start it and open the shop at <b>http://127.0.0.1:8000/</b>.</p>';
    return;
  }

  const fld = (id, label, type, ac) => `<div class="fld"><label for="${id}">${label}</label><input id="${id}" type="${type}" autocomplete="${ac}" required></div>`;

  function showAuth(mode) {
    $("#acctTitle").textContent = mode === "login" ? "Log in" : "Create account";
    root.innerHTML = `
      <div class="auth">
        <form id="authForm" novalidate>
          ${mode === "register" ? fld("a_name", "Full name", "text", "name") : ""}
          ${fld("a_email", "Email", "email", "email")}
          ${fld("a_pw", mode === "register" ? "Password (8+ characters)" : "Password", "password", mode === "register" ? "new-password" : "current-password")}
          <p class="err form-err" id="aErr" role="alert"></p>
          <button class="btn btn--solid place" type="submit">${mode === "login" ? "Log in" : "Create account"} <span aria-hidden="true">→</span></button>
        </form>
        <p class="switch">${mode === "login" ? 'New to Velora? <button type="button" id="sw">Create an account</button>' : 'Already have an account? <button type="button" id="sw">Log in</button>'}</p>
      </div>`;
    $("#sw").onclick = () => showAuth(mode === "login" ? "register" : "login");
    $("#authForm").addEventListener("submit", async e => {
      e.preventDefault();
      const err = $("#aErr"), email = $("#a_email").value.trim(), pw = $("#a_pw").value;
      err.textContent = "";
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) { err.textContent = "Enter a valid email address."; return; }
      if (mode === "register") {
        if (!$("#a_name").value.trim()) { err.textContent = "Enter your name."; return; }
        if (pw.length < 8) { err.textContent = "Password must be at least 8 characters."; return; }
      }
      try {
        const u = await call(mode === "login" ? "auth/login" : "auth/register", "POST",
          mode === "login" ? { email, password: pw } : { name: $("#a_name").value.trim(), email, password: pw });
        showAccount(u);
      } catch (x) { err.textContent = x.message; }
    });
  }

  async function showAccount(u) {
    $("#acctTitle").textContent = "Hi, " + u.name.split(" ")[0] + ".";
    root.innerHTML = `
      <div class="acct">
        <div class="acct__top"><p class="muted">${esc(u.email)}</p><button class="btn btn--ghost" id="out" type="button">Log out</button></div>
        <h2>My orders</h2><div id="orders"><p class="muted">Loading…</p></div>
      </div>`;
    $("#out").onclick = async () => { try { await call("auth/logout", "POST"); } catch (e) {} showAuth("login"); };
    try {
      const list = await call("me/orders", "GET");
      $("#orders").innerHTML = list.length ? list.map(o => `
        <article class="aorder">
          <div class="aorder__top"><b>${esc(o.id)}</b><span class="pill">${esc(o.status)}</span><span class="muted">${esc(new Date(o.created).toLocaleDateString())}</span><b class="price">${money(o.total)}</b></div>
          <ul>${o.items.map(i => `<li>${i.qty} × ${esc(i.name)} <span class="muted">(${esc(i.color)}, ${esc(i.size)})</span></li>`).join("")}</ul>
        </article>`).join("") : '<p class="muted">No orders yet. <a class="link" href="shop.html">Start shopping →</a></p>';
    } catch (e) { $("#orders").innerHTML = '<p class="err">Could not load your orders.</p>'; }
  }

  function showNoBackend() {
    $("#acctTitle").textContent = "Account";
    root.innerHTML = '<p class="empty">Login and My Orders are not part of this design demo. <a class="link" href="shop.html">Back to shop →</a></p>';
  }

  call("auth/me", "GET").then(showAccount).catch(e => (e.status === 401 ? showAuth("login") : showNoBackend()));
})();
