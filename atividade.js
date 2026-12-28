// Aqui eu confiro o que você escreveu no config.js e traduzo pro formato que o Discord entende.
// Se algo estiver errado, o erro sai em português dizendo qual campo corrigir.

const TIPOS = { jogando: 0, ouvindo: 2, assistindo: 3, competindo: 5 };

const CAMPOS = [
  'idDaAplicacao', 'tipo', 'linha1', 'linha2', 'imagemGrande',
  'imagemPequena', 'mostrarTempo', 'grupo', 'botoes',
];

const ehLink = (texto) => /^https?:\/\/\S+$/.test(texto);
const ehTexto = (valor) => typeof valor === 'string';

function conferirConfig(config) {
  const erros = [];

  if (!config || typeof config !== 'object' || Array.isArray(config)) {
    return ['O arquivo precisa começar com "module.exports = {" e terminar com "};".'];
  }

  for (const campo of Object.keys(config)) {
    if (!CAMPOS.includes(campo)) {
      erros.push(`Não conheço o campo "${campo}". Os que existem são: ${CAMPOS.join(', ')}.`);
    }
  }

  // O ID precisa estar entre aspas: sem elas, o JavaScript arredonda um número tão grande.
  if (!ehTexto(config.idDaAplicacao) || !/^\d{17,20}$/.test(config.idDaAplicacao)) {
    erros.push('idDaAplicacao: cole o Application ID do seu app, só os números e entre aspas. O passo 2 do README mostra onde ele fica.');
  }

  if (config.tipo !== undefined && !Object.hasOwn(TIPOS, config.tipo)) {
    erros.push(`tipo: use um destes: ${Object.keys(TIPOS).join(', ')}.`);
  }

  for (const campo of ['linha1', 'linha2']) {
    const texto = config[campo];
    if (!texto) continue;
    if (!ehTexto(texto) || texto.trim().length < 2 || texto.trim().length > 128) {
      erros.push(`${campo}: escreva de 2 a 128 caracteres, ou deixe '' pra não aparecer.`);
    }
  }

  for (const campo of ['imagemGrande', 'imagemPequena']) {
    const item = config[campo];
    if (!item) continue;
    if (typeof item !== 'object' || !ehTexto(item.imagem ?? '') || !ehTexto(item.texto ?? '')) {
      erros.push(`${campo}: use o formato { imagem: 'nome', texto: 'legenda' }.`);
    } else if (item.texto && (item.texto.trim().length < 2 || item.texto.trim().length > 128)) {
      erros.push(`${campo}: o texto precisa ter de 2 a 128 caracteres, ou '' pra não aparecer.`);
    }
  }

  if (config.grupo) {
    const { atual, maximo } = config.grupo;
    if (!Number.isInteger(atual) || !Number.isInteger(maximo) || atual < 1 || maximo < atual) {
      erros.push('grupo: use números inteiros, com atual a partir de 1 e maximo igual ou maior que atual.');
    }
  }

  const botoes = config.botoes ?? [];
  if (!Array.isArray(botoes)) {
    erros.push('botoes: os botões ficam entre colchetes, como no exemplo do config.js.');
  } else {
    if (botoes.length > 2) erros.push('botoes: o Discord aceita no máximo 2.');
    botoes.forEach((botao, posicao) => {
      const { texto, link } = botao ?? {};
      if (!ehTexto(texto) || texto.trim().length < 1 || texto.trim().length > 32) {
        erros.push(`botão ${posicao + 1}: o texto precisa ter de 1 a 32 caracteres.`);
      }
      if (!ehTexto(link) || !ehLink(link) || link.length > 512) {
        erros.push(`botão ${posicao + 1}: o link precisa começar com https:// e ter até 512 caracteres.`);
      }
    });
  }

  return erros;
}

// Só entra o que você preencheu. Campo vazio não vai pro Discord.
function montarAtividade(config, inicio) {
  const atividade = { type: TIPOS[config.tipo ?? 'jogando'] };

  if (config.linha1) atividade.details = config.linha1.trim();
  if (config.linha2) atividade.state = config.linha2.trim();
  if (config.mostrarTempo) atividade.timestamps = { start: inicio };

  const imagens = {};
  if (config.imagemGrande?.imagem) {
    imagens.large_image = config.imagemGrande.imagem;
    if (config.imagemGrande.texto) imagens.large_text = config.imagemGrande.texto.trim();
  }
  if (config.imagemPequena?.imagem) {
    imagens.small_image = config.imagemPequena.imagem;
    if (config.imagemPequena.texto) imagens.small_text = config.imagemPequena.texto.trim();
  }
  if (Object.keys(imagens).length) atividade.assets = imagens;

  if (config.grupo) {
    atividade.party = { id: 'meu-grupo', size: [config.grupo.atual, config.grupo.maximo] };
  }

  if (config.botoes?.length) {
    atividade.buttons = config.botoes.map(({ texto, link }) => ({ label: texto.trim(), url: link }));
  }

  return atividade;
}

module.exports = { conferirConfig, montarAtividade };
