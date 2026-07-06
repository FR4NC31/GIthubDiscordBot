import dotenv from 'dotenv'
dotenv.config()

import fs from 'fs'
import path from 'path'
import { fileURLToPath } from 'url'
import { Client, Collection, GatewayIntentBits } from 'discord.js'
import { registerCommands } from './handlers/registerCommands.js'
import { interactionHandler } from './handlers/interactionHandlers.js'
import { startWebhookServer } from './handlers/webhookHandler.js'

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)

const client = new Client ({
    intents: [
        GatewayIntentBits.Guilds,
    ],
})

client.commands = new Collection()

const commandsPath = path.join(__dirname, 'commands')
const commandFiles = fs.readdirSync(commandsPath).filter(file => file.endsWith('.js'))

for (const file of commandFiles) {
    const filePath = path.join(commandsPath, file)
    const command = await import(`file://${filePath}`)
    client.commands.set(command.data.name, { data: command.data, execute: command.execute })
}

await registerCommands(client)

interactionHandler(client)

client.once('ready', () => {
    console.log(`Logged in as ${client.user.tag}`)
    startWebhookServer(client)
})

client.login(process.env.DISCORD_TOKEN)