import chalk from 'chalk';
import ora from 'ora';
import { requireAuth } from '../lib/config.js';
import { getWallet } from '../lib/api.js';

export async function walletCommand() {
  const { jwt } = requireAuth();
  const spinner = ora('Fetching wallet…').start();

  try {
    const wallet = await getWallet(jwt);
    spinner.stop();

    console.log(chalk.bold('Coin balance: ') + chalk.yellow(wallet.coinBalance + ' coins'));
    if (wallet.lockedCoins !== undefined && wallet.lockedCoins > 0) {
      console.log(chalk.bold('Locked coins: ') + chalk.gray(wallet.lockedCoins + ' coins'));
    }
  } catch (err) {
    spinner.fail('Could not fetch wallet: ' + err.message);
    process.exit(1);
  }
}
