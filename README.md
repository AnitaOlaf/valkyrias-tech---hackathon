# VIVA+

App para mulheres idosas encontrarem companhia e lugares para atividades. A escolha funciona como no Tinder, mas com lugares em vez de pessoas.

🎨 **Figma:** [VIVA+ – Fluxo do app](https://www.figma.com/design/a9MIIjqxGZFJXmplZeAnP5/VIVA-?node-id=107-2)

## Como navegar no Figma

Todo o app está na página **VIVA+ – Fluxo do app**. Use o painel **Pages**, à esquerda, para abri-la. As páginas *Cover* e *Doctor App* não fazem parte do fluxo.

As telas estão numeradas na ordem do fluxo (`00`, `01`, `02`…). Letras e subnúmeros indicam variações da mesma tela:

- `02b`, `02c`: etapas seguintes da mesma tela
- `10.2`, `10.3`: cartões seguintes do swipe
- `(curtiu…)` / `(pulou…)`: o resultado de cada escolha
- `i`, `f`, `w`: quadros de animação (início, confete, florzinha)

Cada linha do canvas é uma seção, com um título acima:

| Seção | Telas |
|---|---|
| **1 · Abertura e cadastro** | `00` a `09`: abertura, termos, RG e reconhecimento facial, perguntas do perfil, contato de confiança e gostos |
| **Estados de seleção do cadastro** | Variações de `05` (cor ou raça) e de `08` (swipe dos gostos) |
| **2 · Descobrir lugares (swipe)** | `10`: cartões de lugares, curtir/pular e transição de match |
| **3 · Match, conversa e encontro** | `11` a `15`: "O santo bateu!", conversa com a Ana, transporte, localização e avaliação |
| **Painéis de Ajuda** | Overlays do botão de ajuda, antes e depois de cadastrar o contato |
| **Caminhos alternativos** | Login por SMS (`01L`), detalhes de deficiência e comorbidade (`03b`, `04b`) e overlay de acessibilidade |

Acima das telas ficam os **Componentes** (ícones, botões, botão de ajuda) e os **Componentes interativos**.

## Dicas

- **Ver o protótipo:** clique em ▶ **Present** (canto superior direito) para navegar pelo app como usuária.
- **Ir direto a uma tela:** escolha o frame no painel **Layers** ou use `Ctrl/Cmd + F` e digite o nome (ex.: `11 · O santo bateu`).
- **Ver tudo:** `Shift + 1` enquadra o canvas inteiro; `Shift + 2` dá zoom na seleção.
- **Comentar:** aperte `C` e clique na tela para deixar um comentário.
