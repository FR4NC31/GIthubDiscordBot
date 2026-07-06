import { SlashCommandBuilder, EmbedBuilder } from 'discord.js';
import octokit from '../config/octokit.js';

export const data = new SlashCommandBuilder()
  .setName('repo')
  .setDescription('Get info about a GitHub repository')
  .addStringOption(option =>
    option.setName('username')
      .setDescription('GitHub username or organization')
      .setRequired(true))
  .addStringOption(option =>
    option.setName('name')
      .setDescription('Repository name')
      .setRequired(true));

export async function execute(interaction) {
  const owner = interaction.options.getString('username');
  const name = interaction.options.getString('name');

  await interaction.deferReply();

  try {
    const { data } = await octokit.repos.get({ owner, repo: name });

    const embed = new EmbedBuilder()
      .setTitle(data.full_name)
      .setURL(data.html_url)
      .setDescription(data.description || 'No description provided.')
      .addFields(
        { name: '⭐ Stars', value: `${data.stargazers_count}`, inline: true },
        { name: '🍴 Forks', value: `${data.forks_count}`, inline: true },
        { name: '🐛 Open Issues', value: `${data.open_issues_count}`, inline: true },
        { name: '📝 Language', value: data.language || 'N/A', inline: true },
      )
      .setColor(0x0099ff);

    await interaction.editReply({ embeds: [embed] });
  } catch (error) {
    if (error.status === 404) {
      await interaction.editReply(`❌ Repository **${owner}/${name}** not found.`);
    } else {
      console.error(error);
      await interaction.editReply('❌ An error occurred while fetching repository information.');
    }
  }
}