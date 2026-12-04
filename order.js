const SHOP_CONFIG = {
  businessName: 'Ashley Harrison Fine Chocolates',
  web3formsEndpoint: 'https://api.web3forms.com/submit',
  web3formsKey: '39ffc8d6-f06c-446f-bfee-267c2f4306c8',
  sellerName: 'Harrison',
  sellerPhone: '760-207-8350',
  sellerEmail: 'harrisonpederbrown@gmail.com',
  venmoHandle: '@Harrison-Brown-1017',
  giftWrapPrice: 5,
  product: {
    label: '1 lb. Almond Toffee Gift Tin',
    basePrice: 25,
    tiers: [
      { minQty: 5, unitPrice: 18 },
      { minQty: 2, unitPrice: 20 },
      { minQty: 1, unitPrice: 25 },
    ],
  },
};

function getUnitPrice(qty) {
  for (const tier of SHOP_CONFIG.product.tiers) {
    if (qty >= tier.minQty) return tier.unitPrice;
  }
  return SHOP_CONFIG.product.basePrice;
}

function getBundleNudge(qty) {
  if (qty === 1) return 'Add 1 more tin to drop to $20/tin (2 for $40)';
  if (qty >= 2 && qty < 5) {
    const remaining = 5 - qty;
    return `Bundle active ($20/tin) — add ${remaining} more for $18/tin`;
  }
  return 'Best holiday bundle unlocked ($18/tin)!';
}

function getFulfillmentLabel(fulfillment) {
  if (fulfillment === 'dropoff') return 'Local Delivery (Escondido Only)';
  if (fulfillment === 'shipping') return 'Arrange Shipping (Outside Escondido)';
  return 'Local Pickup (Escondido)';
}

function formatMoney(amount) {
  return `$${amount.toFixed(2)}`;
}

function sanitizeInt(raw, min, max) {
  const parsed = parseInt(raw, 10);
  if (Number.isNaN(parsed) || parsed < min) return min;
  return Math.min(parsed, max);
}

