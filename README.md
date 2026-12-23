# FP Street — Your Style Is Here

Loja estática em HTML, CSS e JavaScript com navegação por hash e atendimento pelo WhatsApp oficial. Abra `index.html` no navegador. Não é necessário instalar dependências ou executar um servidor.

## Jornada de compra

- Compra direta de uma peça ou adição à sacola, com confirmação visual e contador animado.
- Seletores de tamanho e variação alimentados pelo catálogo, validação de seleções obrigatórias e disponibilidade, quantidade de 1 a 99 conforme estoque cadastrado.
- A sacola distingue produto, variação e tamanho, combina apenas seleções idênticas e persiste localmente. O formato anterior de sacola é migrado automaticamente. Alterações comerciais registradas são revistas ao reabrir a sacola e antes de encaminhar.
- Preços e subtotais são calculados em centavos inteiros. Se algum preço estiver pendente, o subtotal do pedido fica a confirmar.
- O botão de finalizar e a compra direta geram uma mensagem organizada com os dados disponíveis e abrem o WhatsApp oficial, +55 19 99913-7915. O visitante confirma o envio no aplicativo. O conteúdo da sacola é preservado.
- Atendimento geral e dúvidas específicas de produtos usam mensagens distintas. A barra mobile oferece subtotal, compra rápida e sacola, e acompanha as seleções da página.

## Configuração comercial

- `commerce.js` concentra o número oficial, as regras de seleção, a persistência validada, os cálculos em centavos e a montagem dos links e mensagens.
- `catalog.js` concentra os seis produtos. `priceCents` e `previousPriceCents` recebem inteiros em centavos ou `null`. Os campos `stock` e `availability` representam estoque conhecido ou pendente.
- `sizes` aceita textos, numerações ou objetos como `{ id: 'M', label: 'M', stock: 3 }`. `variants` pode conter objetos com `id`, `label`, `color`, `priceCents`, `previousPriceCents`, `images`, `stock`, `available` e `sizes`. Esses formatos descrevem a configuração e não correspondem a inventário confirmado.
- `app.js` mantém navegação, catálogo, pesquisa e favoritos. `commerce-ui.js` fornece os painéis, seletores e interações de compra. `commerce.css` complementa o design e a responsividade.
- Os preços, tamanhos e variações comerciais dos produtos enviados continuam pendentes. A cor visível nas fotografias é informada como característica da peça. A escolha é exigida somente quando há opções reais cadastradas.
- Disponibilidade, pagamento, entrega e retirada serão confirmados pela equipe no WhatsApp. O site não processa pagamentos nem reserva estoque. A identificação tipográfica do cabeçalho é provisória até o envio de uma logo oficial separada.
- A página contém a diretiva `noindex,nofollow` durante a etapa de preparação comercial.

## Motion e identidade visual preservados

- Banner original em proporção integral, cabeçalho escuro integrado, iluminação em camadas, parallax e entrada coordenada da home.
- Electric Blue Flow com SVG, partículas, revelações escalonadas, spotlight das bordas, vitrine editorial e transições dos painéis.
- Controle de pausa dos efeitos contínuos no rodapé e respeito à preferência de movimento reduzido, com pausa fora da viewport ou quando a aba está oculta.

## Testes desta etapa

- Validação do modelo comercial e execução no Microsoft Edge (Chromium) em 320, 360, 375, 390, 414, 768, 1024, 1440 e 1920 px. Página de detalhe e sacola sem rolagem horizontal detectada; barra de compra presente apenas em telas mobile.
- Compra direta e pedido com várias peças, incluindo nome, quantidade, cor, preços pendentes, acentos e quebras de linha. Links do número oficial e abertura explícita validados em desktop e com toque em mobile, sem envio de mensagens de teste.
- Adição de categorias distintas, alteração da quantidade, subtotal individual e geral, remoção, estado vazio, persistência após recarga e migração da sacola antiga. Retorno após abertura do WhatsApp com os itens preservados.
- Variações e tamanhos distintos, bloqueio de tamanho obrigatório ausente, opções indisponíveis, limites de estoque e cálculo de valores verificados com dados de teste temporários em um navegador isolado. Nenhum preço ou variação comercial de teste foi inserido no catálogo final.
- Pesquisa, favoritos, categoria, menu, visualização rápida, retorno de foco após Escape e animação ambiental verificados. Sem exceções JavaScript registradas no ensaio final.

## Limitações reais

O fluxo encaminha solicitações para atendimento comercial; confirmação, pagamento e entrega ocorrem com a loja. As imagens originais têm uma única vista por produto e os dados comerciais aguardam cadastro. Os testes desta etapa foram executados em Chromium no ambiente local; validação em outros motores e confirmação do atendimento no WhatsApp dependem de ambientes e dados externos.

## Revisão mobile Android/iPhone

- `mobile.css` consolida os ajustes de leitura, áreas seguras de notch e gestos, cabeçalho, controles de toque, catálogo, detalhes, barra fixa, busca, filtros e sacola. Em paisagem, a sacola organiza itens e finalização lado a lado.
- Os painéis acompanham `visualViewport`, mantêm o conteúdo utilizável quando a altura da tela diminui e restauram a posição de rolagem ao fechar. A busca utiliza campo de 16 px e prioriza os resultados enquanto há uma consulta digitada.
- O banner original em PNG foi preservado. O celular recebe imagens JPEG responsivas de 800, 1200 e 1600 px, selecionadas conforme largura e densidade. A versão de 1200 px usada no ensaio de 390 px/DPR 3 tem 311.233 bytes (redução aproximada de 89% em relação aos 2.758.724 bytes do PNG original).
- Validação local em Edge/Chromium com perfis mobile em 320 × 568, 360 × 800, 375 × 667, 390 × 844, 412 × 915, 430 × 932 e 440 × 956 px, densidades de tela de 2 a 3 e simulação de áreas seguras. Paisagem validada em 932 × 430 e 956 × 440 px.
- Testado o redimensionamento do painel de pesquisa para viewport de 490 px, restauração da rolagem, controles de toque, busca, filtros, remoção de filtros, menu, zoom, compra, sacola e links WhatsApp. Os ensaios finais não registraram exceções JavaScript ou transbordamento horizontal dos elementos de layout verificados.
- A simulação utiliza Chromium, inclusive nos perfis iPhone. A validação em Safari/WebKit nativo e em aparelhos físicos Android/iPhone permanece pendente.
