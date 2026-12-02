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

## Pedido completo pelo WhatsApp

Os botões de pedido abrem um modal com mini carrinho. Ao abrir por um card, ele soma uma unidade daquele produto ao carrinho atual; nos demais botões, usa `pedido.produtoPadrao` apenas quando o carrinho ainda está vazio. Fechar o modal mantém os itens escolhidos enquanto a página estiver aberta. O link “Só quero tirar uma dúvida” dentro do modal abre uma conversa direta sem pedido.

Configure o recurso em `pedido` no `assets/js/config.js`:

```js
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
}
```

Troque `empresa.whatsapp` em `assets/js/config.js` para alterar o número de destino (somente dígitos, com código do país e DDD). Ative ou oculte cada pagamento com `ativo`. Para personalizar o Pix, ajuste `tipo`, `chave` (somente números), `chaveExibicao` e `favorecido` em `pedido.pagamento.pix`. Ajuste `pedido.pagamento.gasDoPovo.taxaEntrega` para o valor da entrega e `produtoId` para o produto elegível. Esses dados vêm do config, não do HTML. O endereço modelo da revenda AIJ Sistem é Rua Samir Helou - Setor Alto do Vale, Goiânia - GO, 74594-099; o bairro em Sobre vem de `empresa.bairro`, e o CEP estruturado de `empresa.postalCode`.

Todos os links de WhatsApp são montados por `waLink()` em `assets/js/main.js` no formato `https://api.whatsapp.com/send?phone={numero}&text={mensagemCodificada}`. A mensagem passa por `encodeURIComponent` uma única vez; mantenha o link “Só quero tirar uma dúvida” nesse mesmo formato para o fallback sem JavaScript.

“Seus itens” lista os produtos configurados, com quantidades de zero a `pedido.maxPorItem` (padrão 10). O resumo mostra a soma das unidades, e o envio fica bloqueado até escolher ao menos um item. Os contadores do header, botão flutuante e cards acompanham o carrinho. No Gás do Povo, uma unidade do produto `pedido.pagamento.gasDoPovo.produtoId` (por padrão P13) é coberta pelo benefício; havendo mais unidades ou outros produtos, o cliente escolhe como pagar os itens restantes. Na entrega, pode juntar a taxa aos demais itens ou escolher um pagamento separado. Cada pedido recebe um número `PED-DDMMAA-HHMM-XXX`, usando a hora local do aparelho e caracteres aleatórios sem ambiguidades. No Gás do Povo, o WhatsApp abre no mesmo clique em “Enviar pedido”; a confirmação mantém “Abrir WhatsApp novamente” como alternativa se o navegador bloquear a nova aba. O histórico opcional guarda os cinco pedidos recentes neste aparelho, com número, data/hora, lista de itens e pagamento. CPF, endereço completo e localização não entram nesse histórico. A localização nunca é persistida. `pedirLocalizacao` controla o botão de localização, e `usarViaCep` liga ou desliga a consulta do CEP. “Usar outro endereço” apaga nome e endereço salvos.

O `dataLayer` recebe `pedido_whatsapp`, número, `itens` como lista `{id, qtd}`, `total_itens` e forma de pagamento. Mensagem de exemplo com vários produtos:

```text
🛒 *NOVO PEDIDO – SITE*
🧾 *Pedido:* PED-021226-1432-K7M

📦 *Itens:*
• 1x Gás P13
• 1x Gás P20
• 1x Água Mineral

👤 *Nome:* Maria Souza
🏠 *Endereço:* Rua RB 02-A, nº 113, Qd 19 Lt 14, Casa 1 – Setor Recanto do Bosque, Goiânia - GO

⚡ *Pagamento:* Pix (CNPJ 21.797.876/0001-80) – cliente enviará o comprovante

_Pedido enviado pelo site da Gás Modelo_
```

O convite flutuante surge depois que a seção de produtos entra na tela, desaparece ao abrir o modal e quando Contato ou o rodapé estão visíveis; fechar no X o oculta pelo restante da sessão. Configure `ctaFlutuante.ativo`, `titulo`, `texto` (use `{{cidade}}`) e `botao` em `assets/js/config.js`.

O endereço pede rua, bairro e cidade. “Número (opcional)” e “Quadra, Lote e Complemento” são campos alternativos: basta preencher um deles; se ambos ficarem vazios, o formulário avisa junto ao segundo campo. O `localStorage` salva os campos com os nomes `numero` e `quadraLoteComplemento`, além do restante do endereço, e continua lendo o antigo campo `complemento` para compatibilidade.

Exemplo de mensagem enviada para cartão:

```text
🛒 *NOVO PEDIDO – SITE*
🧾 *Pedido:* PED-021226-1432-K7M

📦 *Itens:*
• 1x Gás P13

👤 *Nome:* Maria Souza
🏠 *Endereço:* Rua RB 02-A, nº 113, Qd 19 Lt 14, Casa 1 – Setor Recanto do Bosque, Goiânia - GO
📌 *Referência:* portão azul
📍 *Localização:* https://maps.google.com/?q=-16.6037871,-49.3172511

💳 *Pagamento:* Cartão de crédito (levar maquininha)

📝 *Obs.:* entregar após 14h

_Pedido enviado pelo site da Gás Modelo_
```

Mensagens de pagamento:

```text
💳 *Pagamento:* Cartão de crédito (levar maquininha)
💳 *Pagamento:* Cartão de débito (levar maquininha)
💵 *Pagamento:* Dinheiro – troco para R$ 150,00
💵 *Pagamento:* Dinheiro – não precisa de troco
⚡ *Pagamento:* Pix (CNPJ 21.797.876/0001-80) – cliente enviará o comprovante
```

Gás do Povo com entrega:

```text
🛒 *NOVO PEDIDO – SITE*
🔥 *GÁS DO POVO*

🧾 *Pedido:* PED-021226-1432-K7M

📦 *Itens:*
• 1x Gás P13 (recarga pelo benefício)
• 1x Gás P20

👤 *Nome:* Maria Souza
🆔 *CPF:* 000.000.000-00

🚚 *Recebimento:* Entrega
🏠 *Endereço:* Rua RB 02-A, Qd 19 Lt 14, Casa 1 – Setor Recanto do Bosque, Goiânia - GO
📍 *Localização:* https://maps.google.com/?q=-16.6037871,-49.3172511

💵 *Demais itens:* Dinheiro – troco para R$ 200,00
🚚 *Taxa de entrega:* R$ 20,00 – junto com os demais itens

⏳ Aguardando envio do código do benefício para o cliente.
_Pedido enviado pelo site da Gás Modelo_
```

Gás do Povo com retirada:

```text
🛒 *NOVO PEDIDO – SITE*
🔥 *GÁS DO POVO*

🧾 *Pedido:* PED-021226-1432-K7M

📦 *Itens:*
• 1x Gás P13 (recarga pelo benefício)

👤 *Nome:* Maria Souza
🆔 *CPF:* 000.000.000-00

🏪 *Recebimento:* Retirar na revenda – cliente levará o botijão vazio

⏳ Aguardando envio do código do benefício para o cliente.
_Pedido enviado pelo site da Gás Modelo_
```

Dimensões ideais: logo SVG com área visual próxima de 420×144; imagem hero PNG/WebP/SVG até 900×900; fachada 1200×800; fotos de produto quadradas, até 600×600; Open Graph 1200×630; favicon 32×32 e ícone Apple 180×180. Prefira WebP para fotos mantendo PNG como alternativa. As fotos atuais de produtos não exibem logotipos de distribuidora.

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
