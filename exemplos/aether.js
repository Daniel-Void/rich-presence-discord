// Esta é a minha configuração, pra você ver um exemplo todo preenchido.
// O ID é do meu app, então copie a ideia e use o seu ID no config.js.
//
// Pra rodar este exemplo: node index.js exemplos/aether.js

module.exports = {
  idDaAplicacao: '1562889604225306705',
  tipo: 'jogando',

  linha1: 'Gambiarras de Alto Nível',
  linha2: 'daniel.aethersingle.online',

  imagemGrande: { imagem: 'images', texto: 'Stack: Ódio & Café Instantâneo' },
  imagemPequena: { imagem: 'ódio e desgosto', texto: 'Removendo bugs, criando novos.' },

  mostrarTempo: true,
  grupo: { atual: 1, maximo: 1 }, // sozinho contra o deploy em produção

  botoes: [{ texto: 'Meu portfólio', link: 'https://daniel.aethersingle.online' }],
};
