const { Client } = require('discord.js-selfbot-v13');
const client = new Client({ checkUpdate: false });

// O ID da sua aplicação Aether que você copiou no passo anterior
const CLIENT_ID = '1562889604225306705'; 

client.on('ready', async () => {
  console.log(`Logado com sucesso em: ${client.user.tag}`);
  
 const { Client } = require('discord.js-selfbot-v13');
const client = new Client({ checkUpdate: false });

// ID da sua aplicação Aether copiado do Developer Portal
const CLIENT_ID = '1562889604225306705'; 

client.on('ready', async () => {
  console.log(`[AETHER] Injetado com sucesso no perfil: ${client.user.tag}`);
  
  setInterval(() => {
    client.user.setPresence({
      activities: [{
        name: 'Aether Network', 
        type: 'PLAYING', 
        applicationId: CLIENT_ID,
        details: 'Gambiarras de Alto Nível',            
        state: ' daniel.aethersingle.online',                        
        timestamps: {
          start: Date.now() // Mostra o contador de tempo subindo em tempo real
        },
        assets: {
          largeImage: 'images', // ID ou nome da foto no portal
          largeText: 'Stack: Ódio & Café Instantâneo',             
          smallImage: 'ódio e desgosto',     // ícone menor
          smallText: 'Removendo bugs, criando novos.'    
        },
        party: {
          id: 'aether-solitary-dev-session', 
          size: [1, 1] // sozinho contra o deploy em produção
        },
        secrets: {
          join: 'nao_olha_o_console_que_da_tela_azul'        
        }
      }],
      status: 'dnd' // Status: Não Perturbe 
    });
  }, 30000); // Força a atualização a cada 30 segundos na Render
});

// Mantém o token 100% seguro em repositórios públicos
client.login(process.env.DISCORD_TOKEN);

