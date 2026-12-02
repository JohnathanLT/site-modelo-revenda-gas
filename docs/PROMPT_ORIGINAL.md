# PROMPT PARA O CODEX — Site Modelo "Revenda de Gás e Água" (identidade AIJ Sistem)

> Execute todo este arquivo do início ao fim, sem pular etapas.

---

## 0. Regras de execução

- Siga a paleta, a ordem das seções e a estrutura de pastas **exatamente** como estão descritas aqui.
- Não use nenhum texto, logo, mascote, foto de fachada ou dado do site de referência (Gás Alves / Ultragaz). A **única exceção** são as fotos de produtos que já estão na raiz do projeto (ver seção 5).
- Os dados do cliente ficam **somente** em `assets/js/config.js`.
- Se alguma coisa deste arquivo não for possível, **me avise antes de improvisar**.
- Se houver prints anexados, eles servem apenas de referência de layout (proporções e espaçamento). Não copie deles cores, textos nem imagens.

---

## 1. Objetivo

Crie um **site modelo (template) de landing page de página única** para revendas de gás de cozinha e água mineral, com o mesmo layout, a mesma ordem de seções e a mesma experiência de conversão da referência `https://gasalves.com.br/`, mas com **identidade visual própria baseada na marca AIJ Sistem** (`https://aijsistem.com.br/`): vermelho, preto, azul-marinho escuro e branco.

Ele **não pode ser cópia**: troque toda a paleta, os textos, as imagens, o mascote, os logotipos e os dados da empresa. Mantenha só a **estrutura e a lógica de conversão** (WhatsApp e telefone em destaque). O resultado vai ser um **template reutilizável** da AIJ Sistem para vender sites a outros clientes do mesmo ramo, então **todo dado do cliente precisa ficar centralizado em um único arquivo de configuração**.

Projeto estático: **HTML5 + CSS3 + JavaScript puro (vanilla)**, sem framework e sem build obrigatório. Ele precisa rodar abrindo o `index.html` direto no navegador e funcionar no GitHub Pages, HostGator ou qualquer hospedagem compartilhada.

---

## 2. Identidade visual (paleta AIJ Sistem)

Crie variáveis CSS em `:root` e use **apenas** elas no projeto:

```css
:root {
  /* Marca AIJ */
  --aij-red:        #E31E24;  /* vermelho principal (faixa do logo) */
  --aij-red-dark:   #A81B1F;  /* vermelho escuro / hover */
  --aij-red-light:  #FF4A4F;  /* destaques em texto sobre fundo escuro */
  --aij-black:      #0A0A0A;  /* preto do logo */
  --aij-navy:       #0B1B33;  /* azul-marinho (theme-color do site AIJ) */
  --aij-navy-2:     #13294B;  /* variação para degradês */
  --aij-white:      #FFFFFF;

  /* Neutros */
  --bg-soft:        #F6F7F9;  /* fundo das seções claras */
  --bg-soft-2:      #EEF0F4;  /* fundo alternado (seção "Quem atendemos") */
  --border:         #E3E6EC;
  --text:           #0F172A;
  --text-muted:     #5B6475;

  /* Ação */
  --whatsapp:       #25A244;  /* manter verde por convenção do WhatsApp */
  --whatsapp-dark:  #1E8A39;

  /* Efeitos */
  --radius-sm: 10px;
  --radius:    16px;
  --radius-lg: 24px;
  --shadow:    0 10px 30px rgba(11, 27, 51, .08);
  --shadow-red:0 12px 40px rgba(227, 30, 36, .25);
}
```

**Como trocar as cores em relação à referência (obrigatório):**

