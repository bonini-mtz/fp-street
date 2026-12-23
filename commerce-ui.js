/** Presentation and interactions for the shopping flow. Uses Commerce as the source of truth. */
function priceText(p, variant = null) {
  const value = Commerce.price(p, variant);
  return value === null ? 'Preço a consultar' : Commerce.money(value);
}
function priceMarkup(p, variant = null) {
  const previous = Commerce.previousPrice(p, variant);
  return `${previous !== null ? `<del class="old-price">${Commerce.money(previous)}</del>` : ''}<span>${priceText(p, variant)}</span>`;
}
function availabilityText(p, variant = null) {
  if (Commerce.unavailable(p) || Commerce.unavailable(variant)) return 'Indisponível';
  if (p.availability === 'available' || variant?.availability === 'available' || variant?.stock > 0 || p.stock > 0) return 'Disponível';
  return 'A confirmar';
}
function whatsappAnchor(message, label, action = '', extra = '') {
  const link = message ? Commerce.createWhatsAppLink(message) : '#purchase-selection';
  return `<a class="button whatsapp-action ${extra}" href="${escapeHtml(link)}" target="_blank" rel="noopener noreferrer" ${label==='Comprar'?'aria-label="Comprar pelo WhatsApp"':''} ${action ? `data-action="${action}"` : ''}>${icon('whatsapp')}<span>${label}</span>${icon('diagonal')}</a>`;
}
function supportAnchor(p = null, label = 'Tirar dúvida pelo WhatsApp') {
  return `<a class="support-link" href="${escapeHtml(Commerce.contactLink(p))}" target="_blank" rel="noopener noreferrer">${icon('whatsapp')}<span>${label}</span>${icon('diagonal')}</a>`;
}
function quantityControl(id, value = 1, max = Commerce.MAX_QUANTITY) {
  return `<div class="quantity commerce-quantity" aria-label="Quantidade"><button type="button" data-action="quantity" data-id="${escapeHtml(id)}" data-step="-1" aria-label="Diminuir quantidade" ${value <= 1 ? 'disabled' : ''}>${icon('minus')}</button><output aria-live="polite">${value}</output><button type="button" data-action="quantity" data-id="${escapeHtml(id)}" data-step="1" aria-label="Aumentar quantidade" ${value >= max ? 'disabled' : ''}>${icon('plus')}</button></div>`;
}
function sizeField(p, variant, selected, scope) {
  const options = Commerce.sizes(p, variant);
  if (!options.length) return `<p class="variation-pending"><strong>Tamanho</strong><span>Consulte a loja</span></p>`;
  return `<fieldset class="size-field"><legend>Tamanho <span class="required-note">Selecione uma opção</span></legend><div class="size-options">${options.map(option => `<label class="size-option ${Commerce.unavailable(option) ? 'unavailable-option' : ''}"><input type="radio" name="${escapeHtml(scope)}-size" value="${escapeHtml(option.id)}" data-field="size" ${selected === option.id ? 'checked' : ''} ${Commerce.unavailable(option) ? 'disabled' : ''}><span>${escapeHtml(option.label)}</span></label>`).join('')}</div></fieldset>`;
}
function variantField(p, selected) {
  const options = Commerce.variants(p);
  if (!options.length) return `<p class="variation-pending"><strong>Cor da peça</strong><span>${escapeHtml(Commerce.colorLabel(p, null) || 'A confirmar')}</span></p>`;
  return `<label class="variant-field"><span>Cor / variação</span><select data-field="variant"><option value="">Selecione uma opção</option>${options.map(option => `<option value="${escapeHtml(option.id)}" ${selected === option.id ? 'selected' : ''} ${Commerce.unavailable(option) ? 'disabled' : ''}>${escapeHtml(Commerce.variantLabel(option))}${Commerce.unavailable(option) ? ' — indisponível' : ''}</option>`).join('')}</select></label>`;
}
function productContent(p, quick = false, initial = null) {
  const scope = `${quick ? 'quick' : 'detail'}-${p.id}`;
  const item = initial || { productId: p.id, variantId: '', sizeId: '', quantity: 1 };
  const variant = Commerce.getVariant(p, item.variantId);
  const info = Commerce.describe(item);
  const error = Commerce.validate(item);
  const initialMessage = error ? null : Commerce.orderMessage([item], true);
  return `<div class="detail-grid commerce-detail">
    <button class="detail-image" data-action="zoom" data-id="${escapeHtml(p.id)}" aria-label="Ampliar fotografia de ${escapeHtml(p.name)}"><img src="${escapeHtml(info.image)}" alt="${escapeHtml(p.name)}"><span>${icon('plus')} Ampliar imagem</span></button>
    <div class="detail-info"><p class="eyebrow"><span></span>${escapeHtml(category(p.category).name)}</p><${quick ? 'h2' : 'h1'}>${escapeHtml(p.name)}</${quick ? 'h2' : 'h1'}>
      <div class="detail-price" data-selection-price aria-live="polite">${priceMarkup(p, variant)}</div><p class="description">${escapeHtml(p.description)}</p>
      <div class="product-selection" data-product-id="${escapeHtml(p.id)}" data-scope="${escapeHtml(scope)}" id="${scope}-selection">
        <div class="selection-options">${variantField(p, item.variantId)}<div data-size-group>${sizeField(p, variant, item.sizeId, scope)}</div><p class="stock-status"><span class="status-dot"></span>Disponibilidade <strong data-stock-status>${availabilityText(p, variant)}</strong></p></div>
        <div class="purchase-controls"><div><span class="control-label">Quantidade</span>${quantityControl('detail', item.quantity, Commerce.maximum(item))}</div><div class="selection-subtotal"><span>Subtotal</span><strong data-selection-subtotal aria-live="polite">${Commerce.valueText(info.lineTotal)}</strong></div><button class="icon-btn favorite-btn detail-favorite ${favorites.includes(p.id) ? 'active' : ''}" data-action="favorite" data-id="${escapeHtml(p.id)}" aria-pressed="${favorites.includes(p.id)}" aria-label="Favoritar produto">${icon('heart')}</button></div>
        <p class="purchase-error" role="alert" data-selection-error hidden></p><div class="purchase-actions"><button type="button" class="button primary add-to-bag" data-action="add" data-id="${escapeHtml(p.id)}">Adicionar à sacola ${icon('bag')}</button>${whatsappAnchor(initialMessage, 'Comprar pelo WhatsApp', 'direct-buy')}</div>
        <p class="purchase-caption">Disponibilidade, pagamento e entrega serão confirmados pelo WhatsApp.</p><p class="purchase-status" data-purchase-status role="status" hidden></p>
        ${quick ? '' : `<div class="mobile-purchase-bar" aria-label="Compra rápida"><div class="mobile-buy-total"><span>Subtotal</span><strong data-mobile-subtotal>${Commerce.valueText(info.lineTotal)}</strong></div>${whatsappAnchor(initialMessage, 'Comprar', 'direct-buy', 'mobile-buy-action')}<button type="button" class="mobile-bag-action" data-action="cart" aria-label="Abrir sacola">${icon('bag')}</button></div>`}
      </div><div class="detail-links">${supportAnchor(p)}${quick ? `<a class="text-link" href="#produto/${escapeHtml(p.id)}">Ver página do produto ${icon('arrow')}</a>` : ''}</div>
    </div></div>`;
}
function readSelection(root) {
  return { productId: root.dataset.productId, variantId: root.querySelector('[data-field="variant"]')?.value || '', sizeId: root.querySelector('[data-field="size"]:checked')?.value || '', quantity: Number(root.querySelector('.quantity output').textContent) };
}
function updateQuantityControl(control, value, max) {
  control.querySelector('output').textContent = value;
  control.querySelector('[data-step="-1"]').disabled = value <= 1;
  control.querySelector('[data-step="1"]').disabled = value >= max;
}
function showSelectionError(root, error) {
  const message = root.querySelector('[data-selection-error]');
  message.textContent = error.text;
  message.hidden = false;
  const selector = error.field === 'size' ? '[data-field="size"]:not(:disabled)' : error.field === 'variant' ? '[data-field="variant"]' : error.field === 'quantity' ? '.quantity button:not(:disabled)' : '.add-to-bag';
  root.querySelector(selector)?.focus();
}
function refreshSelection(root) {
  const selection = readSelection(root);
  const p = Commerce.getProduct(selection.productId);
  const detail = root.closest('.commerce-detail');
  const variant = Commerce.getVariant(p, selection.variantId);
  const limit = Commerce.maximum(selection);
  selection.quantity = Math.max(1, Math.min(selection.quantity, limit || 1));
  updateQuantityControl(root.querySelector('.quantity'), selection.quantity, limit);
  const info = Commerce.describe(selection);
  detail.querySelector('[data-selection-price]').innerHTML = priceMarkup(p, variant);
  root.querySelector('[data-stock-status]').textContent = availabilityText(p, variant);
  root.querySelector('[data-selection-subtotal]').textContent = Commerce.valueText(info.lineTotal);
  const image = detail.querySelector('.detail-image img');
  if (image.getAttribute('src') !== info.image) image.src = info.image;
  const directLinks = root.querySelectorAll('[data-action="direct-buy"]');
  const message = Commerce.orderMessage([selection], true);
  directLinks.forEach(link => { link.href = message ? Commerce.createWhatsAppLink(message) : '#purchase-selection'; });
  const mobileSubtotal = root.querySelector('[data-mobile-subtotal]');
  if (mobileSubtotal) mobileSubtotal.textContent = Commerce.valueText(info.lineTotal);
  root.querySelector('[data-selection-error]').hidden = true;
  root.querySelector('[data-purchase-status]').hidden = true;
}
function selectionChanged(event) {
  const field = event.target.closest('[data-field]');
  const root = field?.closest('.product-selection');
  if (!root) return;
  if (field.dataset.field === 'variant') {
    const p = Commerce.getProduct(root.dataset.productId);
    root.querySelector('[data-size-group]').innerHTML = sizeField(p, Commerce.getVariant(p, field.value), '', root.dataset.scope);
  }
  refreshSelection(root);
}
function showPrepared(container) {
  const status = container.querySelector('[data-purchase-status]');
  if (!status) return;
  status.textContent = 'Seu pedido foi preparado. Continue a confirmação pelo WhatsApp.';
  status.hidden = false;
}
function directBuy(event, button) {
  const root = button.closest('.product-selection');
  const item = readSelection(root);
  const error = Commerce.validate(item);
  if (error) { event.preventDefault(); showSelectionError(root, error); return; }
  button.href = Commerce.createWhatsAppLink(Commerce.orderMessage([item], true));
  showPrepared(root);
}
function saveCart() { persist('fp-cart', cart); updateCount(); }
function refreshCart() {
  const result = Commerce.restore(cart);
  cart = result.items;
  cartNotices = [...new Set([...cartNotices, ...result.notices])];
  saveCart();
}
function addProduct(button) {
  const root = button.closest('.product-selection');
  const item = readSelection(root);
  const existing = cart.find(line => Commerce.key(line) === Commerce.key(item));
  const combined = { ...item, quantity: item.quantity + (existing?.quantity || 0) };
  const error = Commerce.validate(combined, cart, existing ? Commerce.key(existing) : null);
  if (error) { showSelectionError(root, error); return; }
  const record = { ...combined, quotedPriceCents: Commerce.describe(item).unit };
  if (existing) Object.assign(existing, record); else cart.push(record);
  saveCart();
  if (panel.open && currentPanel === 'quick') closePanel();
  else { button.classList.remove('added-feedback'); requestAnimationFrame(() => button.classList.add('added-feedback')); }
  feedback('Produto adicionado à sacola!', true);
}
function cartNotice() {
  return cartNotices.length ? `<div class="cart-notices" role="status">${cartNotices.map(notice => `<p>${escapeHtml(notice)}</p>`).join('')}</div>` : '';
}
function cartItem(item) {
  const info = Commerce.describe(item);
  const id = Commerce.key(item);
  const variantName = Commerce.variantLabel(info.variant);
  return `<article class="cart-item commerce-cart-item" data-cart-key="${escapeHtml(id)}"><a href="#produto/${escapeHtml(item.productId)}"><img src="${escapeHtml(info.image)}" alt="${escapeHtml(info.product.name)}"></a><div class="cart-line-info"><a class="cart-name" href="#produto/${escapeHtml(item.productId)}">${escapeHtml(info.product.name)}</a><div class="cart-line-options">${info.size ? `<span>Tam. ${escapeHtml(info.size.label)}</span>` : '<span>Tamanho a consultar</span>'}${info.color ? `<span>${escapeHtml(info.color)}</span>` : ''}${variantName && variantName !== info.color ? `<span>${escapeHtml(variantName)}</span>` : ''}</div><p class="cart-unit">Unitário <strong>${Commerce.valueText(info.unit)}</strong></p><div class="cart-row">${quantityControl(id, item.quantity, Commerce.maximum(item, cart, id))}<button type="button" class="clear remove-item" data-action="remove" data-id="${escapeHtml(id)}">Remover</button></div><p class="cart-line-total"><span>Subtotal</span><strong data-line-total aria-live="polite">${Commerce.valueText(info.lineTotal)}</strong></p></div></article>`;
}
function cartContent() {
  const notice = cartNotice();
  if (!cart.length) return `${notice}<div class="empty cart-empty"><div class="empty-icon">${icon('bag')}</div><h3>Sua sacola está vazia</h3><p>Escolha suas peças favoritas e monte seu pedido.</p><a class="button primary" href="#catalogo" data-action="close">Explorar coleção ${icon('arrow')}</a></div>`;
  const totalUnits = cart.reduce((sum, item) => sum + item.quantity, 0);
  return `${notice}<div class="commerce-cart"><p class="cart-intro"><span data-cart-units>${totalUnits} ${totalUnits === 1 ? 'unidade' : 'unidades'}</span><span>${cart.length} ${cart.length === 1 ? 'seleção' : 'seleções'}</span></p><div class="cart-items">${cart.map(cartItem).join('')}</div><div class="cart-total"><span>Subtotal dos produtos</span><strong aria-live="polite" data-cart-subtotal>${Commerce.valueText(Commerce.subtotal(cart))}</strong></div><p class="purchase-caption cart-confirmation">Disponibilidade, pagamento e entrega serão confirmados diretamente com nossa equipe pelo WhatsApp.</p><p class="purchase-error" data-cart-error role="alert" hidden></p>${whatsappAnchor(Commerce.orderMessage(cart), 'Finalizar pedido pelo WhatsApp', 'checkout', 'full cart-checkout')}<p class="purchase-status" data-purchase-status role="status" hidden></p><div class="cart-secondary"><button type="button" class="continue" data-action="copy-order">Copiar resumo</button><button type="button" class="continue" data-action="close">Continuar comprando</button></div></div>`;
}
function cartPanel() { refreshCart(); openPanel('cart', 'SUA SACOLA', cartContent()); }
function updateCartView() {
  for (const row of panel.querySelectorAll('[data-cart-key]')) {
    const item = cart.find(line => Commerce.key(line) === row.dataset.cartKey);
    if (!item) continue;
    updateQuantityControl(row.querySelector('.quantity'), item.quantity, Commerce.maximum(item, cart, row.dataset.cartKey));
    row.querySelector('[data-line-total]').textContent = Commerce.valueText(Commerce.describe(item).lineTotal);
  }
  const units = cart.reduce((sum, item) => sum + item.quantity, 0);
  panel.querySelector('[data-cart-units]').textContent = `${units} ${units === 1 ? 'unidade' : 'unidades'}`;
  panel.querySelector('[data-cart-subtotal]').textContent = Commerce.valueText(Commerce.subtotal(cart));
  const message = Commerce.orderMessage(cart);
  panel.querySelector('[data-action="checkout"]').href = message ? Commerce.createWhatsAppLink(message) : '#purchase-selection';
  panel.querySelector('[data-purchase-status]').hidden = true;
}
function changeQuantity(id, step, button) {
  if (step !== -1 && step !== 1) return;
  const root = button.closest('.product-selection');
  if (root) {
    const item = readSelection(root);
    const next = Math.max(1, Math.min(item.quantity + step, Commerce.maximum(item) || 1));
    updateQuantityControl(root.querySelector('.quantity'), next, Commerce.maximum(item));
    refreshSelection(root);
    return;
  }
  const item = cart.find(line => Commerce.key(line) === id);
  if (!item) return;
  const next = Math.max(1, Math.min(item.quantity + step, Commerce.maximum(item, cart, id)));
  if (Commerce.validate({ ...item, quantity: next }, cart, id)) return;
  item.quantity = next;
  saveCart(); updateCartView();
}
function removeCartItem(id) {
  cart = cart.filter(line => Commerce.key(line) !== id);
  saveCart(); cartPanel();
  panel.querySelector('.remove-item, .cart-empty .button')?.focus();
}
function checkout(event, button) {
  const latest = Commerce.restore(cart);
  if (latest.notices.length) {
    event.preventDefault();
    cart = latest.items;
    cartNotices = [...new Set([...cartNotices, ...latest.notices])];
    saveCart();
    cartPanel();
    return;
  }
  const error = Commerce.validateOrder(cart);
  if (error) {
    event.preventDefault();
    const message = panel.querySelector('[data-cart-error]');
    if (message) { message.textContent = error; message.hidden = false; }
    return;
  }
  button.href = Commerce.createWhatsAppLink(Commerce.orderMessage(cart));
  showPrepared(panel);
}
async function copyOrder(button) {
  const summary = Commerce.orderMessage(cart);
  if (!summary) return;
  try {
    await navigator.clipboard.writeText(summary);
    button.textContent = 'Resumo copiado';
    setTimeout(() => { if (button.isConnected) button.textContent = 'Copiar resumo'; }, 1800);
  } catch {
    button.parentElement.insertAdjacentHTML('afterend', `<textarea class="order-copy" aria-label="Resumo para copiar" readonly>${escapeHtml(summary)}</textarea>`);
    const textarea = panel.querySelector('.order-copy'); textarea.focus(); textarea.select(); button.disabled = true;
  }
}
let zoomReturn = null;
function quick(p, selection = null) {
  if (!p) return;
  openPanel('quick', 'VISUALIZAÇÃO RÁPIDA', productContent(p, true, selection), true);
}
function zoomProduct(button) {
  const p = Commerce.getProduct(button.dataset.id);
  if (!p) return;
  const selection = button.closest('.commerce-detail').querySelector('.product-selection');
  zoomReturn = currentPanel === 'quick' ? readSelection(selection) : null;
  const src = button.querySelector('img').getAttribute('src');
  openPanel('zoom', escapeHtml(p.name), `<img class="zoom-image" src="${escapeHtml(src)}" alt="${escapeHtml(p.name)}">${zoomReturn ? '<button class="button dark" data-action="return-quick">Voltar aos detalhes</button>' : ''}`, true);
}
function returnToQuick() {
  if (!zoomReturn) return;
  const selection = zoomReturn; zoomReturn = null;
  quick(Commerce.getProduct(selection.productId), selection);
}
