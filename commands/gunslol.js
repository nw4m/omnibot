/*
by wisky =

https://github.com/nw4m/omnibot
https://discord.gg/JRkD2gRbzT
*/

const https = require('https');
const dns = require('dns');
const { SlashCommandBuilder, ContainerBuilder, SeparatorBuilder, MediaGalleryBuilder, ActionRowBuilder, ButtonBuilder, ButtonStyle, MessageFlags } = require('discord.js');

const SOCIALS = [
  'instagram.com', 'github.com', 'discord.gg', 'discord.com', 'roblox.com',
  'tiktok.com', 'youtube.com', 'twitter.com', 'x.com', 't.me',
  'twitch.tv', 'snapchat.com', 'spotify.com', 'steamcommunity.com',
];

const SITE_LINKS = new Set([
  'discord.gg/guns',
  'discord.com/invite/guns',
]);

const CHROME_UA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36';
const BOT_UA = 'Mozilla/5.0 (compatible; Discordbot/2.0; +https://discordapp.com)';
const REQUEST_TIMEOUT = 15000;
const MAX_BODY = 5 * 1024 * 1024;
const AUDIO_RE = /\.(mp3|wav|ogg|m4a|aac|flac)(\?|$)/i;
const VIDEO_RE = /\.(mp4|webm|mov|m3u8)(\?|$)/i;
const FILE_RE = /\.(js|css|png|jpe?g|gif|webp|avif|svg|ico|woff2?|map|json)(\?|$)/i;
const BLOCKED_PATHS = /^\/(intent|share|sharer|api|oauth2?|developers?|assets|static|_next)(\/|$)/i;

const resolver = new dns.Resolver();
resolver.setServers(['1.1.1.1', '8.8.8.8']);

function resolveHost(hostname) {
  return new Promise((resolve) => {
    resolver.resolve4(hostname, (err, addresses) => {
      if (!err && addresses && addresses.length) return resolve(addresses[0]);
      dns.lookup(hostname, { family: 4 }, (lookupErr, address) => {
        resolve(lookupErr || !address ? hostname : address);
      });
    });
  });
}

async function request(targetUrl, userAgent, cookies = [], redirectsLeft = 5) {
  const parsed = new URL(targetUrl);
  const ip = await resolveHost(parsed.hostname);
  return new Promise((resolve, reject) => {
    const headers = {
      Host: parsed.hostname,
      'User-Agent': userAgent,
      Accept: 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8',
      'Accept-Language': 'en-US,en;q=0.9',
    };
    if (cookies.length > 0) headers.Cookie = cookies.join('; ');
    const req = https.request({
      hostname: ip,
      servername: parsed.hostname,
      path: (parsed.pathname || '/') + parsed.search,
      method: 'GET',
      headers,
    }, (res) => {
      const updatedCookies = [...cookies];
      for (const c of res.headers['set-cookie'] || []) {
        const pair = c.split(';')[0];
        if (pair && !updatedCookies.includes(pair)) updatedCookies.push(pair);
      }
      if ([301, 302, 303, 307, 308].includes(res.statusCode) && res.headers.location) {
        if (redirectsLeft <= 0) return reject(new Error('Too many redirects'));
        const nextUrl = new URL(res.headers.location, targetUrl).toString();
        res.resume();
        return resolve(request(nextUrl, userAgent, updatedCookies, redirectsLeft - 1));
      }
      let data = '';
      res.setEncoding('utf8');
      res.on('data', (chunk) => {
        data += chunk;
        if (data.length > MAX_BODY) req.destroy(new Error('Response too large'));
      });
      res.on('end', () => resolve({ status: res.statusCode, html: data }));
    });
    req.setTimeout(REQUEST_TIMEOUT, () => req.destroy(new Error('Request timed out')));
    req.on('error', reject);
    req.end();
  });
}

