document.addEventListener('DOMContentLoaded', () => {
  /* ==========================================
     1. REMOÇÃO AUTOMÁTICA DE FUNDO PRETO (FALLBACK)
     Se a imagem .png já tiver fundo transparente, mantém intacta;
     caso ainda tenha fundo preto opaco, remove automaticamente.
     ========================================== */
  function removeBlackBackground(img) {
    if (!img || img.dataset.processed) return;

    const process = () => {
      try {
        const canvas = document.createElement('canvas');
        const ctx = canvas.getContext('2d');
        const w = img.naturalWidth;
        const h = img.naturalHeight;
        if (!w || !h) return;

        canvas.width = w;
        canvas.height = h;
        ctx.drawImage(img, 0, 0);

        const imageData = ctx.getImageData(0, 0, w, h);
        const data = imageData.data;

        // Se já possui transparência nos cantos, não precisa processar
        if (data[3] < 255) {
          img.dataset.processed = 'true';
          return;
        }

        const isCornerBlack =
          data[0] < 18 && data[1] < 18 && data[2] < 18 && data[3] === 255;

        if (!isCornerBlack) {
          img.dataset.processed = 'true';
          return;
        }

        const visited = new Uint8Array(w * h);
        const queue = [];

        const pushIfBlack = (x, y) => {
          if (x < 0 || x >= w || y < 0 || y >= h) return;
          const idx = y * w + x;
          if (visited[idx]) return;
          const p = idx * 4;
          const brightness = Math.max(data[p], data[p + 1], data[p + 2]);
          if (brightness < 24) {
            visited[idx] = 1;
            queue.push(idx);
          }
        };

        for (let x = 0; x < w; x++) {
          pushIfBlack(x, 0);
          pushIfBlack(x, h - 1);
        }
        for (let y = 0; y < h; y++) {
          pushIfBlack(0, y);
          pushIfBlack(w - 1, y);
        }

        let head = 0;
        while (head < queue.length) {
          const idx = queue[head++];
          const x = idx % w;
          const y = (idx - x) / w;
          const p = idx * 4;
          data[p + 3] = 0;

          pushIfBlack(x + 1, y);
          pushIfBlack(x - 1, y);
          pushIfBlack(x, y + 1);
          pushIfBlack(x, y - 1);
        }

        for (let i = 0; i < w * h; i++) {
          if (visited[i]) continue;
          const x = i % w;
          const y = (i - x) / w;
          if (
            (x > 0 && visited[i - 1]) ||
            (x < w - 1 && visited[i + 1]) ||
            (y > 0 && visited[i - w]) ||
            (y < h - 1 && visited[i + w])
          ) {
            const p = i * 4;
            const brightness = Math.max(data[p], data[p + 1], data[p + 2]);
            if (brightness < 45) {
              data[p + 3] = Math.round((brightness / 45) * 200);
            }
          }
        }

        ctx.putImageData(imageData, 0, 0);
        img.dataset.processed = 'true';
        img.src = canvas.toDataURL('image/png');
      } catch (err) {
        img.dataset.processed = 'true';
      }
    };

    if (img.complete) {
      process();
    } else {
      img.addEventListener('load', process);
    }
  }

  document.querySelectorAll('.key-black-bg').forEach(removeBlackBackground);

  /* ==========================================
     2. BOTÕES DE ADICIONAR AO CARRINHO
     Cada card tem um data-id que corresponde a um produto
     do catálogo (shared/cart.js).
     ========================================== */
  const Cart = window.CinesiaCart;

  document.querySelectorAll('.product-card').forEach(card => {
    const btn = card.querySelector('.add-cart-btn');
    if (!btn) return;

    btn.addEventListener('click', () => {
      const ok = Cart.add(card.dataset.id);
      const titulo = card.querySelector('h3');
      const nome = titulo ? titulo.textContent.trim() : 'Produto';
      Cart.toast(ok ? `${nome} adicionado ao carrinho!` : 'Não foi possível adicionar o produto.');
    });
  });
}
)
