# PROMPT PARA O CODEX — Formulário de Pedido antes do WhatsApp

> Execute todo este arquivo do início ao fim. Ele consolida e **substitui** todas as instruções anteriores sobre formulário de pedido, pagamento e Gás do Povo.

---

## 0. Situação atual e objetivo

Hoje, ao clicar em "Pedir pelo WhatsApp", o site abre o WhatsApp direto. **Isso deve mudar.**

**Todos** os botões de WhatsApp do site passam a abrir primeiro um **modal de pedido**. Só depois que o cliente preencher é que o site monta a mensagem e abre o WhatsApp no número cadastrado em `config.js` (`empresa.whatsapp`, hoje o comercial da AIJ Sistem, `5562993966886`).

Não deixe nenhum botão de WhatsApp indo direto. Isso vale para:
- o botão "WhatsApp" do header;
- os botões da gaveta do menu mobile;
- os dois botões do hero ("Pedir pelo WhatsApp");
- os 5 cards de produto (P5, P13, P20, P45 e Água);
- o botão da seção "Sobre";
- o botão "WhatsApp" da seção Contato;
- o botão flutuante (`.wa-float`).

Comportamento por origem do clique:
- **Card de produto:** o modal abre com aquele produto já selecionado.
- **Qualquer outro botão:** o modal abre com o **P13** pré-selecionado e o cliente pode trocar na lista.

Use um único componente de modal e um único listener (por exemplo, `data-pedido` em cada botão, com `data-produto="p13"` nos cards). Nada de código duplicado por botão.

Mantenha um link discreto no rodapé do modal: "Só quero tirar uma dúvida →", que abre o WhatsApp direto com a mensagem padrão do config, para quem não vai fazer pedido.

---

## 1. Visual e acessibilidade do modal

- Identidade do site: fundo branco, cantos de 20px, título "Fazer pedido", botão principal verde do WhatsApp com o ícone padrão (`.ico-sm`).
- **Desktop:** modal central com largura máxima de 520px e rolagem interna.
- **Mobile (<640px):** painel que sobe de baixo, ocupando cerca de 92% da altura, com cantos superiores arredondados e o botão "Enviar pedido" fixo no rodapé do painel.
- Fecha pelo X, pela tecla ESC ou clicando fora. Bloqueie a rolagem do body enquanto estiver aberto.
- Use `role="dialog"`, `aria-modal="true"` e `aria-labelledby`. Prenda o foco dentro do modal e, ao fechar, devolva o foco ao botão que o abriu.
- **Correção visual:** hoje aparece um anel vermelho em volta do botão depois do clique. Troque `:focus` por `:focus-visible` em todos os botões, para que o contorno só apareça na navegação por teclado.
- Animação de 200–300ms, respeitando `prefers-reduced-motion`.

---

## 2. Campos do pedido (nesta ordem)

1. **Produto** (select com os produtos do `config.js`) e **Quantidade** (botões − / +, mínimo 1).
2. **Nome** (obrigatório).
3. **Endereço de entrega:**
   - **CEP** (opcional): ao digitar 8 números, consulte `https://viacep.com.br/ws/{cep}/json/` e preencha rua, bairro e cidade. Se falhar, o cliente digita manualmente, sem mensagem de erro grave.
   - **Rua** (obrigatório), **Número / Quadra e Lote** (obrigatório), **Complemento** (opcional), **Bairro** (obrigatório), **Ponto de referência** (opcional).
   - Botão **"📍 Enviar minha localização (opcional)"**: use `navigator.geolocation.getCurrentPosition` com `{ enableHighAccuracy: true, timeout: 10000 }`.
     - Se der certo, mostre "Localização capturada ✓" e guarde `https://maps.google.com/?q=LAT,LNG`.
     - Se o cliente negar ou falhar, mostre "Não foi possível obter a localização. Seu endereço será usado." e siga normalmente.
4. **Forma de pagamento** (seção 3).
5. **Observações** (opcional, textarea).

