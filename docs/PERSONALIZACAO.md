# Personalização para cada cliente

1. **Empresa:** preencha nome, nome completo, marca de gás, cidade, bairro e endereço em `assets/js/config.js`.
2. **Contato:** informe telefone exibido, telefone E.164, número de WhatsApp sem `+`, e a mensagem padrão.
3. **Horários:** ajuste cada rótulo de dias e faixa horária em `empresa.horarios`.
4. **Mapa:** abra a localização no Google Maps, copie a URL, obtenha latitude/longitude na parte `!3d<lat>!4d{lng}` ou pelo menu do botão direito. Atualize `geo`, `mapaPlaceUrl`, `mapaEmbed` e `mapaRota` no config.
5. **Produtos:** altere nome, peso, descrição, caminho PNG/WebP e destaque na lista `produtos`.
6. **Fotos de produto:** substitua os arquivos em `assets/img/produtos/`; mantenha PNG como alternativa e WebP até 600 px de largura e 100 KB.
7. **Marca:** substitua `logo.svg`, `hero.svg` e `fachada.svg` por arte aprovada do cliente. Use alt text descritivo e mantenha dimensões reservadas no HTML.
8. **Contato visual:** se necessário, ajuste as cores em `assets/css/variables.css` sem alterar a hierarquia de contraste.
9. **Domínio e SEO:** atualize `empresa.siteUrl`, `robots.txt`, `sitemap.xml`, canonical e arte social de 1200×630.
10. **Analytics:** adicione o ID de contêiner GTM em `analytics.gtmId`; vazio mantém o script do Google Tag Manager desativado.
11. **Antes de publicar:** valide mapa, telefone, links WhatsApp por produto, horários, imagens, textos, layout em celular e domínio.
