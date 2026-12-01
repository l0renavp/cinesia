document.addEventListener('DOMContentLoaded', () => {
  const Cart = window.CinesiaCart;
  let selectedSize = null;

  const mainImageBox = document.getElementById('main-image-box');
  const mainProductImg = document.getElementById('main-product-img');
  const thumbButtons = document.querySelectorAll('.thumb-btn');
  const sizeButtons = document.querySelectorAll('.size-btn');
  const selectedSizeLabel = document.getElementById('selected-size-label');
  const btnWishlist = document.getElementById('btn-wishlist');

  // Notificação Toast (compartilhada com as outras páginas)
  const showToast = Cart.toast;

  // ==========================================
  // 1. GALERIA DE MINIATURAS E ZOOM
  // ==========================================
  thumbButtons.forEach(btn => {
    btn.addEventListener('click', () => {
      thumbButtons.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');

      const thumbImg = btn.querySelector('img');
      if (mainProductImg) {
        mainProductImg.src = thumbImg ? thumbImg.getAttribute('src') : btn.dataset.src;
      }
    });
  });

  if (mainImageBox && mainProductImg) {
    mainImageBox.addEventListener('mousemove', (e) => {
      const rect = mainImageBox.getBoundingClientRect();
      const x = ((e.clientX - rect.left) / rect.width) * 100;
      const y = ((e.clientY - rect.top) / rect.height) * 100;
      mainProductImg.style.transformOrigin = `${x}% ${y}%`;
      mainProductImg.style.transform = 'scale(1.65)';
    });

    mainImageBox.addEventListener('mouseleave', () => {
      mainProductImg.style.transformOrigin = 'center center';
      mainProductImg.style.transform = 'scale(1)';
    });
  }

  const firstThumbImg = document.querySelector('.thumb-btn img');
  if (firstThumbImg && mainProductImg) {
  firstThumbImg.src = mainProductImg.getAttribute('src');
}

  // ==========================================
  // 2. SELETOR DE TAMANHOS
  // ==========================================
  sizeButtons.forEach(btn => {
    btn.addEventListener('click', () => {
      sizeButtons.forEach(b => b.classList.remove('selected'));
      btn.classList.add('selected');

      selectedSize = btn.dataset.size;
      if (selectedSizeLabel) {
        selectedSizeLabel.textContent = `(${selectedSize})`;
      }
    });
  });

  // ==========================================
  // 3. FAVORITAR (CORAÇÃO)
  // ==========================================
  if (btnWishlist) {
    btnWishlist.addEventListener('click', () => {
      const isFav = btnWishlist.classList.toggle('favorited');
      showToast(isFav ? 'Adicionado aos seus favoritos!' : 'Removido dos favoritos.');
    });
  }

  // ==========================================
  // 4. VER AVALIAÇÕES E SOBRE O PRODUTO
  // ==========================================
  const toggleReviews = document.getElementById('toggle-reviews');
  const reviewsPanel = document.getElementById('reviews-panel');

  if (toggleReviews && reviewsPanel) {
    toggleReviews.addEventListener('click', () => {
      const expanded = toggleReviews.getAttribute('aria-expanded') === 'true';
      toggleReviews.setAttribute('aria-expanded', String(!expanded));
      reviewsPanel.classList.toggle('open');
    });
  }

  const toggleAbout = document.getElementById('toggle-about');
  const toggleAboutLabel = document.getElementById('toggle-about-label');
  const aboutTextWrapper = document.getElementById('about-text-wrapper');

  if (toggleAbout && aboutTextWrapper) {
    toggleAbout.addEventListener('click', () => {
      const expanded = toggleAbout.getAttribute('aria-expanded') === 'true';
      toggleAbout.setAttribute('aria-expanded', String(!expanded));

      if (!expanded) {
        aboutTextWrapper.classList.remove('collapsed');
        aboutTextWrapper.classList.add('expanded');
        if (toggleAboutLabel) toggleAboutLabel.textContent = 'Ver Menos Informações';
      } else {
        aboutTextWrapper.classList.remove('expanded');
        aboutTextWrapper.classList.add('collapsed');
        if (toggleAboutLabel) toggleAboutLabel.textContent = 'Ver Mais Informações Sobre o Produto';
      }
    });
  }

  // ==========================================
  // 5. ADICIONAR AO CARRINHO E COMPRE AGORA
  // ==========================================
  const PRODUTO_ID = 'asics-novablast';

  const btnAddCart = document.getElementById('btn-add-cart');
  if (btnAddCart) {
    btnAddCart.addEventListener('click', () => {
      if (!selectedSize) {
        showToast('Por favor, selecione um tamanho antes de adicionar.');
        return;
      }

      // O carrinho guarda tudo e atualiza a bolinha do header sozinho
      Cart.add(PRODUTO_ID, selectedSize);
      showToast(`Tênis Asics Novablast (Tam. ${selectedSize}) adicionado ao carrinho!`);
    });
  }

  // "Compre agora": coloca no carrinho e leva direto para a tela do carrinho
  const btnBuyNow = document.getElementById('btn-buy-now');
  if (btnBuyNow) {
    btnBuyNow.addEventListener('click', () => {
      if (!selectedSize) {
        showToast('Selecione um tamanho para continuar com a compra.');
        return;
      }

      Cart.add(PRODUTO_ID, selectedSize);
      window.location.href = '../carrinho/carrinho.html';
    });
  }
});

