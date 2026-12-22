(function () {
  const $ = (s, r = document) => r.querySelector(s);
  const money = n => "$" + (Number(n) % 1 ? Number(n).toFixed(2) : Number(n).toFixed(0));
  const KEY = "velora_cart_v2";

  // ---- Cart (saved in the browser, shared by all pages) ----
  const read = () => { try { return JSON.parse(localStorage.getItem(KEY)) || []; } catch (e) { return []; } };
  const write = items => { try { localStorage.setItem(KEY, JSON.stringify(items)); } catch (e) {} showCart(); };
  const cart = {
    items: read,
    count: () => read().reduce((n, i) => n + i.qty, 0),
    add(id, size, qty) {
      const items = read(), hit = items.find(i => i.id === id && i.size === size);
      if (hit) hit.qty = Math.min(10, hit.qty + qty); else items.push({ id, size, qty });
      write(items);
    },
    setQty(id, size, qty) {
      write(read().map(i => (i.id === id && i.size === size ? { ...i, qty: Math.max(1, Math.min(10, qty)) } : i)));
    },
    remove(id, size) { write(read().filter(i => !(i.id === id && i.size === size))); },
    clear() { write([]); }
  };
  function showCart() {
    const c = $("#cartCount"), n = cart.count();
    if (c) { c.hidden = n < 1; c.textContent = n; }
  }

  window.Velora = {
    money, cart,
    find: id => window.PRODUCTS.find(p => p.id === Number(id)),
    cardHTML: p => `
      <article class="card">
        <div class="card__img">
          <img src="${p.image}" alt="${p.name}, ${p.color}" loading="lazy" onerror="this.remove()">
          <a class="card__link" href="product.html?id=${p.id}" aria-label="View ${p.name}"></a>
          ${p.isNew ? '<span class="badge">New</span>' : ""}
          <button class="heart" aria-label="Save ${p.name}" aria-pressed="false"><svg viewBox="0 0 24 24"><path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z"/></svg></button>
          <a class="quick" href="product.html?id=${p.id}">Select size</a>
        </div>
        <div class="card__row"><h3><a href="product.html?id=${p.id}">${p.name}</a></h3><span class="price">${money(p.price)}</span></div>
        <p class="card__color">${p.color}</p>
      </article>`
  };
  showCart();

  // Home: featured products
  const home = $("#products[data-featured]");
  if (home) home.innerHTML = window.PRODUCTS.filter(p => p.featured).map(Velora.cardHTML).join("");

  // Wishlist hearts
  document.addEventListener("click", e => {
    const heart = e.target.closest(".heart");
    if (heart) heart.setAttribute("aria-pressed", String(heart.getAttribute("aria-pressed") !== "true"));
  });

  // Mobile menu
  const btn = $("#menuBtn"), nav = $("#nav");
  const setMenu = open => {
    nav.classList.toggle("is-open", open);
    btn.setAttribute("aria-expanded", String(open));
    btn.setAttribute("aria-label", open ? "Close menu" : "Open menu");
  };
  btn.addEventListener("click", () => setMenu(!nav.classList.contains("is-open")));
  nav.addEventListener("click", e => { if (e.target.tagName === "A") setMenu(false); });
  document.addEventListener("keydown", e => { if (e.key === "Escape") setMenu(false); });

  // Newsletter (home only)
  const form = $("#newsForm");
  if (form) form.addEventListener("submit", e => {
    e.preventDefault();
    const input = $("#email"), msg = $("#newsMsg");
    const ok = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(input.value.trim());
    msg.classList.toggle("is-error", !ok);
    msg.textContent = ok ? "You're on the list. Watch your inbox for the next drop." : "Enter a valid email address, like name@example.com.";
    if (ok) input.value = "";
  });
})();
