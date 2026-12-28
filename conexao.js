// Aqui fica a conversa com o Discord. Pra usar o projeto, você não precisa mexer neste arquivo.
//
// O Discord do computador deixa uma "porta" aberta só dentro do seu PC, chamada IPC.
// Eu bato nessa porta, digo qual é a aplicação e mando o texto que vai aparecer no perfil.
// Não tem token, senha nem login em nenhum momento.

const net = require('node:net');
const path = require('node:path');
const { EventEmitter } = require('node:events');
const { randomUUID } = require('node:crypto');

// Toda mensagem começa com um número que diz o tipo dela.
const TIPO = { APRESENTACAO: 0, MENSAGEM: 1, FIM: 2, PING: 3, PONG: 4 };

const ESPERA_RESPOSTA = 10_000;

// O Discord usa um endereço diferente em cada sistema, com um número de 0 a 9 no final.
function listarEnderecos(sistema = process.platform, ambiente = process.env) {
  const numeros = Array.from({ length: 10 }, (_, n) => n);

  if (sistema === 'win32') {
    return numeros.map((n) => `\\\\?\\pipe\\discord-ipc-${n}`);
  }

  const base = ambiente.XDG_RUNTIME_DIR || ambiente.TMPDIR || ambiente.TMP || ambiente.TEMP || '/tmp';
  const pastas = [base];

  // No Linux, o Discord instalado por Snap ou Flatpak guarda a porta em outra pasta.
  if (sistema === 'linux') {
    pastas.push(path.join(base, 'snap.discord'));
    pastas.push(path.join(base, 'app', 'com.discordapp.Discord'));
  }

  return pastas.flatMap((pasta) => numeros.map((n) => path.join(pasta, `discord-ipc-${n}`)));
}

// Formato de cada mensagem: tipo (4 bytes), tamanho (4 bytes) e o conteúdo em JSON.
function empacotar(tipo, dados) {
  const conteudo = Buffer.from(JSON.stringify(dados));
  const cabecalho = Buffer.alloc(8);
  cabecalho.writeUInt32LE(tipo, 0);
  cabecalho.writeUInt32LE(conteudo.length, 4);
  return Buffer.concat([cabecalho, conteudo]);
}

// As mensagens podem chegar cortadas ou grudadas. Aqui eu junto tudo e separo uma por uma.
function criarLeitor(aoReceber) {
  let guardado = Buffer.alloc(0);

  return (pedaco) => {
    guardado = Buffer.concat([guardado, pedaco]);

    while (guardado.length >= 8) {
      const tipo = guardado.readUInt32LE(0);
      const tamanho = guardado.readUInt32LE(4);
      if (guardado.length < 8 + tamanho) return;

      const conteudo = guardado.subarray(8, 8 + tamanho).toString();
      guardado = guardado.subarray(8 + tamanho);
      aoReceber(tipo, JSON.parse(conteudo));
    }
  };
}

function abrirPorta(endereco) {
  return new Promise((resolver, recusar) => {
    const porta = net.createConnection(endereco);
    porta.once('connect', () => {
      porta.removeListener('error', recusar);
      resolver(porta);
    });
    porta.once('error', recusar);
  });
}

class ConexaoDiscord extends EventEmitter {
  constructor(idDaAplicacao, enderecos = listarEnderecos()) {
    super();
    this.idDaAplicacao = idDaAplicacao;
    this.enderecos = enderecos;
    this.pedidos = new Map();
  }

  // Tenta cada endereço até achar o Discord aberto. Devolve a conta que está logada nele.
  async conectar() {
    for (const endereco of this.enderecos) {
      this.porta = await abrirPorta(endereco).catch(() => null);
      if (this.porta) break;
    }

    if (!this.porta) {
      const erro = new Error('Não achei o Discord aberto neste computador.');
      erro.codigo = 'DISCORD_FECHADO';
      throw erro;
    }

    const resposta = this.esperar('pronto');
    const ler = criarLeitor((tipo, dados) => this.receber(tipo, dados));

    this.porta.on('data', (pedaco) => {
      try {
        ler(pedaco);
      } catch {
        this.porta.destroy();
      }
    });
    this.porta.on('error', () => {}); // depois de todo erro vem um "close", e é nele que eu trato
    this.porta.on('close', () => this.encerrar());

    this.porta.write(empacotar(TIPO.APRESENTACAO, { v: 1, client_id: this.idDaAplicacao }));
    const { user } = await resposta;
    return user;
  }

  // Manda a atividade pro perfil. Com null, ela some.
  async mostrar(atividade) {
    if (!this.porta || this.encerrada) throw new Error('A conexão com o Discord caiu.');

    const nonce = randomUUID();
    const resposta = this.esperar(nonce);
    const args = { pid: process.pid };
    if (atividade) args.activity = atividade;

    this.porta.write(empacotar(TIPO.MENSAGEM, { cmd: 'SET_ACTIVITY', args, nonce }));
    return resposta;
  }

  fechar() {
    this.porta?.end();
  }

  receber(tipo, dados) {
    if (tipo === TIPO.PING) {
      this.porta.write(empacotar(TIPO.PONG, dados));
      return;
    }

    // O Discord recusou. O caso mais comum é o ID da aplicação errado.
    if (tipo === TIPO.FIM) {
      const erro = new Error(dados.message || 'O Discord encerrou a conexão.');
      erro.codigo = 'DISCORD_RECUSOU';
      this.encerrar(erro);
      this.porta.end();
      return;
    }

    if (tipo !== TIPO.MENSAGEM) return;

    if (dados.evt === 'READY') {
      this.responder('pronto', null, dados.data);
    } else if (dados.evt === 'ERROR') {
      const erro = new Error(dados.data?.message || 'O Discord não aceitou a atividade.');
      erro.codigo = 'DISCORD_RECUSOU';
      this.responder(dados.nonce, erro);
    } else {
      this.responder(dados.nonce, null, dados.data);
    }
  }

  esperar(chave) {
    return new Promise((resolver, recusar) => {
      const relogio = setTimeout(() => {
        this.porta.destroy();
        this.responder(chave, new Error('O Discord demorou demais pra responder.'));
      }, ESPERA_RESPOSTA);
      this.pedidos.set(chave, { resolver, recusar, relogio });
    });
  }

  responder(chave, erro, dados) {
    const pedido = this.pedidos.get(chave);
    if (!pedido) return;

    clearTimeout(pedido.relogio);
    this.pedidos.delete(chave);
    if (erro) pedido.recusar(erro);
    else pedido.resolver(dados);
  }

  encerrar(erro = new Error('A conexão com o Discord caiu.')) {
    if (this.encerrada) return;
    this.encerrada = true;

    for (const chave of [...this.pedidos.keys()]) this.responder(chave, erro);
    this.emit('caiu');
  }
}

module.exports = { ConexaoDiscord, listarEnderecos, empacotar, criarLeitor, TIPO };
