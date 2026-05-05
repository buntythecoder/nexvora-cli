import chalk from 'chalk';
import { deleteConfig, readConfig } from '../lib/config.js';

export function logoutCommand() {
  const config = readConfig();
  if (!config || !config.jwt) {
    console.log(chalk.yellow('Already logged out.'));
    return;
  }
  deleteConfig();
  console.log(chalk.green('✔') + ' Logged out.');
}