| Elemento | Referência (NÃO usar) | Template AIJ (usar) |
|---|---|---|
| Fundo do hero | degradê azul royal | degradê `--aij-black` → `--aij-navy` → `--aij-navy-2`, com um brilho radial vermelho suave (`rgba(227,30,36,.18)`) atrás da imagem |
| Palavras em destaque no H1 | azul claro | `--aij-red-light` |
| Ícones dos cards | quadrado azul | quadrado com degradê `--aij-red` → `--aij-red-dark`, ícone branco |
| Etiquetas ("Mais pedido", "5 kg") | azul | "Mais pedido" em `--aij-red`; peso/volume em `--aij-black` |
| Rótulos de seção (sobretítulo em caixa alta) | azul | `--aij-red`, `letter-spacing: .18em` |
| Seção "Sobre" | fundo azul | fundo `--aij-navy`, com uma faixa diagonal vermelha decorativa (referência à faixa do logo AIJ) |
| Rodapé | azul-marinho | `--aij-black`, com uma linha superior de 4px em `--aij-red` |
| Botão "Como chegar" | azul | `--aij-red` com hover em `--aij-red-dark` |
| Botão secundário "Ligar" | azul / branco | contorno branco no hero; `--aij-navy` sólido na seção de contato |
| `meta theme-color` | `#1a3a7a` | `#0B1B33` |

**Elemento gráfico de assinatura:** use uma **faixa diagonal vermelha** (como a fita que corta o "A" do logo AIJ) em 2 ou 3 pontos discretos: atrás do selo do hero, na seção "Sobre" e como divisória antes do rodapé. Faça com CSS (`clip-path` ou pseudo-elemento rotacionado), sem imagem.

**Tipografia:** Google Fonts **Inter** (400, 500, 600, 700, 800, 900).
- H1: 900, `letter-spacing: -0.03em`, `line-height: 1.05`, `clamp(2.4rem, 5vw, 4rem)`
- H2: 800, `letter-spacing: -0.02em`, `clamp(1.8rem, 3.5vw, 2.6rem)`, centralizado
- Corpo: 400/500, 16–18px, cor `--text-muted` em fundo claro e `rgba(255,255,255,.85)` em fundo escuro

**Ícones:** SVG inline no estilo Lucide (traço 2px), sem biblioteca externa obrigatória.

---

## 3. Estrutura das seções (na ordem)

### 3.1 Header fixo (`<header id="site-header">`)
- Fundo branco, `position: sticky; top: 0`, sombra leve ao rolar (adicionar a classe `.scrolled` via JS).
- Esquerda: logo do cliente (placeholder `assets/img/logo.svg`), ~56px de altura.
- Centro: menu com Produtos · Quem Atendemos · Diferenciais · Sobre · Contato (âncoras com scroll suave).
- Direita: botão-pílula com contorno e ícone de telefone mostrando o número, mais um botão-pílula verde "WhatsApp".
- Mobile (<900px): esconder o menu e mostrar o botão hambúrguer (`#menu-btn`, com `aria-expanded`), que abre uma gaveta lateral com os links e os dois botões.

### 3.2 Hero (`#top`)
- Grid de 2 colunas (texto à esquerda, imagem à direita); no mobile vira 1 coluna com a imagem abaixo.
- Selo-pílula translúcido com um ponto verde pulsando: "Revenda Autorizada {{MARCA_GAS}} · {{CIDADE}}".
- H1: "Entrega de **Gás** e **Água Mineral** em {{CIDADE}}", com as palavras em negrito na cor `--aij-red-light`.
- Parágrafo: "Revenda autorizada {{MARCA_GAS}} com entrega rápida de gás P5, P13, P20, P45 e água mineral para residências, comércios, empresas e restaurantes."
- Dois botões grandes (~60px de altura, raio de 14px): **"Pedir pelo WhatsApp"** (verde, com ícone) e **"Ligar agora"** (branco com texto `--aij-navy`).
- Linha de 3 selos com bolinha vermelha: Entrega rápida · Segurança e qualidade · Atendimento familiar.
- "Atendimento: **{{TELEFONE}}**".
- Coluna direita: `assets/img/hero.png` (placeholder do mascote ou da foto do cliente) com animação de flutuação suave (`@keyframes float`, 6s) e um brilho radial vermelho atrás.

