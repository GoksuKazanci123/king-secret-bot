require('dotenv').config();
const {
    Client,
    GatewayIntentBits,
    Partials,
    ChannelType
} = require('discord.js');

const client = new Client({
    intents: [
        GatewayIntentBits.Guilds,
        GatewayIntentBits.GuildMessages,
        GatewayIntentBits.MessageContent,
        GatewayIntentBits.GuildMembers
    ],
    partials: [Partials.Channel]
});

// .env'den değerleri al
const TARGET_CHANNEL = process.env.TARGET_CHANNEL_ID;
const KING_ROLE = process.env.KING_ROLE_ID;

client.once('ready', () => {
    console.log(`Bot giriş yaptı: ${client.user.tag}`);
});

// Mesaj yakalama
client.on('messageCreate', async (msg) => {
    // DM'leri boşver
    if (!msg.guild) return;

    // Bot mesajlarını yok say
    if (msg.author.bot) return;

    // Sadece hedef kanalı dinle
    if (msg.channel.id !== TARGET_CHANNEL) return;

    // King rolündeyse, mesajı silme – normal mesaj gibi kalsın
    if (msg.member && msg.member.roles.cache.has(KING_ROLE)) {
        return;
    }

    // Önce mesajı sil
    try {
        await msg.delete();
    } catch (err) {
        console.error('Mesaj silerken hata:', err);
        return;
    }

    // Kullanıcıya özel bir thread var mı?
    let thread = msg.channel.threads.cache.find(
        t => t.name === `🧩-${msg.author.id}` && !t.archived
    );

    // Yoksa yeni private thread oluştur
    if (!thread) {
        try {
            thread = await msg.channel.threads.create({
                name: `🧩-${msg.author.username}`,
                autoArchiveDuration: 1440, // 24 saat
                type: ChannelType.PrivateThread
            });

            // Thread'e sadece mesaj sahibi eklensin
            await thread.members.add(msg.author.id);
        } catch (err) {
            console.error('Thread oluştururken hata:', err);
            return;
        }
    }

    // Mesaj içeriğini ve varsa görselleri thread'e taşı
    try {
        await thread.send({
            content: msg.content || '(boş mesaj)',
            files: [...msg.attachments.values()].map(a => a.url)
        });
    } catch (err) {
        console.error('Thread içine mesaj atarken hata:', err);
    }
});

client.login(process.env.BOT_TOKEN);
