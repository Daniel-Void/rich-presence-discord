// Um Discord de mentira, que fala a mesma língua do verdadeiro.
// Com ele eu testo o projeto inteiro sem precisar do Discord aberto.

const net = require('node:net');
const os = require('node:os');
const path = require('node:path');
const { randomUUID } = require('node:crypto');
const { empacotar, criarLeitor, TIPO } = require('../conexao');

function novoEndereco() {
  const nome = `discord-ipc-teste-${randomUUID().slice(0, 8)}`;
  return process.platform === 'win32' ? `\\\\?\\pipe\\${nome}` : path.join(os.tmpdir(), nome);
}

// recusarId: responde como o Discord faz com um ID errado.
// recusarAtividade: aceita a conexão, mas devolve erro na atividade.
async function abrirDiscordDeMentira({ endereco = novoEndereco(), recusarId, recusarAtividade } = {}) {
  const recebidas = [];
  const portas = new Set();

  const servidor = net.createServer((porta) => {
    portas.add(porta);
    porta.on('error', () => {});
    porta.on('close', () => portas.delete(porta));

    porta.on('data', criarLeitor((tipo, dados) => {
      recebidas.push({ tipo, dados });

      if (tipo === TIPO.APRESENTACAO) {
        if (recusarId) {
          porta.write(empacotar(TIPO.FIM, { code: 4000, message: 'Invalid Client ID' }));
          return;
        }
        const pronto = empacotar(TIPO.MENSAGEM, {
          cmd: 'DISPATCH', evt: 'READY', data: { v: 1, user: { id: '1', username: 'fulano' } },
        });
        // Mando em dois pedaços de propósito, porque na vida real isso acontece.
        porta.write(pronto.subarray(0, 5));
        setTimeout(() => porta.write(pronto.subarray(5)), 20);
        return;
      }

      if (tipo === TIPO.MENSAGEM) {
        porta.write(empacotar(TIPO.MENSAGEM, recusarAtividade
          ? { cmd: dados.cmd, evt: 'ERROR', nonce: dados.nonce, data: { code: 4000, message: 'atividade inválida' } }
          : { cmd: dados.cmd, evt: null, nonce: dados.nonce, data: dados.args.activity ?? null }));
      }
    }));
  });

  await new Promise((resolver, recusar) => {
    servidor.once('error', recusar);
    servidor.listen(endereco, resolver);
  });

  return {
    endereco,
    recebidas,
    mandarPing: () => portas.forEach((porta) => porta.write(empacotar(TIPO.PING, { oi: 1 }))),
    fechar: () => new Promise((resolver) => {
      portas.forEach((porta) => porta.destroy());
      servidor.close(resolver);
    }),
  };
}

module.exports = { abrirDiscordDeMentira, novoEndereco };