### 3.3 Produtos (`#produtos`)
- Sobretítulo "NOSSOS PRODUTOS" e H2 "Gás e água mineral para qualquer necessidade"; subtítulo "Trabalhamos com toda a linha {{MARCA_GAS}} e galões de água mineral. Escolha e peça em segundos pelo WhatsApp."
- Grid de 3 colunas (2 no tablet, 1 no mobile) com 5 cards **gerados a partir do `config.js`**:
  - P5 (5 kg): botijão compacto, ideal para empilhadeiras, motorhomes e uso recreativo.
  - P13 (13 kg): **etiqueta "MAIS PEDIDO"**, o botijão mais usado nas residências.
  - P20 (20 kg): cilindro para empilhadeiras e uso comercial leve.
  - P45 (45 kg): para comércios, restaurantes, padarias e empresas.
  - Água Mineral (20 L): galão de água mineral.
- Cada card tem: área de imagem com fundo degradê claro e brilho radial, etiqueta de peso no canto superior direito, título, descrição, linha "🚚 Entrega rápida em {{CIDADE}}" e botão verde "Pedir pelo WhatsApp" de largura total.
- **Cada botão abre o WhatsApp com mensagem específica do produto**, por exemplo: `Olá! Vim pelo site e gostaria de pedir 1 Gás P13.`
- O card em destaque ("Mais pedido") ganha borda `--aij-red` de 1.5px.
- Hover: `translateY(-6px)` com sombra mais forte.

### 3.4 Quem Atendemos (`#quem-atendemos`)
- Fundo `--bg-soft-2`. H2 "Da sua casa ao seu restaurante".
- 4 cards brancos em linha (2x2 no tablet, 1 coluna no mobile), cada um com ícone em quadrado vermelho, título e texto curto:
  - Residências: atendimento ágil e seguro para sua casa.
  - Comércios: abastecimento contínuo para o seu negócio.
  - Empresas: contratos e entregas programadas.
  - Restaurantes: gás P45 com reposição rápida na cozinha.

### 3.5 Diferenciais (`#diferenciais`)
- Sobretítulo "POR QUE ESCOLHER" e H2 "Por que escolher a {{NOME_EMPRESA}}?".
- Grid 3x2 de cards horizontais (ícone à esquerda, título e texto à direita):
  - Revenda autorizada {{MARCA_GAS}}: produto oficial, segurança garantida.
  - Atendimento rápido: pedido respondido em poucos minutos.
  - Entrega ágil em {{CIDADE}}: frota própria, chegamos rapidinho.
  - Segurança e qualidade: botijões revisados e seguros.
  - Atendimento via WhatsApp: compre sem sair de casa.
  - Gás e água em um só lugar: praticidade para o seu dia a dia.

### 3.6 Sobre (`#sobre`)
- Fundo `--aij-navy` com a faixa diagonal vermelha decorativa.
- 2 colunas: à esquerda a foto da fachada (`assets/img/fachada.jpg`, raio de 20px e borda sutil); à direita sobretítulo "SOBRE A EMPRESA", H2 "Referência em gás e água em {{CIDADE}}" e parágrafo com o nome da empresa e o bairro em negrito.
- Checklist em 2 colunas com ícone de check vermelho: Revenda autorizada {{MARCA_GAS}} · Gás P5, P13, P20 e P45 · Entrega de água mineral · Atendimento rápido e seguro.
- Botão verde "Pedir pelo WhatsApp".

### 3.7 Contato (`#contato`)
- Sobretítulo "CONTATO", H2 "Fale com a {{NOME_EMPRESA}}", subtítulo "Estamos prontos para atender você agora."
- 2 colunas:
  - Esquerda: 3 cards (Endereço, Telefone clicável e Horário de funcionamento, com dias e horários vindos do config) e, abaixo, botões lado a lado: "WhatsApp" (verde) e "Ligar" (`--aij-navy`).
  - Direita: iframe do Google Maps (`loading="lazy"`, raio de 20px, URL vinda do config) e, abaixo, o botão largo "Como chegar" (`--aij-red`) com link para rotas do Google Maps.

### 3.8 Rodapé
- Fundo `--aij-black` com linha superior vermelha de 4px.
- 3 colunas: logo · nome da empresa, endereço e telefone (centro) · "© {{ANO_ATUAL}} {{NOME_EMPRESA}}. Todos os direitos reservados." (ano gerado por JS).
- Linha inferior pequena: "Site desenvolvido por **AIJ Sistem**", com link para `https://aijsistem.com.br` (`target="_blank" rel="noopener"`).

