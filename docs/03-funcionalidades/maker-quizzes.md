# Maker Quizzes

Implementação na branch `codex/maker-quizzes`.

## Fluxo

- O professor cria um rascunho vinculado a uma aula, adiciona questões manualmente, importa `.xlsx` pelo modelo em `public/maker-quizzes/modelo-maker-quizzes.xlsx` ou executa `scripts/maker-quiz-create.ts` com JSON validado. A publicação bloqueia a edição e gera código de seis dígitos.
- O aluno entra pela área autenticada em `/aluno/maker-quizzes`. O bootstrap vincula o aluno a um passe de quiz em cookie HTTP-only por oito horas. A rota `/maker-quizz/<uuid>` não está no proxy da área do aluno; as APIs verificam o passe próprio.
- A segunda pessoa da dupla informa código de acesso, nickname e personagem. Precisa estar marcada como presente na aula do quiz. O professor aprova ou rejeita a dupla na sala de espera.
- Perguntas têm quatro alternativas ou verdadeiro/falso, tema, Pts base, Pts de velocidade e até 40 segundos. A resposta é registrada com horário do servidor. O foco no professor congela o tempo. No modo eliminatório sai uma equipe por rodada: a última a responder, com ausência de resposta por último.
- No encerramento, cada integrante recebe `floor(Pts da equipe / 90)` XP, com chave de idempotência. O resumo permanece no histórico do professor e os quizzes concluídos aparecem para o aluno como conquistas.

## Apresentação da partida

- A sala de espera mostra o código em destaque e organiza participantes em blocos animados, incluindo aprovação de duplas.
- Ao iniciar e antes de cada pergunta, o servidor agenda quatro segundos de preparação. As telas exibem uma contagem regressiva; respostas anteriores ao início são rejeitadas.
- A tela do professor reúne pergunta, tempo, alternativas e participantes que já responderam. A tela do aluno ocupa o espaço com botões grandes e coloridos, e troca para confirmação após o envio.
- O encerramento da questão abre a revelação e um feedback visual exclusivo para cada aluno. O professor então abre uma tela dedicada ao top 5; somente depois avança para a próxima pergunta ou pódio.
- Animações respeitam `prefers-reduced-motion`. Sons podem ser ativados ou silenciados na barra superior.

## Tempo real

WebSocket e Redis Pub/Sub sinalizam mudanças para atualizar as telas; uma busca periódica cobre desconexões do socket. O servidor decide prazo e pontuação. Ainda é necessário medir a latência com dispositivos e rede reais da escola antes de usar o modo competitivo em produção.

## Implantação e limites

Aplicar a migration `20261123230000_maker_quizzes` no ambiente desejado antes de abrir o recurso. Não foi aplicada nesta branch. A importação `.xlsx` lê a primeira planilha; valide a prévia e os dados antes de publicar. Sons são opt-in na arena. O passe do quiz expira após oito horas, independentemente da sessão comum de 30 minutos. Um novo acesso deve começar pela área do aluno.
