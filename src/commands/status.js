import chalk from 'chalk';
import ora from 'ora';
import { requireAuth } from '../lib/config.js';
import { getTask } from '../lib/api.js';

const STATUS_COLOR = {
  COMPLETED: chalk.green,
  FAILED: chalk.red,
  QUEUED: chalk.yellow,
  PROCESSING: chalk.cyan,
  PENDING_REVIEW: chalk.magenta,
  EVICTION_PENDING: chalk.red,
};

export async function statusCommand(taskId) {
  const { jwt } = requireAuth();
  const spinner = ora('Fetching task…').start();

  try {
    const task = await getTask(jwt, taskId);
    spinner.stop();

    const color = STATUS_COLOR[task.status] || chalk.white;

    console.log(chalk.bold('Task:        ') + task.id);
    console.log(chalk.bold('Status:      ') + color(task.status));
    console.log(chalk.bold('Mode:        ') + (task.mode || '—'));
    console.log(chalk.bold('Model:       ') + (task.modelPreference || '—'));
    console.log(chalk.bold('Cost:        ') + chalk.yellow((task.costCoins ?? task.feeCoins ?? '—') + ' coins'));

    if (task.status === 'COMPLETED') {
      console.log('\n' + chalk.bold('Result:'));
      console.log(task.result || '(no result)');
    } else if (task.status === 'FAILED' && task.failureReason) {
      console.log('\n' + chalk.red('Failure reason: ') + task.failureReason);
    }
  } catch (err) {
    spinner.fail('Could not fetch task: ' + err.message);
    process.exit(1);
  }
}
