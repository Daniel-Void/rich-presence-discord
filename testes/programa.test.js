// Aqui eu rodo o index.js de verdade, do mesmo jeito que você roda no terminal.

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { spawn, spawnSync } = require('node:child_process');
const { abrirDiscordDeMentira } = require('./discord-de-mentira');
const { listarEnderecos } = require('../conexao');

const raiz = path.join(__dirname, '..');

// Uma pasta só do teste, pra não esbarrar num Discord que esteja aberto no Linux ou no Mac.
function novaPasta() {
  return fs.mkdtempSync(path.join(os.tmpdir(), 'rpc-'));
}

function rodar(pasta, conteudo) {
  const arquivo = path.join(pasta, 'config-teste.js');
  fs.writeFileSync(arquivo, conteudo);
  const programa = spawn(process.execPath, [path.join(raiz, 'index.js'), arquivo], {
    env: { ...process.env, XDG_RUNTIME_DIR: pasta },
  });

  programa.saida = '';
  programa.stdout.on('data', (texto) => { programa.saida += texto; });
  programa.stderr.on('data', (texto) => { programa.saida += texto; });
  programa.acabou = new Promise((resolver) => programa.on('close', resolver));
  return programa;
}

async function esperarTexto(programa, texto) {
  for (let i = 0; i < 100; i += 1) {
    if (programa.saida.includes(texto)) return;
    await new Promise((resolver) => setTimeout(resolver, 50));
  }
  assert.fail(`não apareceu "${texto}". Saída: ${programa.saida}`);
}

const CONFIG = "module.exports = { idDaAplicacao: '123456789012345678', linha1: 'Testando' };";

test('mostra a atividade e tira ao sair', async (t) => {
  const pasta = novaPasta();
  const endereco = listarEnderecos(process.platform, { XDG_RUNTIME_DIR: pasta })[0];
  const discord = await abrirDiscordDeMentira({ endereco }).catch(() => null);
  if (!discord) {
    t.skip('tem um Discord aberto neste computador');
    return;
  }

  const programa = rodar(pasta, CONFIG);
  await esperarTexto(programa, 'Pronto! A atividade está no perfil de fulano.');
  assert.equal(discord.recebidas[1].dados.args.activity.details, 'Testando');

  programa.kill('SIGINT');
  await programa.acabou;
  // No Windows o kill encerra na hora, sem passar pelo Ctrl + C.
  if (process.platform !== 'win32') {
    assert.equal('activity' in discord.recebidas.at(-1).dados.args, false);
  }
  await discord.fechar();
});

test('explica quando falta uma vírgula', async () => {
  const programa = rodar(novaPasta(), "module.exports = {\n  linha1: 'oi'\n  linha2: 'tchau',\n};");
  assert.equal(await programa.acabou, 1);
  assert.match(programa.saida, /perto da linha 3/);
});

test('explica quando falta o ID', async () => {
  const programa = rodar(novaPasta(), "module.exports = { idDaAplicacao: 'COLE_SEU_ID_AQUI' };");
  assert.equal(await programa.acabou, 1);
  assert.match(programa.saida, /passo 2 do README/);
});

test('o iniciar.bat abre o programa', { skip: process.platform !== 'win32' }, () => {
  const { stdout, stderr } = spawnSync('cmd.exe', ['/c', path.join(raiz, 'iniciar.bat')], {
    cwd: os.tmpdir(),
    input: '\r\n',
    encoding: 'utf8',
  });
  assert.match(stdout + stderr, /Falta ajustar o config\.js/);
});
