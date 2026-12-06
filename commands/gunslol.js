/*
by wisky =

https://github.com/nw4m/omnibot
https://discord.gg/JRkD2gRbzT
*/

const { SlashCommandBuilder, ContainerBuilder, SeparatorBuilder, MediaGalleryBuilder, ActionRowBuilder, ButtonBuilder, ButtonStyle, MessageFlags } = require('discord.js');
const { chromium } = require('playwright-extra');
const stealth = require('puppeteer-extra-plugin-stealth');

chromium.use(stealth());

const SOCIALS = [
  'instagram.com', 'github.com', 'discord.gg', 'discord.com', 'roblox.com',
  'tiktok.com', 'youtube.com', 'twitter.com', 'x.com', 't.me',
  'twitch.tv', 'snapchat.com', 'spotify.com', 'steamcommunity.com',
];

let browser;

async function initBrowser() {
  if (!browser) {
    browser = await chromium.launch({
      headless: true,
      args: ['--no-sandbox', '--disable-setuid-sandbox'],
    });
  }
}

async function getGunsProfile(username) {
  await initBrowser();
  const context = await browser.newContext({
    userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36',
    viewport: { width: 1280, height: 720 },
  });
  const page = await context.newPage();

  const capturedAudio = new Set();
  const capturedVideo = new Set();
  const capturedImages = new Set();

  page.on('response', (res) => {
    try {
      const reqUrl = res.url();
      const type = res.request().resourceType();
      const contentType = (res.headers()['content-type'] || '').toLowerCase();
      if (contentType.startsWith('audio') || /\.(mp3|wav|ogg|m4a|aac|flac)(\?|$)/i.test(reqUrl)) {
        capturedAudio.add(reqUrl);
      } else if (contentType.startsWith('video') || /\.(mp4|webm|mov|m3u8)(\?|$)/i.test(reqUrl)) {
        capturedVideo.add(reqUrl);
      } else if ((type === 'image' || contentType.startsWith('image')) && reqUrl.includes('r2.guns.lol')) {
        capturedImages.add(reqUrl);
      }
    } catch {}
  });

  try {
    const cleanUser = username.replace(/^@/, '').trim();
    const url = `https://guns.lol/${encodeURIComponent(cleanUser)}`;

    await page.goto(url, { waitUntil: 'domcontentloaded', timeout: 25000 });
    await page.waitForFunction(() => !document.title.includes('Just a moment'), { timeout: 15000 }).catch(() => {});
    await page.waitForTimeout(1500);
    await page.mouse.click(640, 360).catch(() => {});
    await page.waitForTimeout(1500);

    const domData = await page.evaluate((allowedSocials) => {
      const getMeta = (prop) =>
        document.querySelector('meta[property="og:' + prop + '"]')?.content?.trim() || null;

      const rawTitle = getMeta('title') || document.title || '';
      const title = rawTitle.replace(/\s*\|\s*guns\.lol$/i, '').trim() || null;
      const description = getMeta('description');

      let views = null;
      const bodyText = document.body.innerText || '';
      const viewsMatch = bodyText.match(/(\d[\d,]*)\n\s*UID/i) || bodyText.match(/([\d,.]+[KM]?)\s*views/i);
      if (viewsMatch) views = viewsMatch[1].replace(/,/g, '');

      const uidMatch = bodyText.match(/UID\s+([\d,]+)/i);
      const uid = uidMatch ? uidMatch[1].replace(/,/g, '') : null;

      const audios = Array.from(document.querySelectorAll('audio,audio source'))
        .map(el => el.src || el.currentSrc).filter(s => s && s.startsWith('http'));

      const videos = Array.from(document.querySelectorAll('video,video source'))
        .map(el => el.src || el.currentSrc).filter(s => s && s.startsWith('http'));

      const cursorStyle = window.getComputedStyle(document.body).cursor;
      const cursorMatch = cursorStyle.match(/url\(["']?(https?:[^"')]+)["']?\)/);
      const cursor = cursorMatch ? cursorMatch[1] : null;

      const validImgs = Array.from(document.querySelectorAll('img'))
        .filter(img => {
          const s = img.src || '';
          return s.startsWith('http') && !s.includes('assets.guns.lol') && !s.includes('og.guns.lol') &&
            (img.naturalWidth >= 48 || img.width >= 48 || s.includes('r2.guns.lol'));
        })
        .sort((a, b) => (b.naturalWidth||b.width) - (a.naturalWidth||a.width));

      const avatarImg = validImgs[0]?.src || null;

      let bgImage = null;
      for (const el of document.querySelectorAll('body,div,main,section')) {
        const bg = window.getComputedStyle(el).backgroundImage;
        if (bg && bg !== 'none' && bg.includes('r2.guns.lol')) {
          const m = bg.match(/url\(["']?(https?:[^"')]+)["']?\)/);
          if (m && m[1] !== avatarImg) { bgImage = m[1]; break; }
        }
      }

      const links = Array.from(document.querySelectorAll('a[href^="http"]')).map(a => a.href);
      const socials = [];
      for (const link of links) {
        try {
          const urlObj = new URL(link);
          const host = urlObj.hostname.replace(/^www\./, '').toLowerCase();
          if (allowedSocials.some(d => host === d || host.endsWith('.' + d))) {
            urlObj.pathname = urlObj.pathname.split('/').filter(Boolean).join('/');
            socials.push(urlObj.toString());
          }
        } catch {}
      }

      return {
        username: window.location.pathname.split('/').filter(Boolean)[0] || '',
        title, description, avatarImg, bgImage, views, uid, cursor,
        socials: [...new Set(socials)], audios, videos,
        notFound: document.title.toLowerCase().includes('not found') || document.body.innerText.includes('User not found'),
      };
    }, SOCIALS);

    if (domData.notFound) return null;

    const allAudios = [...new Set([...domData.audios, ...capturedAudio])];
    const allVideos = [...new Set([...domData.videos, ...capturedVideo])];
    const r2Images = [...capturedImages].filter(u => u !== domData.bgImage);
    const finalAvatar = domData.avatarImg || r2Images[0] || null;

    return {
      username: domData.username,
      title: domData.title,
      description: domData.description,
      avatar: finalAvatar,
      banner: domData.bgImage || null,
      views: domData.views,
      socials: domData.socials,
      audios: allAudios,
      backgroundVideo: allVideos[0] || null,
      uid: domData.uid || null,
      cursor: domData.cursor || null,
    };
  } finally {
    await context.close();
  }
}

