/*
by wisky =

https://github.com/nw4m/omnibot
https://discord.gg/JRkD2gRbzT
*/

const { SlashCommandBuilder, ContainerBuilder, SeparatorBuilder, MessageFlags } = require('discord.js');

function hexToRgb(hex) {
  const n = parseInt(hex, 16);
  return { r: (n >> 16) & 0xff, g: (n >> 8) & 0xff, b: n & 0xff };
}

function rgbToHsl(r, g, b) {
  r /= 255; g /= 255; b /= 255;
  const max = Math.max(r, g, b), min = Math.min(r, g, b);
  let h, s;
  const l = (max + min) / 2;
  if (max === min) {
    h = s = 0;
  } else {
    const d = max - min;
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
    switch (max) {
      case r: h = ((g - b) / d + (g < b ? 6 : 0)) / 6; break;
      case g: h = ((b - r) / d + 2) / 6; break;
      default: h = ((r - g) / d + 4) / 6;
    }
  }
  return { h: Math.round(h * 360), s: Math.round(s * 100), l: Math.round(l * 100) };
}

module.exports = {
  data: new SlashCommandBuilder()
    .setName('color')
    .setDescription('Show HEX, RGB and HSL for a color')
    .addStringOption(opt =>
      opt.setName('hex').setDescription('Hex color code, e.g. #5865F2 or 5865F2').setRequired(true)
    )
    .setIntegrationTypes([1])
    .setContexts([0, 1, 2]),

  async execute(interaction) {
    const raw = interaction.options.getString('hex', true).trim().replace(/^#/, '');

    if (!/^[0-9a-fA-F]{6}$/.test(raw)) {
      return interaction.reply({ content: 'Invalid hex color. Use 6 hex digits, e.g. `5865F2`.', flags: 64 });
    }

    const { r, g, b } = hexToRgb(raw);
    const { h, s, l } = rgbToHsl(r, g, b);
    const decimal = parseInt(raw, 16);

    const card = new ContainerBuilder()
      .setAccentColor(decimal)
      .addTextDisplayComponents(
        (t) => t.setContent(`# #${raw.toUpperCase()}`)
      )
      .addSeparatorComponents(new SeparatorBuilder())
      .addTextDisplayComponents(
        (t) => t.setContent(`**HEX:** \`#${raw.toUpperCase()}\`\n**RGB:** \`rgb(${r}, ${g}, ${b})\`\n**HSL:** \`hsl(${h}, ${s}%, ${l}%)\``)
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