### 3.9 Botão flutuante do WhatsApp (`.wa-float`)
- `position: fixed`, canto inferior direito, círculo verde de 56px (64px acima de 640px), ícone branco e `z-index: 40`.
- Animação de pulso (anel expandindo) a cada 3s; tooltip "Peça pelo WhatsApp" no hover (desktop).

---

## 4. Configuração centralizada (OBRIGATÓRIO)

Crie `assets/js/config.js` com **todos** os dados do cliente. Nenhum dado de cliente pode ficar fixo no HTML: o JS preenche nomes, telefones, links, produtos, horários e mapa no carregamento (atributos `data-config="..."` ou renderização por template). Para SEO, o HTML deve sair com os valores de exemplo já escritos e o JS sobrescreve.

```js
window.SITE_CONFIG = {
  empresa: {
    nome: "Gás Modelo",
    nomeCompleto: "Gás Modelo Revenda Autorizada",
    marcaGas: "Sua Marca",           // ex.: a distribuidora que o cliente revende
    cidade: "Goiânia",
    bairro: "Setor Exemplo",
    endereco: "Av. Exemplo, 123 - Setor Exemplo, Goiânia - GO, 74000-000",
    telefoneExibicao: "(62) 90000-0000",
    telefoneE164: "+5562900000000",
    whatsapp: "5562900000000",
    mensagemPadrao: "Olá! Vim pelo site e gostaria de fazer um pedido.",
    horarios: [
      { dias: "Segunda a sábado", horas: "07:30 às 20:30" },
      { dias: "Domingo",          horas: "08:30 às 13:00" }
    ],
    // MAPA – modelo padrão: localização da AIJ Sistem (trocar pela do cliente)
    geo: { lat: -16.6161519, lng: -49.3110809 },
    mapaPlaceUrl: "https://www.google.com/maps/place/AIJ+SISTEM/@-16.6161519,-49.3136612,17z/data=!3m1!4b1!4m6!3m5!1s0x935e8b324e7d9b77:0x1fd25c0d77bcb3f!8m2!3d-16.6161519!4d-49.3110809!16s%2Fg%2F11c6c9gnp7",
    mapaEmbed: "https://www.google.com/maps?q=-16.6161519,-49.3110809&z=17&hl=pt-BR&output=embed",
    mapaRota:  "https://www.google.com/maps/dir/?api=1&destination=-16.6161519,-49.3110809"
  },
  produtos: [
    { id: "p5",   nome: "Gás P5",  tag: "5 kg",  img: "assets/img/produtos/p5.png",   destaque: false, desc: "Botijão compacto de 5kg, ideal para empilhadeiras, motorhomes e uso recreativo." },
    { id: "p13",  nome: "Gás P13", tag: "13 kg", img: "assets/img/produtos/p13.png",  destaque: true,  desc: "O botijão de 13kg mais usado nas residências." },
    { id: "p20",  nome: "Gás P20", tag: "20 kg", img: "assets/img/produtos/p20.png",  destaque: false, desc: "Cilindro de 20kg para empilhadeiras e uso comercial leve." },
    { id: "p45",  nome: "Gás P45", tag: "45 kg", img: "assets/img/produtos/p45.png",  destaque: false, desc: "Cilindro de 45kg para comércios, restaurantes, padarias e empresas." },
    { id: "agua", nome: "Água Mineral", tag: "20 L", img: "assets/img/produtos/agua.png", destaque: false, desc: "Galão de 20 litros de água mineral." }
  ],
  analytics: { gtmId: "" },          // se vazio, não carrega o GTM
  creditos: { nome: "AIJ Sistem", url: "https://aijsistem.com.br" }
};
```

**Regras do mapa:**
- O iframe usa `mapaEmbed`, o botão "Como chegar" usa `mapaRota` e o link "Abrir no Maps" (canto superior esquerdo do mapa, como na referência) usa `mapaPlaceUrl`.
- O JSON-LD `LocalBusiness` usa `geo.lat` / `geo.lng` em `GeoCoordinates` e `mapaPlaceUrl` em `hasMap`.
- O HTML estático já sai com o embed e os links acima escritos (SEO e funcionamento sem JS); o JS só sobrescreve.
- Todas as URLs do mapa são montadas a partir do config. Nenhuma coordenada pode ficar fixa em outro arquivo.
- No README e no `docs/PERSONALIZACAO.md`, explique como trocar o mapa para um cliente: abrir o local no Google Maps, copiar a URL, pegar as coordenadas (o trecho `!3d<lat>!4d<lng>` da URL ou clique direito → coordenadas) e atualizar `geo`, `mapaPlaceUrl`, `mapaEmbed` e `mapaRota`.