document.addEventListener('DOMContentLoaded', () => {
  const footerYear = document.getElementById('footer-year');
  if (footerYear) footerYear.textContent = String(new Date().getFullYear());

  const form = document.getElementById('toffee-order-form');
  const orderLayout = document.getElementById('order-layout');
  const progressBar = document.getElementById('wizard-progress');
  const confirmationCard = document.getElementById('order-confirmation');
  const errorBanner = document.getElementById('form-error-banner');

  const panes = document.querySelectorAll('.wizard-pane');
  const progressSteps = document.querySelectorAll('[data-step-indicator]');

  const qtyInput = document.getElementById('qty-tin');
  const qtyDecBtn = document.getElementById('qty-dec');
  const qtyIncBtn = document.getElementById('qty-inc');
  const unitPriceEl = document.getElementById('unit-price-tin');
  const nudgeEl = document.getElementById('nudge-tin');
  const presetBtns = document.querySelectorAll('.qty-preset');

  const giftWrapCard = document.getElementById('gift-wrap-card');
  const giftWrapToggle = document.getElementById('gift-wrap-toggle');
  const giftWrapQtyRow = document.getElementById('gift-wrap-qty-row');
  const wrapQtyInput = document.getElementById('wrap-qty');
  const wrapDecBtn = document.getElementById('wrap-dec');
  const wrapIncBtn = document.getElementById('wrap-inc');

  const summaryTinCount = document.getElementById('summary-tin-count');
  const summaryLines = document.getElementById('summary-lines');
  const summaryFulfillment = document.getElementById('summary-fulfillment');
  const summaryShippingRow = document.getElementById('summary-shipping-row');
  const summaryPayment = document.getElementById('summary-payment');
  const summaryTotalLabel = document.getElementById('summary-total-label');
  const summaryTotal = document.getElementById('summary-total');
  const summaryReassurance = document.getElementById('summary-reassurance');

  const fulfillmentInputs = document.querySelectorAll('input[name="fulfillment"]');
  const paymentInputs = document.querySelectorAll('input[name="payment"]');
  const paymentVenmoRadio = document.getElementById('payment-venmo');
  const cashChoiceCard = document.getElementById('cash-choice-card');
  const paymentNoteEl = document.getElementById('payment-note');

  const dropoffPanel = document.getElementById('dropoff-address-panel');
  const shippingPanel = document.getElementById('shipping-address-panel');
  const addressInput = document.getElementById('customer-address');
  const shippingAddressInput = document.getElementById('shipping-address');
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

  let currentStep = 1;
  let wrapMatchesQty = true;
  let lastReceiptText = '';

  /* ------------------------------------------------------------------------
     Step Navigation
     ------------------------------------------------------------------------ */

  function goToStep(stepNum) {
    currentStep = Math.max(1, Math.min(4, stepNum));
    clearError();

    panes.forEach((pane) => {
      pane.hidden = parseInt(pane.dataset.step, 10) !== currentStep;
    });

    progressSteps.forEach((el) => {
      const idx = parseInt(el.dataset.stepIndicator, 10);
      el.classList.toggle('is-active', idx === currentStep);
      el.classList.toggle('is-done', idx < currentStep);
      if (idx === currentStep) {
        el.setAttribute('aria-current', 'step');
      } else {
        el.removeAttribute('aria-current');
      }
    });

    renderOrderState();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function validateStep(stepNum) {
    clearError();
    const state = getOrderState();

    if (stepNum === 2) {
      if (state.fulfillment === 'dropoff' && addressInput.value.trim().length < 5) {
        showError('Please enter your Escondido street address for local delivery.', addressInput);
        return false;
      }
      if (state.fulfillment === 'shipping' && shippingAddressInput.value.trim().length < 5) {
        showError('Please enter your shipping destination (address, city, state & ZIP).', shippingAddressInput);
        return false;
      }
    }

    return true;
  }

  document.querySelectorAll('[data-next-step]').forEach((btn) => {
    btn.addEventListener('click', () => {
      if (!validateStep(currentStep)) return;
      goToStep(parseInt(btn.dataset.nextStep, 10));
    });
  });

  document.querySelectorAll('[data-prev-step]').forEach((btn) => {
    btn.addEventListener('click', () => {
      goToStep(parseInt(btn.dataset.prevStep, 10));
    });
  });

  progressSteps.forEach((stepEl) => {
    stepEl.addEventListener('click', () => {
      const target = parseInt(stepEl.dataset.stepIndicator, 10);
      if (target < currentStep) {
        goToStep(target);
      }
    });
  });

  /* ------------------------------------------------------------------------
     Order Calculation & Summary Sync
     ------------------------------------------------------------------------ */

  function getOrderState() {
    const qty = sanitizeInt(qtyInput.value, 1, 99);
    const unitPrice = getUnitPrice(qty);
    const toffeeSubtotal = qty * unitPrice;
    const savings = qty * SHOP_CONFIG.product.basePrice - toffeeSubtotal;

    const giftWrapEnabled = Boolean(giftWrapToggle && giftWrapToggle.checked);
    let wrapQty = 0;
    if (giftWrapEnabled) {
      wrapQty = wrapMatchesQty ? qty : sanitizeInt(wrapQtyInput.value, 1, qty);
    }
    const giftWrapTotal = wrapQty * SHOP_CONFIG.giftWrapPrice;
    const total = toffeeSubtotal + giftWrapTotal;

    const fulfillment = document.querySelector('input[name="fulfillment"]:checked')?.value || 'pickup';
    if (fulfillment === 'shipping' && paymentVenmoRadio && !paymentVenmoRadio.checked) {
      paymentVenmoRadio.checked = true;
    }
    const payment = document.querySelector('input[name="payment"]:checked')?.value || 'Venmo';

    return {
      qty,
      unitPrice,
      toffeeSubtotal,
      savings,
      giftWrapEnabled,
      wrapQty,
      giftWrapTotal,
      total,
      fulfillment,
      payment,
    };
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

  function renderOrderState() {
    const state = getOrderState();

    qtyInput.value = String(state.qty);
    qtyDecBtn.disabled = state.qty <= 1;
    unitPriceEl.textContent = formatMoney(state.unitPrice);
    nudgeEl.textContent = getBundleNudge(state.qty);

    presetBtns.forEach((btn) => {
      btn.classList.toggle('is-selected', parseInt(btn.dataset.preset, 10) === state.qty);
    });

    // Gift wrap UI sync
    giftWrapCard.classList.toggle('is-active', state.giftWrapEnabled);
    giftWrapQtyRow.hidden = !(state.giftWrapEnabled && state.qty > 1);
    if (state.giftWrapEnabled) {
      wrapQtyInput.max = String(state.qty);
      wrapQtyInput.value = String(state.wrapQty);
      wrapDecBtn.disabled = state.wrapQty <= 1;
      wrapIncBtn.disabled = state.wrapQty >= state.qty;
    }

    // Summary header & itemized lines
    summaryTinCount.textContent = `${state.qty} ${state.qty === 1 ? 'tin' : 'tins'}`;
    summaryLines.innerHTML = '';

    summaryLines.appendChild(
      createSummaryLine(
        `<strong>${state.qty}&times;</strong> 1 lb. Tin (${formatMoney(state.unitPrice)} ea)`,
        formatMoney(state.toffeeSubtotal)
      )
    );

    if (state.giftWrapEnabled && state.wrapQty > 0) {
      summaryLines.appendChild(
        createSummaryLine(
          `<strong>${state.wrapQty}&times;</strong> Holiday Gift Wrap ($5 ea)`,
          formatMoney(state.giftWrapTotal)
        )
      );
    }

    if (state.savings > 0) {
      summaryLines.appendChild(
        createSummaryLine(
          'Holiday Bundle Savings',
          `&minus;${formatMoney(state.savings)}`,
          'summary-line--savings'
        )
      );
    }

    // Conditional fulfillment & payment UI
    const isDropoff = state.fulfillment === 'dropoff';
    const isShipping = state.fulfillment === 'shipping';

    dropoffPanel.hidden = !isDropoff;
    addressInput.required = isDropoff;
    if (!isDropoff) addressInput.classList.remove('is-invalid');

    shippingPanel.hidden = !isShipping;
    shippingAddressInput.required = isShipping;
    if (!isShipping) shippingAddressInput.classList.remove('is-invalid');

    cashChoiceCard.hidden = isShipping;

    paymentNoteEl.innerHTML = isShipping
      ? '<strong>$0 due today.</strong> Harrison will reach out to arrange your shipping method, postage, and Venmo payment before shipping.'
      : '<strong>$0 due today.</strong> Pay in person at Escondido pickup or delivery.';

    summaryFulfillment.textContent = getFulfillmentLabel(state.fulfillment);
    summaryShippingRow.hidden = !isShipping;

    summaryPayment.textContent = isShipping
      ? `Venmo (${SHOP_CONFIG.venmoHandle}) — once arranged`
      : state.payment === 'Venmo'
        ? `Venmo (${SHOP_CONFIG.venmoHandle})`
        : 'Cash (in person)';

    summaryTotalLabel.textContent = isShipping ? 'Order Subtotal' : 'Due at Handoff';
    summaryTotal.textContent = formatMoney(state.total);
    summaryReassurance.textContent = isShipping
      ? 'Plus shipping arranged individually · Contains dairy, almonds & soy.'
      : 'Fresh small-batch almond toffee · Contains dairy, almonds & soy.';
  }

  /* ------------------------------------------------------------------------
     Step 1 & Input Event Listeners
     ------------------------------------------------------------------------ */

  qtyDecBtn.addEventListener('click', () => {
    qtyInput.value = String(sanitizeInt(parseInt(qtyInput.value, 10) - 1, 1, 99));
    clearError();
    renderOrderState();
  });

  qtyIncBtn.addEventListener('click', () => {
    qtyInput.value = String(sanitizeInt(parseInt(qtyInput.value, 10) + 1, 1, 99));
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

  giftWrapToggle.addEventListener('change', () => {
    wrapMatchesQty = true;
    renderOrderState();
  });

  wrapDecBtn.addEventListener('click', () => {
    const qty = sanitizeInt(qtyInput.value, 1, 99);
    const next = sanitizeInt(parseInt(wrapQtyInput.value, 10) - 1, 1, qty);
    wrapMatchesQty = next === qty;
    wrapQtyInput.value = String(next);
    renderOrderState();
  });

  wrapIncBtn.addEventListener('click', () => {
    const qty = sanitizeInt(qtyInput.value, 1, 99);
    const next = sanitizeInt(parseInt(wrapQtyInput.value, 10) + 1, 1, qty);
    wrapMatchesQty = next === qty;
    wrapQtyInput.value = String(next);
    renderOrderState();
  });

  wrapQtyInput.addEventListener('input', () => {
    if (wrapQtyInput.value === '') return;
    const qty = sanitizeInt(qtyInput.value, 1, 99);
    const val = sanitizeInt(wrapQtyInput.value, 1, qty);
    wrapMatchesQty = val === qty;
    renderOrderState();
  });

  wrapQtyInput.addEventListener('blur', renderOrderState);

  fulfillmentInputs.forEach((input) => input.addEventListener('change', renderOrderState));
  paymentInputs.forEach((input) => input.addEventListener('change', renderOrderState));

  [nameInput, phoneInput, emailInput, addressInput, shippingAddressInput].forEach((input) => {
    input.addEventListener('input', () => {
      input.classList.remove('is-invalid');
      clearError();
    });
  });

  /* ------------------------------------------------------------------------
     Validation, Receipt & Web3Forms Submission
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
    const isShipping = order.fulfillment === 'shipping';
    const lines = [
      `${SHOP_CONFIG.businessName} — Holiday Toffee Order`,
      `Order #: ${order.ref}`,
      `Date: ${order.createdAt}`,
      '',
      `Toffee: ${order.qty}x ${SHOP_CONFIG.product.label} @ ${formatMoney(order.unitPrice)} = ${formatMoney(order.toffeeSubtotal)}`,
    ];

    if (order.giftWrapEnabled && order.wrapQty > 0) {
      lines.push(`Holiday Gift Wrap: ${order.wrapQty} tin${order.wrapQty === 1 ? '' : 's'} @ $5.00 = ${formatMoney(order.giftWrapTotal)}`);
    }
    if (order.savings > 0) {
      lines.push(`Holiday Bundle Savings: -${formatMoney(order.savings)}`);
    }

    lines.push(
      isShipping
        ? `ORDER SUBTOTAL: ${formatMoney(order.total)} (+ shipping arranged individually)`
        : `TOTAL DUE IN PERSON: ${formatMoney(order.total)}`
    );
    lines.push('');
    lines.push(`Handoff: ${getFulfillmentLabel(order.fulfillment)}`);

    if (order.fulfillment === 'dropoff' && order.address) {
      lines.push(`Escondido Delivery Address: ${order.address}`);
    }
    if (isShipping && order.shippingAddress) {
      lines.push(`Shipping Destination: ${order.shippingAddress}`);
    }
    if (order.timing) {
      lines.push(`Preferred Day / Window: ${order.timing}`);
    }

    const payLine = isShipping
      ? `Payment: Venmo (${SHOP_CONFIG.venmoHandle}) — arranged with shipping`
      : order.payment === 'Venmo'
        ? `Payment: Venmo (${SHOP_CONFIG.venmoHandle}) — in person at handoff`
        : 'Payment: Cash — in person at handoff';
    lines.push(payLine);
    lines.push('');
    lines.push(`Name: ${order.name}`);
    lines.push(`Phone: ${order.phone}`);
    if (order.email) lines.push(`Email: ${order.email}`);
    if (order.notes) lines.push(`Notes: ${order.notes}`);

    return lines.join('\n');
  }

  function saveOrderLocally(order) {
    try {
      const storageKey = 'ah_toffee_orders_v1';
      const existing = JSON.parse(localStorage.getItem(storageKey) || '[]');
      existing.unshift(order);
      localStorage.setItem(storageKey, JSON.stringify(existing.slice(0, 25)));
    } catch {
      // Ignore storage errors
    }
  }

  const pageLoadedAt = Date.now();
  let lastSubmittedAt = 0;

  function resetCaptcha() {
    if (window.hcaptcha && typeof window.hcaptcha.reset === 'function') {
      try {
        window.hcaptcha.reset();
      } catch {
        // Ignore if not initialized
      }
    }
  }

  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    clearError();

    // Prevent Enter key in earlier steps from prematurely submitting
    if (currentStep < 4) {
      if (validateStep(currentStep)) goToStep(currentStep + 1);
      return;
    }

    // Layer 1: Honeypot & instant-bot speed trap
    if ((botcheckInput && botcheckInput.checked) || Date.now() - pageLoadedAt < 2000) {
      return;
    }

    // Layer 2: 30s repeat-submission cooldown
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
    const shippingAddress = shippingAddressInput.value.trim();
    const timing = timingInput.value.trim();
    const notes = notesInput.value.trim();

    if (name.length < 2) {
      showError('Please enter your name so we know who the order is for.', nameInput);
      return;
    }

    if (phone.replace(/\D/g, '').length < 7) {
      showError('Please enter a valid phone number so we can coordinate your order.', phoneInput);
      return;
    }

    if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      showError('Please enter a valid email address, or leave the email field blank.', emailInput);
      return;
    }

    // Layer 3: Web3Forms hCaptcha check
    const captchaField = form.querySelector('textarea[name="h-captcha-response"]');
    const hCaptchaToken = captchaField ? captchaField.value.trim() : '';
    if (captchaField && !hCaptchaToken) {
      showError('Please complete the human verification checkbox before placing your order.');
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
      shippingAddress: state.fulfillment === 'shipping' ? shippingAddress : '',
      timing,
      notes,
    };

    const receiptText = buildReceiptText(order);
    lastReceiptText = receiptText;

    submitBtn.disabled = true;
    const originalLabel = submitBtn.textContent;
    submitBtn.textContent = 'Sending Order...';

    let submittedRemotely = false;
    let apiErrorMessage = '';
    try {
      const isShipping = order.fulfillment === 'shipping';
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
      formData.append(
        'quantity_1lb_tins',
        `${order.qty} x 1 lb. Tin (${formatMoney(order.unitPrice)} each)`
      );
      formData.append(
        'gift_wrap',
        order.giftWrapEnabled && order.wrapQty > 0
          ? `Yes — ${order.wrapQty} tin(s) (+${formatMoney(order.giftWrapTotal)})`
          : 'No'
      );
      if (order.savings > 0) {
        formData.append('bundle_savings', `-${formatMoney(order.savings)}`);
      }
      formData.append(
        'order_total',
        isShipping
          ? `${formatMoney(order.total)} (+ shipping arranged individually)`
          : `${formatMoney(order.total)} (due in person)`
      );
      formData.append('handoff_method', getFulfillmentLabel(order.fulfillment));
      if (order.address) formData.append('escondido_delivery_address', order.address);
      if (order.shippingAddress) formData.append('shipping_destination', order.shippingAddress);
      formData.append(
        'payment_method',
        isShipping
          ? `Venmo (${SHOP_CONFIG.venmoHandle}) — arranged with shipping`
          : order.payment === 'Venmo'
            ? `Venmo (${SHOP_CONFIG.venmoHandle}) in person`
            : 'Cash in person'
      );
      formData.append('preferred_timing', order.timing || 'Not specified');
      formData.append('notes', order.notes || 'None');
      formData.append('message', receiptText);

      if (order.email) {
        formData.append('email', order.email);
        formData.append('replyto', order.email);
      }
      if (hCaptchaToken) {
        formData.append('h-captcha-response', hCaptchaToken);
      }

      const res = await fetch(SHOP_CONFIG.web3formsEndpoint, {
        method: 'POST',
        headers: { Accept: 'application/json' },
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

    const isShipping = order.fulfillment === 'shipping';
    const handoffPhrase =
      order.fulfillment === 'dropoff'
        ? 'Escondido delivery'
        : isShipping
          ? 'shipping options and rate'
          : 'Escondido pickup';
    const paymentDetail =
      order.payment === 'Venmo'
        ? `Venmo (${SHOP_CONFIG.venmoHandle})`
        : 'cash';

    if (submittedRemotely) {
      confirmationBadgeEl.textContent = '✓ Order Sent Successfully';
      receiptStatusEl.textContent = isShipping
        ? `Sent to ${SHOP_CONFIG.sellerName} · Shipping arranged individually`
        : `Sent to ${SHOP_CONFIG.sellerName} · Pay ${formatMoney(order.total)} at handoff`;
      confirmationIntroEl.textContent = isShipping
        ? `Thanks, ${order.name}! Your order has been sent to ${SHOP_CONFIG.sellerName}. We’ll reach out to ${order.phone} to confirm your batch and work out the best ${handoffPhrase} along with Venmo payment (${SHOP_CONFIG.venmoHandle}).`
        : `Thanks, ${order.name}! Your order has been sent to ${SHOP_CONFIG.sellerName}. We’ll reach out to ${order.phone} to confirm your batch and ${handoffPhrase} time. You’ll pay ${formatMoney(order.total)} in person via ${paymentDetail}.`;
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

    progressBar.hidden = true;
    orderLayout.hidden = true;
    confirmationCard.hidden = false;
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  copyOrderBtn.addEventListener('click', async () => {
    if (!lastReceiptText) return;
    try {
      await navigator.clipboard.writeText(lastReceiptText);
      const original = copyOrderBtn.textContent;
      copyOrderBtn.textContent = 'Copied!';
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
        copyOrderBtn.textContent = 'Copy Receipt';
      }, 2200);
    }
  });

  newOrderBtn.addEventListener('click', () => {
    form.reset();
    qtyInput.value = '1';
    wrapMatchesQty = true;
    resetCaptcha();
    confirmationCard.hidden = true;
    progressBar.hidden = false;
    orderLayout.hidden = false;
    goToStep(1);
  });

  // Initial step render
  goToStep(1);
});
