/*
by wisky =

https://github.com/nw4m/omnibot
https://discord.gg/JRkD2gRbzT
*/

const { SlashCommandBuilder, ContainerBuilder, SeparatorBuilder, MessageFlags } = require('discord.js');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('ping')
    .setDescription('Show round-trip latency and WebSocket ping')
    .setIntegrationTypes([1])
    .setContexts([0, 1, 2]),

  async execute(interaction) {
    const sent = await interaction.reply({ content: 'Pinging...', flags: 64, fetchReply: true });
    const roundTrip = sent.createdTimestamp - interaction.createdTimestamp;
    const ws = interaction.client.ws.ping;

    const card = new ContainerBuilder()
      .addTextDisplayComponents(
        (t) => t.setContent('# Ping')
      )
      .addSeparatorComponents(new SeparatorBuilder())
      .addTextDisplayComponents(
        (t) => t.setContent(`**Round-trip:** ${roundTrip}ms\n**WebSocket:** ${ws}ms`)
      );

    await interaction.editReply({
      content: null,
      flags: MessageFlags.IsComponentsV2 | 64,
      components: [card]
    });
  }
};

/*
by wisky =

https://github.com/nw4m/omnibot
https://discord.gg/JRkD2gRbzT
*/
