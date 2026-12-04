/*
by wisky =

https://github.com/nw4m/omnibot
https://discord.gg/JRkD2gRbzT
*/

const { SlashCommandBuilder, ContainerBuilder, SeparatorBuilder, MediaGalleryBuilder, MessageFlags } = require('discord.js');

const BADGE_MAP = {
  ActiveDeveloper:        'Active Developer',
  BugHunterLevel1:        'Bug Hunter Level 1',
  BugHunterLevel2:        'Bug Hunter Level 2',
  CertifiedModerator:     'Certified Moderator',
  HypeSquadOnlineHouse1:  'HypeSquad Bravery',
  HypeSquadOnlineHouse2:  'HypeSquad Brilliance',
  HypeSquadOnlineHouse3:  'HypeSquad Balance',
  Hypesquad:              'HypeSquad Events',
  Partner:                'Partnered Server Owner',
  PremiumEarlySupporter:  'Early Supporter',
  Staff:                  'Discord Staff',
  VerifiedBot:            'Verified Bot',
  VerifiedDeveloper:      'Early Verified Bot Developer',
};

module.exports = {
  data: new SlashCommandBuilder()
    .setName('userinfo')
    .setDescription('Get information about a user')
    .addUserOption(opt =>
      opt.setName('user').setDescription('The user to look up').setRequired(false)
    )
    .setIntegrationTypes([1])
    .setContexts([0, 1, 2]),

  async execute(interaction) {
    const target = interaction.options.getUser('user') ?? interaction.user;
    const fetched = await interaction.client.users.fetch(target.id, { force: true });

    const created = `<t:${Math.floor(fetched.createdTimestamp / 1000)}:F>`;
    const avatarURL = fetched.displayAvatarURL({ size: 256, extension: 'png' });

    const flags = fetched.flags?.toArray() ?? [];
    const badges = flags.map(f => BADGE_MAP[f] ?? f).join(', ') || 'None';

    const card = new ContainerBuilder()
      .addTextDisplayComponents(
        (t) => t.setContent(`# ${fetched.username}`)
      )
      .addSeparatorComponents(new SeparatorBuilder())
      .addMediaGalleryComponents(
        new MediaGalleryBuilder().addItems([{ media: { url: avatarURL } }])
      )
      .addTextDisplayComponents(
        (t) => t.setContent(`**ID:** ${fetched.id}\n**Created:** ${created}\n**Badges:** ${badges}`)
      );

    await interaction.reply({
      flags: MessageFlags.IsComponentsV2 | 64,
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
