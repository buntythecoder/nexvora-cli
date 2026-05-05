import { createInterface } from 'readline';
import chalk from 'chalk';
import { login as apiLogin } from '../lib/api.js';
import { writeConfig, getApiUrl } from '../lib/config.js';

export async function loginCommand(options) {
  const rl = createInterface({ input: process.stdin, output: process.stdout });
  const question = prompt => new Promise(resolve => rl.question(prompt, resolve));

  try {
    const email = options.email || await question('Email: ');
    const password = await questionHidden(rl, 'Password: ');
    rl.close();

    const data = await apiLogin(email, password);

    writeConfig({
      apiUrl: getApiUrl(),
      jwt: data.token || data.accessToken,
      email,
    });

    console.log(chalk.green('✔') + ' Logged in as ' + chalk.bold(email));
  } catch (err) {
    rl.close();
    process.stderr.write(chalk.red('Login failed: ') + err.message + '\n');
    process.exit(1);
  }
}

function questionHidden(rl, prompt) {
  return new Promise(resolve => {
    process.stdout.write(prompt);
    // Disable echoing if possible (TTY only)
    if (process.stdin.isTTY) {
      process.stdin.setRawMode(true);
    }
    let password = '';
    const handler = chunk => {
      const str = chunk.toString();
      for (const ch of str) {
        if (ch === '\r' || ch === '\n') {
          process.stdout.write('\n');
          process.stdin.removeListener('data', handler);
          if (process.stdin.isTTY) {
            process.stdin.setRawMode(false);
          }
          resolve(password);
          return;
        }
        if (ch === '' || ch === '\b') {
          password = password.slice(0, -1);
        } else if (ch !== '') {
          password += ch;
        }
      }
    };
    process.stdin.on('data', handler);
  });
}
