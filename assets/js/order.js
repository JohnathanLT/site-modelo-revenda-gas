(function () {
  "use strict";
  const config = window.SITE_CONFIG;
  if (!config) return;
  const EMOJI = window.EMOJI;

  const settings = config.pedido || {};
  const paymentConfig = settings.pagamento || {};
  const modal = document.getElementById("order-modal");
  const dialog = modal.querySelector(".order-dialog");
  const form = document.getElementById("order-form");
  const orderItemsList = document.getElementById("order-items-list");
  const orderItemsSummary = document.getElementById("order-items-summary");
  const paymentOptions = document.getElementById("payment-options");
  const paymentDetails = document.getElementById("payment-details");
  const gasDetails = document.getElementById("gas-details");
  const addressFields = [...form.querySelectorAll("[data-address-field]")];
  const addressRequired = ["rua", "bairro", "cidade"].map((name) => form.elements.namedItem(name));
  const nameInput = form.elements.namedItem("nome");
  const cepInput = form.elements.namedItem("cep");
  const streetInput = form.elements.namedItem("rua");
  const numberInput = form.elements.namedItem("numero");
  const complementInput = form.elements.namedItem("quadraLoteComplemento");
  const neighborhoodInput = form.elements.namedItem("bairro");
  const cityInput = form.elements.namedItem("cidade");
  const referenceInput = form.elements.namedItem("referencia");
  const notesInput = form.elements.namedItem("observacoes");
  const locationStatus = document.getElementById("location-status");
  const locationField = document.getElementById("location-field");
  const pickupInfo = document.getElementById("pickup-info");
  const pickupAddress = document.getElementById("pickup-address");
  const pickupDirections = document.getElementById("pickup-directions");
  const confirmation = document.getElementById("order-confirmation");
  const confirmationLink = document.getElementById("order-confirm-open");
  const confirmationNumber = document.getElementById("confirmation-order-number");
  const historyPanel = document.getElementById("order-history");
  const historyList = document.getElementById("order-history-list");
  const historyLink = document.getElementById("show-order-history");
  const historyBack = document.getElementById("order-history-back");
  const historyClear = document.getElementById("clear-order-history");
  const orderToast = document.getElementById("order-toast");
  const storageKey = "aijPedidoEndereco";
  const historyStorageKey = "aijHistoricoPedidos";
  const orderAlphabet = "ABCDEFGHJKMNPQRSTUVWXYZ23456789";
  const maxPerItem = Math.max(1, Number(settings.maxPorItem) || 10);
  const cartItems = Object.fromEntries(config.produtos.map((product) => [product.id, 0]));
  let selectedPayment = "";
  let paymentState = {};
  let gasState = {};
  let locationUrl = "";
  let lastCepLookup = "";
  let returnFocus = null;
  let pendingWhatsAppUrl = "";
  let toastTimer = null;
  let deliveryAddressRequired = true;
  let currentOrderId = "";

  const active = (key) => paymentConfig[key]?.ativo !== false;
  const gasSettings = paymentConfig.gasDoPovo || {};
  const pixSettings = paymentConfig.pix || {};
  const escapeHtml = (value) => String(value).replace(/[&<>"']/g, (character) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[character]);
  const make = (tag, className, text) => {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text != null) node.textContent = text;
    return node;
  };
  const toDigits = (value) => String(value || "").replace(/\D/g, "");
  const cpfIsValid = (value) => {
    const cpf = toDigits(value);
    if (cpf.length !== 11 || /^([0-9])\1{10}$/.test(cpf)) return false;
    const digit = (length, weight) => {
      let sum = 0;
      for (let index = 0; index < length; index += 1) sum += Number(cpf[index]) * (weight - index);
      const result = (sum * 10) % 11;
      return result === 10 ? 0 : result;
    };
    return digit(9, 10) === Number(cpf[9]) && digit(10, 11) === Number(cpf[10]);
  };
  const formatCPF = (value) => {
    const digits = toDigits(value).slice(0, 11);
    return digits.replace(/^(\d{3})(\d)/, "$1.$2").replace(/^(\d{3})\.(\d{3})(\d)/, "$1.$2.$3").replace(/\.(\d{3})(\d{1,2})$/, ".$1-$2");
  };
  const currencyFromDigits = (value) => {
    const digits = toDigits(value);
    return digits ? (Number(digits) / 100).toLocaleString("pt-BR", { style: "currency", currency: "BRL" }) : "";
  };
  const currencyNumber = (value) => Number(toDigits(value) || 0) / 100;
  const money = (value) => Number(value).toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
  const localDateTime = (date) => `${String(date.getDate()).padStart(2, "0")}/${String(date.getMonth() + 1).padStart(2, "0")}/${String(date.getFullYear()).slice(-2)} ${String(date.getHours()).padStart(2, "0")}:${String(date.getMinutes()).padStart(2, "0")}`;
  const readOrderHistory = () => {
    try {
      const entries = JSON.parse(localStorage.getItem(historyStorageKey) || "[]");
      return Array.isArray(entries) ? entries.filter((entry) => entry && typeof entry.numero === "string").slice(0, 5).map((entry) => ({
        numero: entry.numero,
        dataHora: typeof entry.dataHora === "string" ? entry.dataHora : "",
        itens: typeof entry.itens === "string" ? entry.itens : `${Number(entry.quantidade) || 1}x ${typeof entry.produto === "string" ? entry.produto : "Produto"}`,
        pagamento: typeof entry.pagamento === "string" ? entry.pagamento : ""
      })) : [];
    } catch (_) { return []; }
  };
  const generateOrderId = () => {
    const now = new Date();
    const day = String(now.getDate()).padStart(2, "0");
    const month = String(now.getMonth() + 1).padStart(2, "0");
    const year = String(now.getFullYear()).slice(-2);
    const hour = String(now.getHours()).padStart(2, "0");
    const minute = String(now.getMinutes()).padStart(2, "0");
    const random = new Uint8Array(3);
    const cryptoApi = window.crypto || window.msCrypto;
    if (!cryptoApi?.getRandomValues) throw new Error("Não foi possível gerar um número seguro para o pedido.");
    let candidate;
    const previous = new Set(readOrderHistory().map((entry) => entry.numero));
    do {
      cryptoApi.getRandomValues(random);
      const suffix = [...random].map((byte) => orderAlphabet[byte % orderAlphabet.length]).join("");
      candidate = `PED-${day}${month}${year}-${hour}${minute}-${suffix}`;
    } while (previous.has(candidate) || candidate === currentOrderId);
    return candidate;
  };
  const saveOrderHistory = (record) => {
    const safeRecord = { numero: record.numero, dataHora: record.dataHora, itens: record.itens, pagamento: record.pagamento };
    try { localStorage.setItem(historyStorageKey, JSON.stringify([safeRecord, ...readOrderHistory()].slice(0, 5))); } catch (_) { /* Histórico opcional, sem interromper o pedido. */ }
  };
  const renderOrderHistory = () => {
    historyList.replaceChildren();
    const entries = readOrderHistory();
    if (!entries.length) historyList.append(make("li", "order-history-empty", "Nenhum pedido salvo neste aparelho."));
    entries.forEach((entry) => {
      const item = make("li", "order-history-item");
      item.append(make("strong", "", entry.numero), make("span", "", `${entry.dataHora} · ${entry.itens} · ${entry.pagamento}`));
      historyList.append(item);
    });
  };
  const savedFields = [nameInput, cepInput, streetInput, numberInput, neighborhoodInput, cityInput, referenceInput];

  const cartTotal = () => Object.values(cartItems).reduce((sum, qty) => sum + qty, 0);
  const renderCart = () => {
    orderItemsList.replaceChildren();
    config.produtos.forEach((product) => {
      const qty = cartItems[product.id] || 0;
      const row = make("div", `order-item-row${qty > 0 ? " is-selected" : ""}`);
      const image = document.createElement("img");
      image.src = product.webp;
      image.alt = "";
      image.width = 48;
      image.height = 48;
      image.loading = "lazy";
      const meta = make("span", "order-item-meta");
      meta.append(make("strong", "", product.nome), make("small", "", product.tag));
      const control = make("span", "order-item-quantity");
      const benefitMinimum = selectedPayment === "gasDoPovo" && product.id === (gasSettings.produtoId || "p13") ? 1 : 0;
      const minus = make("button", "", "−");
      minus.type = "button";
      minus.dataset.cartProduct = product.id;
      minus.dataset.cartDelta = "-1";
      minus.disabled = qty <= benefitMinimum;
      minus.setAttribute("aria-label", `Diminuir ${product.nome}`);
      const output = make("output", "", String(qty));
      output.setAttribute("aria-live", "polite");
      output.setAttribute("aria-label", `Quantidade de ${product.nome}`);
      const plus = make("button", "", "+");
      plus.type = "button";
      plus.dataset.cartProduct = product.id;
      plus.dataset.cartDelta = "1";
      plus.disabled = qty >= maxPerItem;
      plus.setAttribute("aria-label", `Aumentar ${product.nome}`);
      control.append(minus, output, plus);
      row.append(image, meta, control);
      orderItemsList.append(row);
    });
    const total = cartTotal();
    orderItemsSummary.textContent = total ? `${total} ${total === 1 ? "item" : "itens"} no pedido` : "Escolha pelo menos 1 item";
    orderItemsSummary.classList.toggle("is-empty", total === 0);
    document.querySelectorAll("[data-cart-badge]").forEach((badge) => {
      badge.textContent = String(total);
      badge.hidden = total === 0;
    });
    document.querySelectorAll("[data-product-status]").forEach((status) => {
      const qty = cartItems[status.dataset.productStatus] || 0;
      status.textContent = qty ? `✓ ${qty} no pedido` : "";
      status.hidden = qty === 0;
    });
  };
  const setCartQuantity = (id, next) => {
    if (!Object.prototype.hasOwnProperty.call(cartItems, id)) return;
    const min = selectedPayment === "gasDoPovo" && id === (gasSettings.produtoId || "p13") ? 1 : 0;
    cartItems[id] = Math.min(maxPerItem, Math.max(min, Number(next) || 0));
    renderCart();
    if (selectedPayment === "gasDoPovo") renderGasDetails();
  };
  const cartEntries = () => config.produtos.filter((product) => cartItems[product.id] > 0).map((product) => ({ id: product.id, qtd: cartItems[product.id], nome: product.nome }));
  const formatCartHistory = () => cartEntries().map((item) => `${item.qtd}x ${item.nome}`).join(", ");
  orderItemsList.addEventListener("click", (event) => {
    const button = event.target.closest("[data-cart-product]");
    if (button) setCartQuantity(button.dataset.cartProduct, cartItems[button.dataset.cartProduct] + Number(button.dataset.cartDelta));
  });
  if (!settings.pedirLocalizacao) locationField.hidden = true;

  const readAddress = () => {
    try { return JSON.parse(localStorage.getItem(storageKey) || "null"); } catch (_) { return null; }
  };
  const restoreAddress = () => {
    const saved = readAddress();
    if (!saved || typeof saved !== "object") return;
    savedFields.forEach((field) => { if (typeof saved[field.name] === "string") field.value = saved[field.name]; });
    if (typeof saved.quadraLoteComplemento === "string") complementInput.value = saved.quadraLoteComplemento;
    else if (typeof saved.complemento === "string") complementInput.value = saved.complemento;
  };
  const saveAddress = () => {
    const address = Object.fromEntries(savedFields.map((field) => [field.name, field.value.trim()]));
    address.quadraLoteComplemento = complementInput.value.trim();
    try { localStorage.setItem(storageKey, JSON.stringify(address)); } catch (_) { /* Armazenamento local pode estar indisponível. */ }
  };
  const clearErrors = () => {
    form.querySelectorAll(".is-invalid").forEach((node) => node.classList.remove("is-invalid"));
    form.querySelectorAll(".field-error").forEach((node) => node.remove());
    form.querySelectorAll('[aria-invalid="true"]').forEach((node) => node.removeAttribute("aria-invalid"));
  };
  const setAddressRequired = (required) => {
    deliveryAddressRequired = required;
    addressFields.forEach((field) => { field.hidden = !required || (field === locationField && !settings.pedirLocalizacao); });
    addressRequired.forEach((field) => { field.required = required; });
    pickupInfo.hidden = required;
    if (!required) {
      pickupAddress.textContent = config.empresa.endereco;
      pickupDirections.href = config.empresa.mapaPlaceUrl;
    }
    clearErrors();
  };
  const makePills = (container, choices, selected, onSelect) => {
    container.replaceChildren();
    container.classList.add("choice-pills");
    choices.forEach(({ value, label }) => {
      const button = make("button", "choice-pill", label);
      button.type = "button";
      button.setAttribute("aria-pressed", String(value === selected));
      button.addEventListener("click", () => onSelect(value));
      container.append(button);
    });
    return container;
  };
  const focusSelectedChoice = (container) => window.requestAnimationFrame(() => container.querySelector('[aria-pressed="true"]')?.focus());
  const renderPixBox = (container) => {
    const box = make("div", "pix-box");
    const heading = make("strong", "", `Chave Pix (${pixSettings.tipo || "CNPJ"})`);
    const key = document.createElement("input");
    key.type = "text";
    key.readOnly = true;
    key.value = pixSettings.chaveExibicao || pixSettings.chave || "";
    key.setAttribute("aria-label", `Chave Pix ${pixSettings.tipo || "CNPJ"}`);
    const beneficiary = make("p", "", `Favorecido: ${pixSettings.favorecido || ""}`);
    const copyRow = make("div", "pix-copy-row");
    const copyButton = make("button", "choice-pill", "Copiar chave");
    copyButton.type = "button";
    const status = make("span", "field-note", "");
    copyButton.addEventListener("click", async () => {
      try {
        await navigator.clipboard.writeText(toDigits(pixSettings.chave));
        status.textContent = "Chave copiada ✓";
      } catch (_) {
        key.focus();
        key.select();
        key.setSelectionRange(0, key.value.length);
        status.textContent = "Selecione e copie a chave exibida.";
      }
    });
    copyRow.append(copyButton, status);
    box.append(heading, key, beneficiary, copyRow, make("p", "field-note", "Após o pagamento, envie o comprovante nesta conversa do WhatsApp."), make("p", "field-note", "Informe o número do pedido ao enviar o comprovante."));
    container.append(box);
  };
  const renderMethodExtras = (container, method, state) => {
    container.replaceChildren();
    if (method === "cartao") {
      container.append(make("p", "payment-assist", "O entregador leva a maquininha."));
      const choices = make("div", "choice-pills");
      makePills(choices, [{ value: "Crédito", label: "Crédito" }, { value: "Débito", label: "Débito" }], state.card, (value) => {
        state.card = value;
        renderMethodExtras(container, method, state);
        focusSelectedChoice(container);
      });
      if (!state.card) choices.classList.add("is-invalid");
      container.append(choices);
      return;
    }
    if (method === "dinheiro") {
      container.append(make("p", "payment-assist", "Precisa de troco?"));
      const choices = make("div", "choice-pills");
      makePills(choices, [{ value: true, label: "Sim" }, { value: false, label: "Não" }], state.needsChange, (value) => {
        state.needsChange = value;
        renderMethodExtras(container, method, state);
        focusSelectedChoice(container);
      });
      if (state.needsChange == null) choices.classList.add("is-invalid");
      container.append(choices);
      if (state.needsChange === true) {
        const label = make("label", "order-field change-amount-field");
        label.append(make("span", "", "Troco para quanto?"));
        const input = document.createElement("input");
        input.type = "text";
        input.inputMode = "decimal";
        input.placeholder = "R$ 150,00";
        input.value = state.change || "";
        input.required = true;
        input.dataset.cashAmount = "true";
        input.addEventListener("input", () => { state.change = currencyFromDigits(input.value); input.value = state.change; });
        label.append(input);
        container.append(label);
      }
      return;
    }
    if (method === "pix") renderPixBox(container);
  };
  const paymentChoices = [
    { key: "cartao", label: `${EMOJI.cartao} Cartão (crédito ou débito)` },
    { key: "dinheiro", label: `${EMOJI.dinheiro} Dinheiro` },
    { key: "pix", label: `${EMOJI.pix} Pix` },
    { key: "gasDoPovo", label: `${EMOJI.gasDoPovo} Gás do Povo` }
  ];
  const renderPaymentChoices = () => {
    paymentOptions.replaceChildren();
    paymentChoices.forEach(({ key, label }) => {
      if (!active(key) || (key === "gasDoPovo" && !gasSettings.ativo)) return;
      const button = make("button", "payment-main", label);
      button.type = "button";
      button.dataset.payment = key;
      button.setAttribute("aria-pressed", String(selectedPayment === key));
      button.addEventListener("click", () => {
        clearErrors();
        selectedPayment = key;
        paymentState = {};
        gasState = {};
        if (key === "gasDoPovo") {
          const benefitProductId = gasSettings.produtoId || "p13";
          if (cartItems[benefitProductId] === 0) cartItems[benefitProductId] = 1;
          renderCart();
        }
        renderPaymentChoices();
        renderPaymentDetails();
        paymentOptions.querySelector(`[data-payment="${key}"]`)?.focus();
      });
      paymentOptions.append(button);
    });
  };
  const renderGasDetails = () => {
    gasDetails.replaceChildren();
    gasDetails.hidden = selectedPayment !== "gasDoPovo";
    if (gasDetails.hidden) return;
    gasDetails.append(make("p", "gas-info", "No Gás do Povo a recarga do P13 é gratuita para beneficiários. O programa não cobre o casco nem a taxa de entrega. Tenha o botijão vazio para a troca."));
    gasDetails.append(make("p", "gas-items-note", "1 Gás P13 será pelo benefício. Os demais itens são pagos normalmente."));
    const cpfLabel = make("label", "order-field gas-cpf");
    cpfLabel.append(make("span", "", "CPF do beneficiário"));
    const cpfInput = document.createElement("input");
    cpfInput.type = "text";
    cpfInput.inputMode = "numeric";
    cpfInput.autocomplete = "off";
    cpfInput.placeholder = "000.000.000-00";
    cpfInput.maxLength = 14;
    cpfInput.required = true;
    cpfInput.dataset.cpf = "true";
    cpfInput.value = gasState.cpf || "";
    cpfInput.addEventListener("input", () => { gasState.cpf = formatCPF(cpfInput.value); cpfInput.value = gasState.cpf; cpfLabel.classList.remove("is-invalid"); });
    cpfLabel.append(cpfInput);
    const consentLabel = make("label", "order-field order-field-wide privacy-consent");
    const consentInput = document.createElement("input");
    consentInput.type = "checkbox";
    consentInput.required = true;
    consentInput.checked = Boolean(gasState.privacyConsent);
    consentInput.dataset.privacyConsent = "true";
    consentInput.setAttribute("aria-label", "Aceite da Política de Privacidade");
    consentInput.addEventListener("change", () => {
      gasState.privacyConsent = consentInput.checked;
      consentLabel.classList.remove("is-invalid");
      consentInput.removeAttribute("aria-invalid");
      consentLabel.querySelector(".field-error")?.remove();
    });
    const consentText = document.createElement("span");
    consentText.append(document.createTextNode(`Estou ciente de que meu CPF e meus dados de entrega serão armazenados pela ${config.empresa.nomeCompleto || config.empresa.nome} para realizar e registrar esta compra, conforme a `));
    const privacyLink = document.createElement("a");
    privacyLink.href = config.empresa.politicaPrivacidadeUrl || "https://bot.aijsistem.com.br/privacidade";
    privacyLink.target = "_blank";
    privacyLink.rel = "noopener noreferrer";
    privacyLink.textContent = "Política de Privacidade";
    consentText.append(privacyLink, document.createTextNode("."));
    consentLabel.append(consentInput, consentText);
    gasDetails.append(cpfLabel, consentLabel, make("p", "payment-assist receiving-required", "Como você quer receber? *"));
    const receiving = make("div", "choice-pills gas-receiving");
    const receivingChoices = [{ value: "entrega", label: `Entrega (+ ${money(gasSettings.taxaEntrega || 0)})` }];
    if (gasSettings.permiteRetirada !== false) receivingChoices.push({ value: "retirada", label: "Retirar na revenda" });
    makePills(receiving, receivingChoices, gasState.receiving, (value) => {
      gasState.receiving = value;
      setAddressRequired(value === "entrega");
      renderGasDetails();
      focusSelectedChoice(gasDetails.querySelector(".gas-receiving"));
    });
    if (!gasState.receiving) receiving.classList.add("is-invalid");
    gasDetails.append(receiving);
    if (gasState.receiving === "retirada") {
      pickupInfo.hidden = false;
      pickupAddress.textContent = config.empresa.endereco;
      pickupDirections.href = config.empresa.mapaPlaceUrl;
    }
    const remainingItems = Math.max(0, cartTotal() - 1);
    if (remainingItems > 0) {
      const extras = make("div", "gas-extra-payment");
      extras.append(make("p", "payment-assist", "Como vai pagar os demais itens? *"));
      const choices = make("div", "choice-pills gas-extra-choices");
      makePills(choices, [
        { value: "cartao", label: `${EMOJI.cartao} Cartão (crédito ou débito)` },
        { value: "dinheiro", label: `${EMOJI.dinheiro} Dinheiro` },
        { value: "pix", label: `${EMOJI.pix} Pix` }
      ].filter(({ value }) => active(value)), gasState.itemsMethod, (value) => {
        gasState.itemsMethod = value;
        gasState.itemsPaymentState = gasState.itemsPaymentState || {};
        renderGasDetails();
        focusSelectedChoice(gasDetails.querySelector(".gas-extra-choices"));
      });
      if (!gasState.itemsMethod) choices.classList.add("is-invalid");
      extras.append(choices);
      if (gasState.itemsMethod) {
        const methodDetails = make("div", "gas-items-payment-details");
        renderMethodExtras(methodDetails, gasState.itemsMethod, gasState.itemsPaymentState || (gasState.itemsPaymentState = {}));
        extras.append(methodDetails);
      }
      gasDetails.append(extras);
    }
    if (gasState.receiving === "retirada") return;
    if (gasState.receiving === "entrega") {
      if (remainingItems > 0 && gasState.itemsMethod) {
        const payFeeLabel = make("label", "pay-fee-with-items");
        const payFee = document.createElement("input");
        payFee.type = "checkbox";
        payFee.checked = gasState.payFeeWithItems !== false;
        payFee.addEventListener("change", () => { gasState.payFeeWithItems = payFee.checked; renderGasDetails(); });
        payFeeLabel.append(payFee, make("span", "", "Pagar a taxa junto com os demais itens"));
        gasDetails.append(payFeeLabel);
      }
      const feeWithItems = remainingItems > 0 && gasState.itemsMethod && gasState.payFeeWithItems !== false;
      gasDetails.append(make("p", "delivery-fee-note", feeWithItems ? `Taxa de entrega: ${money(gasSettings.taxaEntrega || 0)} (junto com os demais itens)` : `Taxa de entrega: ${money(gasSettings.taxaEntrega || 0)} (paga à parte)`));
      if (feeWithItems) return;
      gasDetails.append(make("p", "payment-assist", "Como vai pagar a taxa de entrega?"));
      const feeChoices = make("div", "choice-pills fee-payment-choices");
      const feeMethods = [
        ...(active("pix") ? [{ value: "pix", label: `${EMOJI.pix} Pix` }] : []),
        ...(active("dinheiro") ? [{ value: "dinheiro", label: `${EMOJI.dinheiro} Dinheiro` }] : []),
        ...(active("cartao") ? [{ value: "cartao", label: `${EMOJI.cartao} Cartão` }] : [])
      ];
      makePills(feeChoices, feeMethods, gasState.feeMethod, (value) => {
        gasState.feeMethod = value;
        gasState.feeState = gasState.feeState || {};
        renderGasDetails();
        focusSelectedChoice(gasDetails.querySelector(".fee-payment-choices"));
      });
      if (!gasState.feeMethod) feeChoices.classList.add("is-invalid");
      gasDetails.append(feeChoices);
      if (gasState.feeMethod) {
        const feeExtras = make("div", "fee-payment-details");
        renderMethodExtras(feeExtras, gasState.feeMethod, gasState.feeState || (gasState.feeState = {}));
        gasDetails.append(feeExtras);
      }
    }
  };
  const renderPaymentDetails = () => {
    paymentDetails.replaceChildren();
    paymentDetails.hidden = !selectedPayment || selectedPayment === "gasDoPovo";
    gasDetails.hidden = selectedPayment !== "gasDoPovo";
    pickupInfo.hidden = true;
    if (selectedPayment === "gasDoPovo") { setAddressRequired(gasState.receiving === "entrega"); renderGasDetails(); return; }
    if (selectedPayment) {
      renderMethodExtras(paymentDetails, selectedPayment, paymentState);
      setAddressRequired(true);
    }
  };

  const openModal = (trigger) => {
    returnFocus = trigger;
    pendingWhatsAppUrl = "";
    if (toastTimer) clearTimeout(toastTimer);
    orderToast.hidden = true;
    locationUrl = "";
    locationStatus.textContent = "";
    lastCepLookup = "";
    form.hidden = false;
    confirmation.hidden = true;
    historyPanel.hidden = true;
    form.reset();
    clearErrors();
    selectedPayment = "";
    paymentState = {};
    gasState = {};
    const cardProductId = trigger.dataset.produto;
    if (cardProductId && Object.prototype.hasOwnProperty.call(cartItems, cardProductId)) {
      cartItems[cardProductId] = cartTotal() === 0 ? 1 : Math.min(maxPerItem, cartItems[cardProductId] + 1);
    } else if (cartTotal() === 0) {
      const defaultProductId = Object.prototype.hasOwnProperty.call(cartItems, settings.produtoPadrao) ? settings.produtoPadrao : config.produtos[0]?.id;
      if (defaultProductId) cartItems[defaultProductId] = 1;
    }
    document.getElementById("number-move-status").textContent = "";
    renderCart();
    setAddressRequired(true);
    restoreAddress();
    renderPaymentChoices();
    renderPaymentDetails();
    modal.hidden = false;
    document.body.classList.add("modal-open");
    window.requestAnimationFrame(() => nameInput.focus());
  };
  const closeModal = () => {
    modal.hidden = true;
    document.body.classList.remove("modal-open");
    if (returnFocus && document.contains(returnFocus)) returnFocus.focus();
  };
  const showOrderToast = (orderId) => {
    if (toastTimer) clearTimeout(toastTimer);
    orderToast.textContent = `Pedido ${orderId} — abrindo o WhatsApp…`;
    orderToast.hidden = false;
    toastTimer = setTimeout(() => { orderToast.hidden = true; }, 5000);
  };
  document.addEventListener("click", (event) => {
    const trigger = event.target.closest("[data-pedido]");
    if (trigger) openModal(trigger);
  });
  document.getElementById("order-close").addEventListener("click", closeModal);
  historyLink.addEventListener("click", (event) => {
    event.preventDefault();
    renderOrderHistory();
    form.hidden = true;
    confirmation.hidden = true;
    historyPanel.hidden = false;
    historyBack.focus();
  });
  historyBack.addEventListener("click", () => { historyPanel.hidden = true; form.hidden = false; historyLink.focus(); });
  historyClear.addEventListener("click", () => {
    try { localStorage.removeItem(historyStorageKey); } catch (_) { /* Histórico opcional, sem interromper o pedido. */ }
    renderOrderHistory();
    historyClear.focus();
  });
  modal.addEventListener("click", (event) => { if (event.target === modal) closeModal(); });
  document.addEventListener("keydown", (event) => {
    if (modal.hidden) return;
    if (event.key === "Escape") { event.preventDefault(); closeModal(); return; }
    if (event.key !== "Tab") return;
    const visible = [...dialog.querySelectorAll('a[href],button:not([disabled]),input:not([disabled]):not([type="hidden"]),select:not([disabled]),textarea:not([disabled])')].filter((node) => node.offsetParent !== null);
    if (!visible.length) { event.preventDefault(); dialog.focus(); return; }
    const first = visible[0];
    const last = visible[visible.length - 1];
    if (event.shiftKey && (document.activeElement === first || !dialog.contains(document.activeElement))) { event.preventDefault(); last.focus(); }
    else if (!event.shiftKey && (document.activeElement === last || !dialog.contains(document.activeElement))) { event.preventDefault(); first.focus(); }
  });

  let cepTimer;
  cepInput.addEventListener("input", () => {
    const digits = toDigits(cepInput.value).slice(0, 8);
    cepInput.value = digits.length > 5 ? `${digits.slice(0, 5)}-${digits.slice(5)}` : digits;
    if (!settings.usarViaCep || digits.length !== 8 || digits === lastCepLookup) return;
    lastCepLookup = digits;
    clearTimeout(cepTimer);
    cepTimer = setTimeout(async () => {
      try {
        const response = await fetch(`https://viacep.com.br/ws/${digits}/json/`);
        if (!response.ok) throw new Error("CEP indisponível");
        const address = await response.json();
        if (cepInput.value.replace(/\D/g, "") !== digits || address.erro) throw new Error("CEP não encontrado");
        if (address.logradouro) streetInput.value = address.logradouro;
        if (address.bairro) neighborhoodInput.value = address.bairro;
        if (address.localidade) cityInput.value = `${address.localidade}${address.uf ? ` - ${address.uf}` : ""}`;
        locationStatus.textContent = "Endereço preenchido pelo CEP.";
      } catch (_) {
        locationStatus.textContent = "Não foi possível consultar o CEP. Preencha o endereço manualmente.";
      }
    }, 250);
  });
  document.getElementById("get-location").addEventListener("click", () => {
    locationStatus.textContent = "";
    if (!navigator.geolocation) { locationStatus.textContent = "Não foi possível obter a localização. Seu endereço será usado."; return; }
    navigator.geolocation.getCurrentPosition((position) => {
      locationUrl = `https://maps.google.com/?q=${position.coords.latitude},${position.coords.longitude}`;
      locationStatus.textContent = "Localização capturada ✓";
    }, () => {
      locationUrl = "";
      locationStatus.textContent = "Não foi possível obter a localização. Seu endereço será usado.";
    }, { enableHighAccuracy: true, timeout: 10000 });
  });

  document.getElementById("clear-saved-address").addEventListener("click", (event) => {
    event.preventDefault();
    try { localStorage.removeItem(storageKey); } catch (_) { /* Armazenamento local pode estar indisponível. */ }
    savedFields.forEach((field) => { field.value = ""; });
    complementInput.value = "";
    lastCepLookup = "";
  });

  const clearAddressEitherError = () => {
    if (!numberInput.value.trim() && !complementInput.value.trim()) return;
    const field = complementInput.closest(".order-field");
    field.classList.remove("is-invalid");
    field.querySelectorAll(".field-error").forEach((note) => note.remove());
    complementInput.removeAttribute("aria-invalid");
  };
  numberInput.addEventListener("input", clearAddressEitherError);
  complementInput.addEventListener("input", clearAddressEitherError);
  numberInput.addEventListener("input", () => { document.getElementById("number-move-status").textContent = ""; });
  numberInput.addEventListener("blur", () => {
    const source = numberInput.value.trim();
    const match = /\b(?:qd|quadra|lt|lote|casa)\b/i.exec(source);
    if (!match) return;
    const houseNumber = source.slice(0, match.index).replace(/[\s,;-]+$/, "").trim();
    const movedText = source.slice(match.index).trim().replace(/^[,;\s]+|[,;\s]+$/g, "");
    numberInput.value = houseNumber;
    complementInput.value = [complementInput.value.trim(), movedText].filter(Boolean).join(", ");
    document.getElementById("number-move-status").textContent = "Movemos a quadra e o lote para o campo certo ✓";
    clearAddressEitherError();
  });

  const addInvalid = (node, message = "Escolha uma opção para continuar.") => {
    if (!node) return null;
    node.classList.add("is-invalid");
    let note = node.querySelector(".field-error");
    if (!note) { note = make("small", "field-error", message); node.append(note); }
    else note.textContent = message;
    return node.querySelector("input,button") || node;
  };
  const validate = () => {
    clearErrors();
    let firstInvalid = null;
    if (cartTotal() === 0) firstInvalid ||= orderItemsSummary;
    form.querySelectorAll("[required]").forEach((field) => {
      if (field.disabled || field.closest("[hidden]")) return;
      if (field.dataset.cpf) return;
      if (field.value.trim()) return;
      field.setAttribute("aria-invalid", "true");
      const wrapper = field.closest(".order-field");
      wrapper.classList.add("is-invalid");
      wrapper.append(make("small", "field-error", "Preencha este campo para continuar."));
      firstInvalid ||= field;
    });
    if (deliveryAddressRequired && !numberInput.value.trim() && !complementInput.value.trim()) {
      const complementField = complementInput.closest(".order-field");
      complementInput.setAttribute("aria-invalid", "true");
      const addressIdentifierError = addInvalid(complementField, "Informe o número ou a quadra e o lote.");
      firstInvalid ||= addressIdentifierError;
    }
    if (!selectedPayment) firstInvalid ||= addInvalid(paymentOptions, "Escolha uma forma de pagamento.");
    const validateMethod = (method, state, container) => {
      let invalid = null;
      if (method === "cartao" && !state?.card) invalid ||= addInvalid(container, "Escolha Crédito ou Débito.");
      if (method === "dinheiro") {
        if (state?.needsChange == null) invalid ||= addInvalid(container, "Escolha Sim ou Não.");
        if (state?.needsChange === true && currencyNumber(state.change) <= 0) {
          const change = container?.querySelector("[data-cash-amount]");
          if (change) { change.setAttribute("aria-invalid", "true"); invalid ||= addInvalid(change.closest(".order-field"), "Informe um valor maior que zero."); }
        }
      }
      return invalid;
    };
    if (selectedPayment === "cartao" || selectedPayment === "dinheiro") firstInvalid ||= validateMethod(selectedPayment, paymentState, paymentDetails);
    if (selectedPayment === "gasDoPovo") {
      const cpf = gasDetails.querySelector("[data-cpf]");
      if (!cpf || !cpfIsValid(cpf.value)) {
        if (cpf) { cpf.setAttribute("aria-invalid", "true"); firstInvalid ||= addInvalid(cpf.closest(".order-field"), "CPF inválido. Confira os dígitos."); }
      }
      const privacyConsent = gasDetails.querySelector("[data-privacy-consent]");
      if (!privacyConsent?.checked) {
        if (privacyConsent) privacyConsent.setAttribute("aria-invalid", "true");
        firstInvalid ||= addInvalid(privacyConsent?.closest(".privacy-consent"), "Marque o aceite da Política de Privacidade para continuar.");
      }
      if (!gasState.receiving) firstInvalid ||= addInvalid(gasDetails.querySelector(".gas-receiving"), "Escolha entrega ou retirada.");
      const remainingItems = Math.max(0, cartTotal() - 1);
      if (remainingItems > 0) {
        if (!gasState.itemsMethod) firstInvalid ||= addInvalid(gasDetails.querySelector(".gas-extra-choices"), "Escolha como pagar os demais itens.");
        else firstInvalid ||= validateMethod(gasState.itemsMethod, gasState.itemsPaymentState || {}, gasDetails.querySelector(".gas-items-payment-details"));
      }
      if (gasState.receiving === "entrega") {
        const feeWithItems = remainingItems > 0 && gasState.itemsMethod && gasState.payFeeWithItems !== false;
        if (!feeWithItems) {
          if (!gasState.feeMethod) firstInvalid ||= addInvalid(gasDetails.querySelector(".fee-payment-choices"), "Escolha como pagar a taxa de entrega.");
          else firstInvalid ||= validateMethod(gasState.feeMethod, gasState.feeState || {}, gasDetails.querySelector(".fee-payment-details"));
        }
      }
    }
    if (firstInvalid) {
      const errorMessage = firstInvalid.closest(".order-field, .payment-field")?.querySelector(".field-error")?.textContent || firstInvalid.parentElement?.querySelector(".field-error")?.textContent || firstInvalid.textContent || "Confira os campos destacados.";
      console.warn("[Pedido] Envio bloqueado pela validação:", errorMessage, firstInvalid);
      firstInvalid.focus({ preventScroll: true });
      firstInvalid.scrollIntoView({ block: "center", behavior: "smooth" });
      return false;
    }
    return true;
  };
  const addressLine = () => {
    const parts = [streetInput.value.trim()];
    if (numberInput.value.trim()) parts.push(`nº ${numberInput.value.trim()}`);
    if (complementInput.value.trim()) parts.push(complementInput.value.trim());
    return `${parts.join(", ")} – ${neighborhoodInput.value.trim()}, ${cityInput.value.trim()}`;
  };
  const normalPaymentLine = (method = selectedPayment, state = paymentState) => {
    if (method === "cartao") return `Cartão de ${(state.card || "crédito").toLowerCase()} (levar maquininha)`;
    if (method === "dinheiro") return state.needsChange ? `Dinheiro – troco para ${state.change}` : "Dinheiro – não precisa de troco";
    return `Pix (${pixSettings.tipo || "CNPJ"} ${pixSettings.chaveExibicao || ""}) – cliente enviará o comprovante`;
  };
  const gasFeeLine = () => {
    const feeMethod = gasState.feeMethod;
    let label = feeMethod === "pix" ? "Pix" : "Cartão";
    if (feeMethod === "cartao" && gasState.feeState.card) label = `Cartão de ${gasState.feeState.card.toLowerCase()} (levar maquininha)`;
    if (feeMethod === "dinheiro") label = gasState.feeState.needsChange ? `Dinheiro – troco para ${gasState.feeState.change}` : "Dinheiro – não precisa de troco";
    return `${EMOJI.taxa} *Taxa de entrega:* ${money(gasSettings.taxaEntrega || 0)} – ${EMOJI[feeMethod] || ""} ${label}`;
  };
  const joinMessageGroups = (groups) => groups
    .map((group) => group.filter(Boolean))
    .filter((group) => group.length)
    .map((group) => group.join("\n"))
    .join("\n\n");
  const siteMessageFooter = `_Pedido enviado pelo site da ${config.empresa.nome}_`;
  const itemMessageLines = (gasOrder = false) => cartEntries().flatMap((item) => {
    if (gasOrder && item.id === (gasSettings.produtoId || "p13")) {
      return [`• 1x ${item.nome} (recarga pelo benefício)`, ...(item.qtd > 1 ? [`• ${item.qtd - 1}x ${item.nome}`] : [])];
    }
    return [`• ${item.qtd}x ${item.nome}`];
  });
  const buildMessage = () => {
    if (selectedPayment === "gasDoPovo") {
      const delivery = gasState.receiving === "entrega";
      const remainingItems = Math.max(0, cartTotal() - 1);
      const feeWithItems = delivery && remainingItems > 0 && gasState.payFeeWithItems !== false;
      const groups = [
        [`${EMOJI.pedido} *NOVO PEDIDO – SITE*`, `${EMOJI.gasDoPovo} *GÁS DO POVO*`, `${EMOJI.pedidoNumero} *Pedido:* ${currentOrderId}`],
        [`${EMOJI.produto} *Itens:*`, ...itemMessageLines(true)],
        [`${EMOJI.nome} *Nome:* ${nameInput.value.trim()}`, `${EMOJI.cpf} *CPF:* ${gasState.cpf}`, "✅ Ciente da Política de Privacidade (v1)"],
        [delivery ? `${EMOJI.entrega} *Recebimento:* Entrega` : `${EMOJI.retirada} *Recebimento:* Retirar na revenda – cliente levará o botijão vazio`, delivery ? `${EMOJI.endereco} *Endereço:* ${addressLine()}` : "", delivery && referenceInput.value.trim() ? `${EMOJI.referencia} *Referência:* ${referenceInput.value.trim()}` : "", delivery && locationUrl ? `${EMOJI.localizacao} *Localização:* ${locationUrl}` : ""],
        [remainingItems > 0 ? `${EMOJI[gasState.itemsMethod] || ""} *Demais itens:* ${normalPaymentLine(gasState.itemsMethod, gasState.itemsPaymentState || {})}` : ""],
        [delivery ? (feeWithItems ? `${EMOJI.taxa} *Taxa de entrega:* ${money(gasSettings.taxaEntrega || 0)} – junto com os demais itens` : gasFeeLine()) : ""],
        [delivery && notesInput.value.trim() ? `${EMOJI.observacoes} *Obs.:* ${notesInput.value.trim()}` : ""],
        [`${EMOJI.aguardando} Aguardando envio do código do benefício para o cliente.`, siteMessageFooter]
      ];
      return joinMessageGroups(groups);
    }
    return joinMessageGroups([
      [`${EMOJI.pedido} *NOVO PEDIDO – SITE*`, `${EMOJI.pedidoNumero} *Pedido:* ${currentOrderId}`],
      [`${EMOJI.produto} *Itens:*`, ...itemMessageLines()],
      [`${EMOJI.nome} *Nome:* ${nameInput.value.trim()}`, `${EMOJI.endereco} *Endereço:* ${addressLine()}`, referenceInput.value.trim() ? `${EMOJI.referencia} *Referência:* ${referenceInput.value.trim()}` : "", locationUrl ? `${EMOJI.localizacao} *Localização:* ${locationUrl}` : ""],
      [`${EMOJI[selectedPayment] || ""} *Pagamento:* ${normalPaymentLine()}`],
      [notesInput.value.trim() ? `${EMOJI.observacoes} *Obs.:* ${notesInput.value.trim()}` : ""],
      [siteMessageFooter]
    ]);
  };
  document.getElementById("copy-order-number").addEventListener("click", async () => {
    try {
      await navigator.clipboard.writeText(confirmationNumber.value);
      document.getElementById("copy-order-number").textContent = "Copiado ✓";
    } catch (_) {
      confirmationNumber.focus();
      confirmationNumber.select();
      confirmationNumber.setSelectionRange(0, confirmationNumber.value.length);
      document.getElementById("copy-order-number").textContent = "Selecione e copie";
    }
  });
  form.addEventListener("submit", (event) => {
    event.preventDefault();
    if (!validate()) return;
    const items = cartEntries().map(({ id, qtd }) => ({ id, qtd }));
    const remainingItems = Math.max(0, cartTotal() - 1);
    const dataLayerPayment = selectedPayment === "gasDoPovo"
      ? `Gás do Povo${remainingItems > 0 ? ` + ${normalPaymentLine(gasState.itemsMethod, gasState.itemsPaymentState || {})}` : ""}`
      : normalPaymentLine();
    try { currentOrderId = generateOrderId(); } catch (_) { orderToast.textContent = "Não foi possível gerar o número do pedido. Tente novamente."; orderToast.hidden = false; setTimeout(() => { orderToast.hidden = true; }, 5000); return; }
    const orderDate = new Date();
    saveOrderHistory({ numero: currentOrderId, dataHora: localDateTime(orderDate), itens: formatCartHistory(), pagamento: dataLayerPayment });
    window.dataLayer = window.dataLayer || [];
    window.dataLayer.push({ event: "pedido_whatsapp", pedido: currentOrderId, itens: items, total_itens: cartTotal(), pagamento: dataLayerPayment });
    if (selectedPayment !== "gasDoPovo" || gasState.receiving === "entrega") saveAddress();
    pendingWhatsAppUrl = window.waLink(buildMessage());
    config.produtos.forEach((product) => { cartItems[product.id] = 0; });
    renderCart();
    if (selectedPayment === "gasDoPovo") {
      confirmationLink.href = pendingWhatsAppUrl;
      try { window.open(pendingWhatsAppUrl, "_blank", "noopener,noreferrer"); }
      catch (error) { console.warn("[Pedido] Não foi possível abrir o WhatsApp automaticamente:", error); }
      form.hidden = true;
      confirmation.hidden = false;
      confirmationNumber.value = currentOrderId;
      confirmationLink.focus();
      return;
    }
    showOrderToast(currentOrderId);
    window.open(pendingWhatsAppUrl, "_blank", "noopener,noreferrer");
    closeModal();
  });

  renderCart();
  renderPaymentChoices();
}());
