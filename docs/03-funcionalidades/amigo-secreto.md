# Amigo secreto

O professor acessa **Amigo secreto** no menu, escolhe pelo menos dois alunos ativos no seletor e confirma o sorteio. A conta do professor entra automaticamente. Cada participante tira uma pessoa diferente, e cada pessoa é tirada uma única vez.

O sorteio nasce como **rascunho**. A tela mostra um código individual de quatro dígitos para cada aluno; o professor entrega esses códigos manualmente. Ao clicar em **Publicar resultado**, os alunos podem abrir **Amigo secreto** no próprio menu e consultar somente o seu par, usando a própria conta e o código recebido. Há limite de tentativas de código.

Para conferir todos os pares, inclusive quem tirou o professor, o professor informa a senha administrativa do sistema (`ADMIN_ACTION_PASSWORD`). **Refazer o sorteio** aceita uma nova seleção de alunos, substitui os pares, gera novos códigos e volta ao estado de rascunho. A publicação anterior deixa de estar disponível aos alunos.

A migration `20261207120000_secret_santa` cria as tabelas persistentes e os eventos de auditoria.
