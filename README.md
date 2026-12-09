# BuddyBot

**A Minecraft companion you can actually see in the world.** BuddyBot is a small, self-hosted browser dashboard for connecting and guiding a separate Minecraft Java player. Follow friends, walk to coordinates, jump, look around, and chat from one tidy control panel.

> Built for Minecraft Java Edition **1.20.1**. BuddyBot is a Mineflayer application, not a Minecraft mod or autonomous AI.

## What it does

- Connects a separate Microsoft-authenticated Java account to a reachable server.
- Follows the nearest visible player or a player you name.
- Walks to coordinates using Mineflayer Pathfinder.
- Sends simple actions and chat messages from a local web dashboard.
- Runs the dashboard on loopback (`127.0.0.1`) by default.

## Quick start

**Requirements:** Node.js 20 or newer, a separate licensed Minecraft Java account, and a server reachable from the computer running BuddyBot.

```sh
git clone https://github.com/squishycatt/buddybot.git
cd buddybot
npm ci
npm start
```

Open [http://localhost:3000](http://localhost:3000), enter the server address, port, and Microsoft account, then select **Connect bot**. On first login, follow Mineflayer's Microsoft device-code prompt in the terminal.

The local health endpoint is available at [http://localhost:3000/health](http://localhost:3000/health).

## Important: account and server access

The bot is a separate Minecraft player and needs its own licensed Java Edition account. It can only join a server that is reachable from the computer running BuddyBot. An invite to an Essential-hosted world does not automatically make that world reachable by a separate client; use a server or tunnel the bot can actually connect to. Server rules and permissions still apply.

The dashboard binds to `127.0.0.1` and is intended for local use. Keep it that way unless you add authentication and understand the network exposure. Never commit Microsoft credentials, tokens, or `.env` files.

## Controls

| Control | Result |
| --- | --- |
| Follow nearest / named player | Follow a visible player |
| Go to coordinates | Navigate to a block position |
| Jump, look, stop | Send a one-shot action or cancel navigation |
| Chat | Send a message as the bot |
| Disconnect | Leave the server |

## Development

```sh
npm ci
npm start
```

The server is in `src/server.js`; the plain HTML, CSS, and browser client live in `public/`. Set `PORT` to change the local dashboard port. The game protocol version is currently pinned to 1.20.1 in the bot configuration.

## Contributing

Bug reports and small, focused pull requests are welcome. Please include the Minecraft version, Node.js version, server type, and relevant logs when reporting a connection issue. Do not include account credentials or authentication tokens.

## License

MIT. See [LICENSE](LICENSE).
