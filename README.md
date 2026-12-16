# clientes

Mod para o Claude Code que abre um painel ao lado do chat com os projetos agrupados por cliente. Cada cliente aparece como um título colorido, com os projetos dele embaixo. As cores e a lista de clientes são editadas com o comando `/clientes` e ficam guardadas entre sessões.

## Instalar

Num terminal com o Claude Code, digite no prompt:

```
/plugin install clientes --marketplace jeffdev365/claude-mod-clientes
```

Responda `y` para adicionar o marketplace e escolha o escopo (usuário).

## Usar

- `/clientes`: abre o painel
- `/clientes add NOME cor`: novo cliente
- `/clientes cor NOME cor`: troca a cor (nome ou `#RRGGBB`)
- `/clientes projeto NOME | Projeto`: adiciona um projeto
- `/clientes tirar NOME | Projeto`: remove um projeto
- `/clientes remover NOME`: remove o cliente
- `/clientes reset`: volta à lista inicial

Cores: laranja, rosa, roxo, verde, azul, vermelho, amarelo, ciano, cinza.
