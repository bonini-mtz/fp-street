/** Regras de catálogo, sacola e encaminhamento comercial da FP Street. */
const Commerce = (() => {
  const WHATSAPP_NUMBER = '5519999137915';
  const WHATSAPP_BASE = `https://wa.me/${WHATSAPP_NUMBER}`;
  const MAX_QUANTITY = 99;
  const currency = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' });
  const getProduct = id => products.find(p => p.id === id && p.published);
  const money = cents => currency.format(cents / 100);
  const valueText = cents => cents === null ? 'A confirmar' : money(cents);
  const createWhatsAppLink = message => `${WHATSAPP_BASE}?text=${encodeURIComponent(message.trim())}`;
  const contactLink = product => createWhatsAppLink(product
    ? `Olá! Acessei o site da FP Street e gostaria de tirar uma dúvida sobre ${product.name}.`
    : 'Olá! Acessei o site da FP Street e gostaria de tirar uma dúvida sobre os produtos.');

  function variants(product) {
    return (product.variants || []).filter(item => item && typeof item.id === 'string' && item.id);
  }
  function getVariant(product, id) {
    return variants(product).find(item => item.id === id) || null;
  }
  function sizes(product, variant) {
    const entries = variant && Array.isArray(variant.sizes) ? variant.sizes : product.sizes || [];
    return entries.map(item => typeof item === 'string' || Number.isFinite(item) ? { id: String(item), label: String(item) } : item)
      .filter(item => item && (typeof item.id === 'string' || Number.isFinite(item.id)) && String(item.id))
      .map(item => ({ ...item, id: String(item.id), label: String(item.label ?? item.id) }));
  }
  function price(product, variant = null) {
    const source = variant && (Object.hasOwn(variant, 'priceCents') || Object.hasOwn(variant, 'price')) ? variant : product;
    if (Object.hasOwn(source, 'priceCents')) return Number.isSafeInteger(source.priceCents) && source.priceCents >= 0 ? source.priceCents : null;
    return Number.isFinite(source.price) && source.price >= 0 && Number.isSafeInteger(Math.round(source.price * 100)) ? Math.round(source.price * 100) : null;
  }
  function previousPrice(product, variant = null) {
    const source = variant || product;
    const amount = source.previousPriceCents ?? (Number.isFinite(source.previousPrice) ? Math.round(source.previousPrice * 100) : null);
    const current = price(product, variant);
    return Number.isSafeInteger(amount) && current !== null && amount > current ? amount : null;
  }
  function unavailable(item) {
    return !!item && (item.available === false || item.availability === 'unavailable' || item.availability === 'out-of-stock' || item.stock === 0);
  }
  function stockLimit(item) {
    return Number.isInteger(item?.stock) && item.stock >= 0 ? Math.min(MAX_QUANTITY, item.stock) : MAX_QUANTITY;
  }
  function colorLabel(product, variant) {
    if (variant?.color) return Array.isArray(variant.color) ? variant.color.join(' e ') : variant.color;
    return (product.colors || []).join(' e ');
  }
  function variantLabel(variant) {
    const label = variant?.label || variant?.name || variant?.color || variant?.id || '';
    return Array.isArray(label) ? label.join(' e ') : String(label);
  }
  function image(product, variant) { return variant?.images?.[0] || product.images[0]; }
  function key(item) { return encodeURIComponent(JSON.stringify([item.productId, item.variantId || '', item.sizeId || ''])); }
  function maximum(item, lines = [], excludedKey = null) {
    const product = getProduct(item.productId);
    if (!product) return 0;
    const variant = getVariant(product, item.variantId);
    const size = sizes(product, variant).find(option => option.id === item.sizeId);
    if ([product, variant, size].some(unavailable)) return 0;
    const other = lines.filter(line => key(line) !== excludedKey && line.productId === product.id);
    const sum = filtered => filtered.reduce((total, line) => total + line.quantity, 0);
    const productRemaining = stockLimit(product) - sum(other);
    const variantRemaining = stockLimit(variant) - sum(other.filter(line => line.variantId === item.variantId));
    const sizeRemaining = stockLimit(size) - sum(other.filter(line => line.variantId === item.variantId && line.sizeId === item.sizeId));
    return Math.max(0, Math.min(MAX_QUANTITY, productRemaining, variantRemaining, sizeRemaining));
  }
  function validate(item, lines = [], excludedKey = null) {
    const product = getProduct(item.productId);
    if (!product) return { field: 'product', text: 'Esta peça não está mais no catálogo.' };
    if (unavailable(product)) return { field: 'product', text: 'Esta peça está indisponível. Consulte a loja.' };
    const variant = getVariant(product, item.variantId);
    if ((variants(product).length && !variant) || (item.variantId && !variant)) return { field: 'variant', text: 'Selecione uma variação para continuar.' };
    if (unavailable(variant)) return { field: 'variant', text: 'Selecione uma variação disponível.' };
    const options = sizes(product, variant);
    const size = options.find(option => option.id === item.sizeId);
    if ((options.length && !size) || (item.sizeId && !size)) return { field: 'size', text: 'Selecione um tamanho para continuar.' };
    if (unavailable(size)) return { field: 'size', text: 'Selecione um tamanho disponível.' };
    if (!Number.isInteger(item.quantity) || item.quantity < 1) return { field: 'quantity', text: 'Selecione uma quantidade válida.' };
    if (item.quantity > maximum(item, lines, excludedKey)) return { field: 'quantity', text: 'A quantidade excede o limite disponível para esta seleção.' };
    return null;
  }
  function describe(item) {
    const product = getProduct(item.productId);
    if (!product) return null;
    const variant = getVariant(product, item.variantId);
    const size = sizes(product, variant).find(option => option.id === item.sizeId);
    const unit = price(product, variant);
    return { product, variant, size, color: colorLabel(product, variant), image: image(product, variant), unit, lineTotal: unit === null ? null : unit * item.quantity };
  }
  function subtotal(lines) {
    const amounts = lines.map(item => describe(item)?.lineTotal ?? null);
    return amounts.includes(null) ? null : amounts.reduce((sum, amount) => sum + amount, 0);
  }
  function restore(raw) {
    const source = Array.isArray(raw) ? raw : raw && typeof raw === 'object'
      ? Object.entries(raw).map(([productId, quantity]) => ({ productId, quantity })) : [];
    const items = [];
    const notices = new Set();
    for (const saved of source) {
      if (!saved || typeof saved.productId !== 'string' || !Number.isInteger(saved.quantity) || saved.quantity < 1) {
        notices.add('Alguns dados anteriores da sacola foram descartados.'); continue;
      }
      const item = { productId: saved.productId, variantId: typeof saved.variantId === 'string' ? saved.variantId : '', sizeId: typeof saved.sizeId === 'string' ? saved.sizeId : '', quantity: 1 };
      if (validate(item, items)) { notices.add('A seleção de algumas peças mudou. Revise as opções no catálogo.'); continue; }
      const info = describe(item);
      if (Object.hasOwn(saved,'quotedPriceCents') && saved.quotedPriceCents !== info.unit) notices.add('Alguns preços foram atualizados com os dados atuais do catálogo.');
      const existing = items.find(line => key(line) === key(item));
      const requested = (existing?.quantity || 0) + saved.quantity;
      const limit = maximum(item, items, existing ? key(existing) : null);
      const quantity = Math.min(requested, limit);
      if (requested !== quantity) notices.add('Algumas quantidades foram ajustadas ao limite atual.');
      if (existing) { existing.quantity = quantity; existing.quotedPriceCents = info.unit; }
      else if (quantity > 0) items.push({ ...item, quantity, quotedPriceCents: info.unit });
    }
    return { items, notices: [...notices] };
  }
  function validateOrder(lines) {
    if (!lines.length) return 'Adicione pelo menos um produto à sacola.';
    for (const line of lines) {
      const error = validate(line, lines, key(line));
      if (error) return error.text;
    }
    return '';
  }
  function itemMessage(item, number, direct = false) {
    const info = describe(item);
    const parts = [direct ? `Produto: ${info.product.name}` : `${number}. ${info.product.name}`];
    if (info.size) parts.push(`Tamanho: ${info.size.label}`);
    if (info.color) parts.push(`Cor: ${info.color}`);
    if (info.variant && variantLabel(info.variant) && variantLabel(info.variant) !== info.color) parts.push(`Variação: ${variantLabel(info.variant)}`);
    parts.push(`Quantidade: ${item.quantity}`, `Valor unitário: ${valueText(info.unit)}`);
    parts.push(`Subtotal: ${valueText(info.lineTotal)}`);
    return parts.join('\n');
  }
  function orderMessage(lines, direct = false) {
    if ((direct && lines.length !== 1) || validateOrder(lines)) return null;
    const parts = direct
      ? ['Olá! Tudo bem?', 'Vi este produto no site da FP Street e gostaria de comprá-lo.', itemMessage(lines[0], 1, true)]
      : ['Olá! Tudo bem? Gostaria de realizar um pedido na FP Street.', 'MEU PEDIDO', ...lines.map((item,index) => itemMessage(item,index+1)), `Subtotal dos produtos: ${valueText(subtotal(lines))}`];
    if (subtotal(lines) === null) parts.push('Gostaria de confirmar os valores das peças com preço pendente.');
    parts.push('Gostaria de confirmar a disponibilidade, os tamanhos quando necessário, as formas de pagamento e as opções de entrega ou retirada.', 'Aguardo o atendimento. Obrigado!');
    return parts.join('\n\n');
  }
  return { WHATSAPP_NUMBER, WHATSAPP_BASE, MAX_QUANTITY, getProduct, money, valueText, createWhatsAppLink, contactLink, variants, getVariant, sizes, price, previousPrice, unavailable, colorLabel, variantLabel, image, key, maximum, validate, describe, subtotal, restore, validateOrder, orderMessage };
})();
