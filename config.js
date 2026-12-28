// Este é o único arquivo que você precisa editar.
//
// Três regras pra não quebrar:
// 1. Texto sempre entre aspas simples: 'assim'
// 2. Toda linha termina com vírgula
// 3. Se o seu texto tiver aspa simples, use aspas duplas por fora: "copo d'água"

module.exports = {
  // O Application ID do app que você criou no site do Discord (passo 2 do README).
  // O nome desse app é o título que aparece no seu perfil.
  idDaAplicacao: 'COLE_SEU_ID_AQUI',

  // Como o Discord descreve a atividade: jogando, ouvindo, assistindo ou competindo.
  tipo: 'jogando',

  // As duas linhas de texto, de 2 a 128 caracteres. Prefira frases curtas, que não quebram.
  // Deixe '' se não quiser a linha.
  linha1: 'Montando meu setup',
  linha2: 'Volto já',

  // imagem: o nome que você deu ao arquivo no site do Discord, ou um link https da imagem.
  // texto: o que aparece quando alguém passa o mouse por cima.
  // Com imagem: '' nada aparece.
  imagemGrande: { imagem: '', texto: '' },
  imagemPequena: { imagem: '', texto: '' },

  // true mostra há quanto tempo o programa está aberto. false esconde.
  mostrarTempo: true,

  // Mostra algo como "1 de 4" ao lado da linha2.
  // Pra usar, troque null por { atual: 1, maximo: 4 }
  grupo: null,

  // Até 2 botões. Você não vê os botões no seu próprio perfil, só as outras pessoas veem.
  // Pra usar, tire as duas barras do começo da linha e troque o texto e o link.
  botoes: [
    // { texto: 'Meu site', link: 'https://exemplo.com' },
    // { texto: 'Meu GitHub', link: 'https://github.com/seu-usuario' },
  ],
};
