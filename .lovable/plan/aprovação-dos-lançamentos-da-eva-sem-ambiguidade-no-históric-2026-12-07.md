# Aprovação dos lançamentos da EVA sem ambiguidade no histórico

## Diagnóstico confirmado

- A imagem mostra **Análises EVA → Histórico**, uma linha do tempo que registra o evento “Criado”; essa etiqueta não significa que o lançamento continua pendente.
- Todos os lançamentos pessoais visíveis na foto, incluindo Bebida Gelada, Supermercado, Lâmpada anti-inseto, Lanche da tarde e as quatro parcelas de Calça pra trabalhar, já foram **aprovados em 11/11/2026** e estão vinculados a lançamentos financeiros.
- A Sabrina tem agora **13 lançamentos pessoais realmente pendentes**, recebidos entre 03/12 e 06/12, incluindo uma série de cinco parcelas. Nenhum dado será aprovado ou alterado automaticamente.

## Orientação imediata para a usuária

1. Manter **Pessoal** selecionado.
2. Abrir **Análises EVA → WhatsApp**, e não **Histórico**.
3. Conferir os dados e clicar em **Aprovar**; para uma série parcelada, usar **Aprovar Todas**.
4. Se precisar corrigir algo antes, clicar em **Editar**. O histórico continua servindo apenas para consulta.

## Melhoria para evitar a confusão

- Fazer o Histórico apresentar uma linha por lançamento, com seu estado atual: **Aguardando aprovação**, **Aprovado** ou **Rejeitado**, em vez de mostrar “Criado” como se fosse o estado atual.
- Nos itens ainda pendentes, adicionar **Revisar e aprovar**. O botão abrirá a aba correspondente (**WhatsApp** ou **Outros**) e destacará o lançamento ou a série para revisão; não aprovará diretamente pelo histórico.
- Manter intactos os fluxos atuais de aprovação, rejeição, edição, duplicatas e alertas de metas.

## Detalhes técnicos e validação

- Em `src/pages/AnalisesEva.tsx`: transformar as abas em componente controlado, consolidar os eventos por lançamento e reutilizar o destaque/navegação já existente, incluindo cartões de séries.
- Extrair a regra de estado atual para uma função pequena e testável, cobrindo pendente, aprovado e rejeitado, além do destino WhatsApp/Outros.
- Corrigir apenas o erro de tipagem já presente em `LiquidateModal.tsx` que impede a compilação, sem mudar sua regra de negócio.
- Rodar os testes relacionados, a checagem de tipos e conferir o preview. Não afirmar validação com a conta da Sabrina sem uma sessão autenticada disponível.
