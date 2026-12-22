(function () {
  const $ = s => document.querySelector(s);
  const all = window.PRODUCTS, grid = $("#products");
  const params = new URLSearchParams(location.search);
  const cats = ["all", "men", "women", "unisex"];
  const titles = { all: "All products", men: "Men's collection", women: "Women's collection", unisex: "Unisex collection" };
  const state = {
    cat: cats.includes(params.get("cat")) ? params.get("cat") : "all",
    sizes: new Set(), max: 250, onlyNew: params.get("new") === "1", sort: "featured"
  };

  // put state into the form controls
  document.querySelector(`input[name=cat][value=${state.cat}]`).checked = true;
  $("#onlyNew").checked = state.onlyNew;

  function render() {
    let list = all.filter(p =>
      (state.cat === "all" || p.category === state.cat) &&
      p.price <= state.max &&
      (!state.onlyNew || p.isNew) &&
      (state.sizes.size === 0 || p.sizes.some(s => state.sizes.has(s))));
    if (state.sort === "low") list.sort((a, b) => a.price - b.price);
    if (state.sort === "high") list.sort((a, b) => b.price - a.price);
    if (state.sort === "new") list.sort((a, b) => b.isNew - a.isNew);
    grid.innerHTML = list.map(Velora.cardHTML).join("");
    $("#empty").hidden = list.length > 0;
    $("#count").textContent = list.length + (list.length === 1 ? " product" : " products");
    $("#shopTitle").textContent = state.onlyNew && state.cat === "all" ? "New arrivals" : titles[state.cat];
  }

  $("#filters").addEventListener("change", () => {
    state.cat = document.querySelector("input[name=cat]:checked").value;
    state.sizes = new Set([...document.querySelectorAll("input[name=size]:checked")].map(i => i.value));
    state.max = +$("#price").value;
    state.onlyNew = $("#onlyNew").checked;
    $("#priceOut").textContent = "$" + state.max;
    render();
  });
  $("#sort").addEventListener("change", e => { state.sort = e.target.value; render(); });
  $("#reset").addEventListener("click", () => {
    $("#filters").querySelectorAll("input[type=checkbox]").forEach(i => (i.checked = false));
    document.querySelector("input[name=cat][value=all]").checked = true;
    $("#price").value = 250; $("#priceOut").textContent = "$250";
    Object.assign(state, { cat: "all", sizes: new Set(), max: 250, onlyNew: false });
    render();
  });

  // mobile filter drawer
  const drawer = $("#filters");
  const toggle = open => { drawer.classList.toggle("is-open", open); document.body.classList.toggle("lock", open); };
  $("#openFilters").addEventListener("click", () => toggle(true));
  $("#closeFilters").addEventListener("click", () => toggle(false));
  $("#applyFilters").addEventListener("click", () => toggle(false));

  render();
})();
