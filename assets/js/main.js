(function () {
  "use strict";
  const config = window.SITE_CONFIG;
  if (!config) return;
  const EMOJI = Object.freeze({ pedido: "🛒", produto: "📦", nome: "👤", endereco: "🏠", referencia: "📌", localizacao: "📍", cartao: "💳", dinheiro: "💵", pix: "⚡", gasDoPovo: "🔥", cpf: "🆔", entrega: "🚚", retirada: "🏪", observacoes: "📝", aguardando: "⏳" });
  window.EMOJI = EMOJI;

  const escapeHtml = (value) => String(value).replace(/[&<>"']/g, (character) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[character]);
  const waLink = (message) => `https://api.whatsapp.com/send?phone=${config.empresa.whatsapp.replace(/\D/g, "")}&text=${encodeURIComponent(message || config.empresa.mensagemPadrao)}`;
  const telLink = () => `tel:${config.empresa.telefoneE164.replace(/\s/g, "")}`;
  window.waLink = waLink;
  window.telLink = telLink;

  const getValue = (path) => path.split(".").reduce((value, key) => value && value[key], config);
  document.querySelectorAll("[data-config]").forEach((node) => {
    const value = getValue(node.dataset.config);
    if (value != null) node.textContent = value;
  });
  document.querySelectorAll("[data-phone]").forEach((node) => { node.href = telLink(); });

  const productGrid = document.getElementById("products-grid");
  const truckIcon = '<svg class="icon" aria-hidden="true"><use href="#i-truck"/></svg>';
  let revealObserver = null;
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const gridIsVisible = () => {
    const bounds = productGrid.getBoundingClientRect();
    return bounds.bottom > 0 && bounds.top < window.innerHeight && bounds.right > 0 && bounds.left < window.innerWidth;
  };
  const registerProductCards = () => {
    const cards = productGrid.querySelectorAll(".product-card.reveal");
    if (!revealObserver || reducedMotion || gridIsVisible()) {
      cards.forEach((card) => { card.classList.remove("is-pending"); card.classList.add("is-visible"); });
      return;
    }
    cards.forEach((card) => {
      if (card.classList.contains("is-visible")) return;
      card.classList.add("is-pending");
      revealObserver.observe(card);
    });
  };
  if (!reducedMotion && "IntersectionObserver" in window) {
    revealObserver = new IntersectionObserver((entries, observer) => entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.remove("is-pending");
        entry.target.classList.add("is-visible");
        observer.unobserve(entry.target);
      }
    }), { threshold: 0.12 });
  }
  const priceLabel = (product) => product.preco == null ? "Consulte" : Number(product.preco).toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
  const renderProducts = (products) => {
  productGrid.innerHTML = products.map((product) => {
    const badge = product.destaque ? '<span class="product-popular">MAIS PEDIDO</span>' : "";
    return `<article class="product-card${product.destaque ? " is-featured" : ""} reveal">
      <div class="product-image">${badge}<span class="product-tag">${escapeHtml(product.tag)}</span><picture><source srcset="${escapeHtml(product.webp)}" type="image/webp"><img src="${escapeHtml(product.img)}" width="600" height="600" loading="lazy" alt="${escapeHtml(product.nome)}"></picture></div>
      <div class="product-content"><h3>${escapeHtml(product.nome)}</h3><p class="product-price">${escapeHtml(priceLabel(product))}</p><p>${escapeHtml(product.desc)}</p><p class="delivery-note">${truckIcon}<span>Entrega rápida em ${escapeHtml(config.empresa.cidade)}</span></p><p class="product-cart-status" data-product-status="${escapeHtml(product.id)}" hidden></p><button class="btn btn--wa btn--full" data-pedido data-produto="${escapeHtml(product.id)}" type="button"><svg viewBox="0 0 24 24" fill="currentColor" class="ico-sm" aria-hidden="true"><use href="#ico-whatsapp"/></svg>Pedir pelo WhatsApp</button></div>
    </article>`;
  }).join("");
  registerProductCards();
  };
  renderProducts(config.produtos.map((product) => ({ ...product, preco: null })));
  const catalogController = new AbortController();
  const catalogTimeout = new Promise((resolve) => window.setTimeout(() => { catalogController.abort(); resolve(null); }, 4000));
  const catalogRequest = config.catalogoApi ? fetch(config.catalogoApi, { mode: "cors", signal: catalogController.signal }).then((response) => response.ok ? response.json() : null).catch(() => null) : Promise.resolve(null);
  window.SITE_CATALOG_PROMISE = Promise.race([catalogRequest, catalogTimeout]).then((payload) => {
    const rows = Array.isArray(payload?.products) ? payload.products : Array.isArray(payload?.produtos) ? payload.produtos : Array.isArray(payload?.catalog?.products) ? payload.catalog.products : null;
    const products = rows ? config.produtos.map((product) => {
      const row = rows.find((item) => String(item.site_product_id ?? item.siteProductId ?? item.id_site ?? item.id) === String(product.id));
      if (!row) return null;
      const isActive = row.active ?? row.ativo ?? row.is_active ?? true;
      return { ...product, preco: row.price ?? row.preco ?? row.price_brl ?? row.unit_price ?? null, ativo: ![false, 0, "0", "false"].includes(isActive) };
    }).filter((product) => product && product.ativo !== false) : config.produtos.map((product) => ({ ...product, preco: null }));
    window.SITE_PRODUCTS = products;
    window.SITE_CATALOG = payload || null;
    renderProducts(products);
    document.querySelectorAll("[data-privacy-link]").forEach((link) => { link.href = config.privacidadeUrl || config.empresa.politicaPrivacidadeUrl; });
    return { products, payload };
  });
  document.querySelectorAll("[data-privacy-link]").forEach((link) => { link.href = config.privacidadeUrl || config.empresa.politicaPrivacidadeUrl; });
  const footerContact = document.querySelector(".footer-contact");
  if (footerContact && !footerContact.querySelector("[data-privacy-link]")) {
    const privacyLink = document.createElement("a");
    privacyLink.dataset.privacyLink = "";
    privacyLink.href = config.privacidadeUrl || config.empresa.politicaPrivacidadeUrl;
    privacyLink.target = "_blank";
    privacyLink.rel = "noopener noreferrer";
    privacyLink.textContent = "Política de privacidade";
    footerContact.append(document.createElement("br"), privacyLink);
  }

  document.querySelectorAll('[data-wa][data-message="default"]').forEach((link) => { link.href = waLink(config.empresa.mensagemPadrao); });
  document.querySelectorAll("[data-wa]").forEach((link) => link.addEventListener("click", () => {
    window.dataLayer = window.dataLayer || [];
    window.dataLayer.push({ event: "whatsapp_click", message: link.dataset.message || "default" });
  }));
  document.querySelectorAll("[data-phone]").forEach((link) => link.addEventListener("click", () => {
    window.dataLayer = window.dataLayer || [];
    window.dataLayer.push({ event: "phone_click" });
  }));

  const hours = document.getElementById("hours-list");
  hours.innerHTML = config.empresa.horarios.map(({ dias, horas: times }) => `<p>${escapeHtml(dias)}: <strong>${escapeHtml(times)}</strong></p>`).join("");
  document.querySelector(".map-wrap iframe").src = config.empresa.mapaEmbed;
  document.querySelector("[data-map-place]").href = config.empresa.mapaPlaceUrl;
  document.querySelector("[data-map-route]").href = config.empresa.mapaRota;
  document.querySelector("[data-credit]").href = config.creditos.url;
  document.querySelector("[data-credit]").textContent = config.creditos.nome;
  document.getElementById("current-year").textContent = new Date().getFullYear();

  const url = config.empresa.siteUrl.replace(/\/?$/, "/");
  document.title = `${config.empresa.nome} | Entrega de Gás e Água Mineral em ${config.empresa.cidade}`;
  document.querySelector('link[rel="canonical"]').href = url;
  document.querySelector('meta[property="og:url"]').content = url;
  const description = `${config.empresa.nome}: entrega rápida de gás e água mineral em ${config.empresa.cidade}. Peça pelo WhatsApp.`;
  document.querySelector('meta[name="description"]').content = description;
  document.querySelector('meta[property="og:title"]').content = document.title;
  document.querySelector('meta[property="og:description"]').content = description;
  document.querySelector('meta[property="og:image"]').content = new URL("assets/img/og-image.jpg", url).href;
  document.querySelector('meta[name="twitter:title"]').content = document.title;
  document.querySelector('meta[name="twitter:description"]').content = description;
  document.querySelector('meta[name="twitter:image"]').content = new URL("assets/img/og-image.jpg", url).href;

  const week = [["segunda", "Monday"], ["terça", "Tuesday"], ["quarta", "Wednesday"], ["quinta", "Thursday"], ["sexta", "Friday"], ["sábado", "Saturday"], ["domingo", "Sunday"]];
  const jsonLd = {
    "@context": "https://schema.org", "@type": "Store", name: config.empresa.nomeCompleto, telephone: config.empresa.telefoneE164,
    address: { "@type": "PostalAddress", streetAddress: config.empresa.endereco.split(",")[0], addressLocality: config.empresa.cidade, addressRegion: "GO", postalCode: config.empresa.postalCode, addressCountry: "BR" },
    geo: { "@type": "GeoCoordinates", latitude: config.empresa.geo.lat, longitude: config.empresa.geo.lng }, hasMap: config.empresa.mapaPlaceUrl, url,
    openingHoursSpecification: config.empresa.horarios.map(({ dias, horas: timeRange }) => {
      const [opens, closes] = timeRange.split(/\s+às\s+/i);
      const normalizedDays = dias.toLocaleLowerCase("pt-BR");
      const matched = week.map(([label], index) => normalizedDays.includes(label) ? index : -1).filter((index) => index >= 0);
      let dayOfWeek = matched.map((index) => week[index][1]);
      if (normalizedDays.includes(" a ") && matched.length >= 2) {
        dayOfWeek = [];
        for (let index = matched[0]; ; index = (index + 1) % week.length) {
          dayOfWeek.push(week[index][1]);
          if (index === matched[matched.length - 1]) break;
        }
      }
      return { "@type": "OpeningHoursSpecification", dayOfWeek, opens, closes };
    })
  };
  document.getElementById("local-business-jsonld").textContent = JSON.stringify(jsonLd);

  if (config.analytics.gtmId) {
    window.dataLayer = window.dataLayer || [];
    window.dataLayer.push({ "gtm.start": Date.now(), event: "gtm.js" });
    const script = document.createElement("script");
    script.async = true;
    script.src = `https://www.googletagmanager.com/gtm.js?id=${encodeURIComponent(config.analytics.gtmId)}`;
    document.head.append(script);
  }

  const header = document.getElementById("site-header");
  const updateHeader = () => header.classList.toggle("scrolled", window.scrollY > 8);
  updateHeader();
  window.addEventListener("scroll", updateHeader, { passive: true });

  const menuButton = document.getElementById("menu-btn");
  const drawer = document.getElementById("mobile-drawer");
  const backdrop = document.getElementById("drawer-backdrop");
  const closeButton = document.getElementById("drawer-close");
  const closeMenu = () => {
    menuButton.setAttribute("aria-expanded", "false");
    drawer.setAttribute("aria-hidden", "true");
    drawer.inert = true;
    drawer.classList.remove("is-open");
    backdrop.hidden = true;
  };
  const openMenu = () => {
    menuButton.setAttribute("aria-expanded", "true");
    drawer.setAttribute("aria-hidden", "false");
    drawer.inert = false;
    drawer.classList.add("is-open");
    backdrop.hidden = false;
    closeButton.focus();
  };
  menuButton.addEventListener("click", openMenu);
  closeButton.addEventListener("click", closeMenu);
  backdrop.addEventListener("click", closeMenu);
  drawer.querySelectorAll("a, button").forEach((link) => link.addEventListener("click", closeMenu));
  document.addEventListener("keydown", (event) => { if (event.key === "Escape" && !backdrop.hidden) { closeMenu(); menuButton.focus(); } });

  document.querySelectorAll("[data-home-link]").forEach((link) => link.addEventListener("click", (event) => {
    event.preventDefault();
    if (!backdrop.hidden) closeMenu();
    if (window.location.hash) window.history.replaceState(null, "", `${window.location.pathname}${window.location.search}`);
    document.getElementById("top").scrollIntoView({ behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth", block: "start" });
  }));

  const navLinks = [...document.querySelectorAll(".desktop-nav a, .drawer-nav a")];
  const navSections = [...new Set(navLinks.map((link) => document.querySelector(link.getAttribute("href"))).filter(Boolean))];
  const setActiveNav = (section) => navLinks.forEach((link) => {
    const active = link.hash === `#${section.id}`;
    link.classList.toggle("is-active", active);
    if (active) link.setAttribute("aria-current", "location");
    else link.removeAttribute("aria-current");
  });
  if ("IntersectionObserver" in window) {
    const navObserver = new IntersectionObserver((entries) => {
      const active = entries.filter((entry) => entry.isIntersecting).map((entry) => entry.target)
        .sort((a, b) => Math.abs(a.getBoundingClientRect().top - window.innerHeight * .28) - Math.abs(b.getBoundingClientRect().top - window.innerHeight * .28))[0];
      if (active) setActiveNav(active);
    }, { rootMargin: "-16% 0px -64% 0px", threshold: 0 });
    navSections.forEach((section) => navObserver.observe(section));
  }

  const staticRevealElements = document.querySelectorAll(".reveal:not(.product-card)");
  if (revealObserver) staticRevealElements.forEach((item) => revealObserver.observe(item));
  else staticRevealElements.forEach((item) => item.classList.add("is-visible"));

  const floatingCta = document.getElementById("floating-order-cta");
  const ctaSettings = config.ctaFlutuante || {};
  if (floatingCta && ctaSettings.ativo !== false) {
    document.getElementById("floating-order-cta-title").textContent = ctaSettings.titulo || "🔥 Faça já o seu pedido!";
    document.getElementById("floating-order-cta-text").textContent = (ctaSettings.texto || "A melhor empresa de gás de {{cidade}} entrega pra você.").replaceAll("{{cidade}}", config.empresa.cidade);
    document.getElementById("floating-order-cta-button").textContent = ctaSettings.botao || "Clique aqui";
    let productsReached = false;
    let contactVisible = false;
    let footerVisible = false;
    let dismissed = false;
    try { dismissed = window.sessionStorage.getItem("aijFloatingOrderCtaDismissed") === "1"; } catch (_) { /* A sessão pode estar indisponível. */ }
    const orderModal = document.getElementById("order-modal");
    const shouldShowCta = () => productsReached && !contactVisible && !footerVisible && !dismissed && orderModal.hidden;
    let hideCtaTimer = 0;
    const updateFloatingCta = () => {
      if (hideCtaTimer) window.clearTimeout(hideCtaTimer);
      if (shouldShowCta()) {
        floatingCta.hidden = false;
        window.requestAnimationFrame(() => floatingCta.classList.add("is-visible"));
      } else {
        floatingCta.classList.remove("is-visible");
        hideCtaTimer = window.setTimeout(() => { if (!shouldShowCta()) floatingCta.hidden = true; }, 350);
      }
    };
    document.getElementById("floating-order-cta-close").addEventListener("click", () => {
      dismissed = true;
      try { window.sessionStorage.setItem("aijFloatingOrderCtaDismissed", "1"); } catch (_) { /* O fechamento continua valendo nesta página. */ }
      updateFloatingCta();
    });
    document.addEventListener("click", (event) => { if (event.target.closest("[data-pedido]")) updateFloatingCta(); });
    new MutationObserver(updateFloatingCta).observe(orderModal, { attributes: true, attributeFilter: ["hidden"] });
    if ("IntersectionObserver" in window) {
      const ctaObserver = new IntersectionObserver((entries) => entries.forEach((entry) => {
        if (entry.target.id === "produtos" && entry.isIntersecting) productsReached = true;
        if (entry.target.id === "contato") contactVisible = entry.isIntersecting;
        if (entry.target.matches("footer")) footerVisible = entry.isIntersecting;
        updateFloatingCta();
      }), { threshold: .08 });
      [document.getElementById("produtos"), document.getElementById("contato"), document.querySelector("footer")].forEach((section) => { if (section) ctaObserver.observe(section); });
    }
    updateFloatingCta();
  }
}());
