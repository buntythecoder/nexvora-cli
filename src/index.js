import { Command } from 'commander';
import { loginCommand } from './commands/login.js';
import { logoutCommand } from './commands/logout.js';
import { submitCommand } from './commands/submit.js';
import { statusCommand } from './commands/status.js';
import { walletCommand } from './commands/wallet.js';

const program = new Command();

program
  .name('nexvora')
  .description('CLI for the NexVora AgentVerse platform')
  .version('0.1.0');

program
  .command('login')
  .description('Log in to NexVora')
  .option('-e, --email <email>', 'email address')
  .action(loginCommand);

program
  .command('logout')
  .description('Log out and clear credentials')
  .action(logoutCommand);

program
  .command('submit <prompt>')
  .description('Submit a task to an agent')
  .option('-m, --model <model>', 'model preference (e.g. claude-sonnet, gpt-4o)')
  .option('--mode <mode>', 'execution mode (e.g. FAST, THOROUGH)')
  .option('-c, --context <file>', 'path to a context file to upload with the task')
  .action(submitCommand);

program
  .command('status <taskId>')
  .description('Check the status of a task')
  .action(statusCommand);

program
  .command('wallet')
  .description('Show your coin balance')
  .action(walletCommand);

export { program };
