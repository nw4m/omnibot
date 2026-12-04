/*
by wisky =

https://github.com/nw4m/omnibot
https://discord.gg/JRkD2gRbzT
*/

const { SlashCommandBuilder, ContainerBuilder, SeparatorBuilder, MessageFlags } = require('discord.js');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('timestamp')
    .setDescription('Show every Discord timestamp format for a date')
    .addStringOption(opt =>
      opt.setName('date').setDescription('Date in YYYY-MM-DD format (default: today)').setRequired(false)
    )
    .addStringOption(opt =>
      opt.setName('time').setDescription('Time in HH:MM format (default: 00:00)').setRequired(false)
    )
    .addIntegerOption(opt =>
      opt.setName('utc_offset').setDescription('UTC offset in hours, e.g. 2 for UTC+2 (default: 0)').setRequired(false)
    )
    .setIntegrationTypes([1])
    .setContexts([0, 1, 2]),

  async execute(interaction) {
    const dateStr = interaction.options.getString('date');
    const timeStr = interaction.options.getString('time') ?? '00:00';
    const offset  = interaction.options.getInteger('utc_offset') ?? 0;

    let unix;
    try {
      const base = dateStr ? `${dateStr}T${timeStr}:00Z` : new Date().toISOString();
      const ms   = new Date(base).getTime() - offset * 3600 * 1000;
      if (isNaN(ms)) throw new Error();
      unix = Math.floor(ms / 1000);
    } catch {
      return interaction.reply({ content: 'Invalid date or time format.', flags: 64 });
    }

    const styles = [
      { style: 't', label: 'Short Time'      },
      { style: 'T', label: 'Long Time'       },
      { style: 'd', label: 'Short Date'      },
      { style: 'D', label: 'Long Date'       },
      { style: 'f', label: 'Short Date/Time' },
      { style: 'F', label: 'Long Date/Time'  },
      { style: 'R', label: 'Relative'        },
    ];

    const lines = styles.map(({ style, label }) =>
      `**${label}:** <t:${unix}:${style}> — \`<t:${unix}:${style}>\``
    ).join('\n');

    const card = new ContainerBuilder()
      .addTextDisplayComponents(
        (t) => t.setContent('# Timestamp')
      )
      .addSeparatorComponents(new SeparatorBuilder())
      .addTextDisplayComponents(
        (t) => t.setContent(`**Unix:** \`${unix}\``)
      )
      .addSeparatorComponents(new SeparatorBuilder())
      .addTextDisplayComponents(
        (t) => t.setContent(lines)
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