**Placeholders** com o endereço de exemplo: "Ex.: Rua RB 02-A", "Ex.: Qd 19 Lt 14", "Ex.: Casa 1", "Ex.: Setor Recanto do Bosque", "Ex.: 74474-308".

---

## 3. Forma de pagamento (botões grandes, escolha única, sempre visíveis)

**💳 Cartão (crédito ou débito) · 💵 Dinheiro · ⚡ Pix · 🔥 Gás do Povo**

### 💳 Cartão
- Ao clicar, aparecem as pílulas obrigatórias **Crédito | Débito**.
- Texto auxiliar: "O entregador leva a maquininha."

### 💵 Dinheiro
- Ao clicar, aparece **"Precisa de troco?"** com os botões **Sim | Não** (obrigatório).
- **Sim:** mostra o campo "Troco para quanto?" (obrigatório, máscara R$, valor maior que zero).
- **Não:** segue normalmente.

### ⚡ Pix
- Box com os dados vindos do config:
  - Chave Pix (CNPJ): **21.797.876/0001-80**
  - Favorecido: **AIJ SISTEM LTDA**
  - Botão **"Copiar chave"** (`navigator.clipboard`, copiando só os números `21797876000180`; se falhar, selecione o texto). Ao copiar, mostre "Chave copiada ✓".
  - Texto: "Após o pagamento, envie o comprovante nesta conversa do WhatsApp."

### 🔥 Gás do Povo
- **Válido só para o P13.**
  - Se o cliente escolher Gás do Povo, troque o produto automaticamente para o P13, fixe a quantidade em 1 e bloqueie a troca de produto, com a dica "Gás do Povo vale apenas para o botijão P13".
  - Se o cliente trocar o produto depois, a opção Gás do Povo é desmarcada.
- Box informativo: "No Gás do Povo a recarga do P13 é gratuita para beneficiários. O programa não cobre o casco nem a taxa de entrega. Tenha o botijão vazio para a troca."
- **CPF** (obrigatório): máscara 000.000.000-00 e validação dos dígitos verificadores. CPF inválido bloqueia o envio.
- **"Como você quer receber?"** (obrigatório): **Entrega (+ R$ 20,00) | Retirar na revenda**
  - **Entrega:**
    - destaque "Taxa de entrega: R$ 20,00 (paga à parte)";
    - abaixo, "Como vai pagar a taxa de entrega?", com Pix | Dinheiro | Cartão, reaproveitando as mesmas sub-regras (troco, chave, crédito ou débito) sem duplicar código.
  - **Retirar na revenda:**
    - esconda os campos de endereço e deixe de exigi-los;
    - mostre o endereço da revenda (do config) com o link "Como chegar".
- **Não peça o código do benefício.** O código só é gerado quando a revenda faz a solicitação na maquininha.
- Ao clicar em "Enviar pedido" com Gás do Povo, mostre antes uma tela de confirmação dentro do modal:
  > ✅ **Pedido enviado!** Aguarde enquanto o código do Gás do Povo é enviado para você por SMS ou WhatsApp. Quando receber, informe o código ao atendente nesta conversa.

  Inclua o botão "Abrir WhatsApp" e abra automaticamente após 2 segundos.

---

## 4. Validação e envio

- Endereço obrigatório em todo pedido com entrega. A única exceção é Gás do Povo com retirada.
- Campos obrigatórios vazios ficam com borda vermelha e mensagem curta. Role até o primeiro erro e não abra o WhatsApp até corrigir.
- Monte a mensagem omitindo linhas vazias, codifique com `encodeURIComponent` e abra `https://wa.me/{empresa.whatsapp}?text=...` em nova aba (`noopener`).
- Dispare `dataLayer.push({ event: "pedido_whatsapp", produto, pagamento })` no envio.

---

## 5. Formato das mensagens

**Cartão:**
```
🛒 *NOVO PEDIDO – SITE*
*Produto:* 1x Gás P13
*Nome:* Maria Souza
*Endereço:* Rua RB 02-A, Qd 19 Lt 14, Casa 1 – Setor Recanto do Bosque, Goiânia - GO, 74474-308
*Referência:* portão azul
📍 *Localização:* https://maps.google.com/?q=-16.6037871,-49.3172511
*Pagamento:* Cartão de crédito (levar maquininha)
*Obs.:* entregar após 14h
```

