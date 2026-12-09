window.SITE_CONFIG = {
  catalogoApi: "https://bot.aijsistem.com.br/api/public/catalog?tenant=aij-demo",
  privacidadeUrl: "https://bot.aijsistem.com.br/privacidade?tenant=aij-demo",
  politicaVersao: "2026-12-v1",
  empresa: {
    nome: "Gás Modelo",
    nomeCompleto: "Gás Modelo Revenda Autorizada",
    marcaGas: "Sua Marca",
    cidade: "Goiânia",
    bairro: "Setor Alto do Vale",
    endereco: "Rua Samir Helou - Setor Alto do Vale, Goiânia - GO, 74594-099",
    postalCode: "74594-099",
    telefoneExibicao: "(62) 99396-6886",
    telefoneE164: "+5562993966886",
    whatsapp: "5562985885071",
    politicaPrivacidadeUrl: "https://bot.aijsistem.com.br/privacidade?tenant=aij-demo",
    mensagemPadrao: "Olá! Vim pelo site e gostaria de fazer um pedido.",
    horarios: [
      { dias: "Segunda a sábado", horas: "07:30 às 20:30" },
      { dias: "Domingo", horas: "08:30 às 13:00" }
    ],
    geo: { lat: -16.6161519, lng: -49.3110809 },
    mapaPlaceUrl: "https://www.google.com/maps/place/AIJ+SISTEM/@-16.6161519,-49.3136612,17z/data=!3m1!4b1!4m6!3m5!1s0x935e8b324e7d9b77:0x1fd25c0d77bcb3f!8m2!3d-16.6161519!4d-49.3110809!16s%2Fg%2F11c6c9gnp7",
    mapaEmbed: "https://www.google.com/maps?q=-16.6161519,-49.3110809&z=17&hl=pt-BR&output=embed",
    mapaRota: "https://www.google.com/maps/dir/?api=1&destination=-16.6161519,-49.3110809",
    siteUrl: "https://johnathanlt.github.io/site-modelo-revenda-gas/"
  },
  produtos: [
    { id: "p5", nome: "Gás P5", tag: "5 kg", img: "assets/img/produtos/p5.png", webp: "assets/img/produtos/p5.webp", destaque: false, desc: "Botijão compacto de 5kg, ideal para empilhadeiras, motorhomes e uso recreativo." },
    { id: "p13", nome: "Gás P13", tag: "13 kg", img: "assets/img/produtos/p13.png", webp: "assets/img/produtos/p13.webp", destaque: true, desc: "O botijão de 13kg mais usado nas residências." },
    { id: "p20", nome: "Gás P20", tag: "20 kg", img: "assets/img/produtos/p20.png", webp: "assets/img/produtos/p20.webp", destaque: false, desc: "Cilindro de 20kg para empilhadeiras e uso comercial leve." },
    { id: "p45", nome: "Gás P45", tag: "45 kg", img: "assets/img/produtos/p45.png", webp: "assets/img/produtos/p45.webp", destaque: false, desc: "Cilindro de 45kg para comércios, restaurantes, padarias e empresas." },
    { id: "agua", nome: "Água Mineral", tag: "20 L", img: "assets/img/produtos/agua.png", webp: "assets/img/produtos/agua.webp", destaque: false, desc: "Galão de 20 litros de água mineral." }
  ],
  pedido: {
    produtoPadrao: "p13",
    maxPorItem: 10,
    pedirLocalizacao: true,
    usarViaCep: true,
    pagamento: {
      cartao: { ativo: true },
      dinheiro: { ativo: true },
      pix: { ativo: true, tipo: "CNPJ", chave: "21797876000180", chaveExibicao: "21.797.876/0001-80", favorecido: "AIJ SISTEM LTDA" },
      gasDoPovo: { ativo: true, produtoId: "p13", taxaEntrega: 20.00, permiteRetirada: true }
    }
  },
  ctaFlutuante: { ativo: true, titulo: "🔥 Faça já o seu pedido!", texto: "A melhor empresa de gás de {{cidade}} entrega pra você.", botao: "Clique aqui" },
  analytics: { gtmId: "" },
  creditos: { nome: "AIJ Sistem", url: "https://aijsistem.com.br" }
};
