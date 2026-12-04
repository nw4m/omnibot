/*
by wisky =

https://github.com/nw4m/omnibot
https://discord.gg/JRkD2gRbzT
*/

const { SlashCommandBuilder, ContainerBuilder, SeparatorBuilder, MediaGalleryBuilder, MessageFlags } = require('discord.js');
const axios = require('axios');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('github')
    .setDescription('Look up a GitHub user or repository')
    .addStringOption(opt =>
      opt.setName('query').setDescription('Username or owner/repo').setRequired(true)
    )
    .setIntegrationTypes([1])
    .setContexts([0, 1, 2]),

  async execute(interaction) {
    const query = interaction.options.getString('query', true).trim();

    await interaction.deferReply({ flags: 64 });

    const isRepo = query.includes('/');
    const url = isRepo
      ? `https://api.github.com/repos/${query}`
      : `https://api.github.com/users/${query}`;

    let data;
    try {
      const res = await axios.get(url, {
        headers: { 'User-Agent': 'omnibot' },
        timeout: 8000
      });
      data = res.data;
    } catch (err) {
      const status = err.response?.status;
      if (status === 404) return interaction.editReply({ content: 'Not found on GitHub.' });
      if (status === 403) return interaction.editReply({ content: 'GitHub rate limit hit. Try again later.' });
      return interaction.editReply({ content: 'Failed to reach GitHub.' });
    }

    let text;
    if (isRepo) {
      const pushed = data.pushed_at ? `<t:${Math.floor(new Date(data.pushed_at).getTime() / 1000)}:R>` : 'N/A';
      text = [
        `**[${data.full_name}](${data.html_url})**`,
        data.description ? `> ${data.description}` : '',
        `**Stars:** ${data.stargazers_count}  **Forks:** ${data.forks_count}  **Issues:** ${data.open_issues_count}`,
        `**Language:** ${data.language ?? 'N/A'}`,
        `**Last push:** ${pushed}`,
        `**License:** ${data.license?.spdx_id ?? 'None'}`,
      ].filter(Boolean).join('\n');
    } else {
      const created = `<t:${Math.floor(new Date(data.created_at).getTime() / 1000)}:D>`;
      text = [
        `**[${data.login}](${data.html_url})**${data.name ? ` — ${data.name}` : ''}`,
        data.bio ? `> ${data.bio}` : '',
        `**Repos:** ${data.public_repos}  **Followers:** ${data.followers}  **Following:** ${data.following}`,
        `**Joined:** ${created}`,
        data.location ? `**Location:** ${data.location}` : '',
        data.blog ? `**Website:** ${data.blog}` : '',
      ].filter(Boolean).join('\n');
    }

    if (text.length > 3800) text = text.slice(0, 3800) + '\n...(truncated)';

    const avatarUrl = !isRepo && data.avatar_url ? data.avatar_url : null;

    const card = new ContainerBuilder()
      .addTextDisplayComponents(
        (t) => t.setContent(`# GitHub ${isRepo ? 'Repository' : 'User'}`)
      )
      .addSeparatorComponents(new SeparatorBuilder())
      .addTextDisplayComponents(
        (t) => t.setContent(text)
      );

    if (avatarUrl) {
      card.addMediaGalleryComponents(
        new MediaGalleryBuilder().addItems([{ media: { url: avatarUrl } }])
      );
    }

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
