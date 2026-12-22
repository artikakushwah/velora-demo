(function () {
  const $ = s => document.querySelector(s);
  const C = Velora.cart, M = Velora.money, body = $("#cartBody");
  const FREE_OVER = 150, SHIPPING = 12; // sample values

  function render() {
    const items = C.items().map(i => ({ ...i, p: Velora.find(i.id) })).filter(i => i.p);
    if (!items.length) {
      body.innerHTML = '<div class="cart-empty"><p>Your bag is empty.</p><a class="btn btn--solid" href="shop.html">Start shopping <span aria-hidden="true">→</span></a></div>';
      return;
    }
    const sub = items.reduce((n, i) => n + i.p.price * i.qty, 0);
    const ship = sub >= FREE_OVER ? 0 : SHIPPING;
    const left = FREE_OVER - sub;
    body.innerHTML = `
      <ul class="cart-list">${items.map(i => `
        <li class="line" data-id="${i.id}" data-size="${i.size}">
          <a class="line__img" href="product.html?id=${i.id}"><img src="${i.p.image}" alt="${i.p.name}" onerror="this.remove()"></a>
          <div class="line__info">
            <a class="line__name" href="product.html?id=${i.id}">${i.p.name}</a>
            <p class="muted">${i.p.color} / Size ${i.size}</p>
            <div class="qty qty--s"><button type="button" data-act="minus" aria-label="Decrease quantity">−</button><span>${i.qty}</span><button type="button" data-act="plus" aria-label="Increase quantity">+</button></div>
            <button class="rm" type="button" data-act="remove">Remove</button>
          </div>
          <p class="line__total">${M(i.p.price * i.qty)}</p>
        </li>`).join("")}
      </ul>
      <aside class="summary" aria-label="Order summary">
        <h2>Order summary</h2>
        <p class="free ${left <= 0 ? "ok" : ""}">${left <= 0 ? "You've unlocked complimentary shipping." : "Add " + M(left) + " more for complimentary shipping."}</p>
        <dl><div><dt>Subtotal</dt><dd>${M(sub)}</dd></div><div><dt>Shipping</dt><dd>${ship ? M(ship) : "Free"}</dd></div><div class="tot"><dt>Total</dt><dd>${M(sub + ship)}</dd></div></dl>
        <a class="btn btn--solid" href="checkout.html">Checkout <span aria-hidden="true">→</span></a>
        <a class="link" href="shop.html">← Continue shopping</a>
      </aside>`;
  }

  body.addEventListener("click", e => {
    const b = e.target.closest("[data-act]");
    if (b) {
      const li = b.closest(".line"), id = +li.dataset.id, size = li.dataset.size;
      const cur = C.items().find(i => i.id === id && i.size === size);
      if (b.dataset.act === "remove") C.remove(id, size);
      else C.setQty(id, size, cur.qty + (b.dataset.act === "plus" ? 1 : -1));
      render();
    }
  });
  render();
})();
