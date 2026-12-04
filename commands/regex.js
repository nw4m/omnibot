/*
by wisky =

https://github.com/nw4m/omnibot
https://discord.gg/JRkD2gRbzT
*/

const { SlashCommandBuilder, ContainerBuilder, SeparatorBuilder, MessageFlags } = require('discord.js');
const { Worker, isMainThread, parentPort, workerData } = require('worker_threads');

function runRegexWorker(pattern, flags, text) {
  return new Promise((resolve, reject) => {
    const code = `
      const { parentPort, workerData } = require('worker_threads');
      const { pattern, flags, text } = workerData;
      try {
        const re = new RegExp(pattern, flags);
        const matches = [];
        let m;
        if (re.global || re.sticky) {
          while ((m = re.exec(text)) !== null) {
            matches.push({ full: m[0], groups: Array.from(m).slice(1), index: m.index });
            if (matches.length >= 20) break;
          }
        } else {
          m = re.exec(text);
          if (m) matches.push({ full: m[0], groups: Array.from(m).slice(1), index: m.index });
        }
        parentPort.postMessage({ ok: true, matches });
      } catch (e) {
        parentPort.postMessage({ ok: false, error: e.message });
      }
    `;
    const worker = new Worker(code, { eval: true, workerData: { pattern, flags, text } });
    const timer = setTimeout(() => { worker.terminate(); reject(new Error('timeout')); }, 1000);
    worker.on('message', (msg) => { clearTimeout(timer); resolve(msg); });
    worker.on('error', (err) => { clearTimeout(timer); reject(err); });
  });
}

module.exports = {
  data: new SlashCommandBuilder()
    .setName('regex')
    .setDescription('Test a regex pattern against text')
    .addStringOption(opt =>
      opt.setName('pattern').setDescription('The regex pattern').setRequired(true)
    )
    .addStringOption(opt =>
      opt.setName('text').setDescription('The text to test').setRequired(true)
    )
    .addStringOption(opt =>
      opt.setName('flags').setDescription('Regex flags, e.g. gi').setRequired(false)
    )
    .setIntegrationTypes([1])
    .setContexts([0, 1, 2]),

  async execute(interaction) {
    const pattern = interaction.options.getString('pattern', true);
    const text    = interaction.options.getString('text', true);
    const flags   = (interaction.options.getString('flags') ?? '').replace(/[^gimsuy]/g, '');

    await interaction.deferReply({ flags: 64 });

    let result;
    try {
      result = await runRegexWorker(pattern, flags, text);
    } catch (err) {
      if (err.message === 'timeout') {
        return interaction.editReply({ content: 'Regex timed out (possible catastrophic backtracking).', allowedMentions: { parse: [] } });
      }
      return interaction.editReply({ content: `Error: ${err.message}`, allowedMentions: { parse: [] } });
    }

    if (!result.ok) {
      return interaction.editReply({ content: `Invalid regex: ${result.error}`, allowedMentions: { parse: [] } });
    }

    const matches = result.matches;

    let body;
    if (matches.length === 0) {
      body = 'No matches found.';
    } else {
      body = matches.map((m, i) => {
        let line = `**Match ${i + 1}** at index ${m.index}: \`${m.full}\``;
        if (m.groups.length > 0) {
          line += '\n  Groups: ' + m.groups.map((g, j) => `\`$${j + 1}\` = \`${g ?? 'undefined'}\``).join(', ');
        }
        return line;
      }).join('\n');
    }

    if (body.length > 3800) body = body.slice(0, 3800) + '\n...(truncated)';

    const card = new ContainerBuilder()
      .addTextDisplayComponents(
        (t) => t.setContent('# Regex')
      )
      .addSeparatorComponents(new SeparatorBuilder())
      .addTextDisplayComponents(
        (t) => t.setContent(`**Pattern:** \`/${pattern}/${flags}\`\n**Matches:** ${matches.length}`)
      )
      .addSeparatorComponents(new SeparatorBuilder())
      .addTextDisplayComponents(
        (t) => t.setContent(body)
      );

    await interaction.editReply({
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
