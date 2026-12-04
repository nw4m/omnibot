/*
by wisky =

https://github.com/nw4m/omnibot
https://discord.gg/JRkD2gRbzT
*/

const { SlashCommandBuilder, ContainerBuilder, SeparatorBuilder, MessageFlags, SnowflakeUtil } = require('discord.js');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('snowflake')
    .setDescription('Validate a Discord ID and show its creation date')
    .addStringOption(opt =>
      opt.setName('id').setDescription('The Discord snowflake ID').setRequired(true)
    )
    .setIntegrationTypes([1])
    .setContexts([0, 1, 2]),

  async execute(interaction) {
    const id = interaction.options.getString('id', true).trim();

    if (!/^\d{17,20}$/.test(id)) {
      return interaction.reply({ content: 'Invalid snowflake ID.', flags: 64 });
    }

    let timestamp;
    try {
      timestamp = SnowflakeUtil.timestampFrom(id);
    } catch {
      return interaction.reply({ content: 'Could not parse that ID.', flags: 64 });
    }

    const unix = Math.floor(timestamp / 1000);

    const card = new ContainerBuilder()
      .addTextDisplayComponents(
        (t) => t.setContent('# Snowflake')
      )
      .addSeparatorComponents(new SeparatorBuilder())
      .addTextDisplayComponents(
        (t) => t.setContent(`**ID:** ${id}\n**Created:** <t:${unix}:F> (<t:${unix}:R>)`)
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
