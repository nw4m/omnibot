/*
by wisky =

https://github.com/nw4m/omnibot
https://discord.gg/JRkD2gRbzT
*/

const { SlashCommandBuilder, ContainerBuilder, SeparatorBuilder, MessageFlags } = require('discord.js');
const crypto = require('crypto');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('hash')
    .setDescription('Hash text with a chosen algorithm')
    .addStringOption(opt =>
      opt.setName('algorithm').setDescription('The hash algorithm').setRequired(true)
        .addChoices(
          { name: 'md5',    value: 'md5'    },
          { name: 'sha1',   value: 'sha1'   },
          { name: 'sha256', value: 'sha256' },
          { name: 'sha512', value: 'sha512' }
        )
    )
    .addStringOption(opt =>
      opt.setName('text').setDescription('The text to hash').setRequired(true)
    )
    .setIntegrationTypes([1])
    .setContexts([0, 1, 2]),

  async execute(interaction) {
    const algorithm = interaction.options.getString('algorithm', true);
    const text = interaction.options.getString('text', true);

    let result;
    try {
      result = crypto.createHash(algorithm).update(text, 'utf8').digest('hex');
    } catch {
      return interaction.reply({ content: 'Failed to hash input.', flags: 64 });
    }

    const card = new ContainerBuilder()
      .addTextDisplayComponents(
        (t) => t.setContent(`# Hash (${algorithm.toUpperCase()})`)
      )
      .addSeparatorComponents(new SeparatorBuilder())
      .addTextDisplayComponents(
        (t) => t.setContent(`\`\`\`\n${result}\n\`\`\``)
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
