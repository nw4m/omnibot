/*
by wisky =

https://github.com/nw4m/omnibot
https://discord.gg/JRkD2gRbzT
*/

const { ContainerBuilder, TextDisplayBuilder, SeparatorBuilder, SeparatorSpacingSize, MediaGalleryBuilder, ButtonBuilder, ButtonStyle, ActionRowBuilder, MessageFlags } = require("discord.js");
const { getNekoGif, hasNekoEndpoint } = require("./nekoHelper");
const { getRandomTenorGif } = require("./gifHelper");

const roleplayActions = {
  hug: {
    title: "Hug Time",
    nekoAction: "hug",
    tenorSearch: "anime hug",
    message: (actor, target) => `**${actor.username}** gives **${target.username}** a warm hug`,
    buttonLabel: "Hug Back",
    buttonStyle: ButtonStyle.Primary
  },
  pat: {
    title: "Pat Pat",
    nekoAction: "pat",
    tenorSearch: "anime pat head",
    message: (actor, target) => `**${actor.username}** pats **${target.username}** on the head`,
    buttonLabel: "Pat Back",
    buttonStyle: ButtonStyle.Primary
  },
  kiss: {
    title: "Kiss",
    nekoAction: "kiss",
    tenorSearch: "anime kiss",
    message: (actor, target) => `**${actor.username}** kisses **${target.username}**`,
    buttonLabel: "Kiss Back",
    buttonStyle: ButtonStyle.Danger
  },
  slap: {
    title: "Slap",
    nekoAction: "slap",
    tenorSearch: "anime slap",
    message: (actor, target) => `**${actor.username}** slaps **${target.username}**`,
    buttonLabel: "Slap Back",
    buttonStyle: ButtonStyle.Danger
  },
  poke: {
    title: "Poke",
    nekoAction: "poke",
    tenorSearch: "anime poke",
    message: (actor, target) => `**${actor.username}** pokes **${target.username}**`,
    buttonLabel: "Poke Back",
    buttonStyle: ButtonStyle.Primary
  },
  tickle: {
    title: "Tickle Attack",
    nekoAction: "tickle",
    tenorSearch: "anime tickle",
    message: (actor, target) => `**${actor.username}** tickles **${target.username}**`,
    buttonLabel: "Tickle Back",
    buttonStyle: ButtonStyle.Primary
  },
  kill: {
    title: "Kill Action",
    nekoAction: null,
    tenorSearch: "anime kill",
    message: (actor, target) => `**${actor.username}** eliminates **${target.username}**`,
    buttonLabel: "Fight Back",
    buttonStyle: ButtonStyle.Danger
  },
  lick: {
    title: "Lick",
    nekoAction: null,
    tenorSearch: "anime lick",
    message: (actor, target) => `**${actor.username}** licks **${target.username}**`,
    buttonLabel: "Lick Back",
    buttonStyle: ButtonStyle.Primary
  },
  deathstare: {
    title: "Death Stare",
    nekoAction: "deathstare",
    tenorSearch: "anime death stare",
    message: (actor, target) => `**${actor.username}** gives **${target.username}** a deadly stare`,
    buttonLabel: "Stare Back",
    buttonStyle: ButtonStyle.Danger
  },
  bow: {
    title: "Bow",
    nekoAction: null,
    tenorSearch: "anime bow",
    message: (actor) => `**${actor.username}** takes a bow`,
    buttonLabel: null,
    buttonStyle: null
  },
  clap: {
    title: "Clap",
    nekoAction: null,
    tenorSearch: "anime clap",
    message: (actor) => `**${actor.username}** claps!`,
    buttonLabel: null,
    buttonStyle: null
  },
  salute: {
    title: "Salute",
    nekoAction: null,
    tenorSearch: "anime salute",
    message: (actor) => `**${actor.username}** salutes!`,
    buttonLabel: null,
    buttonStyle: null
  },
  wink: {
    title: "Wink",
    nekoAction: "wink",
    tenorSearch: "anime wink",
    message: (actor) => `**${actor.username}** winks!`,
    buttonLabel: null,
    buttonStyle: null
  },
  blush: {
    title: "Blush",
    nekoAction: "blush",
    tenorSearch: "anime blush",
    message: (actor) => `**${actor.username}** is blushing!`,
    buttonLabel: null,
    buttonStyle: null
  },
  cry: {
    title: "Crying",
    nekoAction: "cry",
    tenorSearch: "anime cry",
    message: (actor) => `**${actor.username}** is crying!`,
    buttonLabel: null,
    buttonStyle: null
  },
  dance: {
    title: "Dance",
    nekoAction: "dance",
    tenorSearch: "anime dance",
    message: (actor) => `**${actor.username}** is dancing!`,
    buttonLabel: null,
    buttonStyle: null
  },
  laugh: {
    title: "Laughing",
    nekoAction: "laugh",
    tenorSearch: "anime laugh",
    message: (actor) => `**${actor.username}** is laughing out loud!`,
    buttonLabel: null,
    buttonStyle: null
  },
  smile: {
    title: "Smiling",
    nekoAction: "smile",
    tenorSearch: "anime smile",
    message: (actor) => `**${actor.username}** is smiling!`,
    buttonLabel: null,
    buttonStyle: null
  },
  sleep: {
    title: "Sleeping",
    nekoAction: "sleep",
    tenorSearch: "anime sleep",
    message: (actor) => `**${actor.username}** is going to sleep!`,
    buttonLabel: null,
    buttonStyle: null
  },
  shrug: {
    title: "Shrug",
    nekoAction: "shrug",
    tenorSearch: "anime shrug",
    message: (actor) => `**${actor.username}** shrugs!`,
    buttonLabel: null,
    buttonStyle: null
  },
  facepalm: {
    title: "Facepalm",
    nekoAction: "facepalm",
    tenorSearch: "anime facepalm",
    message: (actor) => `**${actor.username}** facepalms!`,
    buttonLabel: null,
    buttonStyle: null
  },
  thumbsup: {
    title: "Thumbs Up",
    nekoAction: "thumbsup",
    tenorSearch: "anime thumbs up",
    message: (actor) => `**${actor.username}** gives a thumbs up!`,
    buttonLabel: null,
    buttonStyle: null
  },
  run: {
    title: "Running Away",
    nekoAction: "run",
    tenorSearch: "anime run",
    message: (actor) => `**${actor.username}** is running away!`,
    buttonLabel: null,
    buttonStyle: null
  },
  eat: {
    title: "Eating",
    nekoAction: "eat",
    tenorSearch: "anime eating",
    message: (actor) => `**${actor.username}** is eating!`,
    buttonLabel: null,
    buttonStyle: null
  },
  hmph: {
    title: "Hmph",
    nekoAction: null,
    tenorSearch: "anime hmph",
    message: (actor) => `**${actor.username}** goes hmph!`,
    buttonLabel: null,
    buttonStyle: null
  },
  cuddle: {
    title: "Cuddle",
    nekoAction: "cuddle",
    tenorSearch: "anime cuddle",
    message: (actor, target) => `**${actor.username}** cuddles **${target.username}**`,
    buttonLabel: "Cuddle Back",
    buttonStyle: ButtonStyle.Primary
  },
  highfive: {
    title: "High Five",
    nekoAction: "highfive",
    tenorSearch: "anime high five",
    message: (actor, target) => `**${actor.username}** high fives **${target.username}**`,
    buttonLabel: "High Five Back",
    buttonStyle: ButtonStyle.Primary
  },
  handshake: {
    title: "Handshake",
    nekoAction: "handshake",
    tenorSearch: "anime handshake",
    message: (actor, target) => `**${actor.username}** shakes hands with **${target.username}**`,
    buttonLabel: "Shake Back",
    buttonStyle: ButtonStyle.Primary
  },
  handhold: {
    title: "Hand Hold",
    nekoAction: "handhold",
    tenorSearch: "anime hold hands",
    message: (actor, target) => `**${actor.username}** holds hands with **${target.username}**`,
    buttonLabel: "Hold Back",
    buttonStyle: ButtonStyle.Primary
  },
  bite: {
    title: "Bite",
    nekoAction: "bite",
    tenorSearch: "anime bite",
    message: (actor, target) => `**${actor.username}** bites **${target.username}**`,
    buttonLabel: "Bite Back",
    buttonStyle: ButtonStyle.Danger
  },
  punch: {
    title: "Punch",
    nekoAction: "punch",
    tenorSearch: "anime punch",
    message: (actor, target) => `**${actor.username}** punches **${target.username}**`,
    buttonLabel: "Punch Back",
    buttonStyle: ButtonStyle.Danger
  },
  kick: {
    title: "Kick",
    nekoAction: "kick",
    tenorSearch: "anime kick",
    message: (actor, target) => `**${actor.username}** kicks **${target.username}**`,
    buttonLabel: "Kick Back",
    buttonStyle: ButtonStyle.Danger
  },
  wave: {
    title: "Wave",
    nekoAction: "wave",
    tenorSearch: "anime wave",
    message: (actor, target) => `**${actor.username}** waves at **${target.username}**`,
    buttonLabel: "Wave Back",
    buttonStyle: ButtonStyle.Primary
  },
  feed: {
    title: "Feed",
    nekoAction: "feed",
    tenorSearch: "anime feed",
    message: (actor, target) => `**${actor.username}** feeds **${target.username}**`,
    buttonLabel: "Feed Back",
    buttonStyle: ButtonStyle.Primary
  },
  yeet: {
    title: "Yeet",
    nekoAction: "yeet",
    tenorSearch: "anime yeet",
    message: (actor, target) => `**${actor.username}** yeets **${target.username}**`,
    buttonLabel: "Yeet Back",
    buttonStyle: ButtonStyle.Danger
  },
  baka: {
    title: "Baka",
    nekoAction: "baka",
    tenorSearch: "anime baka",
    message: (actor, target) => `**${actor.username}** calls **${target.username}** a baka`,
    buttonLabel: "Baka Back",
    buttonStyle: ButtonStyle.Danger
  },
  pout: {
    title: "Pout",
    nekoAction: "pout",
    tenorSearch: "anime pout",
    message: (actor) => `**${actor.username}** is pouting!`,
    buttonLabel: null,
    buttonStyle: null
  },
  smug: {
    title: "Smug",
    nekoAction: "smug",
    tenorSearch: "anime smug",
    message: (actor) => `**${actor.username}** looks smug!`,
    buttonLabel: null,
    buttonStyle: null
  },
  think: {
    title: "Think",
    nekoAction: "think",
    tenorSearch: "anime think",
    message: (actor) => `**${actor.username}** is thinking...`,
    buttonLabel: null,
    buttonStyle: null
  },
  bored: {
    title: "Bored",
    nekoAction: "bored",
    tenorSearch: "anime bored",
    message: (actor) => `**${actor.username}** is bored!`,
    buttonLabel: null,
    buttonStyle: null
  },
  happy: {
    title: "Happy",
    nekoAction: "happy",
    tenorSearch: "anime happy",
    message: (actor) => `**${actor.username}** is happy!`,
    buttonLabel: null,
    buttonStyle: null
  },
  yawn: {
    title: "Yawn",
    nekoAction: "yawn",
    tenorSearch: "anime yawn",
    message: (actor) => `**${actor.username}** yawns!`,
    buttonLabel: null,
    buttonStyle: null
  },
  nod: {
    title: "Nod",
    nekoAction: "nod",
    tenorSearch: "anime nod",
    message: (actor) => `**${actor.username}** nods!`,
    buttonLabel: null,
    buttonStyle: null
  },
  nope: {
    title: "Nope",
    nekoAction: "nope",
    tenorSearch: "anime nope",
    message: (actor) => `**${actor.username}** says nope!`,
    buttonLabel: null,
    buttonStyle: null
  },
  lurk: {
    title: "Lurk",
    nekoAction: "lurk",
    tenorSearch: "anime lurk",
    message: (actor) => `**${actor.username}** is lurking...`,
    buttonLabel: null,
    buttonStyle: null
  }
};

