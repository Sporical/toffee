/**
 * Ashley Harrison Fine Chocolates — Holiday Almond Toffee
 *
 * OWNER CONFIGURATION:
 * Update the values inside SHOP_CONFIG below to connect your contact info,
 * Venmo handle, pricing, or an optional free form backend (like Formspree).
 */
const SHOP_CONFIG = {
  businessName: 'Ashley Harrison Fine Chocolates',
  // Optional: Paste a Formspree or Web3Forms endpoint URL to receive orders automatically by email.
  // Example: 'https://formspree.io/f/yourformid'
  formEndpoint: '',
  // Optional: Your phone number (digits or formatted) for one-click "Send via Text" on confirmation.
  sellerPhone: '',
  // Optional: Your email address for one-click "Send via Email" on confirmation.
  sellerEmail: '',
  // Optional: Your Venmo handle (e.g. '@YourVenmoHandle') shown on Venmo order confirmations.
  venmoHandle: '',
  // Displayed on the pricing bar
  seasonNote: 'Small batches made to order — reserve early for the holidays.',
  // Volume pricing tiers (pre-filled from the family holiday flyer)
  products: {
    half: {
      label: '1/2 lb. Almond Toffee Box',
      shortLabel: '1/2 lb. Box',
      basePrice: 10,
      tiers: [
        { minQty: 5, unitPrice: 7 },
        { minQty: 2, unitPrice: 9 },
        { minQty: 1, unitPrice: 10 },
      ],
    },
    full: {
      label: '1 lb. Almond Toffee Box',
      shortLabel: '1 lb. Box',
      basePrice: 18,
      tiers: [
        { minQty: 5, unitPrice: 15 },
        { minQty: 2, unitPrice: 17 },
        { minQty: 1, unitPrice: 18 },
      ],
    },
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
    desc: 'Poured and broken by hand into hearty, shareable pieces — weighed honestly by the half-pound and full pound.',
  },
  {
    src: 'assets/images/toffee-skillet-almonds.jpg',
    alt: 'Chocolate almond toffee arranged beside whole roasted almonds on warm vintage linen',
    title: 'Mouth-Watering & Gift Ready',
    desc: 'Packed fresh in clear display containers topped with our gold Ashley Harrison seal, ready for gifting.',
  },
];

/* ==========================================================================
   Pricing Helpers
   ========================================================================== */

function getUnitPrice(productKey, qty) {
  const product = SHOP_CONFIG.products[productKey];
  if (qty <= 0) return product.basePrice;
  for (const tier of product.tiers) {
    if (qty >= tier.minQty) return tier.unitPrice;
  }
  return product.basePrice;
}

function getTierNudge(productKey, qty) {
  const product = SHOP_CONFIG.products[productKey];
  if (qty === 0) return '';
  if (qty === 1) {
    const nextTier = product.tiers.find((t) => t.minQty === 2);
    return nextTier ? `Add 1 more to drop to $${nextTier.unitPrice}/box` : '';
  }
  if (qty >= 2 && qty < 5) {
    const bestTier = product.tiers.find((t) => t.minQty === 5);
    const remaining = 5 - qty;
    return bestTier
      ? `Add ${remaining} more to unlock $${bestTier.unitPrice}/box bulk rate`
      : '';
  }
  return 'Best 5+ holiday bulk rate unlocked!';
}

function formatMoney(amount) {
  return `$${amount.toFixed(2)}`;
}

function sanitizeQty(raw) {
  const parsed = parseInt(raw, 10);
  if (Number.isNaN(parsed) || parsed < 0) return 0;
  return Math.min(parsed, 99);
}

/* ==========================================================================
   DOM References & State
   ========================================================================== */

