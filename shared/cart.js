/* ==========================================================
   CINESIA — CARRINHO COMPARTILHADO
   Este arquivo é carregado por TODAS as páginas com header.
   Ele guarda o carrinho no localStorage e atualiza a bolinha
   (badge) em cima do ícone do carrinho em qualquer página.
   ========================================================== */
(function () {
  const KEY = 'cinesia_cart';              // itens do carrinho
  const ORDER_KEY = 'cinesia_last_order';  // última compra finalizada

  // Catálogo: preço, nome e imagem de cada produto.
  // 'img' é o caminho a partir da raiz do site (as páginas ficam em subpastas).
  const CATALOG = {
    'asics-novablast':    { tipo: 'TÊNIS',  marca: 'ASICS NOVABLAST',  preco: 299.90, img: 'carrinho/images/tenis.png', cor: 'Branco' },
    'shorts-duplo-avera': { tipo: 'SHORTS',  marca: 'DUPLO AVERA',      preco: 199.90, img: 'home-2/images/shorts.png' },
    'viseira-nike-dri-fit-ace': { tipo: 'VISEIRA', marca: 'NIKE DRI-FIT ACE', preco: 159.90, img: 'home-2/images/socks.png' }
  };

  const listeners = [];

  // ---------- Leitura e escrita ----------
  function read() {
    try {
      const data = JSON.parse(localStorage.getItem(KEY) || '[]');
      if (!Array.isArray(data)) return [];
      return data.filter(i => CATALOG[i.id] && i.qtd > 0);
    } catch (e) {
      return [];
    }
  }

  function write(items) {
    try {
      localStorage.setItem(KEY, JSON.stringify(items));
    } catch (e) { /* storage indisponível */ }
    changed();
  }

  function changed() {
    renderBadge();
    listeners.forEach(fn => fn());
  }

  function keyOf(item) {
    return item.id + '|' + (item.size || '');
  }

  // ---------- Consultas ----------
  function items() {
    return read().map(i => {
      const p = CATALOG[i.id];
      return {
        key: keyOf(i),
        id: i.id,
        size: i.size || null,
        qtd: i.qtd,
        selected: i.selected !== false,
        tipo: p.tipo,
        marca: p.marca,
        cor: p.cor || null,
        preco: p.preco,
        img: p.img,
        subtotal: p.preco * i.qtd
      };
    });
  }

  function selectedItems() {
    return items().filter(i => i.selected);
  }

  // Total de unidades no carrinho (é o número da bolinha)
  function count() {
    return read().reduce((total, i) => total + i.qtd, 0);
  }

  // ---------- Ações ----------
  function add(id, size, qtd) {
    if (!CATALOG[id]) return false;
    qtd = qtd || 1;
    const list = read();
    const novo = { id: id, size: size || null, qtd: qtd, selected: true };
    const existente = list.find(i => keyOf(i) === keyOf(novo));
    if (existente) {
      existente.qtd += qtd;
      existente.selected = true;
    } else {
      list.push(novo);
    }
    write(list);
    return true;
  }

  function setQty(key, qtd) {
    if (qtd < 1) return remove(key);
    const list = read();
    const item = list.find(i => keyOf(i) === key);
    if (item) {
      item.qtd = qtd;
      write(list);
    }
  }

  function remove(key) {
    write(read().filter(i => keyOf(i) !== key));
  }

  function setSelected(key, selected) {
    const list = read();
    const item = list.find(i => keyOf(i) === key);
    if (item) {
      item.selected = !!selected;
      write(list);
    }
  }

  function clear() {
    write([]);
  }

  // Compra finalizada: remove do carrinho o que foi comprado
  // (itens desmarcados continuam no carrinho).
  function finishPurchase(extra) {
    const comprados = selectedItems();
    const restantes = read().filter(i => i.selected === false);
    try {
      localStorage.setItem(ORDER_KEY, JSON.stringify(Object.assign({
        itens: comprados.map(i => ({ id: i.id, size: i.size, qtd: i.qtd })),
        data: new Date().toISOString()
      }, extra || {})));
    } catch (e) { /* ignora */ }
    write(restantes);
    return comprados;
  }

  // ---------- Utilidades ----------
  function formatBRL(value) {
    return value.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  }

  function imgSrc(item) {
    return '../' + item.img;
  }

  function nomeHTML(item) {
    return item.tipo
      ? item.tipo + ' <strong>' + item.marca + '</strong>'
      : '<strong>' + item.marca + '</strong>';
  }

  let toastTimer;
  function toast(message) {
    let el = document.getElementById('toast');
    if (!el) {
      el = document.createElement('div');
      el.id = 'toast';
      el.className = 'toast-notification';
      document.body.appendChild(el);
    }
    el.textContent = message;
    el.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove('show'), 3000);
  }

  // ---------- Bolinha (badge) do header ----------
  function renderBadge() {
    const badge = document.getElementById('cart-count');
    if (!badge) return;
    const total = count();
    badge.textContent = total > 99 ? '99+' : total;
    badge.classList.toggle('visible', total > 0);

    const link = badge.closest('a');
    if (link) {
      link.setAttribute('aria-label', total > 0 ? 'Carrinho (' + total + (total === 1 ? ' item)' : ' itens)') : 'Carrinho');
    }
  }

  function subscribe(fn) {
    listeners.push(fn);
  }

  // ---------- Mantém tudo sincronizado ----------
  // 1) outra aba mexeu no carrinho
  window.addEventListener('storage', function (e) {
    if (e.key === KEY || e.key === null) changed();
  });
  // 2) voltou para a página pelo botão "voltar" do navegador
  window.addEventListener('pageshow', function (e) {
    if (e.persisted) changed();
  });
  // 3) página acabou de carregar
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', renderBadge);
  } else {
    renderBadge();
  }

  window.CinesiaCart = {
    items, selectedItems, count,
    add, setQty, remove, setSelected, clear, finishPurchase,
    formatBRL, imgSrc, nomeHTML, toast, subscribe, renderBadge
  };
})();
