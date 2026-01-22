# tg-notify

CLI tool to send Telegram bot notifications.

## Install

```bash
npm install -g @garydu/tg-notify
```

## Usage

```bash
tg-notify "Backup successful"
```

```bash
echo "Backup finished" | tg-notify
```

```bash
tg-notify "Backup successful" --BOT_TOKEN=tokenHere --CHAT_ID=chatId
```

```bash
tg-notify "Backup successful" --BOT_TOPIC=HomeLab
```

## Notes

- Requires Node.js 18+ (uses built-in `fetch`).
- If a message starts with `-`, use `--` to end flags: `tg-notify -- "--starts-with-dash"`.
- To disable an env-configured topic for a single run, pass `--BOT_TOPIC`.

## Configuration

The CLI reads these environment variables by default:

- `TG_NOTIFY_BOT_TOKEN`
- `TG_NOTIFY_CHAT_ID`
- `TG_NOTIFY_BOT_TOPIC`

Add them to your shell profile (for example `~/.zshrc`) and reload your shell:

```bash
export TG_NOTIFY_BOT_TOKEN=your-token
export TG_NOTIFY_CHAT_ID=your-chat-id
export TG_NOTIFY_BOT_TOPIC=HomeLab
```
