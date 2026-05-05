import { readFileSync, writeFileSync, mkdirSync, rmSync, chmodSync, existsSync } from 'fs';
import { join } from 'path';
import { homedir } from 'os';

const CONFIG_DIR = join(homedir(), '.agentverse');
const CONFIG_PATH = join(CONFIG_DIR, 'config.json');

export function readConfig() {
  if (!existsSync(CONFIG_PATH)) {
    return null;
  }
  try {
    return JSON.parse(readFileSync(CONFIG_PATH, 'utf8'));
  } catch {
    return null;
  }
}

export function writeConfig(config) {
  mkdirSync(CONFIG_DIR, { recursive: true });
  writeFileSync(CONFIG_PATH, JSON.stringify(config, null, 2), 'utf8');
  try {
    chmodSync(CONFIG_PATH, 0o600);
  } catch {
    // chmod not supported on all platforms (Windows) — skip silently
  }
}

export function deleteConfig() {
  if (existsSync(CONFIG_PATH)) {
    rmSync(CONFIG_PATH);
  }
}

export function requireAuth() {
  const config = readConfig();
  if (!config || !config.jwt) {
    process.stderr.write('Not logged in. Run: nexvora login\n');
    process.exit(1);
  }
  return config;
}

export function getApiUrl() {
  const envUrl = process.env.NEXVORA_API_URL;
  if (envUrl) return envUrl.replace(/\/$/, '');
  const config = readConfig();
  if (config && config.apiUrl) return config.apiUrl.replace(/\/$/, '');
  return 'https://api.agentverse.io';
}