Crie em `assets/js/main.js` funções utilitárias como `waLink(mensagem)` (que monta `https://wa.me/{whatsapp}?text={encodeURIComponent(msg)}`) e `telLink()`.

---

## 5. Imagens e direitos (IMPORTANTE)

- **Não use** o mascote, o logo nem a foto da fachada da referência, e **não use** logotipos de distribuidoras (Ultragaz, Liquigás etc.) em textos ou elementos criados por você.

**Fotos dos produtos (já fornecidas, usar obrigatoriamente):**
Na raiz do projeto já existem: `P5.png`, `P13.png`, `P20.png`, `P45.png` e `AGUA20L.png`.
- **Não crie ilustrações de produtos.** Use essas fotos.
- Mova as fotos para `assets/img/produtos/` e renomeie em minúsculas: `p5.png`, `p13.png`, `p20.png`, `p45.png` e `agua.png`. Depois disso, a raiz não pode conter mais nenhum PNG.
- Elas são pesadas (até ~900 KB). Gere uma versão `.webp` de cada uma, com no máximo 600px de largura e menos de 100 KB. Para isso use `npx sharp-cli` ou outra ferramenta disponível; se nenhuma funcionar, me avise. Também redimensione os PNG para no máximo 600px de largura.
- No HTML, use `<picture>` com `<source type="image/webp">` e o `.png` como alternativa.
- Se alguma foto mostrar logo de distribuidora visível (ex.: "Ultragaz" no cilindro), **não edite a imagem**, apenas liste quais são no relatório final.

**Placeholders (criar SVG próprios e leves) só para:**
  - `logo.svg`: texto "GÁS MODELO" em Inter 900 com um ícone de chama vermelha.
  - `hero.svg`: ilustração simples e original de botijão com gota d'água, nas cores da paleta.
  - `fachada.jpg` (ou `.svg`): placeholder em degradê navy com o texto "Foto da fachada (1200x800)".
- Use `<img>` com `width`/`height` definidos, `loading="lazy"` (exceto no hero) e `alt` descritivo.
- Documente no README as dimensões ideais de cada imagem para trocar depois.

---

## 6. Requisitos técnicos

- **Responsivo mobile-first**, com breakpoints em 640px, 900px e 1200px e container máximo de 1200px.
- **Acessibilidade:** HTML semântico (`header`, `nav`, `main`, `section`, `footer`), `aria-label` nos botões só com ícone, foco visível (outline vermelho), contraste AA e `prefers-reduced-motion` desativando as animações.
- **Performance:** CSS e JS sem dependências, fonte com `preconnect` e `display=swap`, imagens otimizadas e meta Lighthouse acima de 90 em todas as categorias.
- **Animações:** fade/slide-up das seções ao entrar na tela com `IntersectionObserver` (classe `.reveal`), sutis (300–600ms).
- **SEO:**
  - `<title>`: "{{NOME_EMPRESA}} | Entrega de Gás e Água Mineral em {{CIDADE}}"
  - meta description, canonical, Open Graph (`og:title`, `og:description`, `og:image`, `og:locale=pt_BR`), Twitter card, `robots: index, follow`, `theme-color #0B1B33`, `lang="pt-BR"`
  - **JSON-LD `LocalBusiness`** (tipo `Store`) com nome, endereço, telefone, horários (`openingHoursSpecification`), geo e URL, preenchido pelo config
  - `robots.txt` e `sitemap.xml` de exemplo
  - favicon (SVG + PNG 32 e 180 para Apple)
- **Analytics:** só carregar o GTM se `gtmId` estiver preenchido; adicionar `data-event="whatsapp_click"` / `"phone_click"` nos botões e disparar um `dataLayer.push` no clique.
- Todos os links externos com `rel="noopener"`.

