import express from 'express'

export function startWebhookServer(client) {
    const app = express()
    app.use(express.json())

    app.post('/github-webhook', async (req, res) => {
        const event = req.headers['x-github-event']

        if (event !== 'push') {
            return res.status(200).send('Event ignored')
        }

        const payload = req.body
        const channel = client.channels.cache.get(process.env.DISCORD_CHANNEL_ID)

        if (!channel) {
            console.error(`Channel ${process.env.DISCORD_CHANNEL_ID} not found`)
            return res.status(200).send('Channel not found')
        }

        const commits = payload.commits.map(c =>
            `[\`${c.sha.slice(0, 7)}\`] ${c.message.split('\n')[0]} — ${c.author.name}`
        ).join('\n')

        const message = [
            `**Push by \`${payload.pusher.name}\` to \`${payload.repository.full_name}\`**`,
            `\n📋 **Commits:**\n${commits}`,
            `\n🔗 ${payload.compare}`
        ].join('\n')

        try {
            await channel.send(message)
            res.status(200).send('OK')
        } catch (error) {
            console.error('Error sending webhook message:', error)
            res.status(200).send('Error sending message')
        }
    })

    const PORT = process.env.PORT || process.env.WEBHOOK_PORT || 3000
    app.listen(PORT, () => {
        console.log(`Webhook server listening on port ${PORT}`)
    })
}
