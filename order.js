const SHOP_CONFIG = {
  businessName: 'Ashley Harrison Fine Chocolates',
  siteDomain: 'ashleyharrisontoffee.com',
  siteUrl: 'https://ashleyharrisontoffee.com',
  web3formsEndpoint: 'https://api.web3forms.com/submit',
  web3formsKey: '39ffc8d6-f06c-446f-bfee-267c2f4306c8',
  sellerName: 'Harrison',
  sellerPhone: '760-207-8350',
  sellerEmail: 'harrisonpederbrown@gmail.com',
  venmoHandle: '@Harrison-Brown-1017',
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

/* ==========================================================================
   USPS Shipping Guestimator (Origin: Escondido, CA — ZIP 920xx)
   Based on 2026 USPS Ground Advantage & Priority Flat Rate holiday pricing
   ========================================================================== */

const SHIPPING_ZONES = {
  socal: {
    label: 'Southern California',
    transit: '1–2 business days',
    baseLow: 10,
    baseHigh: 13,
    perExtraLow: 1.5,
    perExtraHigh: 2.0,
  },
  sw: {
    label: 'Northern CA / Southwest',
    transit: '2–3 business days',
    baseLow: 11,
    baseHigh: 14,
    perExtraLow: 2.0,
    perExtraHigh: 2.5,
  },
  west: {
    label: 'Pacific NW / Mountain West',
    transit: '3–4 business days',
    baseLow: 12,
    baseHigh: 15,
    perExtraLow: 2.5,
    perExtraHigh: 3.0,
  },
  central: {
    label: 'Midwest / South Central',
    transit: '3–5 business days',
    baseLow: 13,
    baseHigh: 17,
    perExtraLow: 3.0,
    perExtraHigh: 3.5,
  },
  east: {
    label: 'East Coast / Southeast',
    transit: '4–5 business days',
    baseLow: 14,
    baseHigh: 18,
    perExtraLow: 3.5,
    perExtraHigh: 4.0,
  },
  noncontig: {
    label: 'Alaska / Hawaii / Territories',
    transit: '4–7 business days',
    baseLow: 15,
    baseHigh: 20,
    perExtraLow: 3.75,
    perExtraHigh: 4.25,
  },
};

const STATE_ZONE_MAP = {
  CA: 'sw',
  AZ: 'sw', NV: 'sw', UT: 'sw', NM: 'sw',
  OR: 'west', WA: 'west', ID: 'west', CO: 'west', WY: 'west', MT: 'west',
  TX: 'central', OK: 'central', KS: 'central', NE: 'central', SD: 'central', ND: 'central',
  MN: 'central', IA: 'central', MO: 'central', AR: 'central', LA: 'central',
  WI: 'central', IL: 'central', MI: 'central', IN: 'central', OH: 'central',
  KY: 'central', TN: 'central', MS: 'central', AL: 'central',
  FL: 'east', GA: 'east', SC: 'east', NC: 'east', VA: 'east', WV: 'east',
  MD: 'east', DE: 'east', DC: 'east', PA: 'east', NJ: 'east', NY: 'east',
  CT: 'east', RI: 'east', MA: 'east', VT: 'east', NH: 'east', ME: 'east',
  AK: 'noncontig', HI: 'noncontig', PR: 'noncontig', GU: 'noncontig', VI: 'noncontig',
};

const STATE_NAMES = {
  alabama: 'AL', alaska: 'AK', arizona: 'AZ', arkansas: 'AR', california: 'CA',
  colorado: 'CO', connecticut: 'CT', delaware: 'DE', florida: 'FL', georgia: 'GA',
  hawaii: 'HI', idaho: 'ID', illinois: 'IL', indiana: 'IN', iowa: 'IA',
  kansas: 'KS', kentucky: 'KY', louisiana: 'LA', maine: 'ME', maryland: 'MD',
  massachusetts: 'MA', michigan: 'MI', minnesota: 'MN', mississippi: 'MS',
  missouri: 'MO', montana: 'MT', nebraska: 'NE', nevada: 'NV', 'new hampshire': 'NH',
  'new jersey': 'NJ', 'new mexico': 'NM', 'new york': 'NY', 'north carolina': 'NC',
  'north dakota': 'ND', ohio: 'OH', oklahoma: 'OK', oregon: 'OR', pennsylvania: 'PA',
  'rhode island': 'RI', 'south carolina': 'SC', 'south dakota': 'SD', tennessee: 'TN',
  texas: 'TX', utah: 'UT', vermont: 'VT', virginia: 'VA', washington: 'WA',
  'west virginia': 'WV', wisconsin: 'WI', wyoming: 'WY', 'puerto rico': 'PR',
};

function zoneFromZip(zipStr) {
  const zip = parseInt(zipStr, 10);
  const p3 = Math.floor(zip / 100);
  const isEscondido = (zip >= 92025 && zip <= 92033) || zip === 92046;

  if (p3 >= 900 && p3 <= 935) return { key: 'socal', isEscondido };
  if ((p3 >= 936 && p3 <= 961) || (p3 >= 850 && p3 <= 898)) return { key: 'sw', isEscondido: false };
  if (p3 >= 967 && p3 <= 969) return { key: 'noncontig', isEscondido: false };
  if (p3 >= 970 && p3 <= 994) return { key: 'west', isEscondido: false };
  if (p3 >= 995 && p3 <= 999) return { key: 'noncontig', isEscondido: false };
  if (p3 >= 800 && p3 <= 847) return { key: 'west', isEscondido: false };
  if (p3 >= 590 && p3 <= 599) return { key: 'west', isEscondido: false };
  if (p3 >= 500 && p3 <= 799) return { key: 'central', isEscondido: false };
  if (p3 >= 10 && p3 <= 499) return { key: 'east', isEscondido: false };
  if (p3 >= 6 && p3 <= 9) return { key: 'noncontig', isEscondido: false };
  return null;
}

function detectDestinationZone(addressRaw) {
  const text = (addressRaw || '').trim();
  if (text.length < 2) return null;

  const lower = text.toLowerCase();
  const mentionsEscondido = /\bescondido\b/.test(lower);

  // 1. Prefer the last 5-digit ZIP code in the address (avoids 5-digit house numbers)
  const zipMatches = text.match(/\b(\d{5})(?:-\d{4})?\b/g);
  if (zipMatches && zipMatches.length > 0) {
    const lastZip = zipMatches[zipMatches.length - 1].slice(0, 5);
    const matched = zoneFromZip(lastZip);
    if (matched) {
      return {
        ...SHIPPING_ZONES[matched.key],
        key: matched.key,
        isEscondido: matched.isEscondido || mentionsEscondido,
      };
    }
  }

  // 2. Check Escondido / SoCal city keywords before general California
  if (mentionsEscondido) {
    return { ...SHIPPING_ZONES.socal, key: 'socal', isEscondido: true };
  }
  if (/\b(san diego|carlsbad|oceanside|vista|san marcos|encinitas|poway|temecula|los angeles|anaheim|irvine|riverside|santa barbara)\b/.test(lower)) {
    return { ...SHIPPING_ZONES.socal, key: 'socal', isEscondido: false };
  }

  // 3. Check full US state names
  for (const [name, abbr] of Object.entries(STATE_NAMES)) {
    const pattern = new RegExp(`\\b${name}\\b`);
    if (pattern.test(lower)) {
      const key = STATE_ZONE_MAP[abbr];
      return { ...SHIPPING_ZONES[key], key, isEscondido: false };
    }
  }

  // 4. Check 2-letter state codes after a comma or at the end of the address
  const stateCodeMatch = text.match(/(?:,\s*|\s+)([A-Za-z]{2})\s*$/);
  if (stateCodeMatch) {
    const abbr = stateCodeMatch[1].toUpperCase();
    const key = STATE_ZONE_MAP[abbr];
    if (key) {
      return { ...SHIPPING_ZONES[key], key, isEscondido: false };
    }
  }

  return null;
}

function estimateShipping(addressRaw, qty) {
  const zone = detectDestinationZone(addressRaw);
  if (!zone) return null;

  const packedLbs = Math.ceil(qty * 1.45 + 0.5);
  let low = Math.round(zone.baseLow + (qty - 1) * zone.perExtraLow);
  let high = Math.round(zone.baseHigh + (qty - 1) * zone.perExtraHigh);

  // Cap realistically with 2026 USPS Priority Mail Flat Rate Box tiers
  if (qty <= 5) {
    low = Math.min(low, 22);
    high = Math.min(high, 26);
  } else if (qty <= 8) {
    low = Math.min(Math.max(low, 25), 33);
    high = Math.min(Math.max(high, 30), 37);
  } else {
    // Large multi-box orders (9+ tins): ~1 Large Flat Rate per 7 tins
    const boxes = Math.ceil(qty / 7);
    low = Math.min(low, boxes * 30);
    high = Math.min(high, boxes * 36);
  }

  if (high < low + 3) high = low + 3;

  return {
    low,
    high,
    packedLbs,
    label: zone.label,
    transit: zone.transit,
    isEscondido: zone.isEscondido,
    rangeText: `$${low} – $${high}`,
  };
}

/* ==========================================================================
   Product Pricing Helpers
   ========================================================================== */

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

/* ==========================================================================
   Main Order Page Controller
   ========================================================================== */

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

  const summaryTinCount = document.getElementById('summary-tin-count');
  const summaryLines = document.getElementById('summary-lines');
  const summaryFulfillment = document.getElementById('summary-fulfillment');
  const summaryShippingRow = document.getElementById('summary-shipping-row');
  const summaryShippingVal = document.getElementById('summary-shipping-val');
  const summaryPayment = document.getElementById('summary-payment');
  const summaryTotalLabel = document.getElementById('summary-total-label');
  const summaryTotal = document.getElementById('summary-total');
  const summaryReassurance = document.getElementById('summary-reassurance');

  const fulfillmentInputs = document.querySelectorAll('input[name="fulfillment"]');
  const fulfillmentDropoffRadio = document.getElementById('fulfillment-dropoff');
  const paymentInputs = document.querySelectorAll('input[name="payment"]');
  const paymentVenmoRadio = document.getElementById('payment-venmo');
  const cashChoiceCard = document.getElementById('cash-choice-card');
  const paymentNoteEl = document.getElementById('payment-note');

  const dropoffPanel = document.getElementById('dropoff-address-panel');
  const shippingPanel = document.getElementById('shipping-address-panel');
  const shippingEstimateBox = document.getElementById('shipping-estimate-box');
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
     Order Calculation, Live Shipping Estimate & Summary Sync
     ------------------------------------------------------------------------ */

  function getOrderState() {
    const qty = sanitizeInt(qtyInput.value, 1, 99);
    const unitPrice = getUnitPrice(qty);
    const total = qty * unitPrice;
    const savings = qty * SHOP_CONFIG.product.basePrice - total;

    const fulfillment = document.querySelector('input[name="fulfillment"]:checked')?.value || 'pickup';
    if (fulfillment === 'shipping' && paymentVenmoRadio && !paymentVenmoRadio.checked) {
      paymentVenmoRadio.checked = true;
    }
    const payment = document.querySelector('input[name="payment"]:checked')?.value || 'Venmo';

    const shippingEst =
      fulfillment === 'shipping'
        ? estimateShipping(shippingAddressInput.value, qty)
        : null;

    return { qty, unitPrice, total, savings, fulfillment, payment, shippingEst };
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

  function renderShippingEstimateBox(state) {
    if (!shippingEstimateBox) return;
    const est = state.shippingEst;

    if (!est) {
      shippingEstimateBox.className = 'shipping-estimate shipping-estimate--prompt';
      shippingEstimateBox.textContent =
        'Enter your city, state, or 5-digit ZIP above for an instant shipping estimate.';
      return;
    }

    shippingEstimateBox.className = 'shipping-estimate';
    const estTotalLow = state.total + est.low;
    const estTotalHigh = state.total + est.high;

    let html = `
      <div class="shipping-estimate__row">
        <span class="shipping-estimate__label"><strong>Est. Shipping</strong> (${est.label} &middot; ~${est.packedLbs} lbs)</span>
        <span class="shipping-estimate__cost">${est.rangeText}</span>
      </div>
      <p class="shipping-estimate__note">
        Est. total with toffee: <strong>$${estTotalLow} &ndash; $${estTotalHigh}</strong> (${est.transit}).
        Ballpark USPS holiday estimate &mdash; Harrison will confirm exact postage before you pay.
      </p>
    `;

    if (est.isEscondido) {
      html += `
        <p class="shipping-estimate__tip">
          Looks like an Escondido address! You qualify for free local delivery.
          <button type="button" id="switch-to-escondido-btn">Switch to Local Delivery</button>
        </p>
      `;
    }

    shippingEstimateBox.innerHTML = html;

    const switchBtn = document.getElementById('switch-to-escondido-btn');
    if (switchBtn && fulfillmentDropoffRadio) {
      switchBtn.addEventListener('click', () => {
        addressInput.value = shippingAddressInput.value;
        fulfillmentDropoffRadio.checked = true;
        renderOrderState();
      });
    }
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

    // Summary header & itemized lines
    summaryTinCount.textContent = `${state.qty} ${state.qty === 1 ? 'tin' : 'tins'}`;
    summaryLines.innerHTML = '';

    summaryLines.appendChild(
      createSummaryLine(
        `<strong>${state.qty}&times;</strong> 1 lb. Tin (${formatMoney(state.unitPrice)} ea)`,
        formatMoney(state.total)
      )
    );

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

    if (isShipping) {
      renderShippingEstimateBox(state);
    }

    cashChoiceCard.hidden = isShipping;

    paymentNoteEl.innerHTML = isShipping
      ? '<strong>$0 due today.</strong> Harrison will confirm exact postage and Venmo total before shipping.'
      : '<strong>$0 due today.</strong> Pay in person at Escondido pickup or delivery.';

    summaryFulfillment.textContent = getFulfillmentLabel(state.fulfillment);
    summaryShippingRow.hidden = !isShipping;

    if (isShipping && summaryShippingVal) {
      summaryShippingVal.textContent = state.shippingEst
        ? state.shippingEst.rangeText
        : 'Enter ZIP / state';
    }

    summaryPayment.textContent = isShipping
      ? `Venmo (${SHOP_CONFIG.venmoHandle}) — once confirmed`
      : state.payment === 'Venmo'
        ? `Venmo (${SHOP_CONFIG.venmoHandle})`
        : 'Cash (in person)';

    if (isShipping && state.shippingEst) {
      const estLow = state.total + state.shippingEst.low;
      const estHigh = state.total + state.shippingEst.high;
      summaryTotalLabel.textContent = 'Est. Total';
      summaryTotal.textContent = `$${estLow}–$${estHigh}`;
      summaryTotal.classList.add('summary-total__amount--range');
      summaryReassurance.textContent =
        `Includes ${state.shippingEst.rangeText} est. USPS shipping (${state.shippingEst.label}). Exact postage confirmed before payment.`;
    } else if (isShipping) {
      summaryTotalLabel.textContent = 'Toffee Subtotal';
      summaryTotal.textContent = formatMoney(state.total);
      summaryTotal.classList.remove('summary-total__amount--range');
      summaryReassurance.textContent =
        'Plus shipping estimated by your ZIP/state · Contains dairy, almonds & soy.';
    } else {
      summaryTotalLabel.textContent = 'Due at Handoff';
      summaryTotal.textContent = formatMoney(state.total);
      summaryTotal.classList.remove('summary-total__amount--range');
      summaryReassurance.textContent =
        'Fresh small-batch almond toffee · Contains dairy, almonds & soy.';
    }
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

  fulfillmentInputs.forEach((input) => input.addEventListener('change', renderOrderState));
  paymentInputs.forEach((input) => input.addEventListener('change', renderOrderState));

  shippingAddressInput.addEventListener('input', () => {
    shippingAddressInput.classList.remove('is-invalid');
    clearError();
    renderOrderState();
  });

  [nameInput, phoneInput, emailInput, addressInput].forEach((input) => {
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
    const est = order.shippingEst;

    const lines = [
      `${SHOP_CONFIG.businessName} (${SHOP_CONFIG.siteDomain}) — Holiday Toffee Order`,
      `Order #: ${order.ref}`,
      `Date: ${order.createdAt}`,
      '',
      `Toffee: ${order.qty}x ${SHOP_CONFIG.product.label} @ ${formatMoney(order.unitPrice)} = ${formatMoney(order.total)}`,
    ];

    if (order.savings > 0) {
      lines.push(`Holiday Bundle Savings: -${formatMoney(order.savings)}`);
    }

    if (isShipping && est) {
      lines.push(`Estimated Shipping (${est.label}, ~${est.packedLbs} lbs): ${est.rangeText}`);
      lines.push(
        `ESTIMATED TOTAL: $${order.total + est.low} – $${order.total + est.high} (exact postage confirmed before payment)`
      );
    } else if (isShipping) {
      lines.push(`TOFFEE SUBTOTAL: ${formatMoney(order.total)} (+ shipping arranged individually)`);
    } else {
      lines.push(`TOTAL DUE IN PERSON: ${formatMoney(order.total)}`);
    }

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
      ? `Payment: Venmo (${SHOP_CONFIG.venmoHandle}) — once shipping is confirmed`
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
      const est = order.shippingEst;
      const formData = new FormData();
      formData.append('access_key', SHOP_CONFIG.web3formsKey);
      formData.append(
        'subject',
        `New Toffee Order ${order.ref} — ${order.name} (${order.qty} ${order.qty === 1 ? 'tin' : 'tins'} / ${formatMoney(order.total)}) · ${SHOP_CONFIG.siteDomain}`
      );
      formData.append('from_name', `${SHOP_CONFIG.businessName} (${SHOP_CONFIG.siteDomain})`);
      formData.append('source_site', SHOP_CONFIG.siteUrl);
      formData.append('name', order.name);
      formData.append('phone', order.phone);
      formData.append('order_reference', order.ref);
      formData.append(
        'quantity_1lb_tins',
        `${order.qty} x 1 lb. Tin (${formatMoney(order.unitPrice)} each)`
      );
      if (order.savings > 0) {
        formData.append('bundle_savings', `-${formatMoney(order.savings)}`);
      }
      if (isShipping && est) {
        formData.append('estimated_shipping', `${est.rangeText} (${est.label}, ~${est.packedLbs} lbs)`);
        formData.append(
          'estimated_total',
          `$${order.total + est.low} – $${order.total + est.high} (exact postage TBD)`
        );
      } else {
        formData.append(
          'order_total',
          isShipping
            ? `${formatMoney(order.total)} (+ shipping arranged individually)`
            : `${formatMoney(order.total)} (due in person)`
        );
      }
      formData.append('handoff_method', getFulfillmentLabel(order.fulfillment));
      if (order.address) formData.append('escondido_delivery_address', order.address);
      if (order.shippingAddress) formData.append('shipping_destination', order.shippingAddress);
      formData.append(
        'payment_method',
        isShipping
          ? `Venmo (${SHOP_CONFIG.venmoHandle}) — once shipping is confirmed`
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
    const est = order.shippingEst;
    const handoffPhrase =
      order.fulfillment === 'dropoff'
        ? 'Escondido delivery'
        : isShipping
          ? 'exact shipping cost'
          : 'Escondido pickup';
    const paymentDetail =
      order.payment === 'Venmo'
        ? `Venmo (${SHOP_CONFIG.venmoHandle})`
        : 'cash';

    if (submittedRemotely) {
      confirmationBadgeEl.textContent = '✓ Order Sent Successfully';
      receiptStatusEl.textContent = isShipping
        ? est
          ? `Sent to ${SHOP_CONFIG.sellerName} · Est. total $${order.total + est.low}–$${order.total + est.high}`
          : `Sent to ${SHOP_CONFIG.sellerName} · Shipping arranged individually`
        : `Sent to ${SHOP_CONFIG.sellerName} · Pay ${formatMoney(order.total)} at handoff`;
      confirmationIntroEl.textContent = isShipping
        ? `Thanks, ${order.name}! Your order has been sent to ${SHOP_CONFIG.sellerName}. We’ll text you at ${order.phone} to confirm your batch and ${handoffPhrase} before you send Venmo (${SHOP_CONFIG.venmoHandle}).`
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

    const orderPageIntro = document.getElementById('order-page-intro');
    if (orderPageIntro) orderPageIntro.hidden = true;
    progressBar.hidden = true;
    orderLayout.hidden = true;
    confirmationCard.hidden = false;
    window.scrollTo({ top: 0, behavior: 'instant' });
    confirmationCard.focus({ preventScroll: true });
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
    const orderPageIntro = document.getElementById('order-page-intro');
    form.reset();
    qtyInput.value = '1';
    resetCaptcha();
    confirmationCard.hidden = true;
    if (orderPageIntro) orderPageIntro.hidden = false;
    progressBar.hidden = false;
    orderLayout.hidden = false;
    goToStep(1);
  });

  goToStep(1);
});
