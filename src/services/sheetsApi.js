// Google Apps Script Web App API Client
// Uses Content-Type: text/plain;charset=utf-8 to avoid CORS preflight OPTIONS errors.

function normalizeUrl(url) {
  return String(url || '').trim();
}

async function postJson(url, payload, timeoutMs = 20000) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetch(normalizeUrl(url), {
      method: 'POST',
      headers: {
        'Content-Type': 'text/plain;charset=utf-8'
      },
      body: JSON.stringify(payload),
      redirect: 'follow',
      signal: controller.signal
    });
    const text = await res.text();
    let data;
    try {
      data = JSON.parse(text);
    } catch {
      throw new Error('پاسخ نامعتبر از گوگل شیت. مطمئن شوید دسترسی Web App روی Anyone تنظیم شده است.');
    }
    if (!data.ok) {
      throw new Error(data.error || 'خطا در ارتباط با گوگل شیت');
    }
    return data;
  } finally {
    clearTimeout(timer);
  }
}

export const sheetsApi = {
  isValidUrl(url) {
    const clean = normalizeUrl(url);
    return clean.startsWith('https://script.google.com/') && clean.includes('/exec');
  },

  async ping(url) {
    return postJson(url, { action: 'ping' }, 15000);
  },

  async fetchAll(url) {
    return postJson(url, { action: 'list' }, 25000);
  },

  async create(url, transaction) {
    return postJson(url, { action: 'create', transaction });
  },

  async update(url, transaction) {
    return postJson(url, { action: 'update', transaction });
  },

  async remove(url, id) {
    return postJson(url, { action: 'delete', id });
  },

  async syncAll(url, transactions, config) {
    return postJson(url, { action: 'syncAll', transactions, config }, 35000);
  },

  async saveConfig(url, config) {
    return postJson(url, { action: 'saveConfig', config });
  },

  async rebuildReport(url) {
    return postJson(url, { action: 'rebuildReport' });
  }
};