---

## 7. Estrutura de pastas para o GitHub

Organize o projeto exatamente assim:

```
site-modelo-revenda-gas/
├── index.html
├── 404.html
├── robots.txt
├── sitemap.xml
├── README.md
├── LICENSE                     # "Todos os direitos reservados – AIJ Sistem LTDA" (proprietária, não MIT)
├── .gitignore
├── .editorconfig
├── assets/
│   ├── css/
│   │   ├── variables.css       # paleta e tokens
│   │   ├── base.css            # reset, tipografia, utilitários
│   │   ├── components.css      # botões, cards, badges, header, wa-float
│   │   └── sections.css        # estilos de cada seção
│   ├── js/
│   │   ├── config.js           # ← ÚNICO arquivo a editar por cliente
│   │   └── main.js             # render, menu mobile, reveal, links, analytics
│   └── img/
│       ├── logo.svg
│       ├── hero.svg
│       ├── fachada.jpg
│       ├── og-image.jpg        # 1200x630
│       ├── favicon.svg
│       ├── favicon-32.png
│       ├── apple-touch-icon.png
│       └── produtos/
│           ├── p5.png   + p5.webp
│           ├── p13.png  + p13.webp
│           ├── p20.png  + p20.webp
│           ├── p45.png  + p45.webp
│           └── agua.png + agua.webp
└── docs/
    ├── PERSONALIZACAO.md       # passo a passo para adaptar a um novo cliente
    └── screenshots/            # prints desktop e mobile para o README
```

**`.gitignore`:** `.DS_Store`, `Thumbs.db`, `node_modules/`, `.vscode/`, `.idea/`, `*.log`, `.env`.

**`README.md`** deve conter:
1. Nome do projeto e descrição ("Template de landing page para revendas de gás e água – AIJ Sistem")
2. Prévia (screenshots de `docs/screenshots/`)
3. Tecnologias
4. Como rodar localmente (abrir o `index.html` ou usar `npx serve .`)
5. **Como personalizar para um novo cliente** (editar o `config.js`, trocar as imagens com as dimensões, ajustar as cores em `variables.css`)
6. Como publicar (GitHub Pages, HostGator via FTP/cPanel)
7. Checklist de entrega ao cliente (domínio, SSL, Google Meu Negócio, GTM, teste do WhatsApp)
8. Créditos: AIJ Sistem LTDA, aijsistem.com.br

**`docs/PERSONALIZACAO.md`:** checklist numerado de tudo que muda por cliente.

---

## 8. Entrega e validação

Ao terminar:
1. Confirme que **nenhum** texto ou dado da referência (Gás Alves, Ultragaz, endereço, telefone, mascote) ficou no código (faça um `grep -ri "alves\|ultragaz\|98102" --include=*.html --include=*.css --include=*.js --include=*.md --include=*.xml .`, desconsiderando este arquivo de prompt, e mostre que o resultado é vazio). Mova este arquivo de prompt para `docs/PROMPT_ORIGINAL.md`.
2. Teste o layout em 375px, 768px e 1440px e confirme que não há rolagem horizontal.
3. Valide se todos os botões de WhatsApp geram links corretos com mensagem codificada, e se o mapa, o "Como chegar" e o "Abrir no Maps" apontam para a localização modelo da AIJ Sistem.
4. Valide o HTML (sem erros no W3C) e o JSON-LD.
5. Inicialize o git e faça o primeiro commit:
   ```bash
   git init
   git add .
   git commit -m "feat: site modelo revenda de gás e água – identidade AIJ Sistem"
   git branch -M main
   ```
6. Mostre os comandos finais para eu conectar ao meu repositório (sem executar o push):
   ```bash
   git remote add origin https://github.com/SEU-USUARIO/site-modelo-revenda-gas.git
   git push -u origin main
   ```

**Relatório final (obrigatório):** me entregue:
1. a árvore final de pastas;
2. o resultado do grep, comprovando que não sobrou nada da referência no código;
3. o tamanho de cada imagem de produto (PNG e WebP) depois da otimização;
4. a lista das fotos de produto que mostram logo de distribuidora visível;
5. os comandos para conectar ao GitHub (sem executar o push).
