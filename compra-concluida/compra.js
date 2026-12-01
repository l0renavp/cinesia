document.addEventListener('DOMContentLoaded', () => {
  const trackingModal = document.getElementById('tracking-modal');
  const btnTrackOrder = document.getElementById('btn-track-order');
  const closeTracking = document.getElementById('close-tracking');
  const confirmTrackingBtn = document.getElementById('confirm-tracking-btn');
  const btnSearch = document.getElementById('btn-search');
  const searchDropdown = document.getElementById('search-dropdown');
  const closeSearch = document.getElementById('close-search');
  const toastEl = document.getElementById('toast');

  let toastTimer;
  function showToast(message) {
    toastEl.textContent = message;
    toastEl.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toastEl.classList.remove('show');
    }, 3000);
  }

  // Abre modal de rastreamento ao clicar em "RASTREAR COMPRA"
  btnTrackOrder.addEventListener('click', () => {
    trackingModal.classList.add('open');
  });

  closeTracking.addEventListener('click', () => {
    trackingModal.classList.remove('open');
  });

  confirmTrackingBtn.addEventListener('click', () => {
    trackingModal.classList.remove('open');
  });

  trackingModal.addEventListener('click', (e) => {
    if (e.target === trackingModal) {
      trackingModal.classList.remove('open');
    }
  });

});