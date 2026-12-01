document.addEventListener('DOMContentLoaded', () => {
  const Cart = window.CinesiaCart;

  // Referências de elementos
  const cartItemsList = document.getElementById('cart-items-list');
  const emptyCartBox = document.getElementById('empty-cart-box');
  const continueBtn = document.getElementById('btn-restore-item');
  const estimatedTotalEl = document.getElementById('estimated-total');
  const btnCheckout = document.getElementById('btn-checkout');
  const btnCart = document.getElementById('btn-cart');

  // Cupom
  const couponToggleBtn = document.getElementById('coupon-toggle');
  const couponInputBox = document.getElementById('coupon-input-box');
  const couponCodeInput = document.getElementById('coupon-code');
  const applyCouponBtn = document.getElementById('apply-coupon-btn');
  const couponFeedback = document.getElementById('coupon-feedback');
  const discountRow = document.getElementById('discount-row');
  const appliedCouponName = document.getElementById('applied-coupon-name');
  const discountAmountEl = document.getElementById('discount-amount');

  let activeDiscountPercent = 0;
  let activeCouponCode = '';

  // ---------- Monta o HTML de um item ----------
  function itemHTML(item) {
    const imagem = `<img src="${Cart.imgSrc(item)}" alt="${item.tipo} ${item.marca}">`;
    const imagemComLink = item.id === 'asics-novablast'
      ? `<a href="../produto/produto.html">${imagem}</a>`
      : imagem;

    return `
      <div class="cart-item-wrapper" data-key="${item.key}">
        <div class="cart-item-card">
          <div class="col-produto product-info-cell">
            <label class="custom-checkbox" title="Selecionar item para compra">
              <input type="checkbox" class="item-checkbox" ${item.selected ? 'checked' : ''}>
              <span class="checkmark"></span>
            </label>
            <div class="product-img-box">${imagemComLink}</div>
            <div class="product-details">
              <p class="product-name">${Cart.nomeHTML(item)}</p>
              ${item.size ? `<span class="product-meta">Tamanho: ${item.size}</span>` : ''}
              ${item.cor ? `<span class="product-meta">Cor: ${item.cor}</span>` : ''}
            </div>
          </div>
          <div class="col-preco price-cell">
            <span class="currency">R$</span> <span class="amount">${Cart.formatBRL(item.preco)}</span>
          </div>
          <div class="col-qtd qty-cell">
            <div class="qty-control">
              <button type="button" class="qty-btn btn-increase" aria-label="Aumentar quantidade">▲</button>
              <span class="qty-value">${item.qtd}</span>
              <button type="button" class="qty-btn btn-decrease" aria-label="Diminuir quantidade">▼</button>
            </div>
          </div>
          <div class="col-subtotal subtotal-cell">
            <span class="currency">R$</span> <span class="subtotal-amount">${Cart.formatBRL(item.subtotal)}</span>
          </div>
        </div>
        <button type="button" class="btn-remove-item" title="Remover item" aria-label="Remover item do carrinho">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
            <polyline points="3 6 5 6 21 6"></polyline>
            <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>
            <line x1="10" y1="11" x2="10" y2="17"></line>
            <line x1="14" y1="11" x2="14" y2="17"></line>
          </svg>
        </button>
      </div>
    `;
  }

  // ---------- Desenha a lista e o resumo ----------
  function render() {
    const items = Cart.items();

    cartItemsList.innerHTML = items.map(itemHTML).join('');
    cartItemsList.querySelectorAll('.cart-item-wrapper').forEach((wrapper, i) => {
      if (!items[i].selected) wrapper.classList.add('unselected');
    });

    emptyCartBox.style.display = items.length === 0 ? 'block' : 'none';

    // Só os itens marcados entram no total
    const totalEstimated = items
      .filter(i => i.selected)
      .reduce((sum, i) => sum + i.subtotal, 0);

    let finalTotal = totalEstimated;
    if (activeDiscountPercent > 0 && totalEstimated > 0) {
      const discountValue = totalEstimated * (activeDiscountPercent / 100);
      finalTotal = totalEstimated - discountValue;
      discountRow.style.display = 'flex';
      appliedCouponName.textContent = activeCouponCode;
      discountAmountEl.textContent = `- R$ ${Cart.formatBRL(discountValue)}`;
    } else {
      discountRow.style.display = 'none';
    }

    estimatedTotalEl.textContent = `R$ ${Cart.formatBRL(finalTotal)}`;
  }

  // Qualquer mudança no carrinho (aqui ou em outra aba) redesenha a página
  Cart.subscribe(render);

  // ---------- Quantidade e remover (delegação de eventos) ----------
  cartItemsList.addEventListener('click', (e) => {
    const wrapper = e.target.closest('.cart-item-wrapper');
    if (!wrapper) return;

    const key = wrapper.dataset.key;
    const item = Cart.items().find(i => i.key === key);
    if (!item) return;

    if (e.target.closest('.btn-increase')) {
      Cart.setQty(key, item.qtd + 1);
    }

    if (e.target.closest('.btn-decrease')) {
      if (item.qtd > 1) {
        Cart.setQty(key, item.qtd - 1);
      } else {
        Cart.toast('Quantidade mínima é 1. Clique na lixeira para remover.');
      }
    }

    if (e.target.closest('.btn-remove-item')) {
      wrapper.style.opacity = '0';
      wrapper.style.transform = 'translateX(-15px)';
      setTimeout(() => {
        Cart.remove(key);
        Cart.toast('Item removido do carrinho.');
      }, 250);
    }
  });

  // Marcar / desmarcar item para a compra
  cartItemsList.addEventListener('change', (e) => {
    if (!e.target.classList.contains('item-checkbox')) return;
    const wrapper = e.target.closest('.cart-item-wrapper');
    Cart.setSelected(wrapper.dataset.key, e.target.checked);
  });

  // Carrinho vazio -> volta para a home
  if (continueBtn) {
    continueBtn.addEventListener('click', () => {
      window.location.href = '../home-2/home.html';
    });
  }

  // ---------- Cupom (válidos: CINESIA10 ou RUN20) ----------
  couponToggleBtn.addEventListener('click', () => {
    couponInputBox.classList.toggle('active');
    if (couponInputBox.classList.contains('active')) {
      couponCodeInput.focus();
    }
  });

  applyCouponBtn.addEventListener('click', () => {
    const code = couponCodeInput.value.trim().toUpperCase();
    couponFeedback.classList.remove('error');

    if (code === 'CINESIA10') {
      activeDiscountPercent = 10;
      activeCouponCode = code;
      couponFeedback.textContent = 'Cupom CINESIA10 aplicado (10% de desconto)!';
      Cart.toast('Desconto de 10% aplicado!');
    } else if (code === 'RUN20') {
      activeDiscountPercent = 20;
      activeCouponCode = code;
      couponFeedback.textContent = 'Cupom RUN20 aplicado (20% de desconto)!';
      Cart.toast('Desconto de 20% aplicado!');
    } else {
      activeDiscountPercent = 0;
      activeCouponCode = '';
      couponFeedback.classList.add('error');
      couponFeedback.textContent = 'Cupom inválido. Tente CINESIA10 ou RUN20.';
    }
    render();
  });

  // ---------- Botão "Comprar Agora" ----------
  btnCheckout.addEventListener('click', (e) => {
    if (Cart.items().length === 0) {
      e.preventDefault();
      Cart.toast('Seu carrinho está vazio.');
    } else if (Cart.selectedItems().length === 0) {
      e.preventDefault();
      Cart.toast('Selecione pelo menos 1 item para continuar.');
    }
  });

  // Já estamos no carrinho: o ícone só avisa, sem recarregar
  if (btnCart) {
    btnCart.addEventListener('click', (e) => {
      e.preventDefault();
      Cart.toast('Você já está no seu carrinho!');
    });
  }

  render();
});
