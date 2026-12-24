// cloud.js — JSONBin রিয়েল-টাইম সিঙ্ক, লোকাল ব্যাকআপ ও Telegram নোটিফিকেশন

function getDefaultCloudConfig() {
  return {
    bkash: APP_CONFIG.DEFAULT_BKASH || "",
    rocket: APP_CONFIG.DEFAULT_ROCKET || "",
    notice: APP_CONFIG.DEFAULT_NOTICE || ""
  };
}

let cloudState = {
  orders: [],
  users: [],
  tickets: [],
  catalog: typeof DEFAULT_CATALOG !== "undefined" ? [...DEFAULT_CATALOG] : [],
  config: getDefaultCloudConfig()
};

function saveLocalCache(state) {
  try {
    if (!APP_CONFIG.LOCAL_BACKUP_KEY) return;
    localStorage.setItem(APP_CONFIG.LOCAL_BACKUP_KEY, JSON.stringify(state));
  } catch (err) {
    console.warn("Local cache save failed:", err);
  }
}

function loadLocalCache() {
  try {
    if (!APP_CONFIG.LOCAL_BACKUP_KEY) return null;
    const raw = JSON.parse(localStorage.getItem(APP_CONFIG.LOCAL_BACKUP_KEY));
    if (raw && typeof raw === "object") return raw;
  } catch (err) {
    console.warn("Local cache load failed:", err);
  }
  return null;
}

async function fetchCloudState() {
  const binId = APP_CONFIG.JSONBIN_BIN_ID;
  const apiKey = APP_CONFIG.JSONBIN_API_KEY;
  if (!binId || !apiKey) {
    throw new Error("config.js-এ JSONBIN_BIN_ID বা JSONBIN_API_KEY বসানো হয়নি");
  }

  const url = `https://api.jsonbin.io/v3/b/${binId}/latest?meta=false&_t=${Date.now()}`;
  const res = await fetch(url, {
    method: "GET",
    cache: "no-store",
    headers: { "X-Master-Key": apiKey }
  });

  if (!res.ok) throw new Error(`HTTP ${res.status}`);

  const data = await res.json();
  const rec = data && data.record ? data.record : data;
  const fallbackConfig = getDefaultCloudConfig();

  cloudState = {
    orders: Array.isArray(rec?.orders) ? rec.orders : [],
    users: Array.isArray(rec?.users) ? rec.users : [],
    tickets: Array.isArray(rec?.tickets) ? rec.tickets : [],
    catalog:
      Array.isArray(rec?.catalog) && rec.catalog.length
        ? rec.catalog
        : typeof DEFAULT_CATALOG !== "undefined"
          ? [...DEFAULT_CATALOG]
          : [],
    config: {
      bkash: rec?.paymentConfig?.bkashNum || rec?.config?.bkash || fallbackConfig.bkash,
      rocket: rec?.paymentConfig?.rocketNum || rec?.config?.rocket || fallbackConfig.rocket,
      notice: rec?.storeConfig?.liveNotice || rec?.config?.notice || fallbackConfig.notice
    }
  };

  saveLocalCache(cloudState);
  return cloudState;
}

async function saveCloudState(nextState) {
  const binId = APP_CONFIG.JSONBIN_BIN_ID;
  const apiKey = APP_CONFIG.JSONBIN_API_KEY;
  const safeConfig = { ...getDefaultCloudConfig(), ...(nextState?.config || {}) };

  const normalizedState = {
    orders: Array.isArray(nextState?.orders) ? nextState.orders : [],
    users: Array.isArray(nextState?.users) ? nextState.users : [],
    tickets: Array.isArray(nextState?.tickets) ? nextState.tickets : [],
    catalog: Array.isArray(nextState?.catalog) ? nextState.catalog : [],
    config: safeConfig
  };

  saveLocalCache(normalizedState);
  cloudState = { ...normalizedState, config: { ...safeConfig } };

  if (!binId || !apiKey) {
    throw new Error("config.js-এ JSONBIN_BIN_ID বা JSONBIN_API_KEY বসানো হয়নি");
  }

  const url = `https://api.jsonbin.io/v3/b/${binId}`;
  const payload = {
    ...normalizedState,
    paymentConfig: {
      bkashNum: safeConfig.bkash,
      rocketNum: safeConfig.rocket
    },
    storeConfig: {
      liveNotice: safeConfig.notice
    }
  };

  const res = await fetch(url, {
    method: "PUT",
    headers: {
      "Content-Type": "application/json",
      "X-Master-Key": apiKey
    },
    body: JSON.stringify(payload)
  });

  if (!res.ok) throw new Error(`Save HTTP ${res.status}`);
  return await res.json();
}

async function notifyTelegram(text) {
  const token = APP_CONFIG.TELEGRAM_BOT_TOKEN;
  const chatId = APP_CONFIG.TELEGRAM_CHAT_ID;
  if (!token || !chatId) return;

  const cleanText = String(text || "").replace(/<[^>]+>/g, "").trim();
  if (!cleanText) return;

  try {
    const res = await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        chat_id: chatId,
        text: cleanText
      })
    });
    if (!res.ok) {
      console.warn(`Telegram notify failed: HTTP ${res.status}`);
    }
  } catch (err) {
    console.warn("Telegram notify error:", err);
  }
}
