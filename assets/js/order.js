(function () {
  "use strict";
  const config = window.SITE_CONFIG;
  if (!config) return;
  const EMOJI_PAGAMENTO = Object.freeze({ cartao: "💳", dinheiro: "💵", pix: "⚡", gasDoPovo: "🔥" });

  const settings = config.pedido || {};
  const paymentConfig = settings.pagamento || {};
  const modal = document.getElementById("order-modal");
  const dialog = modal.querySelector(".order-dialog");
  const form = document.getElementById("order-form");
  const productSelect = document.getElementById("order-product");
  const paymentOptions = document.getElementById("payment-options");
  const paymentDetails = document.getElementById("payment-details");
  const gasDetails = document.getElementById("gas-details");
  const quantityOutput = document.getElementById("order-quantity");
  const quantityMinus = document.getElementById("quantity-minus");
  const quantityPlus = document.getElementById("quantity-plus");
  const quantityControl = document.querySelector(".quantity-control");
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
  let quantity = 1;
  let selectedPayment = "";
  let paymentState = {};
  let gasState = {};
  let locationUrl = "";
  let lastCepLookup = "";
  let returnFocus = null;
  let pendingWhatsAppUrl = "";
  let pendingWhatsAppWindow = null;
  let confirmationTimer = null;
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
        produto: typeof entry.produto === "string" ? entry.produto : "",
        quantidade: Number(entry.quantidade) || 1,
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
    const safeRecord = { numero: record.numero, dataHora: record.dataHora, produto: record.produto, quantidade: record.quantidade, pagamento: record.pagamento };
    try { localStorage.setItem(historyStorageKey, JSON.stringify([safeRecord, ...readOrderHistory()].slice(0, 5))); } catch (_) { /* Histórico opcional, sem interromper o pedido. */ }
  };
  const renderOrderHistory = () => {
    historyList.replaceChildren();
    const entries = readOrderHistory();
    if (!entries.length) historyList.append(make("li", "order-history-empty", "Nenhum pedido salvo neste aparelho."));
    entries.forEach((entry) => {
      const item = make("li", "order-history-item");
      item.append(make("strong", "", entry.numero), make("span", "", `${entry.dataHora} · ${entry.quantidade}x ${entry.produto} · ${entry.pagamento}`));
      historyList.append(item);
    });
  };
  const savedFields = [nameInput, cepInput, streetInput, numberInput, neighborhoodInput, cityInput, referenceInput];

  productSelect.insertAdjacentHTML("beforeend", config.produtos.map((product) => `<option value="${escapeHtml(product.id)}">${escapeHtml(product.nome)}</option>`).join(""));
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
  const setQuantity = (next) => {
    quantity = Math.max(1, Number(next) || 1);
    quantityOutput.textContent = String(quantity);
    const fixed = selectedPayment === "gasDoPovo";
    quantityMinus.disabled = fixed || quantity <= 1;
    quantityPlus.disabled = fixed;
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
    { key: "cartao", label: `${EMOJI_PAGAMENTO.cartao} Cartão (crédito ou débito)` },
    { key: "dinheiro", label: `${EMOJI_PAGAMENTO.dinheiro} Dinheiro` },
    { key: "pix", label: `${EMOJI_PAGAMENTO.pix} Pix` },
    { key: "gasDoPovo", label: `${EMOJI_PAGAMENTO.gasDoPovo} Gás do Povo` }
  ];
  const renderPaymentChoices = () => {
    paymentOptions.replaceChildren();
    paymentChoices.forEach(({ key, label }) => {
      if (!active(key) || (key === "gasDoPovo" && !gasSettings.ativo)) return;
      const button = make("button", "payment-main", label);
      button.type = "button";
      button.dataset.payment = key;
      const gasAllowed = key !== "gasDoPovo" || productSelect.value === (gasSettings.produtoId || "p13");
      button.title = key === "gasDoPovo" && !gasAllowed ? "Gás do Povo vale apenas para o botijão P13" : "";
      button.setAttribute("aria-pressed", String(selectedPayment === key));
      button.addEventListener("click", () => {
        clearErrors();
        selectedPayment = key;
        paymentState = {};
        gasState = {};
        if (key === "gasDoPovo") {
          productSelect.value = gasSettings.produtoId || "p13";
          setQuantity(1);
          productSelect.disabled = true;
        } else {
          productSelect.disabled = false;
          setQuantity(quantity);
        }
        renderPaymentChoices();
        renderPaymentDetails();
        paymentOptions.querySelector(`[data-payment="${key}"]`)?.focus();
      });
      paymentOptions.append(button);
    });
    if (productSelect.value !== (gasSettings.produtoId || "p13") && gasSettings.ativo && active("gasDoPovo")) {
      paymentOptions.append(make("p", "gas-disabled-note", "Gás do Povo vale apenas para o botijão P13"));
    }
  };
  const renderGasDetails = () => {
    gasDetails.replaceChildren();
    gasDetails.hidden = selectedPayment !== "gasDoPovo";
    if (gasDetails.hidden) return;
    gasDetails.append(make("p", "gas-info", "No Gás do Povo a recarga do P13 é gratuita para beneficiários. O programa não cobre o casco nem a taxa de entrega. Tenha o botijão vazio para a troca."));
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
    gasDetails.append(cpfLabel, make("p", "payment-assist", "Como você quer receber?"));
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
      return;
    }
    pickupInfo.hidden = true;
    if (gasState.receiving === "entrega") {
      gasDetails.append(make("p", "delivery-fee-note", `Taxa de entrega: ${money(gasSettings.taxaEntrega || 0)} (paga à parte)`));
      gasDetails.append(make("p", "payment-assist", "Como vai pagar a taxa de entrega?"));
      const feeChoices = make("div", "choice-pills fee-payment-choices");
      const feeMethods = [
        ...(active("pix") ? [{ value: "pix", label: "Pix" }] : []),
        ...(active("dinheiro") ? [{ value: "dinheiro", label: "Dinheiro" }] : []),
        ...(active("cartao") ? [{ value: "cartao", label: "Cartão" }] : [])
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
    if (selectedPayment === "gasDoPovo") { renderGasDetails(); return; }
    if (selectedPayment) {
      renderMethodExtras(paymentDetails, selectedPayment, paymentState);
      setAddressRequired(true);
    }
  };

  const openModal = (trigger) => {
    returnFocus = trigger;
    if (confirmationTimer) clearTimeout(confirmationTimer);
    if (pendingWhatsAppWindow && !pendingWhatsAppWindow.closed && pendingWhatsAppWindow.location.href === "about:blank") pendingWhatsAppWindow.close();
    pendingWhatsAppWindow = null;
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
    setQuantity(1);
    setAddressRequired(true);
    restoreAddress();
    productSelect.value = trigger.dataset.produto || settings.produtoPadrao || "p13";
    productSelect.disabled = false;
    renderPaymentChoices();
    renderPaymentDetails();
    modal.hidden = false;
    document.body.classList.add("modal-open");
    window.requestAnimationFrame(() => productSelect.focus());
  };
  const closeModal = () => {
    if (confirmationTimer) clearTimeout(confirmationTimer);
    if (pendingWhatsAppWindow && !pendingWhatsAppWindow.closed && pendingWhatsAppWindow.location.href === "about:blank") pendingWhatsAppWindow.close();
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

  quantityMinus.addEventListener("click", () => setQuantity(quantity - 1));
  quantityPlus.addEventListener("click", () => setQuantity(quantity + 1));
  productSelect.addEventListener("change", () => {
    if (selectedPayment === "gasDoPovo" && productSelect.value !== (gasSettings.produtoId || "p13")) {
      selectedPayment = "";
      gasState = {};
      setAddressRequired(true);
      renderPaymentDetails();
    }
    renderPaymentChoices();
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
    form.querySelectorAll("[required]").forEach((field) => {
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
    if (selectedPayment === "cartao" && !paymentState.card) firstInvalid ||= addInvalid(paymentDetails, "Escolha Crédito ou Débito.");
    if (selectedPayment === "dinheiro") {
      if (paymentState.needsChange == null) firstInvalid ||= addInvalid(paymentDetails, "Escolha Sim ou Não.");
      if (paymentState.needsChange === true && currencyNumber(paymentState.change) <= 0) {
        const change = paymentDetails.querySelector("[data-cash-amount]");
        if (change) { change.setAttribute("aria-invalid", "true"); firstInvalid ||= addInvalid(change.closest(".order-field"), "Informe um valor maior que zero."); }
      }
    }
    if (selectedPayment === "gasDoPovo") {
      const cpf = gasDetails.querySelector("[data-cpf]");
      if (!cpf || !cpfIsValid(cpf.value)) {
        if (cpf) { cpf.setAttribute("aria-invalid", "true"); firstInvalid ||= addInvalid(cpf.closest(".order-field"), "CPF inválido. Confira os dígitos."); }
      }
      if (!gasState.receiving) firstInvalid ||= addInvalid(gasDetails.querySelector(".gas-receiving"), "Escolha entrega ou retirada.");
      if (gasState.receiving === "entrega") {
        if (!gasState.feeMethod) firstInvalid ||= addInvalid(gasDetails.querySelector(".fee-payment-choices"), "Escolha como pagar a taxa de entrega.");
        if (gasState.feeMethod === "cartao" && !gasState.feeState?.card) firstInvalid ||= addInvalid(gasDetails.querySelector(".fee-payment-details"), "Escolha Crédito ou Débito.");
        if (gasState.feeMethod === "dinheiro") {
          if (gasState.feeState?.needsChange == null) firstInvalid ||= addInvalid(gasDetails.querySelector(".fee-payment-details"), "Escolha Sim ou Não.");
          if (gasState.feeState?.needsChange === true && currencyNumber(gasState.feeState.change) <= 0) {
            const change = gasDetails.querySelector("[data-cash-amount]");
            if (change) { change.setAttribute("aria-invalid", "true"); firstInvalid ||= addInvalid(change.closest(".order-field"), "Informe um valor maior que zero."); }
          }
        }
      }
    }
    if (firstInvalid) { firstInvalid.focus(); firstInvalid.scrollIntoView({ block: "center", behavior: "smooth" }); return false; }
    return true;
  };
  const addressLine = () => {
    const parts = [streetInput.value.trim()];
    if (numberInput.value.trim()) parts.push(`nº ${numberInput.value.trim()}`);
    if (complementInput.value.trim()) parts.push(complementInput.value.trim());
    return `${parts.join(", ")} – ${neighborhoodInput.value.trim()}, ${cityInput.value.trim()}`;
  };
  const normalPaymentLine = () => {
    if (selectedPayment === "cartao") return `Cartão de ${paymentState.card.toLowerCase()} (levar maquininha)`;
    if (selectedPayment === "dinheiro") return paymentState.needsChange ? `Dinheiro – troco para ${paymentState.change}` : "Dinheiro – não precisa de troco";
    return `Pix (${pixSettings.tipo || "CNPJ"} ${pixSettings.chaveExibicao || ""}) – cliente enviará o comprovante`;
  };
  const gasFeeLine = () => {
    const feeMethod = gasState.feeMethod;
    let label = feeMethod === "pix" ? "Pix" : "Cartão";
    if (feeMethod === "cartao" && gasState.feeState.card) label = `Cartão de ${gasState.feeState.card.toLowerCase()} (levar maquininha)`;
    if (feeMethod === "dinheiro") label = gasState.feeState.needsChange ? `Dinheiro – troco para ${gasState.feeState.change}` : "Dinheiro – não precisa de troco";
    return `🚚 *Taxa de entrega:* ${money(gasSettings.taxaEntrega || 0)} – ${EMOJI_PAGAMENTO[feeMethod] || ""} ${label}`;
  };
  const buildMessage = () => {
    const product = config.produtos.find((item) => item.id === productSelect.value);
    if (selectedPayment === "gasDoPovo") {
      const lines = [
        "🛒 *NOVO PEDIDO – SITE*",
        "🔥 *GÁS DO POVO*",
        `🧾 *Pedido:* ${currentOrderId}`,
        `*Produto:* 1x ${product.nome} (recarga pelo benefício)`,
        `*Nome:* ${nameInput.value.trim()}`,
        `*CPF:* ${gasState.cpf}`,
        gasState.receiving === "entrega" ? "*Recebimento:* Entrega" : "*Recebimento:* Retirar na revenda (cliente levará o botijão vazio)",
        gasState.receiving === "entrega" ? `*Endereço:* ${addressLine()}` : "",
        gasState.receiving === "entrega" && locationUrl ? `📍 *Localização:* ${locationUrl}` : "",
        gasState.receiving === "entrega" ? gasFeeLine() : "",
        gasState.receiving === "entrega" && notesInput.value.trim() ? `*Obs.:* ${notesInput.value.trim()}` : "",
        "⏳ Aguardando envio do código do benefício para o cliente."
      ].filter(Boolean);
      return lines.join("\n");
    }
    return [
      "🛒 *NOVO PEDIDO – SITE*",
      `🧾 *Pedido:* ${currentOrderId}`,
      `*Produto:* ${quantity}x ${product.nome}`,
      `*Nome:* ${nameInput.value.trim()}`,
      `*Endereço:* ${addressLine()}`,
      referenceInput.value.trim() ? `*Referência:* ${referenceInput.value.trim()}` : "",
      locationUrl ? `📍 *Localização:* ${locationUrl}` : "",
      `${EMOJI_PAGAMENTO[selectedPayment] || ""} *Pagamento:* ${normalPaymentLine()}`,
      notesInput.value.trim() ? `*Obs.:* ${notesInput.value.trim()}` : ""
    ].filter(Boolean).join("\n");
  };
  const finishGasWhatsApp = (fromUser = false) => {
    if (pendingWhatsAppWindow && !pendingWhatsAppWindow.closed) {
      pendingWhatsAppWindow.location.href = pendingWhatsAppUrl;
    } else if (fromUser) {
      window.open(pendingWhatsAppUrl, "_blank", "noopener,noreferrer");
    } else {
      return;
    }
    closeModal();
  };
  confirmationLink.addEventListener("click", (event) => {
    event.preventDefault();
    if (confirmationTimer) clearTimeout(confirmationTimer);
    finishGasWhatsApp(true);
  });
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
    const product = config.produtos.find((item) => item.id === productSelect.value);
    const dataLayerPayment = selectedPayment === "gasDoPovo" ? "Gás do Povo" : normalPaymentLine();
    try { currentOrderId = generateOrderId(); } catch (_) { orderToast.textContent = "Não foi possível gerar o número do pedido. Tente novamente."; orderToast.hidden = false; setTimeout(() => { orderToast.hidden = true; }, 5000); return; }
    const orderDate = new Date();
    saveOrderHistory({ numero: currentOrderId, dataHora: localDateTime(orderDate), produto: product.nome, quantidade: selectedPayment === "gasDoPovo" ? 1 : quantity, pagamento: dataLayerPayment });
    window.dataLayer = window.dataLayer || [];
    window.dataLayer.push({ event: "pedido_whatsapp", pedido: currentOrderId, produto: product.nome, pagamento: dataLayerPayment });
    if (selectedPayment !== "gasDoPovo" || gasState.receiving === "entrega") saveAddress();
    pendingWhatsAppUrl = window.waLink(buildMessage());
    if (selectedPayment === "gasDoPovo") {
      form.hidden = true;
      confirmation.hidden = false;
      confirmationNumber.value = currentOrderId;
      confirmationLink.href = pendingWhatsAppUrl;
      confirmationLink.focus();
      try {
        pendingWhatsAppWindow = window.open("about:blank", "_blank");
        if (pendingWhatsAppWindow) pendingWhatsAppWindow.opener = null;
        window.focus();
      } catch (_) { pendingWhatsAppWindow = null; }
      confirmationTimer = setTimeout(finishGasWhatsApp, 2000);
      return;
    }
    showOrderToast(currentOrderId);
    window.open(pendingWhatsAppUrl, "_blank", "noopener,noreferrer");
    closeModal();
  });

  renderPaymentChoices();
}());
