document.addEventListener('DOMContentLoaded', () => {
  const Cart = window.CinesiaCart;

  // Estado do pedido
  let shippingCost = 0;
  let shippingLabel = 'Entrega Padrão (<strong>Frete Grátis</strong>)';
  let paymentMethod = 'pix';
  let grandTotal = 0;
  let finalizando = false; // evita redirecionar para o carrinho no meio da compra

  // Elementos principais
  const itemsListEl = document.getElementById('checkout-items-list');
  const shippingDisplay = document.getElementById('shipping-display');
  const paymentDisplay = document.getElementById('payment-display');
  const btnFinish = document.getElementById('btn-finish-purchase');

  // ---------- HTML de um item do pedido ----------
  function itemHTML(item) {
    return `
      <div class="checkout-item-card" data-key="${item.key}">
        <div class="col-produto product-info-cell">
          <div class="product-img-box">
            <img src="${Cart.imgSrc(item)}" alt="${item.tipo} ${item.marca}">
          </div>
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
    `;
  }

  // Desenha os itens marcados no carrinho e recalcula o total
  function render() {
    if (finalizando) return;

    const items = Cart.selectedItems();

    // Sem itens marcados não há o que finalizar: volta para o carrinho
    if (items.length === 0) {
      window.location.replace('../carrinho/carrinho.html');
      return;
    }

    itemsListEl.innerHTML = items.map(itemHTML).join('');
    const productsTotal = items.reduce((sum, i) => sum + i.subtotal, 0);
    grandTotal = productsTotal + shippingCost;
  }

  Cart.subscribe(render);

  // Botões ▲ e ▼ de quantidade (mexem no carrinho de verdade)
  itemsListEl.addEventListener('click', (e) => {
    const card = e.target.closest('.checkout-item-card');
    if (!card) return;

    const key = card.dataset.key;
    const item = Cart.items().find(i => i.key === key);
    if (!item) return;

    if (e.target.closest('.btn-increase')) {
      Cart.setQty(key, item.qtd + 1);
    }

    if (e.target.closest('.btn-decrease')) {
      if (item.qtd > 1) {
        Cart.setQty(key, item.qtd - 1);
      } else {
        Cart.toast('A quantidade mínima do item é 1.');
      }
    }
  });

  // ---------- Modais ----------
  function openModal(id) {
    const modal = document.getElementById(id);
    if (modal) modal.classList.add('open');
  }

  function closeModal(id) {
    const modal = document.getElementById(id);
    if (modal) modal.classList.remove('open');
  }

  document.querySelectorAll('[data-close]').forEach(btn => {
    btn.addEventListener('click', () => closeModal(btn.dataset.close));
  });

  document.querySelectorAll('.modal-overlay').forEach(overlay => {
    overlay.addEventListener('click', (e) => {
      if (e.target === overlay) overlay.classList.remove('open');
    });
  });

  // 1. Trocar opção de envio
  document.getElementById('btn-change-shipping').addEventListener('click', () => {
    openModal('shipping-modal');
  });

  document.getElementById('save-shipping-btn').addEventListener('click', () => {
    const selected = document.querySelector('input[name="shippingOption"]:checked');
    if (selected) {
      shippingCost = parseFloat(selected.value);
      shippingLabel = selected.dataset.label;
      shippingDisplay.innerHTML = shippingLabel;
      render();
      closeModal('shipping-modal');
      Cart.toast('Opção de envio atualizada!');
    }
  });

  // 2. Trocar opção de pagamento
  document.getElementById('btn-change-payment').addEventListener('click', () => {
    openModal('payment-modal');
  });

  document.getElementById('save-payment-btn').addEventListener('click', () => {
    const selected = document.querySelector('input[name="paymentOption"]:checked');
    if (selected) {
      paymentMethod = selected.value;

      if (paymentMethod === 'pix') {
        paymentDisplay.innerHTML = `
          <span class="pix-icon-box" aria-label="Pix">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="#ffffff">
              <path d="M16.2 7.8l-3.5 3.5c-.4.4-1 .4-1.4 0L7.8 7.8c-.6-.6-1.5-.6-2.1 0L3.3 10.2c-.9.9-.9 2.5 0 3.5l2.4 2.4c.6.6 1.5.6 2.1 0l3.5-3.5c.4-.4 1-.4 1.4 0l3.5 3.5c.6.6 1.5.6 2.1 0l2.4-2.4c.9-.9.9-2.5 0-3.5l-2.4-2.4c-.6-.6-1.5-.6-2.1 0z"/>
            </svg>
          </span>
        `;
      } else if (paymentMethod === 'card') {
        paymentDisplay.innerHTML = `<span>💳 Cartão (até 6x)</span>`;
      } else {
        paymentDisplay.innerHTML = `<span>📄 Boleto Bancário</span>`;
      }

      closeModal('payment-modal');
      Cart.toast('Forma de pagamento alterada!');
    }
  });

  // 3. Editar endereço
  document.getElementById('address-box').addEventListener('click', () => openModal('address-modal'));
  document.getElementById('btn-edit-address').addEventListener('click', () => openModal('address-modal'));

  document.getElementById('address-form').addEventListener('submit', (e) => {
    e.preventDefault();
    document.getElementById('display-name').textContent = document.getElementById('input-name').value;
    document.getElementById('display-phone').textContent = document.getElementById('input-phone').value;
    document.getElementById('display-street').textContent = document.getElementById('input-street').value;
    document.getElementById('display-city').textContent = document.getElementById('input-city').value;

    closeModal('address-modal');
    Cart.toast('Endereço de entrega atualizado!');
  });

  // 4. Finalizar compra: tira do carrinho o que foi comprado e vai para a confirmação
  btnFinish.addEventListener('click', (e) => {
    e.preventDefault();

    if (Cart.selectedItems().length === 0) {
      Cart.toast('Não há itens selecionados para finalizar.');
      return;
    }

    finalizando = true;
    Cart.finishPurchase({
      pagamento: paymentMethod,
      frete: shippingCost,
      total: grandTotal,
      destinatario: document.getElementById('display-name').textContent
    });
    window.location.href = btnFinish.getAttribute('href');
  });

  // Copiar código Pix (só funciona se o botão existir na página)
  document.getElementById('btn-copy-pix')?.addEventListener('click', () => {
    const fakePixKey = '00020126580014br.gov.bcb.pix0136cinesia-store-pagamentos-20265204000053039865802BR';
    if (navigator.clipboard) {
      navigator.clipboard.writeText(fakePixKey);
    }
    Cart.toast('Código Pix copiado para a área de transferência!');
  });

  // Ícones do header
  document.getElementById('btn-search')?.addEventListener('click', () => {
    Cart.toast('Campo de busca');
  });

  render();
});