document.addEventListener('DOMContentLoaded', () => {
  const form = document.getElementById('toffee-order-form');
  const orderLayout = document.getElementById('order-layout');
  const confirmationCard = document.getElementById('order-confirmation');
  const errorBanner = document.getElementById('form-error-banner');

  const qtyInputs = {
    half: document.getElementById('qty-half'),
    full: document.getElementById('qty-full'),
  };

  const rows = {
    half: document.getElementById('row-half'),
    full: document.getElementById('row-full'),
  };

  const unitPriceEls = {
    half: document.getElementById('unit-price-half'),
    full: document.getElementById('unit-price-full'),
  };

  const nudgeEls = {
    half: document.getElementById('nudge-half'),
    full: document.getElementById('nudge-full'),
  };

  const navOrderCount = document.getElementById('nav-order-count');
  const summaryBoxCount = document.getElementById('summary-box-count');
  const summaryEmpty = document.getElementById('summary-empty');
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
  const submitBtn = document.getElementById('submit-order-btn');

  const receiptRefEl = document.getElementById('receipt-ref');
  const receiptStatusEl = document.getElementById('receipt-delivery-status');
  const receiptTextEl = document.getElementById('receipt-text');
  const confirmationIntroEl = document.getElementById('confirmation-intro');
  const copyOrderBtn = document.getElementById('copy-order-btn');
  const smsOrderBtn = document.getElementById('sms-order-btn');
  const emailOrderBtn = document.getElementById('email-order-btn');
  const newOrderBtn = document.getElementById('new-order-btn');

  const deadlineDisplay = document.getElementById('season-deadline-display');
  if (deadlineDisplay && SHOP_CONFIG.seasonNote) {
    deadlineDisplay.textContent = SHOP_CONFIG.seasonNote;
  }

  const footerYear = document.getElementById('footer-year');
  if (footerYear) {
    footerYear.textContent = String(new Date().getFullYear());
  }

  let lastReceiptText = '';

  /* ------------------------------------------------------------------------
     Order Calculation & Live UI Sync
     ------------------------------------------------------------------------ */

  function getOrderTotals() {
    const qtyHalf = sanitizeQty(qtyInputs.half.value);
    const qtyFull = sanitizeQty(qtyInputs.full.value);

    const unitHalf = getUnitPrice('half', qtyHalf);
    const unitFull = getUnitPrice('full', qtyFull);

    const subHalf = qtyHalf * unitHalf;
    const subFull = qtyFull * unitFull;

    const baseHalf = qtyHalf * SHOP_CONFIG.products.half.basePrice;
    const baseFull = qtyFull * SHOP_CONFIG.products.full.basePrice;

    const totalBoxes = qtyHalf + qtyFull;
    const total = subHalf + subFull;
    const savings = (baseHalf - subHalf) + (baseFull - subFull);

    const fulfillment = document.querySelector('input[name="fulfillment"]:checked')?.value || 'pickup';
    const payment = document.querySelector('input[name="payment"]:checked')?.value || 'Venmo';

    return {
      qtyHalf,
      qtyFull,
      unitHalf,
      unitFull,
      subHalf,
      subFull,
      totalBoxes,
      total,
      savings,
      fulfillment,
      payment,
    };
  }

  function renderOrderState() {
    const state = getOrderTotals();

    // Update each product row
    (['half', 'full']).forEach((key) => {
      const qty = key === 'half' ? state.qtyHalf : state.qtyFull;
      const unit = key === 'half' ? state.unitHalf : state.unitFull;

      qtyInputs[key].value = String(qty);
      rows[key].classList.toggle('is-active', qty > 0);
      unitPriceEls[key].textContent = formatMoney(unit);
      nudgeEls[key].textContent = getTierNudge(key, qty);

      const decBtn = document.querySelector(`.stepper__btn[data-step="${key}"][data-delta="-1"]`);
      if (decBtn) decBtn.disabled = qty <= 0;
    });

    // Navbar count badge
    if (state.totalBoxes > 0) {
      navOrderCount.textContent = String(state.totalBoxes);
      navOrderCount.hidden = false;
    } else {
      navOrderCount.hidden = true;
    }

    // Summary header count
    summaryBoxCount.textContent = `${state.totalBoxes} ${state.totalBoxes === 1 ? 'box' : 'boxes'}`;

    // Summary itemized lines
    summaryLines.innerHTML = '';
    if (state.totalBoxes === 0) {
      summaryEmpty.hidden = false;
    } else {
      summaryEmpty.hidden = true;

      if (state.qtyHalf > 0) {
        summaryLines.appendChild(
          createSummaryLine(
            `<strong>${state.qtyHalf}&times;</strong> &frac12; lb. Box (${formatMoney(state.unitHalf)} ea)`,
            formatMoney(state.subHalf)
          )
        );
      }

      if (state.qtyFull > 0) {
        summaryLines.appendChild(
          createSummaryLine(
            `<strong>${state.qtyFull}&times;</strong> 1 lb. Box (${formatMoney(state.unitFull)} ea)`,
            formatMoney(state.subFull)
          )
        );
      }

      if (state.savings > 0) {
        summaryLines.appendChild(
          createSummaryLine(
            'Holiday Volume Savings',
            `&minus;${formatMoney(state.savings)}`,
            'summary-line--savings'
          )
        );
      }
    }

    // Fulfillment & Payment summary rows
    const isDropoff = state.fulfillment === 'dropoff';
    dropoffPanel.hidden = !isDropoff;
    addressInput.required = isDropoff;
    if (!isDropoff) {
      addressInput.classList.remove('is-invalid');
    }

    summaryFulfillment.textContent = isDropoff ? 'Local Drop-Off' : 'Local Pickup';
    summaryPayment.textContent = `${state.payment} (in person)`;
    summaryTotal.textContent = formatMoney(state.total);
  }

  function createSummaryLine(labelHtml, valueHtml, extraClass = '') {
    const row = document.createElement('div');
    row.className = `summary-line ${extraClass}`.trim();

    const label = document.createElement('span');
    label.className = 'summary-line__label';
    label.innerHTML = labelHtml;

    const val = document.createElement('span');
    val.className = 'summary-line__value';
    val.innerHTML = valueHtml;

    row.append(label, val);
    return row;
  }

  /* ------------------------------------------------------------------------
     Stepper, Quick-Add, & Radio Event Wiring
     ------------------------------------------------------------------------ */

  document.querySelectorAll('.stepper__btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      const key = btn.dataset.step;
      const delta = parseInt(btn.dataset.delta, 10);
      const current = sanitizeQty(qtyInputs[key].value);
      qtyInputs[key].value = String(sanitizeQty(current + delta));
      clearError();
      renderOrderState();
    });
  });

  (['half', 'full']).forEach((key) => {
    qtyInputs[key].addEventListener('input', () => {
      clearError();
      renderOrderState();
    });
    qtyInputs[key].addEventListener('blur', renderOrderState);
  });

  document.querySelectorAll('[data-quick-add]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const key = btn.dataset.quickAdd;
      const current = sanitizeQty(qtyInputs[key].value);
      qtyInputs[key].value = String(sanitizeQty(current + 1));

      // If confirmation view was open, return to form
      if (!confirmationCard.hidden) {
        confirmationCard.hidden = true;
        orderLayout.hidden = false;
      }

      clearError();
      renderOrderState();

      document.getElementById('order').scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
  });

  fulfillmentInputs.forEach((input) => input.addEventListener('change', renderOrderState));
  paymentInputs.forEach((input) => input.addEventListener('change', renderOrderState));

  [nameInput, phoneInput, addressInput].forEach((input) => {
    input.addEventListener('input', () => {
      input.classList.remove('is-invalid');
      clearError();
    });
  });

  /* ------------------------------------------------------------------------
     Form Validation & Order Submission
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
      'ITEMS:',
    ];

    if (order.qtyHalf > 0) {
      lines.push(`- ${order.qtyHalf}x 1/2 lb. Almond Toffee Box @ ${formatMoney(order.unitHalf)} = ${formatMoney(order.subHalf)}`);
    }
    if (order.qtyFull > 0) {
      lines.push(`- ${order.qtyFull}x 1 lb. Almond Toffee Box @ ${formatMoney(order.unitFull)} = ${formatMoney(order.subFull)}`);
    }
    if (order.savings > 0) {
      lines.push(`Volume Savings: -${formatMoney(order.savings)}`);
    }

    lines.push(`TOTAL DUE IN PERSON: ${formatMoney(order.total)}`);
    lines.push('');
    lines.push(`Handoff: ${order.fulfillment === 'dropoff' ? 'Local Drop-Off' : 'Local Pickup'}`);
    if (order.fulfillment === 'dropoff' && order.address) {
      lines.push(`Drop-Off Address: ${order.address}`);
    }
    if (order.timing) {
      lines.push(`Preferred Day / Window: ${order.timing}`);
    }

    let payLine = `Payment: ${order.payment} (in person at handoff)`;
    if (order.payment === 'Venmo' && SHOP_CONFIG.venmoHandle) {
      payLine += ` — ${SHOP_CONFIG.venmoHandle}`;
    }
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

  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    clearError();

    const state = getOrderTotals();

    if (state.totalBoxes < 1) {
      showError('Please add at least one 1/2 lb. or 1 lb. toffee box to your order.', qtyInputs.full);
      return;
    }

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

    let submittedRemotely = false;
    if (SHOP_CONFIG.formEndpoint) {
      submitBtn.disabled = true;
      const originalLabel = submitBtn.textContent;
      submitBtn.textContent = 'Submitting Your Order...';

      try {
        const res = await fetch(SHOP_CONFIG.formEndpoint, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Accept: 'application/json',
          },
          body: JSON.stringify({
            _subject: `New Toffee Order ${order.ref} — ${order.name} (${formatMoney(order.total)})`,
            orderReference: order.ref,
            customerName: order.name,
            phone: order.phone,
            email: order.email || 'Not provided',
            halfPoundBoxes: order.qtyHalf,
            onePoundBoxes: order.qtyFull,
            totalDueInPerson: formatMoney(order.total),
            fulfillment: order.fulfillment === 'dropoff' ? 'Local Drop-Off' : 'Local Pickup',
            dropoffAddress: order.address || 'N/A',
            paymentMethod: `${order.payment} (in person)`,
            preferredTiming: order.timing || 'Not specified',
            notes: order.notes || 'None',
            summary: receiptText,
          }),
        });
        submittedRemotely = res.ok;
      } catch {
        submittedRemotely = false;
      } finally {
        submitBtn.disabled = false;
        submitBtn.textContent = originalLabel;
      }
    }

    saveOrderLocally(order);
    showConfirmation(order, receiptText, submittedRemotely);
  });

  function showConfirmation(order, receiptText, submittedRemotely) {
    receiptRefEl.textContent = `Order #${order.ref}`;
    receiptTextEl.textContent = receiptText;

    if (submittedRemotely) {
      receiptStatusEl.textContent = 'Sent to kitchen · Pay in person at handoff';
      confirmationIntroEl.textContent =
        `Thanks, ${order.name}! Your order has been sent over. We’ll text you at ${order.phone} to confirm your batch and ${order.fulfillment === 'dropoff' ? 'drop-off' : 'pickup'} time. You’ll pay ${formatMoney(order.total)} in person via ${order.payment}.`;
    } else {
      receiptStatusEl.textContent = `Pay ${formatMoney(order.total)} via ${order.payment} in person`;
      confirmationIntroEl.textContent =
        `Thanks, ${order.name}! Your itemized order is ready below. Tap Copy, Text, or Email to send it right over so we can confirm your batch and ${order.fulfillment === 'dropoff' ? 'drop-off' : 'pickup'} window.`;
    }

    // Configure SMS & Email quick-send links
    const encodedBody = encodeURIComponent(receiptText);
    const encodedSubject = encodeURIComponent(`Holiday Toffee Order ${order.ref} — ${order.name}`);

    const cleanPhone = SHOP_CONFIG.sellerPhone.replace(/[^\d+]/g, '');
    smsOrderBtn.href = cleanPhone
      ? `sms:${cleanPhone}?&body=${encodedBody}`
      : `sms:?&body=${encodedBody}`;
    smsOrderBtn.hidden = false;

    emailOrderBtn.href = SHOP_CONFIG.sellerEmail
      ? `mailto:${SHOP_CONFIG.sellerEmail}?subject=${encodedSubject}&body=${encodedBody}`
      : `mailto:?subject=${encodedSubject}&body=${encodedBody}`;
    emailOrderBtn.hidden = false;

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
      // Fallback selection copy
      const area = document.createElement('textarea');
      area.value = lastReceiptText;
      document.body.appendChild(area);
      area.select();
      document.execCommand('copy');
      area.remove();
      copyOrderBtn.textContent = 'Copied!';
      setTimeout(() => {
        copyOrderBtn.textContent = 'Copy Order Summary';
      }, 2200);
    }
  });

  newOrderBtn.addEventListener('click', () => {
    form.reset();
    qtyInputs.half.value = '0';
    qtyInputs.full.value = '1';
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
