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

## Formulário de pedido pelo WhatsApp

Os botões de pedido abrem o modal: header, gaveta mobile, hero, cards, seção Sobre, Contato e botão flutuante. O mini carrinho mostra todos os produtos configurados. Abrir por card soma uma unidade daquele produto sem limpar os itens já escolhidos; os demais botões adicionam `produtoPadrao` apenas se o carrinho estiver vazio. Fechar o modal conserva os itens enquanto a página permanecer aberta. O link “Só quero tirar uma dúvida” abre uma conversa direta.

Personalize no `assets/js/config.js`:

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

Troque `empresa.whatsapp` para o número comercial desejado, sempre com código do país e DDD, sem `+`, espaços ou pontuação. `produtoPadrao` escolhe o produto inicial dos botões que não vieram de um card; cada card informa seu próprio produto. O endereço modelo da revenda AIJ Sistem é **Rua Samir Helou - Setor Alto do Vale, Goiânia - GO, 74594-099**; use `empresa.bairro`, `empresa.endereco` e `empresa.postalCode` para atualizar todos os pontos visíveis e o JSON-LD.

Os links são centralizados na função `waLink()` em `assets/js/main.js` e usam o formato `https://api.whatsapp.com/send?phone={numero}&text={encodeURIComponent(mensagem)}`. A mensagem deve ser codificada uma única vez. O link estático “Só quero tirar uma dúvida” em `index.html` usa a mesma rota como fallback quando o JavaScript não carregar.

Os meios de pagamento aparecem quando seu objeto tem `ativo: true`; defina `ativo: false` para ocultar uma opção. Para usar outro Pix, atualize `tipo`, `chave` (somente números), `chaveExibicao` (formatação mostrada ao cliente) e `favorecido`. O botão de cópia usa apenas os dígitos de `chave`. Para o Gás do Povo, `produtoId` define o produto elegível, `taxaEntrega` define a taxa exibida e enviada na mensagem, e `permiteRetirada` controla a opção de retirada. Defina `ativo: false` para remover essa opção para o cliente.

O convite flutuante surge depois que a seção de produtos entra na tela, desaparece ao abrir o modal e quando Contato ou o rodapé estão visíveis; fechar no X o oculta pelo restante da sessão. Configure `ctaFlutuante.ativo`, `titulo`, `texto` (use `{{cidade}}`) e `botao` em `assets/js/config.js`.

O mini carrinho lista os produtos pela ordem de `produtos`, com quantidade de 0 a `pedido.maxPorItem` (10 por padrão). O envio exige pelo menos uma unidade. Selos no header, botão flutuante e cards mostram o total ou a quantidade correspondente. As mensagens agrupam os itens em uma lista na ordem do catálogo. No Gás do Povo, o produto em `pedido.pagamento.gasDoPovo.produtoId` (por padrão P13) tem uma unidade pelo benefício; qualquer unidade adicional ou produto diferente exige a forma de pagamento dos demais itens. Na entrega, a taxa pode ser paga junto com esses itens ou à parte. A taxa à parte aceita Pix, Dinheiro ou Cartão e reutiliza as regras de escolha de troco e bandeira.

As formas comuns são Cartão (com Crédito/Débito), Dinheiro (com Sim/Não para troco), Pix e Gás do Povo. A chave Pix exibida e copiada vem do config e não fica escrita no HTML. `pedirLocalizacao` controla o botão de localização; `usarViaCep` liga ou desliga a busca do CEP. Quando ViaCEP falhar, o endereço pode ser preenchido manualmente. O `dataLayer` recebe `{event: "pedido_whatsapp", pedido, itens: [{id, qtd}], total_itens, pagamento}`. O histórico guarda somente número, data/hora, lista de itens e pagamento, sem CPF, endereço ou localização.

Exemplo de mensagem com vários produtos:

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

O endereço usa os campos **Número (opcional)** e **Quadra, Lote e Complemento**; é necessário preencher ao menos um dos dois. Se ambos ficarem vazios, a validação mostra “Informe o número ou a quadra e o lote.” abaixo do campo Quadra, Lote e Complemento. O `localStorage` salva os valores nas chaves `numero` e `quadraLoteComplemento` (e aceita o antigo nome `complemento` ao restaurar endereços já salvos). O navegador também pode lembrar nome e restante do endereço, dentro de tratamento de erro. “Usar outro endereço” remove os dados salvos. A localização e o CPF do Gás do Povo nunca são armazenados; o CPF só é incluído na mensagem do WhatsApp e não é enviado ao `dataLayer`. Campos obrigatórios, incluindo o dígito verificador do CPF, são validados antes de abrir o WhatsApp. No Gás do Povo, o código do benefício não é pedido no formulário: a revenda solicita o código na maquininha e a tela de confirmação orienta o cliente a aguardá-lo por SMS ou WhatsApp. Essa tela aparece somente nesse pagamento; o WhatsApp abre sincronamente no clique de envio, e o link real “Abrir WhatsApp novamente” fica disponível caso o navegador bloqueie a nova aba. Cartão, Dinheiro e Pix abrem o WhatsApp diretamente e mostram por cinco segundos o número do pedido no aviso de abertura.

Cada pedido recebe no envio um código no formato **PED-DDMMAA-HHMM-XXX**, com data/hora local do aparelho e três caracteres de `ABCDEFGHJKMNPQRSTUVWXYZ23456789`, gerados com `crypto.getRandomValues`. Exemplo: `PED-021226-1432-K7M`. O código aparece em todas as mensagens, abaixo do título (e abaixo de “🔥 GÁS DO POVO” nessa modalidade), na confirmação do Gás do Povo ou no aviso dos demais pagamentos. O link “Meus últimos pedidos” mostra os cinco pedidos recentes do aparelho; o histórico contém apenas número, data/hora, produto, quantidade e pagamento. Não armazene CPF, endereço completo ou localização nesse histórico.

Mensagem de exemplo para cartão:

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

Linhas de pagamento:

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