**Dinheiro:** `*Pagamento:* Dinheiro – troco para R$ 150,00` ou `*Pagamento:* Dinheiro – não precisa de troco`

**Pix:** `*Pagamento:* Pix (CNPJ 21.797.876/0001-80) – cliente enviará o comprovante`

**Gás do Povo com entrega:**
```
🛒 *NOVO PEDIDO – SITE*
🔥 *GÁS DO POVO*
*Produto:* 1x Gás P13 (recarga pelo benefício)
*Nome:* Maria Souza
*CPF:* 000.000.000-00
*Recebimento:* Entrega
*Endereço:* Rua RB 02-A, Qd 19 Lt 14, Casa 1 – Setor Recanto do Bosque, Goiânia - GO, 74474-308
📍 *Localização:* https://maps.google.com/?q=-16.6037871,-49.3172511
*Taxa de entrega:* R$ 20,00 – pagamento em Pix
⏳ Aguardando envio do código do benefício para o cliente.
```

**Gás do Povo com retirada:**
```
🛒 *NOVO PEDIDO – SITE*
🔥 *GÁS DO POVO*
*Produto:* 1x Gás P13 (recarga pelo benefício)
*Nome:* Maria Souza
*CPF:* 000.000.000-00
*Recebimento:* Retirar na revenda (cliente levará o botijão vazio)
⏳ Aguardando envio do código do benefício para o cliente.
```

---

## 6. Privacidade e comodidade

- Salve **nome e endereço** no `localStorage` (dentro de try/catch) para preencher no próximo pedido, com o link "Usar outro endereço" para limpar.
- **Nunca** salve CPF nem localização no `localStorage`, e **nunca** envie o CPF ao dataLayer ou ao analytics. O CPF só vai na mensagem do WhatsApp.

---

## 7. config.js

Adicione:

```js
pedido: {
  produtoPadrao: "p13",
  pedirLocalizacao: true,
  usarViaCep: true,
  pagamento: {
    cartao:    { ativo: true },
    dinheiro:  { ativo: true },
    pix:       { ativo: true, tipo: "CNPJ", chave: "21797876000180", chaveExibicao: "21.797.876/0001-80", favorecido: "AIJ SISTEM LTDA" },
    gasDoPovo: { ativo: true, produtoId: "p13", taxaEntrega: 20.00, permiteRetirada: true }
  }
}
```

Toda a lógica respeita esses campos. Por exemplo, `gasDoPovo.ativo: false` esconde a opção, e a taxa exibida vem de `taxaEntrega`.

---

## 8. Teste, documentação e publicação

1. Confirme com uma busca que **nenhum** `href="https://wa.me/` dispara sem passar pelo modal, exceto o link "Só quero tirar uma dúvida". Liste os botões testados.
2. Teste os caminhos completos em 375px e 1440px:
   - Cartão crédito
   - Cartão débito
   - Dinheiro com troco
   - Dinheiro sem troco
   - Pix (com cópia da chave)
   - Gás do Povo com entrega
   - Gás do Povo com retirada
   - CPF inválido
   - Localização negada
3. Pesquise pelo nome do bairro proibido e confirme que o resultado é vazio (exceto em `docs/PROMPT_ORIGINAL.md`).
4. Atualize o README e o `docs/PERSONALIZACAO.md`, explicando como trocar o WhatsApp, a chave Pix e a taxa do Gás do Povo por cliente, com as mensagens de exemplo acima.
5. Mova este arquivo para `docs/PROMPT_FORMULARIO_PEDIDO.md`.
6. Faça o commit e o push:
   ```bash
   git add .
   git commit -m "feat: formulário de pedido em todos os botões de WhatsApp (pagamentos e Gás do Povo)"
   git push
   ```
7. Confirme o deploy do GitHub Pages (`gh api repos/JohnathanLT/site-modelo-revenda-gas/pages/builds/latest`) e me mostre o status e o link.