function decodeEntities(s) {
  return s
    .replace(/&amp;/g, '&')
    .replace(/&quot;/g, '"')
    .replace(/&#0?39;/g, "'")
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>');
}

function getMeta(html, propName) {
  const esc = propName.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const re1 = new RegExp(`<meta[^>]+(?:property|name)=["']${esc}["'][^>]+content=["']([^"']*)["']`, 'i');
  const re2 = new RegExp(`<meta[^>]+content=["']([^"']*)["'][^>]+(?:property|name)=["']${esc}["']`, 'i');
  const m = html.match(re1) || html.match(re2);
  return m ? decodeEntities(m[1].trim()) : null;
}

function unique(list) {
  return [...new Set(list)];
}

function visibleText(html) {
  return html
    .replace(/<script[\s\S]*?<\/script>/gi, ' ')
    .replace(/<style[\s\S]*?<\/style>/gi, ' ')
    .replace(/<[^>]+>/g, ' ');
}

function notFoundReason(res) {
  if (res.status === 404) return 'status 404';
  const title = getMeta(res.html, 'og:title') || res.html.match(/<title[^>]*>([^<]*)<\/title>/i)?.[1] || '';
  if (/not found/i.test(title)) return `title "${title.trim()}"`;
  if (/guns\.lol:\s*Everything you want/i.test(title)) return 'site homepage title';
  const canonical = res.html.match(/<link[^>]+rel=["']canonical["'][^>]+href=["']([^"']+)["']/i)?.[1] || '';
  if (/\/claim-user/i.test(canonical)) return 'canonical points to /claim-user';
  const text = visibleText(res.html);
  const idx = text.search(/user not found/i);
  if (idx !== -1) {
    const ctx = text.slice(Math.max(0, idx - 80), idx + 80).replace(/\s+/g, ' ').trim();
    const hasProfileData = /r2\.guns\.lol/i.test(res.html)
      || /"uid"\s*:\s*"?\d+/i.test(res.html.replace(/\\"/g, '"'));
    if (!hasProfileData) return `visible text: "${ctx}"`;
  }
  return null;
}

function findJoined(text) {
  const re = /"([A-Za-z_]*(?:created|joined|register|signup|since|date)[A-Za-z_]*)"\s*:\s*(?:"([^"]{4,40})"|(\d{9,13}))/gi;
  const found = [];
  let m;
  while ((m = re.exec(text))) {
    const raw = m[2] ?? m[3];
    let ms = null;
    if (/^\d+$/.test(raw)) ms = raw.length <= 10 ? Number(raw) * 1000 : Number(raw);
    else {
      const t = Date.parse(raw);
      if (!Number.isNaN(t)) ms = t;
    }
    if (ms !== null && ms > Date.UTC(2019, 0, 1) && ms <= Date.now() + 86400000) found.push({ key: m[1], ms });
  }
  const pick = found.find((f) =>
    /(created|joined|register|signup|since)/i.test(f.key) &&
    !/(update|last|expire|end|next|until|premium|subscri|login|seen)/i.test(f.key)
  );
  return { joined: pick ? Math.floor(pick.ms / 1000) : null };
}

function parseProfile(html, cleanUser) {
  const unescaped = html.replace(/\\"/g, '"').replace(/\\\//g, '/').replace(/\\u0026/g, '&');

  const rawTitle = getMeta(html, 'og:title') || html.match(/<title[^>]*>([^<]+)<\/title>/i)?.[1] || '';
  const title = decodeEntities(rawTitle).replace(/\s*\|\s*guns\.lol$/i, '').trim() || null;

  let description = getMeta(html, 'og:description') || getMeta(html, 'description') || null;
  if (description && /link-in-bio pages with guns\.lol/i.test(description)) description = null;

  const ogImage = getMeta(html, 'og:image');

  let views = null;
  const viewsJson = unescaped.match(/"(?:page_views|views|view_count|viewCount|profileViews|profile_views|pageViews)"\s*:\s*"?(\d+)/i);
  const viewsText = unescaped.match(/([\d,.]+[KM]?)\s*views/i);
  if (viewsJson) views = viewsJson[1];
  else if (viewsText) views = viewsText[1].replace(/,/g, '');
  if (/"hide_views"\s*:\s*true/i.test(unescaped)) views = null;

  const uid = unescaped.match(/"uid"\s*:\s*"?(\d+)/i)?.[1] || null;

  const r2 = unique(unescaped.match(/https?:\/\/r2\.guns\.lol\/[^\s"'<>\\)]+/gi) || []);
  const siteAsset = (u) => /\/\/(assets|og)\.guns\.lol/i.test(u);
  const genericMedia = (exts) => unique(
    (unescaped.match(new RegExp(`https?:\\/\\/[^\\s"'<>\\\\)]+\\.(?:${exts})(?:\\?[^\\s"'<>\\\\)]*)?`, 'gi')) || [])
  ).filter((u) => !siteAsset(u));

  let audios = r2.filter((u) => AUDIO_RE.test(u));
  if (!audios.length) audios = genericMedia('mp3|wav|ogg|m4a|aac|flac');

  let videos = r2.filter((u) => VIDEO_RE.test(u));
  if (!videos.length) videos = genericMedia('mp4|webm|mov|m3u8');

  const images = r2.filter((u) => !AUDIO_RE.test(u) && !VIDEO_RE.test(u));

  const avatarJson = unescaped.match(/"(?:avatar|pfp|profile_pic)"\s*:\s*"(https?:[^"]+)"/i)?.[1];
  const bgJson = unescaped.match(/"(?:background|bg|wallpaper)"\s*:\s*"(https?:[^"]+)"/i)?.[1];

  const avatar = avatarJson || images[0] || null;
  const backgroundImage = bgJson || images.find((u) => u !== avatar) || null;

  const cursor = unescaped.match(/"cursor"\s*:\s*"(https?:[^"]+)"/i)?.[1]
    || unescaped.match(/cursor\s*:\s*url\(["']?(https?:[^"')]+)["']?\)/i)?.[1]
    || null;

  const visibleHtml = html
    .replace(/<script[\s\S]*?<\/script>/gi, '')
    .replace(/<style[\s\S]*?<\/style>/gi, '');

  const hrefs = [...visibleHtml.matchAll(/<a\b[^>]*?\shref=["']([^"']+)["']/gi)]
    .map((m) => decodeEntities(m[1]).trim());

  const socials = [];
  for (const raw of hrefs) {
    try {
      const urlObj = new URL(raw);
      const host = urlObj.hostname.replace(/^www\./, '').toLowerCase();
      if (!SOCIALS.some((d) => host === d || host.endsWith('.' + d))) continue;
      urlObj.pathname = urlObj.pathname.split('/').filter(Boolean).join('/');
      if (urlObj.pathname === '/' || FILE_RE.test(urlObj.pathname) || BLOCKED_PATHS.test(urlObj.pathname)) continue;
      if (SITE_LINKS.has(`${host}/${urlObj.pathname}`.toLowerCase())) continue;
      socials.push(urlObj.toString());
    } catch {}
  }

  const { joined } = findJoined(unescaped);

  return {
    username: cleanUser,
    title,
    description,
    avatar,
    banner: backgroundImage || ogImage || null,
    views,
    socials: unique(socials),
    audios,
    backgroundVideo: videos[0] || null,
    uid,
    cursor,
    joined,
  };
}

async function getGunsProfile(username) {
  const cleanUser = username.replace(/^@/, '').trim();
  const url = `https://guns.lol/${encodeURIComponent(cleanUser)}`;

  for (let i = 1; i <= 2; i++) {
    try {
      const res = await request(url, CHROME_UA);
      const nf = notFoundReason(res);
      if (nf) return null;
      if (res.status === 200 && !res.html.includes('Just a moment')) {
        return parseProfile(res.html, cleanUser);
      }
    } catch {}
    await new Promise((r) => setTimeout(r, 800));
  }

  const botRes = await request(url, BOT_UA);
  if (notFoundReason(botRes)) return null;
  if (botRes.status !== 200 || botRes.html.includes('Just a moment')) {
    throw new Error(`guns.lol blocked the request (status ${botRes.status})`);
  }
  return parseProfile(botRes.html, cleanUser);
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
      return interaction.editReply({ content: `Failed to load profile: ${String(err.message).split('\n')[0].slice(0, 300)}` });
    }

    if (!data) {
      const ownerUser = process.env.GUNSLOL_USER;
      return interaction.editReply({
        content: `User not found, check out [${ownerUser}](https://guns.lol/${ownerUser}) tho.`,
        allowedMentions: { parse: [] }
      });
    }

    const profileUrl = `https://guns.lol/${data.username || username}`;
    const displayName = data.title || data.username || username;
    const isVideo = data.backgroundVideo || (data.banner && VIDEO_RE.test(data.banner));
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
    audios.forEach((url, i) => mediaButtons.push({ label: `sound ${i + 1}`, url }));
    if (data.backgroundVideo && isValidUrl(data.backgroundVideo)) mediaButtons.push({ label: 'video', url: data.backgroundVideo });
    if (data.cursor && isValidUrl(data.cursor)) mediaButtons.push({ label: 'cursor', url: data.cursor });

    if (mediaButtons.length > 0) {
      card.addSeparatorComponents(new SeparatorBuilder());
      for (let i = 0; i < mediaButtons.length; i += 5) {
        const row = new ActionRowBuilder();
        mediaButtons.slice(i, i + 5).forEach(({ label, url }) => {
          row.addComponents(new ButtonBuilder().setLabel(label).setStyle(ButtonStyle.Link).setURL(url));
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
    if (data.joined) footerParts.push(`joined <t:${data.joined}:D>`);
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
