import { REST, Routes } from "discord.js";

export async function registerCommands(client) {
    const commands = [
        ...client.commands.values()
    ]
    .map(
        command => command.data.toJSON()
    )

    const rest = new REST({ version: '10' }).setToken(process.env.DISCORD_TOKEN);

    try {
        console.log('Registering slash commands...');
        await rest.put(
            Routes.applicationCommands(process.env.CLIENT_ID),
            { body: commands }
        )
    } catch(error){
        console.error(error)
    }
}