async function buildRoleplayResponse(action, actor, target, includeButton = true) {
  const actionConfig = roleplayActions[action];
  if (!actionConfig) {
    console.error(`Unknown roleplay action: ${action}`);
    return null;
  }

  try {
    let gifUrl;
    if (actionConfig.nekoAction && hasNekoEndpoint(actionConfig.nekoAction)) {
      gifUrl = await getNekoGif(actionConfig.nekoAction);
    } else {
      gifUrl = await getRandomTenorGif(actionConfig.tenorSearch);
    }

    const container = new ContainerBuilder()
      .addTextDisplayComponents(
        new TextDisplayBuilder().setContent(`# ${actionConfig.title}`)
      )
      .addSeparatorComponents(
        new SeparatorBuilder().setSpacing(SeparatorSpacingSize.Small).setDivider(true)
      );

    if (gifUrl) {
      container.addMediaGalleryComponents(
        new MediaGalleryBuilder().addItems([{ media: { url: gifUrl } }])
      );
    }

    container.addTextDisplayComponents(
      new TextDisplayBuilder().setContent(actionConfig.message(actor, target))
    );

    container.addSeparatorComponents(
      new SeparatorBuilder().setSpacing(SeparatorSpacingSize.Small).setDivider(true)
    );

    if (includeButton && actionConfig.buttonLabel) {
      const respondButton = new ButtonBuilder()
        .setCustomId(`${action}_back_${actor.id}_${target.id}`)
        .setLabel(actionConfig.buttonLabel)
        .setStyle(actionConfig.buttonStyle);

      const buttonRow = new ActionRowBuilder().addComponents(respondButton);
      container.addActionRowComponents(buttonRow);
    }

    return container;
  } catch (error) {
    console.error(`Error building roleplay response for ${action}:`, error);
    return null;
  }
}

async function handleRoleplayButton(interaction, client) {
  const parts = interaction.customId.split("_");
  if (parts.length < 4 || parts[1] !== "back") return false;

  const action = parts[0];
  const actorId = parts[2];
  const targetId = parts[parts.length - 1];

  if (interaction.user.id !== targetId) {
    await interaction.reply({ content: "Only the targeted user can respond.", flags: 64 });
    return true;
  }

  const actionConfig = roleplayActions[action];
  if (!actionConfig) return false;

  await interaction.deferUpdate().catch(() => null);

  const actor = await client.users.fetch(actorId).catch(() => null);
  const target = interaction.user;
  if (!actor) return true;

  const container = await buildRoleplayResponse(action, target, actor, false);
  if (container) {
    await interaction.followUp({ components: [container], flags: MessageFlags.IsComponentsV2 });
  }
  return true;
}

module.exports = { buildRoleplayResponse, roleplayActions, handleRoleplayButton };

/*
by wisky =

https://github.com/nw4m/omnibot
https://discord.gg/JRkD2gRbzT
*/
