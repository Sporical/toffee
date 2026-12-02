const SHOP_CONFIG = {
  businessName: 'Ashley Harrison Fine Chocolates',
  web3formsEndpoint: 'https://api.web3forms.com/submit',
  web3formsKey: '39ffc8d6-f06c-446f-bfee-267c2f4306c8',
  sellerName: 'Harrison',
  sellerPhone: '760-207-8350',
  sellerEmail: 'harrisonpederbrown@gmail.com',
  venmoHandle: '@Harrison-Brown-1017',
  product: {
    label: '1 lb. Almond Toffee Gift Tin',
    unitPrice: 25,
  },
};

const GALLERY_PHOTOS = [
  {
    src: 'assets/images/toffee-closeup-layers.jpg',
    alt: 'Close-up cross section of two thick pieces of golden almond buttercrunch toffee coated in chocolate and crushed almonds',
    title: 'Thick Buttercrunch Center',
    desc: 'Slow-cooked sweet cream butter and caramelized sugar packed edge-to-edge with crunchy roasted almonds inside every bite.',
  },
  {
    src: 'assets/images/toffee-skillet-stack.jpg',
    alt: 'Stacked thick squares of dark chocolate almond toffee coated generously with finely chopped roasted almonds',
    title: 'Rich Chocolate & Roasted Almond Crust',
    desc: 'Enrobed on both sides in smooth chocolate and finished with a generous coat of finely chopped toasted almonds.',
  },
  {
    src: 'assets/images/toffee-skillet-overhead.jpg',
    alt: 'Overhead view of generous hand-cut chocolate almond toffee pieces piled in a small cast-iron skillet',
    title: 'Generous Hand-Broken Slabs',
    desc: 'Poured and broken by hand into hearty, shareable pieces — weighed honestly to a full pound per tin.',
  },
  {
    src: 'assets/images/toffee-skillet-almonds.jpg',
    alt: 'Chocolate almond toffee arranged beside whole roasted almonds on warm vintage linen',
    title: 'Mouth-Watering & Gift Ready',
    desc: 'Packed fresh in 1 lb. holiday tins finished with our gold Ashley Harrison seal, ready for gifting.',
  },
];

function formatMoney(amount) {
  return `$${amount.toFixed(2)}`;
}

function sanitizeQty(raw) {
  const parsed = parseInt(raw, 10);
  if (Number.isNaN(parsed) || parsed < 1) return 1;
  return Math.min(parsed, 99);
}

