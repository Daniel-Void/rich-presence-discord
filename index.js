// Este é o arquivo que você roda: node index.js
// Ele lê o config.js, acha o Discord aberto no computador e mostra a atividade no seu perfil.

const path = require('node:path');
const { ConexaoDiscord } = require('./conexao');
const { conferirConfig, montarAtividade } = require('./atividade');

const ESPERA_PRA_TENTAR_DE_NOVO = 15_000;

// Dá pra ter mais de uma configuração. Exemplo: node index.js exemplos/aether.js
const arquivo = process.argv[2] ? path.resolve(process.argv[2]) : path.join(__dirname, 'config.js');
const nomeDoArquivo = path.basename(arquivo);

// Guardo a hora em que o programa abriu, pra contagem não voltar ao zero se o Discord reiniciar.
const inicio = Date.now();

let conexao = null;
let saindo = false;

function lerConfig() {
  try {
    return require(arquivo);
  } catch (erro) {
    if (erro.code === 'MODULE_NOT_FOUND') {
      parar(`Não achei o arquivo ${nomeDoArquivo}.`);
    }
    const linha = /:(\d+)\r?\n/.exec(erro.stack ?? '')?.[1];
    parar(
      `Tem algo fora do lugar no ${nomeDoArquivo}${linha ? `, perto da linha ${linha}` : ''}.`,
      'Quase sempre é uma vírgula ou uma aspa faltando.',
    );
  }
}

function parar(...linhas) {
  for (const linha of linhas) console.error(linha);
  process.exit(1);
}

async function ligar(config) {
  conexao = new ConexaoDiscord(config.idDaAplicacao);

  try {
    const conta = await conexao.conectar();
    await conexao.mostrar(montarAtividade(config, inicio));
    console.log(`Pronto! A atividade está no perfil de ${conta?.username ?? 'quem está logado'}.`);
    console.log('Deixe esta janela aberta. Pra parar, aperte Ctrl + C.');
    conexao.once('caiu', () => tentarDeNovo(config, 'O Discord fechou.'));
  } catch (erro) {
    if (saindo) return;
    // Se o Discord recusou, tentar de novo daria no mesmo. Então eu paro e mostro o motivo.
    if (erro.codigo === 'DISCORD_RECUSOU') {
      parar(
        `O Discord não aceitou: ${erro.message}`,
        `Confira o idDaAplicacao e os outros campos no ${nomeDoArquivo}.`,
      );
    }
    conexao.fechar();
    tentarDeNovo(config, erro.message);
  }
}

function tentarDeNovo(config, motivo) {
  if (saindo) return;
  console.log(`${motivo} Tento de novo em ${ESPERA_PRA_TENTAR_DE_NOVO / 1000} segundos.`);
  setTimeout(() => ligar(config), ESPERA_PRA_TENTAR_DE_NOVO);
}

// Ao sair com Ctrl + C, eu tiro a atividade do perfil antes de fechar.
async function sair() {
  if (saindo) return;
  saindo = true;
  setTimeout(() => process.exit(0), 1000);
  await conexao?.mostrar(null).catch(() => {});
  process.exit(0);
}

process.on('SIGINT', sair);
process.on('SIGTERM', sair);

const config = lerConfig();
const erros = conferirConfig(config);

if (erros.length) {
  parar(`Falta ajustar o ${nomeDoArquivo}:`, ...erros.map((erro) => `- ${erro}`));
}

ligar(config);
