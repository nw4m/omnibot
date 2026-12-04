/*
by wisky =

https://github.com/nw4m/omnibot
https://discord.gg/JRkD2gRbzT
*/

const { SlashCommandBuilder, ContainerBuilder, SeparatorBuilder, MessageFlags } = require('discord.js');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('base64')
    .setDescription('Encode or decode base64')
    .addStringOption(opt =>
      opt.setName('mode').setDescription('encode or decode').setRequired(true)
        .addChoices({ name: 'encode', value: 'encode' }, { name: 'decode', value: 'decode' })
    )
    .addStringOption(opt =>
      opt.setName('text').setDescription('The text to process').setRequired(true)
    )
    .setIntegrationTypes([1])
    .setContexts([0, 1, 2]),

  async execute(interaction) {
    const mode = interaction.options.getString('mode', true);
    const text = interaction.options.getString('text', true);

    let result;
    try {
      if (mode === 'encode') {
        result = Buffer.from(text, 'utf8').toString('base64');
      } else {
        if (!/^[A-Za-z0-9+/]*={0,2}$/.test(text)) {
          return interaction.reply({ content: 'Invalid base64 input.', flags: 64 });
        }
        result = Buffer.from(text, 'base64').toString('utf8');
      }
    } catch {
      return interaction.reply({ content: 'Failed to process input.', flags: 64 });
    }

    const truncated = result.length > 1900 ? result.slice(0, 1900) + '\n...(truncated)' : result;

    const card = new ContainerBuilder()
      .addTextDisplayComponents(
        (t) => t.setContent(`# Base64 ${mode === 'encode' ? 'Encode' : 'Decode'}`)
      )
      .addSeparatorComponents(new SeparatorBuilder())
      .addTextDisplayComponents(
        (t) => t.setContent(`\`\`\`\n${truncated}\n\`\`\``)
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
