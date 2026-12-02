# Site modelo — Revenda de Gás e Água

Template de landing page para revendas de gás e água – AIJ Sistem. A página apresenta produtos, públicos atendidos, diferenciais, sobre a empresa e contato, com pedidos por WhatsApp e telefone.

## Prévia

As capturas desktop e mobile serão armazenadas em `docs/screenshots/` após visualizar a página no navegador.

## Demonstração

https://johnathanlt.github.io/site-modelo-revenda-gas/

## Tecnologias

HTML5, CSS3 e JavaScript puro. Sem framework, etapa de compilação ou dependências de runtime. O template funciona ao abrir `index.html` e em hospedagem estática.

## Como rodar localmente

Abra `index.html` diretamente no navegador. Para servir os arquivos por HTTP, execute `npx serve .` na pasta do projeto.

## Como personalizar para um novo cliente

1. Edite `assets/js/config.js`: nome e dados da empresa, marca revendedora, área atendida, contato, horários, localização, produtos, analytics e crédito.
2. Substitua as imagens em `assets/img/`, mantendo os caminhos ou atualizando-os no config.
3. Atualize as quatro cores de marca e tokens visuais em `assets/css/variables.css` quando a identidade do cliente exigir.
4. Troque domínio e URL do site em `config.js`, `robots.txt` e `sitemap.xml`.

Dimensões ideais: logo SVG com área visual próxima de 420×144; imagem hero PNG/WebP/SVG até 900×900; fachada 1200×800; fotos de produto quadradas, até 600×600; Open Graph 1200×630; favicon 32×32 e ícone Apple 180×180. Prefira WebP para fotos mantendo PNG como alternativa.

### Atualizar a localização no mapa

1. Abra o endereço do cliente no Google Maps e copie a URL do local.
2. Pegue latitude e longitude na sequência `!3d<lat>!4d<lng>` da URL ou clique com o botão direito no mapa para copiar coordenadas.
3. Atualize `empresa.geo`, `empresa.mapaPlaceUrl`, `empresa.mapaEmbed` e `empresa.mapaRota` em `assets/js/config.js`.
4. Confira o iframe, o link “Abrir no Maps”, o botão “Como chegar” e o JSON-LD depois de publicar.

## Publicação

**GitHub Pages:** envie o repositório e habilite Pages para a branch principal, diretório raiz.

**HostGator:** envie os arquivos da pasta para `public_html` pelo FTP ou Gerenciador de Arquivos do cPanel e ative o certificado SSL.

## Checklist de entrega ao cliente

- [ ] Configurar domínio e SSL.
- [ ] Cadastrar ou revisar o perfil no Google Meu Negócio.
- [ ] Adicionar GTM em `analytics.gtmId`, se contratado.
- [ ] Testar os links e mensagens do WhatsApp em celular e desktop.
- [ ] Testar telefone, mapa, horários e dados de contato.
- [ ] Substituir todos os placeholders antes da publicação.

## Créditos

AIJ Sistem LTDA · [aijsistem.com.br](https://aijsistem.com.br)
