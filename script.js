(() => {
  'use strict';
  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];
  const menuToggle = $('#menuToggle');
  if (menuToggle) menuToggle.addEventListener('click', () => $('#navLinks')?.classList.toggle('open'));
  $$('.navlinks a').forEach(link => link.addEventListener('click', () => $('#navLinks')?.classList.remove('open')));
  const year = $('#year'); if (year) year.textContent = new Date().getFullYear();

  // Product catalogue filters and search.
  const shopGrid = $('#shopGrid');
  if (!shopGrid) return;
  const cards = $$('.shop-product', shopGrid);
  const title = $('#shopTitle'), count = $('#resultCount'), search = $('#shopSearch'), noResults = $('#noResults');
  const categoryNames = {all:'All products',tiles:'Tiles & marbles',hardware:'Hardware',paints:'Paints',glass:'Glass',doors:'Doors & plywood'};
  const validCategories = Object.keys(categoryNames);
  const params = new URLSearchParams(location.search);
  let activeCategory = validCategories.includes(params.get('category')) ? params.get('category') : 'all';
  function updateProducts() {
    const term = (search?.value || '').trim().toLowerCase(); let visible = 0;
    cards.forEach(card => {
      const categoryMatch = activeCategory === 'all' || card.dataset.category === activeCategory;
      const searchMatch = !term || card.dataset.name.toLowerCase().includes(term) || card.dataset.category.includes(term);
      const show = categoryMatch && searchMatch; card.hidden = !show; if (show) visible++;
    });
    if (title) title.textContent = categoryNames[activeCategory];
    if (count) count.textContent = `${visible} ${visible === 1 ? 'product' : 'products'} found`;
    if (noResults) noResults.hidden = visible !== 0;
    $$('.side-filter').forEach(btn => btn.classList.toggle('active', btn.dataset.filter === activeCategory));
  }
  $$('.side-filter').forEach(btn => btn.addEventListener('click', () => { activeCategory = btn.dataset.filter; updateProducts(); }));
  search?.addEventListener('input', updateProducts);
  updateProducts();

  // Lightweight cart. It creates a WhatsApp order request; payment and stock confirmation happen with the store.
  const CART_KEY = 'rasi_demo_cart_v1';
  let cart = [];
  try { cart = JSON.parse(localStorage.getItem(CART_KEY) || '[]'); if (!Array.isArray(cart)) cart = []; } catch { cart = []; }
  const cartDrawer = $('#cartDrawer'), backdrop = $('#cartBackdrop'), cartItems = $('#cartItems'), cartCount = $('#cartCount'), checkoutBtn = $('#checkoutBtn');
  const phone = '919965507337';
  function saveCart() { try { localStorage.setItem(CART_KEY, JSON.stringify(cart)); } catch {} }
  function showToast(message) { const el = $('#toastMsg'); if (!el) return; el.textContent = message; el.classList.add('show'); window.setTimeout(() => el.classList.remove('show'), 2300); }
  function openCart() { cartDrawer?.classList.add('open'); backdrop?.classList.add('open'); cartDrawer?.setAttribute('aria-hidden','false'); document.body.style.overflow='hidden'; }
  function closeCart() { cartDrawer?.classList.remove('open'); backdrop?.classList.remove('open'); cartDrawer?.setAttribute('aria-hidden','true'); document.body.style.overflow=''; }
  function renderCart() {
    const totalQty = cart.reduce((sum,item)=>sum+item.qty,0);
    if (cartCount) cartCount.textContent = totalQty;
    if (checkoutBtn) checkoutBtn.disabled = cart.length === 0;
    if (!cartItems) return;
    if (!cart.length) { cartItems.innerHTML = '<div class="cart-empty">Your cart is empty. Add products to get started.</div>'; return; }
    cartItems.innerHTML = cart.map((item,index) => `<div class="cart-line"><div><strong>${escapeHtml(item.name)}</strong><small>${escapeHtml(item.category)} · Price confirmed by store</small><div class="qty-controls"><button type="button" data-qty="minus" data-index="${index}" aria-label="Decrease quantity">−</button><span>${item.qty}</span><button type="button" data-qty="plus" data-index="${index}" aria-label="Increase quantity">+</button></div></div><button class="remove-item" type="button" data-remove="${index}">Remove</button></div>`).join('');
  }
  function escapeHtml(value) { return String(value).replace(/[&<>"']/g, ch => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch])); }
  function addItem(name,category,openAfter=false) { const existing=cart.find(item=>item.name===name); if(existing) existing.qty++; else cart.push({name,category,qty:1}); saveCart(); renderCart(); showToast(`${name} added to cart`); if(openAfter) openCart(); }
  shopGrid.addEventListener('click',event=>{
    const add=event.target.closest('[data-add]'), buy=event.target.closest('[data-buy]');
    if(add) addItem(add.dataset.add,add.dataset.category,false);
    if(buy) addItem(buy.dataset.buy,buy.dataset.category,true);
  });
  cartItems?.addEventListener('click',event=>{
    const qtyButton=event.target.closest('[data-qty]'), removeButton=event.target.closest('[data-remove]');
    if(qtyButton){const i=Number(qtyButton.dataset.index);if(!cart[i])return;if(qtyButton.dataset.qty==='plus')cart[i].qty++;else cart[i].qty--;if(cart[i].qty<=0)cart.splice(i,1);saveCart();renderCart();}
    if(removeButton){cart.splice(Number(removeButton.dataset.remove),1);saveCart();renderCart();}
  });
  $('#openCart')?.addEventListener('click',openCart); $('#closeCart')?.addEventListener('click',closeCart); backdrop?.addEventListener('click',closeCart);
  document.addEventListener('keydown',event=>{if(event.key==='Escape')closeCart();});
  checkoutBtn?.addEventListener('click',()=>{
    if(!cart.length)return;
    const lines=cart.map(item=>`• ${item.name} — Qty: ${item.qty}`).join('\n');
    const message=`Hello Rasi, I would like to place an order request for the following products:\n\n${lines}\n\nPlease confirm availability, brands/specifications, final prices, delivery charges and payment options.\n\nName:\nDelivery location / store pickup:`;
    const url=`https://wa.me/${phone}?text=${encodeURIComponent(message)}`;
    window.open(url,'_blank','noopener,noreferrer');
  });
  renderCart();
})();
