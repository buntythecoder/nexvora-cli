import { existsSync } from 'fs';
import chalk from 'chalk';
import ora from 'ora';
import { requireAuth } from '../lib/config.js';
import { submitTask, uploadContext } from '../lib/api.js';
import { pollUntilDone } from '../lib/poll.js';

const MODEL_MAP = {
  'gemini-flash': 'GEMINI_FLASH',
  'gemini-pro': 'GEMINI_PRO',
  'claude-haiku': 'CLAUDE_HAIKU',
  'claude-sonnet': 'CLAUDE_SONNET',
  'claude-opus': 'CLAUDE_OPUS',
  'gpt-4o': 'GPT4O',
  'gpt-4o-mini': 'GPT4O_MINI',
};

export async function submitCommand(prompt, options) {
  const config = requireAuth();
  const { jwt } = config;

  // Resolve model preference
  const modelPreference = options.model
    ? (MODEL_MAP[options.model.toLowerCase()] || options.model.toUpperCase())
    : undefined;

  const mode = options.mode ? options.mode.toUpperCase() : undefined;

  // Submit the task first to get a taskId
  const submitSpinner = ora('Submitting task…').start();
  let task;
  try {
    task = await submitTask(jwt, prompt, modelPreference, mode);
    submitSpinner.succeed(`Task ${chalk.bold(task.taskId)} created (${chalk.cyan(task.status)}) — cost: ${chalk.yellow(task.costCoins + ' coins')}`);
  } catch (err) {
    submitSpinner.fail('Failed to submit task: ' + err.message);
    process.exit(1);
  }

  // Upload context file if provided
  if (options.context) {
    if (!existsSync(options.context)) {
      process.stderr.write(chalk.red('Context file not found: ') + options.context + '\n');
      process.exit(1);
    }
    const ctxSpinner = ora('Uploading context…').start();
    try {
      await uploadContext(jwt, task.taskId, options.context);
      ctxSpinner.succeed('Context uploaded.');
    } catch (err) {
      ctxSpinner.fail('Context upload failed: ' + err.message);
      // Non-fatal — task was already submitted; warn and continue
      process.stderr.write(chalk.yellow('Warning: task submitted without context.\n'));
    }
  }

  // Poll until done
  const pollSpinner = ora('Waiting for result…').start();
  try {
    const done = await pollUntilDone(jwt, task.taskId, status => {
      pollSpinner.text = `Status: ${chalk.cyan(status)} — polling every 5 s…`;
    });

    if (done.status === 'COMPLETED') {
      pollSpinner.succeed('Task completed.');
      console.log('\n' + chalk.bold('Result:'));
      console.log(done.result || '(no result)');
    } else {
      pollSpinner.fail(`Task ${chalk.bold(done.status)}.`);
      if (done.failureReason) {
        process.stderr.write(chalk.red('Reason: ') + done.failureReason + '\n');
      }
      process.exit(1);
    }
  } catch (err) {
    if (err.timeout) {
      pollSpinner.fail('Timeout: task did not complete within 10 minutes.');
    } else {
      pollSpinner.fail('Polling error: ' + err.message);
    }
    process.exit(1);
  }
}
