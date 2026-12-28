const test = require('node:test');
const assert = require('node:assert/strict');
const { conferirConfig, montarAtividade } = require('../atividade');

const ID = '123456789012345678';

test('o config.js do projeto só reclama do ID que falta colar', () => {
  const config = require('../config');
  const erros = conferirConfig(config);
  assert.equal(erros.length, 1);
  assert.match(erros[0], /idDaAplicacao/);
  assert.deepEqual(conferirConfig({ ...config, idDaAplicacao: ID }), []);
});

test('o exemplo da Aether está certo', () => {
  assert.deepEqual(conferirConfig(require('../exemplos/aether')), []);
});

test('ID sem aspas é recusado', () => {
  assert.match(conferirConfig({ idDaAplicacao: 123456789012345678 })[0], /entre aspas/);
});

test('cada campo errado vira um aviso', () => {
  const casos = [
    [{ tipo: 'dormindo' }, /tipo/],
    [{ linha1: 'a' }, /linha1/],
    [{ linha2: 'a'.repeat(129) }, /linha2/],
    [{ linha3: 'oi' }, /Não conheço o campo "linha3"/],
    [{ imagemGrande: 'foto' }, /imagemGrande/],
    [{ imagemPequena: { imagem: 'foto', texto: 'a' } }, /imagemPequena/],
    [{ grupo: { atual: 3, maximo: 2 } }, /grupo/],
    [{ botoes: 'site' }, /colchetes/],
    [{ botoes: [{ texto: 'Site', link: 'exemplo.com' }] }, /botão 1/],
    [{ botoes: [{ texto: 'a'.repeat(33), link: 'https://exemplo.com' }] }, /botão 1/],
    [{ botoes: [null, null, null] }, /no máximo 2/],
  ];
  for (const [campos, esperado] of casos) {
    assert.match(conferirConfig({ idDaAplicacao: ID, ...campos }).join('\n'), esperado);
  }
});

test('arquivo que não exporta um objeto é recusado', () => {
  for (const valor of [null, 'texto', []]) assert.equal(conferirConfig(valor).length, 1);
});

test('config vira o formato do Discord', () => {
  const atividade = montarAtividade({
    tipo: 'assistindo',
    linha1: ' Linha um ',
    linha2: 'Linha dois',
    imagemGrande: { imagem: 'grande', texto: 'Legenda' },
    imagemPequena: { imagem: 'pequena', texto: '' },
    mostrarTempo: true,
    grupo: { atual: 1, maximo: 4 },
    botoes: [{ texto: 'Site', link: 'https://exemplo.com' }],
  }, 1000);

  assert.deepEqual(atividade, {
    type: 3,
    details: 'Linha um',
    state: 'Linha dois',
    timestamps: { start: 1000 },
    assets: { large_image: 'grande', large_text: 'Legenda', small_image: 'pequena' },
    party: { id: 'meu-grupo', size: [1, 4] },
    buttons: [{ label: 'Site', url: 'https://exemplo.com' }],
  });
});

test('campo vazio não vai pro Discord', () => {
  const vazio = { linha1: '', linha2: '', imagemGrande: { imagem: '', texto: '' }, mostrarTempo: false, grupo: null, botoes: [] };
  assert.deepEqual(montarAtividade(vazio, 1000), { type: 0 });
});
