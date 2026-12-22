(function () {
  const $ = s => document.querySelector(s);
  const id = new URLSearchParams(location.search).get("id");
  const p = Velora.find(id), root = $("#pdp");
  if (!p) {
    root.innerHTML = '<p class="empty">We could not find that product. <a class="link" href="shop.html">Back to shop →</a></p>';
    return;
  }
  document.title = p.name + " | VELORA";
  const desc = p.desc || "Strong silhouettes and soft layers, made for the hours between work and whatever comes next. Relaxed fit, midweight fabric, built to last.";
  const catName = { men: "Men", women: "Women", unisex: "Unisex" }[p.category];
  let qty = 1;

  root.innerHTML = `
    <div class="pdp__img"><img src="${p.image}" alt="${p.name}, ${p.color}" onerror="this.remove()">${p.isNew ? '<span class="badge">New</span>' : ""}</div>
    <div class="pdp__info">
      <p class="crumbs"><a href="index.html">Home</a> / <a href="shop.html?cat=${p.category}">${catName}</a> / ${p.name}</p>
      <h1>${p.name}</h1>
      <p class="pdp__price">${Velora.money(p.price)}</p>
      <p class="pdp__color">Colour: ${p.color}</p>
      <p class="pdp__desc">${desc}</p>
      <p class="lbl">Size</p>
      <div class="chips" role="radiogroup" aria-label="Size">${p.sizes.map(s => `<label class="chip"><input type="radio" name="size" value="${s}"><span>${s}</span></label>`).join("")}</div>
      <p class="lbl">Quantity</p>
      <div class="qty"><button type="button" id="minus" aria-label="Decrease quantity">−</button><span id="qty" aria-live="polite">1</span><button type="button" id="plus" aria-label="Increase quantity">+</button></div>
      <button class="btn btn--solid pdp__add" id="addBtn" type="button">Add to bag <span aria-hidden="true">→</span></button>
      <p class="pdp__msg" id="msg" role="status"></p>
      <details><summary>Shipping &amp; returns</summary><p>Complimentary shipping on orders over $150. Returns accepted within 30 days, unworn and with tags.</p></details>
      <details><summary>Care</summary><p>Machine wash cold with similar colours. Dry flat. Do not bleach.</p></details>
    </div>`;

  const msg = $("#msg");
  if (p.stock === 0) { const b = $("#addBtn"); b.disabled = true; b.textContent = "Sold out"; }
  $("#minus").onclick = () => { qty = Math.max(1, qty - 1); $("#qty").textContent = qty; };
  $("#plus").onclick = () => { qty = Math.min(10, qty + 1); $("#qty").textContent = qty; };
  $("#addBtn").onclick = () => {
    const size = document.querySelector("input[name=size]:checked");
    msg.classList.toggle("is-error", !size);
    if (!size) { msg.textContent = "Please select a size first."; return; }
    Velora.cart.add(p.id, size.value, qty);
    msg.innerHTML = 'Added to your bag. <a class="link" href="cart.html">View bag →</a>';
  };

  const others = window.PRODUCTS.filter(x => x.id !== p.id);
  const related = others.filter(x => x.category === p.category).concat(others.filter(x => x.category !== p.category)).slice(0, 4);
  $("#related").innerHTML = related.map(Velora.cardHTML).join("");
})();
