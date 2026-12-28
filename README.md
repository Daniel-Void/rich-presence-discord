# Rich Presence do Discord

Com este projeto, você coloca no seu perfil do Discord uma atividade com o seu texto, as suas imagens e os seus botões. Eu deixei tudo pronto: você cria um app no site do Discord, preenche um arquivo e roda.

![Desenho do cartão de atividade, mostrando onde aparece cada campo do config.js](docs/onde-aparece.svg)

*Este é um desenho pra você se localizar. O visual do cartão muda um pouco conforme a versão do Discord.*

## Antes de começar

- **Não uso token nem senha.** O programa fala com o Discord que já está aberto no seu computador. Se algum programa de Rich Presence pedir o seu token, não cole: quem tem o token entra na sua conta.
- **Funciona enquanto o Discord e o programa estiverem abertos.** Fechou um dos dois, a atividade some. Não dá pra deixar 24 horas num servidor.
- **Precisa ser o Discord de computador.** Com o Discord só no navegador ou no celular, não funciona.

## Passo 1: baixe o que precisa

1. Instale o [Node.js](https://nodejs.org), na versão marcada como **LTS**. É ele que roda o programa.
2. Aqui no GitHub, clique em **Code** e depois em **Download ZIP**.
3. Extraia o ZIP numa pasta sua.

Você não precisa instalar mais nada, porque eu não usei nenhuma biblioteca de fora.

Se você usa Git, pode clonar:

```bash
git clone https://github.com/Daniel-Void/rich-presence-discord.git
```

## Passo 2: crie o seu app no Discord

O app é só um cadastro. Ele serve pra dar nome à atividade e guardar as imagens.

1. Entre no [Discord Developer Portal](https://discord.com/developers/applications) com a sua conta.
2. Crie um app novo. **O nome que você der é o título que aparece no perfil**, então escolha com calma.
3. Na página **General Information**, copie o **Application ID**.

Esse ID é público, então não tem problema alguém ver. O que você nunca deve mostrar são o token do bot e o client secret, e aqui você não usa nenhum dos dois.

## Passo 3: suba as imagens (opcional)

1. No seu app, abra **Rich Presence** e depois **Art Assets**.
2. Envie as imagens. O Discord recomenda 1024 x 1024.
3. Dê um nome simples pra cada uma, em minúsculas, sem espaço e sem acento, como `logo`. É esse nome que vai no `config.js`.

Uma imagem nova pode demorar um pouco pra aparecer. Se preferir, em vez do nome, use um link `https://` direto pra imagem. Pelo link, o Discord também aceita GIF.

## Passo 4: preencha o `config.js`

Abra o `config.js` no Bloco de Notas ou no seu editor. É o único arquivo que você precisa mexer, e eu expliquei cada campo dentro dele.

O mínimo é trocar `COLE_SEU_ID_AQUI` pelo seu Application ID, mantendo as aspas:

```js
idDaAplicacao: '123456789012345678',
linha1: 'Montando meu setup',
linha2: 'Volto já',
```

| Campo | O que faz |
| --- | --- |
| `idDaAplicacao` | Diz qual é o seu app. É o único obrigatório. |
| `tipo` | `'jogando'`, `'ouvindo'`, `'assistindo'` ou `'competindo'`. |
| `linha1` e `linha2` | Os textos, de 2 a 128 caracteres. |
| `imagemGrande` e `imagemPequena` | O nome da imagem e a legenda que aparece ao passar o mouse. |
| `mostrarTempo` | `true` mostra há quanto tempo o programa está aberto. |
| `grupo` | Mostra algo como "1 de 4". Use `null` pra esconder. |
| `botoes` | Até 2 botões, com texto de até 32 caracteres e um link. |

Quer ver um exemplo todo preenchido? A minha configuração está em [`exemplos/aether.js`](exemplos/aether.js).

## Passo 5: rode

Abra o Discord no computador e depois:

- **No Windows:** dê dois cliques em `iniciar.bat`.
- **No Mac, no Linux ou pelo terminal:** entre na pasta do projeto e rode:

```bash
node index.js
```

Quando der certo, aparece assim:

```text
Pronto! A atividade está no perfil de seu-usuario.
Deixe esta janela aberta. Pra parar, aperte Ctrl + C.
```

Mudou o `config.js`? Pare o programa e rode de novo.

## Se não funcionar

**"Não achei o Discord aberto neste computador"**

Abra o Discord de computador. O programa tenta de novo sozinho a cada 15 segundos. No Windows, se o Discord estiver aberto como administrador, abra os dois do mesmo jeito.

**"O Discord não aceitou"**

Quase sempre é o ID errado. Copie de novo o **Application ID** do passo 2.

**"Tem algo fora do lugar no config.js"**

Olhe a linha que a mensagem indica e a de cima. Costuma ser uma vírgula ou uma aspa faltando.

**Apareceu "Pronto!", mas não vejo nada no perfil**

No Discord, clique na engrenagem ao lado do seu nome, abra **Compartilhamento de atividades** e ligue a opção de compartilhar a sua atividade. Se some só num servidor, clique com o botão direito no nome dele, abra a configuração de privacidade e veja o status de atividade.

**Não vejo os meus botões**

É assim mesmo: o Discord só mostra os botões pras outras pessoas. Peça pra alguém olhar o seu perfil.

**A imagem não aparece**

Confira se o nome no `config.js` está igual ao do **Art Assets**. Se você acabou de enviar, espere um pouco e rode de novo.

## Como funciona por dentro

Pra quem quiser estudar ou mudar o código:

- [`index.js`](index.js): abre o programa, mostra as mensagens e tenta de novo quando o Discord fecha.
- [`atividade.js`](atividade.js): confere o `config.js` e monta a atividade.
- [`conexao.js`](conexao.js): conversa com o Discord pela conexão local dele, com o comando `SET_ACTIVITY`.
- [`testes/`](testes): usa um Discord de mentira pra testar tudo sem abrir o verdadeiro. Rode com `npm test`.

A parte do Discord segue a [documentação oficial de RPC](https://docs.discord.com/developers/topics/rpc).

## Quer ajudar?

Achou um erro ou teve uma ideia? Abra uma [issue](https://github.com/Daniel-Void/rich-presence-discord/issues) contando o que aconteceu, ou mande um pull request. Antes de enviar, rode `npm test`.

## Licença

[MIT](LICENSE). Pode usar, mudar e distribuir, só mantenha o aviso da licença.

Este projeto não é oficial do Discord nem tem ligação com a empresa.