module.exports = {
  data: new SlashCommandBuilder()
    .setName('gunslol')
    .setDescription('Show a guns.lol profile')
    .addStringOption(opt =>
      opt.setName('username').setDescription('guns.lol username').setRequired(true)
    )
    .setIntegrationTypes([1])
    .setContexts([0, 1, 2]),

  async execute(interaction) {
    const username = interaction.options.getString('username', true).trim();

    if (!/^[a-zA-Z0-9_.\-]{1,32}$/.test(username)) {
      return interaction.reply({ content: 'Invalid username.', flags: 64 });
    }

    await interaction.deferReply();

    let data;
    try {
      data = await getGunsProfile(username);
    } catch (err) {
      return interaction.editReply({ content: `Failed to load profile: ${err.message}` });
    }

    if (!data) {
      const ownerUser = process.env.GUNSLOL_USER;
      const suggestion = ownerUser
        ? ` check out [${ownerUser}](https://guns.lol/${ownerUser}) tho.`
        : '';
      return interaction.editReply({ content: `User not found,${suggestion}`, allowedMentions: { parse: [] } });
    }

    const profileUrl = `https://guns.lol/${data.username || username}`;
    const displayName = data.title || data.username || username;
    const isVideo = data.backgroundVideo || (data.banner && /\.(mp4|webm|mov)$/i.test(data.banner));
    const mediaUrl = isVideo ? data.backgroundVideo : data.banner;

    function isValidUrl(u) {
      try { new URL(u); return true; } catch { return false; }
    }

    function cleanText(t) {
      return t ? t.replace(/<@[!&]?\d+>/g, '').replace(/@everyone|@here/g, '').trim() : null;
    }

    const card = new ContainerBuilder();

    if (mediaUrl && isValidUrl(mediaUrl)) {
      card.addMediaGalleryComponents(
        new MediaGalleryBuilder().addItems([{ media: { url: mediaUrl } }])
      );
    }
    const uidLine = data.uid ? `-# uid: **${data.uid}**` : null;
    const bioLine = data.description ? `-# ${cleanText(data.description).slice(0, 200)}` : null;
    const headerLines = [
      `### [@${displayName}](${profileUrl})`,
      uidLine,
      bioLine,
    ].filter(Boolean).join('\n');

    card.addTextDisplayComponents((t) => t.setContent(headerLines));

    const mediaButtons = [];
    const audios = (data.audios || []).filter(isValidUrl);
    audios.forEach((url, i) => {
      mediaButtons.push({ label: `sound ${i + 1}`, url });
    });
    if (data.backgroundVideo && isValidUrl(data.backgroundVideo)) {
      mediaButtons.push({ label: 'video', url: data.backgroundVideo });
    }
    if (data.cursor && isValidUrl(data.cursor)) {
      mediaButtons.push({ label: 'cursor', url: data.cursor });
    }

    if (mediaButtons.length > 0) {
      card.addSeparatorComponents(new SeparatorBuilder());
      for (let i = 0; i < mediaButtons.length; i += 5) {
        const row = new ActionRowBuilder();
        mediaButtons.slice(i, i + 5).forEach(({ label, url }) => {
          row.addComponents(
            new ButtonBuilder().setLabel(label).setStyle(ButtonStyle.Link).setURL(url)
          );
        });
        card.addActionRowComponents(row);
      }
    }

    const socials = (data.socials || []).filter(isValidUrl);
    if (socials.length > 0) {
      card.addSeparatorComponents(new SeparatorBuilder());
      const socialLinks = socials.map((url) => {
        try {
          const host = new URL(url).hostname.replace(/^www\./, '');
          const label = host.split('.')[0];
          return `[${label}](${url})`;
        } catch { return null; }
      }).filter(Boolean).join(' • ');
      card.addTextDisplayComponents((t) => t.setContent(`connections: ${socialLinks}`));
    }

    const footerParts = [];
    if (data.views) footerParts.push(`**${data.views}** views`);
    if (footerParts.length > 0) {
      card.addSeparatorComponents(new SeparatorBuilder());
      card.addTextDisplayComponents((t) => t.setContent(footerParts.join(' • ')));
    }

    await interaction.editReply({
      flags: MessageFlags.IsComponentsV2,
      components: [card],
      allowedMentions: { parse: [] }
    });
  }
};

/*
by wisky =

https://github.com/nw4m/omnibot
https://discord.gg/JRkD2gRbzT
*/
