# omnibot

> Bot by **wisky** • Support Server: [discord.gg/JRkD2gRbzT](https://discord.gg/JRkD2gRbzT)

A personal Discord bot with roleplay and utility commands. Runs on discord.js v14, loads commands automatically from `commands/`, and registers them as slash commands that work in servers, DMs, and group chats.

---

## Setup

```bash
git clone https://github.com/nw4m/omnibot.git
cd omnibot
npm install
cp .env.example .env
node index.js
```

Fill in `.env` before running.

---

## Configuration

| Variable | Description |
|----------|-------------|
| `TOKEN` | Your Discord bot token |
| `CLIENT_ID` | Your bot's application ID |
| `OWNERS` | Comma-separated owner user IDs |
| `GIPHY_API_KEY` | Giphy API key for roleplay GIFs ([get one free](https://developers.giphy.com)) |
| `GUNSLOL_USER` | Optional. A guns.lol username suggested by `/gunslol` when a profile isn't found |

All commands are **owner only**. Only IDs listed in `OWNERS` can use them.

---

## Utility Commands

| Command | Description |
|---------|-------------|
| `/avatar [user]` | Avatar and banner of a user |
| `/send <msg>` | Make the bot post a message |
| `/userinfo [user]` | Username, ID, creation date, avatar, badges |
| `/ping` | Round-trip latency and WebSocket ping |
| `/snowflake <id>` | Validate a Discord ID and show its creation date |
| `/base64 <mode> <text>` | Encode or decode base64 |
| `/hash <algorithm> <text>` | Hash text with md5, sha1, sha256 or sha512 |
| `/timestamp [date] [time] [utc_offset]` | Show every Discord timestamp format |
| `/color <hex>` | Show HEX, RGB and HSL with accent preview |
| `/github <query>` | Look up a GitHub user or repository |
| `/regex <pattern> <text> [flags]` | Test a regex pattern (1s timeout) |
| `/gunslol <username>` | guns.lol profile card: bio, views, UID, sound/video/cursor links, connections |
 

---

## Roleplay Commands

Commands with `<user>` target someone and show a back button. Solo commands have no target.

**Targeted**

| Command | Description |
|---------|-------------|
| `/hug <user>` | Hug someone |
| `/kiss <user>` | Kiss someone |
| `/pat <user>` | Pat someone |
| `/slap <user>` | Slap someone |
| `/poke <user>` | Poke someone |
| `/tickle <user>` | Tickle someone |
| `/lick <user>` | Lick someone |
| `/kill <user>` | Kill someone |
| `/deathstare <user>` | Death stare someone |
| `/cuddle <user>` | Cuddle someone |
| `/highfive <user>` | High five someone |
| `/handshake <user>` | Shake hands with someone |
| `/handhold <user>` | Hold hands with someone |
| `/bite <user>` | Bite someone |
| `/punch <user>` | Punch someone |
| `/kick <user>` | Kick someone |
| `/wave <user>` | Wave at someone |
| `/feed <user>` | Feed someone |
| `/yeet <user>` | Yeet someone |
| `/baka <user>` | Call someone baka |

**Solo**

| Command | Description |
|---------|-------------|
| `/dance` | Dance |
| `/cry` | Cry |
| `/laugh` | Laugh |
| `/smile` | Smile |
| `/blush` | Blush |
| `/wink` | Wink |
| `/thumbsup` | Thumbs up |
| `/clap` | Clap |
| `/bow` | Bow |
| `/salute` | Salute |
| `/facepalm` | Facepalm |
| `/shrug` | Shrug |
| `/sleep` | Sleep |
| `/eat` | Eat |
| `/run` | Run |
| `/hmph` | Hmph |
| `/pout` | Pout |
| `/smug` | Look smug |
| `/think` | Think |
| `/bored` | Look bored |
| `/happy` | Be happy |
| `/yawn` | Yawn |
| `/nod` | Nod |
| `/nope` | Nope |
| `/lurk` | Lurk |

---

## Project Structure

```
omnibot/
├── commands/
│   ├── avatar.js
│   ├── send.js
│   ├── userinfo.js
│   ├── ping.js
│   ├── snowflake.js
│   ├── base64.js
│   ├── hash.js
│   ├── timestamp.js
│   ├── color.js
│   ├── github.js
│   ├── regex.js
|   ├── gunslol.js
│   └── roleplay/
│       └── ... (45 commands)
├── lib/
│   ├── nekoHelper.js
│   ├── gifHelper.js
│   └── roleplayHelper.js
├── index.js
├── .env
└── .env.example
```

---

## License

This project is source available. You may build your own version but you may not redistribute it as your own.