document.addEventListener('DOMContentLoaded', () => {
  const form = document.getElementById('toffee-order-form');
  const orderLayout = document.getElementById('order-layout');
  const confirmationCard = document.getElementById('order-confirmation');
  const errorBanner = document.getElementById('form-error-banner');

  const qtyInput = document.getElementById('qty-tin');
  const qtyDecBtn = document.getElementById('qty-dec');
  const qtyIncBtn = document.getElementById('qty-inc');
  const presetBtns = document.querySelectorAll('.qty-preset');
  const quickAddTinBtn = document.getElementById('quick-add-tin');

  const navOrderCount = document.getElementById('nav-order-count');
  const summaryTinCount = document.getElementById('summary-tin-count');
  const summaryLines = document.getElementById('summary-lines');
  const summaryFulfillment = document.getElementById('summary-fulfillment');
  const summaryPayment = document.getElementById('summary-payment');
  const summaryTotal = document.getElementById('summary-total');

  const fulfillmentInputs = document.querySelectorAll('input[name="fulfillment"]');
  const paymentInputs = document.querySelectorAll('input[name="payment"]');
  const dropoffPanel = document.getElementById('dropoff-address-panel');
  const addressInput = document.getElementById('customer-address');
  const nameInput = document.getElementById('customer-name');
  const phoneInput = document.getElementById('customer-phone');
  const emailInput = document.getElementById('customer-email');
  const timingInput = document.getElementById('preferred-timing');
  const notesInput = document.getElementById('order-notes');
  const botcheckInput = document.getElementById('botcheck');
  const submitBtn = document.getElementById('submit-order-btn');

  const confirmationBadgeEl = document.getElementById('confirmation-badge');
  const confirmationIntroEl = document.getElementById('confirmation-intro');
  const receiptRefEl = document.getElementById('receipt-ref');
  const receiptStatusEl = document.getElementById('receipt-delivery-status');
  const receiptTextEl = document.getElementById('receipt-text');
  const copyOrderBtn = document.getElementById('copy-order-btn');
  const smsOrderBtn = document.getElementById('sms-order-btn');
  const emailOrderBtn = document.getElementById('email-order-btn');
  const newOrderBtn = document.getElementById('new-order-btn');

  const footerYear = document.getElementById('footer-year');
  if (footerYear) {
    footerYear.textContent = String(new Date().getFullYear());
  }

  let lastReceiptText = '';

  /* ------------------------------------------------------------------------
     Order Calculation & Live UI Sync
     ------------------------------------------------------------------------ */

  function getOrderState() {
    const qty = sanitizeQty(qtyInput.value);
    const unitPrice = SHOP_CONFIG.product.unitPrice;
    const total = qty * unitPrice;
    const fulfillment = document.querySelector('input[name="fulfillment"]:checked')?.value || 'pickup';
    const payment = document.querySelector('input[name="payment"]:checked')?.value || 'Venmo';

    return { qty, unitPrice, total, fulfillment, payment };
  }

  function renderOrderState() {
    const state = getOrderState();

    qtyInput.value = String(state.qty);
    qtyDecBtn.disabled = state.qty <= 1;

    // Highlight matching quick-preset chip
    presetBtns.forEach((btn) => {
      const presetVal = parseInt(btn.dataset.preset, 10);
      btn.classList.toggle('is-selected', presetVal === state.qty);
    });

    // Navbar count badge
    navOrderCount.textContent = String(state.qty);
    navOrderCount.hidden = false;

    // Summary header count
    summaryTinCount.textContent = `${state.qty} ${state.qty === 1 ? 'tin' : 'tins'}`;

    // Summary itemized line
    summaryLines.innerHTML = '';
    const lineRow = document.createElement('div');
    lineRow.className = 'summary-line';

    const label = document.createElement('span');
    label.className = 'summary-line__label';
    label.innerHTML = `<strong>${state.qty}&times;</strong> 1 lb. Holiday Tin (${formatMoney(state.unitPrice)} ea)`;

    const val = document.createElement('span');
    val.className = 'summary-line__value';
    val.textContent = formatMoney(state.total);

    lineRow.append(label, val);
    summaryLines.appendChild(lineRow);

    // Fulfillment & Payment summary rows
    const isDropoff = state.fulfillment === 'dropoff';
    dropoffPanel.hidden = !isDropoff;
    addressInput.required = isDropoff;
    if (!isDropoff) {
      addressInput.classList.remove('is-invalid');
    }

    summaryFulfillment.textContent = isDropoff ? 'Local Drop-Off' : 'Local Pickup';
    summaryPayment.textContent =
      state.payment === 'Venmo'
        ? `Venmo (${SHOP_CONFIG.venmoHandle})`
        : 'Cash (in person)';
    summaryTotal.textContent = formatMoney(state.total);
  }

  /* ------------------------------------------------------------------------
     Stepper, Presets, Quick-Add & Radio Events
     ------------------------------------------------------------------------ */

  qtyDecBtn.addEventListener('click', () => {
    qtyInput.value = String(sanitizeQty(parseInt(qtyInput.value, 10) - 1));
    clearError();
    renderOrderState();
  });

  qtyIncBtn.addEventListener('click', () => {
    qtyInput.value = String(sanitizeQty(parseInt(qtyInput.value, 10) + 1));
    clearError();
    renderOrderState();
  });

  qtyInput.addEventListener('input', () => {
    if (qtyInput.value === '') return;
    clearError();
    renderOrderState();
  });

  qtyInput.addEventListener('blur', renderOrderState);

  presetBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      qtyInput.value = btn.dataset.preset;
      clearError();
      renderOrderState();
    });
  });

  if (quickAddTinBtn) {
    quickAddTinBtn.addEventListener('click', () => {
      if (!confirmationCard.hidden) {
        confirmationCard.hidden = true;
        orderLayout.hidden = false;
        qtyInput.value = '1';
      } else {
        qtyInput.value = String(sanitizeQty(parseInt(qtyInput.value, 10) + 1));
      }
      clearError();
      renderOrderState();
      document.getElementById('order').scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
  }

  fulfillmentInputs.forEach((input) => input.addEventListener('change', renderOrderState));
  paymentInputs.forEach((input) => input.addEventListener('change', renderOrderState));

  [nameInput, phoneInput, addressInput].forEach((input) => {
    input.addEventListener('input', () => {
      input.classList.remove('is-invalid');
      clearError();
    });
  });

  /* ------------------------------------------------------------------------
     Validation & Web3Forms Submission
     ------------------------------------------------------------------------ */

  function showError(message, focusEl) {
    errorBanner.textContent = message;
    errorBanner.hidden = false;
    if (focusEl) {
      focusEl.classList.add('is-invalid');
      focusEl.focus();
    }
    errorBanner.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }

  function clearError() {
    errorBanner.hidden = true;
    errorBanner.textContent = '';
  }

  function generateOrderRef() {
    const year = new Date().getFullYear();
    const code = Math.floor(1000 + Math.random() * 9000);
    return `AH-${year}-${code}`;
  }

  function buildReceiptText(order) {
    const lines = [
      `${SHOP_CONFIG.businessName} — Holiday Toffee Order`,
      `Order #: ${order.ref}`,
      `Date: ${order.createdAt}`,
      '',
      `Item: ${order.qty}x ${SHOP_CONFIG.product.label} @ ${formatMoney(order.unitPrice)} = ${formatMoney(order.total)}`,
      `TOTAL DUE IN PERSON: ${formatMoney(order.total)}`,
      '',
      `Handoff: ${order.fulfillment === 'dropoff' ? 'Local Drop-Off' : 'Local Pickup'}`,
    ];

    if (order.fulfillment === 'dropoff' && order.address) {
      lines.push(`Drop-Off Address: ${order.address}`);
    }
    if (order.timing) {
      lines.push(`Preferred Day / Window: ${order.timing}`);
    }

    const payLine =
      order.payment === 'Venmo'
        ? `Payment: Venmo (${SHOP_CONFIG.venmoHandle}) — in person at handoff`
        : 'Payment: Cash — in person at handoff';
    lines.push(payLine);
    lines.push('');
    lines.push(`Name: ${order.name}`);
    lines.push(`Phone: ${order.phone}`);
    if (order.email) {
      lines.push(`Email: ${order.email}`);
    }
    if (order.notes) {
      lines.push(`Notes: ${order.notes}`);
    }

    return lines.join('\n');
  }

  function saveOrderLocally(order) {
    try {
      const storageKey = 'ah_toffee_orders_v1';
      const existing = JSON.parse(localStorage.getItem(storageKey) || '[]');
      existing.unshift(order);
      localStorage.setItem(storageKey, JSON.stringify(existing.slice(0, 25)));
    } catch {
      // Ignore storage quota or private-browsing errors
    }
  }

  const pageLoadedAt = Date.now();
  let lastSubmittedAt = 0;

  function resetCaptcha() {
    if (window.hcaptcha && typeof window.hcaptcha.reset === 'function') {
      try {
        window.hcaptcha.reset();
      } catch {
        // Ignore if widget is not yet initialized
      }
    }
  }

  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    clearError();

    // Layer 1: Hidden honeypot & instant-bot time trap (< 2s after page load)
    if ((botcheckInput && botcheckInput.checked) || Date.now() - pageLoadedAt < 2000) {
      return;
    }

    // Layer 2: Short cooldown to prevent duplicate or rapid spam submissions
    const now = Date.now();
    if (lastSubmittedAt && now - lastSubmittedAt < 30000) {
      const waitSec = Math.ceil((30000 - (now - lastSubmittedAt)) / 1000);
      showError(`Please wait ${waitSec} seconds before placing another order.`);
      return;
    }

    const state = getOrderState();
    const name = nameInput.value.trim();
    const phone = phoneInput.value.trim();
    const email = emailInput.value.trim();
    const address = addressInput.value.trim();
    const timing = timingInput.value.trim();
    const notes = notesInput.value.trim();

    if (state.fulfillment === 'dropoff' && address.length < 5) {
      showError('Please enter your street address for local drop-off.', addressInput);
      return;
    }

    if (name.length < 2) {
      showError('Please enter your name so we know who the order is for.', nameInput);
      return;
    }

    const phoneDigits = phone.replace(/\D/g, '');
    if (phoneDigits.length < 7) {
      showError('Please enter a valid phone number so we can coordinate pickup or drop-off.', phoneInput);
      return;
    }

    if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      showError('Please enter a valid email address, or leave the email field blank.', emailInput);
      return;
    }

    // Layer 3: Web3Forms hCaptcha verification
    const captchaField = form.querySelector('textarea[name="h-captcha-response"]');
    const hCaptchaToken = captchaField ? captchaField.value.trim() : '';
    if (captchaField && !hCaptchaToken) {
      showError('Please complete the quick human verification checkbox before placing your order.');
      return;
    }

    const order = {
      ref: generateOrderRef(),
      createdAt: new Date().toLocaleString([], {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
        hour: 'numeric',
        minute: '2-digit',
      }),
      ...state,
      name,
      phone,
      email,
      address: state.fulfillment === 'dropoff' ? address : '',
      timing,
      notes,
    };

    const receiptText = buildReceiptText(order);
    lastReceiptText = receiptText;

    submitBtn.disabled = true;
    const originalLabel = submitBtn.textContent;
    submitBtn.textContent = 'Sending Your Order...';

    let submittedRemotely = false;
    let apiErrorMessage = '';
    try {
      const formData = new FormData();
      formData.append('access_key', SHOP_CONFIG.web3formsKey);
      formData.append(
        'subject',
        `New Toffee Order ${order.ref} — ${order.name} (${order.qty} ${order.qty === 1 ? 'tin' : 'tins'} / ${formatMoney(order.total)})`
      );
      formData.append('from_name', SHOP_CONFIG.businessName);
      formData.append('name', order.name);
      formData.append('phone', order.phone);
      formData.append('order_reference', order.ref);
      formData.append('quantity_1lb_tins', `${order.qty} x 1 lb. Tin ($25 each)`);
      formData.append('total_due_in_person', formatMoney(order.total));
      formData.append(
        'handoff_method',
        order.fulfillment === 'dropoff' ? 'Local Drop-Off' : 'Local Pickup'
      );
      formData.append('dropoff_address', order.address || 'N/A (Pickup)');
      formData.append(
        'payment_method',
        order.payment === 'Venmo'
          ? `Venmo (${SHOP_CONFIG.venmoHandle}) in person`
          : 'Cash in person'
      );
      formData.append('preferred_timing', order.timing || 'Not specified');
      formData.append('notes', order.notes || 'None');
      formData.append('message', receiptText);

      // Only send reserved email/replyto fields when the customer actually provided an email
      if (order.email) {
        formData.append('email', order.email);
        formData.append('replyto', order.email);
      }

      if (hCaptchaToken) {
        formData.append('h-captcha-response', hCaptchaToken);
      }

      const res = await fetch(SHOP_CONFIG.web3formsEndpoint, {
        method: 'POST',
        headers: {
          Accept: 'application/json',
        },
        body: formData,
      });

      const data = await res.json().catch(() => ({}));
      submittedRemotely = Boolean(res.ok && data.success);
      if (!submittedRemotely && data && data.message) {
        apiErrorMessage = data.message;
      }
    } catch {
      submittedRemotely = false;
    } finally {
      submitBtn.disabled = false;
      submitBtn.textContent = originalLabel;
    }

    if (submittedRemotely) {
      lastSubmittedAt = Date.now();
      saveOrderLocally(order);
      showConfirmation(order, receiptText, true);
      return;
    }

    resetCaptcha();

    // If Web3Forms returned a specific actionable error (like captcha/validation), let the user retry inline
    if (apiErrorMessage && /captcha|email|valid|required/i.test(apiErrorMessage)) {
      showError(`Could not submit order: ${apiErrorMessage}. Please try again.`);
      return;
    }

    saveOrderLocally(order);
    showConfirmation(order, receiptText, false, apiErrorMessage);
  });

  function showConfirmation(order, receiptText, submittedRemotely, apiErrorMessage = '') {
    receiptRefEl.textContent = `Order #${order.ref}`;
    receiptTextEl.textContent = receiptText;

    const handoffWord = order.fulfillment === 'dropoff' ? 'drop-off' : 'pickup';
    const paymentDetail =
      order.payment === 'Venmo'
        ? `Venmo (${SHOP_CONFIG.venmoHandle})`
        : 'cash';

    if (submittedRemotely) {
      confirmationBadgeEl.textContent = '✓ Order Sent Successfully';
      receiptStatusEl.textContent = `Sent to ${SHOP_CONFIG.sellerName} · Pay ${formatMoney(order.total)} at handoff`;
      confirmationIntroEl.textContent =
        `Thanks, ${order.name}! Your order has been sent directly to ${SHOP_CONFIG.sellerName}. We’ll reach out to ${order.phone} to confirm your batch and ${handoffWord} time. You’ll pay ${formatMoney(order.total)} in person via ${paymentDetail}.`;
    } else {
      confirmationBadgeEl.textContent = 'Order Summary Ready';
      receiptStatusEl.textContent = `Please text or email receipt to ${SHOP_CONFIG.sellerName}`;
      const detail = apiErrorMessage ? ` (${apiErrorMessage})` : '';
      confirmationIntroEl.textContent =
        `We saved your itemized order below, but couldn’t deliver it automatically${detail}. Tap “Text ${SHOP_CONFIG.sellerName}” or “Email ${SHOP_CONFIG.sellerName}” below to send it right over!`;
    }

    const encodedBody = encodeURIComponent(receiptText);
    const encodedSubject = encodeURIComponent(`Holiday Toffee Order ${order.ref} — ${order.name}`);
    const cleanPhone = SHOP_CONFIG.sellerPhone.replace(/[^\d+]/g, '');

    smsOrderBtn.href = `sms:${cleanPhone}?&body=${encodedBody}`;
    emailOrderBtn.href = `mailto:${SHOP_CONFIG.sellerEmail}?subject=${encodedSubject}&body=${encodedBody}`;

    orderLayout.hidden = true;
    confirmationCard.hidden = false;
    confirmationCard.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  copyOrderBtn.addEventListener('click', async () => {
    if (!lastReceiptText) return;
    try {
      await navigator.clipboard.writeText(lastReceiptText);
      const original = copyOrderBtn.textContent;
      copyOrderBtn.textContent = 'Copied to Clipboard!';
      setTimeout(() => {
        copyOrderBtn.textContent = original;
      }, 2200);
    } catch {
      const area = document.createElement('textarea');
      area.value = lastReceiptText;
      document.body.appendChild(area);
      area.select();
      document.execCommand('copy');
      area.remove();
      copyOrderBtn.textContent = 'Copied!';
      setTimeout(() => {
        copyOrderBtn.textContent = 'Copy Order Receipt';
      }, 2200);
    }
  });

  newOrderBtn.addEventListener('click', () => {
    form.reset();
    qtyInput.value = '1';
    resetCaptcha();
    confirmationCard.hidden = true;
    orderLayout.hidden = false;
    clearError();
    renderOrderState();
    document.getElementById('order').scrollIntoView({ behavior: 'smooth', block: 'start' });
  });

  /* ------------------------------------------------------------------------
     Photo Lightbox Modal
     ------------------------------------------------------------------------ */

  const lightbox = document.getElementById('lightbox');
  const lightboxImg = document.getElementById('lightbox-img');
  const lightboxTitle = document.getElementById('lightbox-title');
  const lightboxDesc = document.getElementById('lightbox-desc');
  const lightboxClose = document.getElementById('lightbox-close');
  const lightboxPrev = document.getElementById('lightbox-prev');
  const lightboxNext = document.getElementById('lightbox-next');

  let activePhotoIndex = 0;
  let lastTriggerEl = null;

  function openLightbox(index, triggerEl) {
    activePhotoIndex = (index + GALLERY_PHOTOS.length) % GALLERY_PHOTOS.length;
    lastTriggerEl = triggerEl || null;
    updateLightboxContent();
    lightbox.hidden = false;
    document.body.style.overflow = 'hidden';
    lightboxClose.focus();
  }

  function closeLightbox() {
    if (lightbox.hidden) return;
    lightbox.hidden = true;
    document.body.style.overflow = '';
    if (lastTriggerEl) lastTriggerEl.focus();
  }

  function updateLightboxContent() {
    const item = GALLERY_PHOTOS[activePhotoIndex];
    lightboxImg.src = item.src;
    lightboxImg.alt = item.alt;
    lightboxTitle.textContent = item.title;
    lightboxDesc.textContent = item.desc;
  }

  document.querySelectorAll('[data-lightbox-index]').forEach((trigger) => {
    trigger.addEventListener('click', () => {
      const idx = parseInt(trigger.dataset.lightboxIndex, 10);
      openLightbox(idx, trigger);
    });
  });

  lightboxClose.addEventListener('click', closeLightbox);
  lightboxPrev.addEventListener('click', () => {
    activePhotoIndex = (activePhotoIndex - 1 + GALLERY_PHOTOS.length) % GALLERY_PHOTOS.length;
    updateLightboxContent();
  });
  lightboxNext.addEventListener('click', () => {
    activePhotoIndex = (activePhotoIndex + 1) % GALLERY_PHOTOS.length;
    updateLightboxContent();
  });

  lightbox.addEventListener('click', (event) => {
    if (event.target === lightbox) closeLightbox();
  });

  document.addEventListener('keydown', (event) => {
    if (lightbox.hidden) return;
    if (event.key === 'Escape') closeLightbox();
    if (event.key === 'ArrowLeft') lightboxPrev.click();
    if (event.key === 'ArrowRight') lightboxNext.click();
  });

  // Initial render
  renderOrderState();
});
