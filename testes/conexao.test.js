const test = require('node:test');
const assert = require('node:assert/strict');
const { once } = require('node:events');
const { ConexaoDiscord, listarEnderecos, TIPO } = require('../conexao');
const { abrirDiscordDeMentira, novoEndereco } = require('./discord-de-mentira');

const ID = '123456789012345678';

test('conecta, mostra a atividade e depois tira', async () => {
  const discord = await abrirDiscordDeMentira();
  // O primeiro endereço não existe, então ele precisa passar pro segundo.
  const conexao = new ConexaoDiscord(ID, [novoEndereco(), discord.endereco]);

  const conta = await conexao.conectar();
  assert.equal(conta.username, 'fulano');
  await conexao.mostrar({ type: 0, details: 'Olá, ação!' });
  await conexao.mostrar(null);

  const [apresentacao, mostrar, tirar] = discord.recebidas;
  assert.deepEqual(apresentacao, { tipo: TIPO.APRESENTACAO, dados: { v: 1, client_id: ID } });
  assert.equal(mostrar.dados.cmd, 'SET_ACTIVITY');
  assert.equal(mostrar.dados.args.pid, process.pid);
  assert.equal(mostrar.dados.args.activity.details, 'Olá, ação!');
  assert.equal('activity' in tirar.dados.args, false);

  conexao.fechar();
  await discord.fechar();
});

test('avisa quando não tem Discord aberto', async () => {
  const conexao = new ConexaoDiscord(ID, [novoEndereco()]);
  await assert.rejects(conexao.conectar(), { codigo: 'DISCORD_FECHADO' });
});

test('avisa quando o Discord recusa o ID', async () => {
  const discord = await abrirDiscordDeMentira({ recusarId: true });
  const conexao = new ConexaoDiscord(ID, [discord.endereco]);
  await assert.rejects(conexao.conectar(), { codigo: 'DISCORD_RECUSOU', message: 'Invalid Client ID' });
  await discord.fechar();
});

test('avisa quando o Discord recusa a atividade', async () => {
  const discord = await abrirDiscordDeMentira({ recusarAtividade: true });
  const conexao = new ConexaoDiscord(ID, [discord.endereco]);
  await conexao.conectar();
  await assert.rejects(conexao.mostrar({ type: 0 }), { codigo: 'DISCORD_RECUSOU' });
  conexao.fechar();
  await discord.fechar();
});

test('percebe quando o Discord fecha', async () => {
  const discord = await abrirDiscordDeMentira();
  const conexao = new ConexaoDiscord(ID, [discord.endereco]);
  await conexao.conectar();
  const caiu = once(conexao, 'caiu');
  await discord.fechar();
  await caiu;
  await assert.rejects(conexao.mostrar({ type: 0 }), /caiu/);
});

test('responde ao ping do Discord', async () => {
  const discord = await abrirDiscordDeMentira();
  const conexao = new ConexaoDiscord(ID, [discord.endereco]);
  await conexao.conectar();
  discord.mandarPing();
  await conexao.mostrar({ type: 0 });
  assert.ok(discord.recebidas.some(({ tipo }) => tipo === TIPO.PONG));
  conexao.fechar();
  await discord.fechar();
});

test('usa o endereço certo de cada sistema', () => {
  assert.equal(listarEnderecos('win32', {})[0], '\\\\?\\pipe\\discord-ipc-0');
  assert.equal(listarEnderecos('win32', {}).length, 10);
  assert.match(listarEnderecos('darwin', { TMPDIR: '/var/pasta/' })[0], /pasta.discord-ipc-0$/);
  assert.equal(listarEnderecos('linux', {}).length, 30);
});
