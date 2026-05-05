import { readFileSync } from 'fs';
import { getApiUrl } from './config.js';

async function request(path, options = {}) {
  const url = `${getApiUrl()}${path}`;
  const res = await fetch(url, options);

  if (!res.ok) {
    let message = `HTTP ${res.status}`;
    try {
      const body = await res.json();
      message = body.detail || body.message || body.title || message;
    } catch {
      // non-JSON error body
    }
    const err = new Error(message);
    err.status = res.status;
    throw err;
  }

  const contentType = res.headers.get('content-type') || '';
  if (contentType.includes('application/json')) {
    return res.json();
  }
  return res.text();
}

export function login(email, password) {
  return request('/auth/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password }),
  });
}

export function submitTask(jwt, prompt, modelPreference, mode) {
  const body = { prompt };
  if (modelPreference) body.modelPreference = modelPreference;
  if (mode) body.mode = mode;
  return request('/tasks', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${jwt}`,
    },
    body: JSON.stringify(body),
  });
}

export function getTask(jwt, taskId) {
  return request(`/tasks/${taskId}`, {
    headers: { Authorization: `Bearer ${jwt}` },
  });
}

export function getWallet(jwt) {
  return request('/users/me/wallet', {
    headers: { Authorization: `Bearer ${jwt}` },
  });
}

export function uploadContext(jwt, taskId, filePath) {
  const buffer = readFileSync(filePath);
  const contextText = buffer.toString('utf8');
  return request(`/tasks/${taskId}/context`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${jwt}`,
    },
    body: JSON.stringify({ contextText }),
  });
}
