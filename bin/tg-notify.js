#!/usr/bin/env node

function printUsage() {
  const usage = `tg-notify "<message>" [--BOT_TOKEN=token] [--CHAT_ID=id] [--BOT_TOPIC=topic]

environment variables:
  TG_NOTIFY_BOT_TOKEN
  TG_NOTIFY_CHAT_ID
  TG_NOTIFY_BOT_TOPIC

examples:
  tg-notify "Backup successful"
  echo "Backup finished" | tg-notify
  tg-notify "Backup successful" --BOT_TOKEN=tokenHere --CHAT_ID=chatId
  tg-notify "Backup successful" --BOT_TOPIC=HomeLab
`;
  process.stdout.write(usage);
}

function parseArgs(argv) {
  const result = {
    messageParts: [],
    botToken: undefined,
    chatId: undefined,
    botTopic: undefined,
    botTopicProvided: false,
    help: false,
    error: undefined
  };

  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i];

    if (arg === '--') {
      result.messageParts.push(...argv.slice(i + 1));
      break;
    }

    if (arg === '-h' || arg === '--help') {
      result.help = true;
      continue;
    }

    if (arg.startsWith('--')) {
      const [key, value] = arg.slice(2).split('=', 2);
      if (key !== 'BOT_TOKEN' && key !== 'CHAT_ID' && key !== 'BOT_TOPIC') {
        result.error = `Unknown argument: ${arg}`;
        break;
      }

      if (key === 'BOT_TOKEN') {
        result.botToken = value;
      } else if (key === 'CHAT_ID') {
        result.chatId = value;
      } else if (key === 'BOT_TOPIC') {
        result.botTopicProvided = true;
        result.botTopic = value === undefined ? '' : value;
      }
      continue;
    }

    if (arg.startsWith('-')) {
      result.error = `Unknown argument: ${arg}`;
      break;
    }

    result.messageParts.push(arg);
  }

  return result;
}

async function readStdin() {
  return new Promise((resolve, reject) => {
    let data = '';
    process.stdin.setEncoding('utf8');
    process.stdin.on('data', (chunk) => {
      data += chunk;
    });
    process.stdin.on('end', () => resolve(data));
    process.stdin.on('error', reject);
  });
}

async function sendTelegramMessage(botToken, chatId, message) {
  const url = `https://api.telegram.org/bot${botToken}/sendMessage`;
  const response = await fetch(url, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({
      chat_id: chatId,
      text: message,
      parse_mode: 'Markdown',
    })
  });

  const bodyText = await response.text();
  let json;
  try {
    json = JSON.parse(bodyText);
  } catch (error) {
    if (!response.ok) {
      throw new Error(`Telegram API error (${response.status}): ${bodyText}`);
    }
    return;
  }

  if (!response.ok || (json && json.ok === false)) {
    const description = json && json.description ? `: ${json.description}` : '';
    throw new Error(`Telegram API error (${response.status})${description}`);
  }
}

async function main() {
  const parsed = parseArgs(process.argv.slice(2));

  if (parsed.error) {
    process.stderr.write(`${parsed.error}\n`);
    printUsage();
    process.exit(1);
  }

  if (parsed.help) {
    printUsage();
    return;
  }

  let message = parsed.messageParts.join(' ').trim();
  if (!message && !process.stdin.isTTY) {
    const stdinData = await readStdin();
    message = stdinData.trim();
  }

  if (!message) {
    process.stderr.write('Message is required.\n');
    printUsage();
    process.exit(1);
  }

  const botToken = parsed.botToken || process.env.TG_NOTIFY_BOT_TOKEN;
  const chatId = parsed.chatId || process.env.TG_NOTIFY_CHAT_ID;
  const botTopic = parsed.botTopicProvided ? parsed.botTopic : process.env.TG_NOTIFY_BOT_TOPIC;

  if (!botToken || !chatId) {
    process.stderr.write('BOT_TOKEN and CHAT_ID are required (args or env).\n');
    printUsage();
    process.exit(1);
  }

  if (botTopic && botTopic.trim()) {
    message = `*${botTopic.trim()}*: ${message}`;
  }

  try {
    await sendTelegramMessage(botToken, chatId, message);
  } catch (error) {
    process.stderr.write(`${error.message}\n`);
    process.exit(1);
  }
}

main().catch((error) => {
  process.stderr.write(`${error.message}\n`);
  process.exit(1);
});
