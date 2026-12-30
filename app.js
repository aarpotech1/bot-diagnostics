(function () {
  'use strict';

  var STORAGE_KEY = 'bot-diagnostics-v1';
  var CHECK_TIMEOUT = 8000;
  var AUTO_INTERVAL = 30000;

  var els = {
    stats: document.getElementById('stats'),
    botList: document.getElementById('bot-list'),
    history: document.getElementById('history'),
    summary: document.getElementById('summary'),
    autoCheck: document.getElementById('auto-check'),
    modalRoot: document.getElementById('modal-root')
  };

  var state = loadState();
  var autoTimer = null;

  function uid() {
    return Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
  }

  function makeDemoBot(name, endpoint, reliability) {
    return {
      id: uid(),
      name: name,
      endpoint: endpoint,
      token: '',
      simulated: true,
      reliability: reliability,
      status: 'unknown',
      latency: null,
      httpStatus: null,
      error: null,
      lastCheck: null,
      onlineSince: null
    };
  }

  function defaultState() {
    return {
      bots: [
        makeDemoBot('Support Bot', 'demo://support', 0.92),
        makeDemoBot('Deploy Bot', 'demo://deploy', 0.8),
        makeDemoBot('Alerts Bot', 'demo://alerts', 0.65)
      ],
      events: [],
      autoCheck: true
    };
  }

  function loadState() {
    try {
      var raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return defaultState();
      var parsed = JSON.parse(raw);
      if (!parsed || !Array.isArray(parsed.bots)) return defaultState();
      if (!Array.isArray(parsed.events)) parsed.events = [];
      if (typeof parsed.autoCheck !== 'boolean') parsed.autoCheck = true;
      return parsed;
    } catch (e) {
      return defaultState();
    }
  }

  function saveState() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (e) {
      // Storage may be unavailable; keep running in memory.
    }
  }

  function esc(value) {
    return String(value === null || value === undefined ? '' : value).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  function delay(ms) {
    return new Promise(function (resolve) { setTimeout(resolve, ms); });
  }

  function timeAgo(ts) {
    if (!ts) return '—';
    var sec = Math.floor((Date.now() - ts) / 1000);
    if (sec < 5) return 'just now';
    if (sec < 60) return sec + 's ago';
    var min = Math.floor(sec / 60);
    if (min < 60) return min + 'm ago';
    var hr = Math.floor(min / 60);
    if (hr < 24) return hr + 'h ago';
    return Math.floor(hr / 24) + 'd ago';
  }

  function formatDuration(ms) {
    if (ms === null || ms === undefined || ms < 0) return '—';
    var sec = Math.floor(ms / 1000);
    var hrs = Math.floor(sec / 3600);
    var mins = Math.floor((sec % 3600) / 60);
    if (hrs > 0) return hrs + 'h ' + mins + 'm';
    if (mins > 0) return mins + 'm';
    return sec + 's';
  }

  function formatClock(ts) {
    var d = new Date(ts);
    var h = d.getHours();
    var m = d.getMinutes();
    var s = d.getSeconds();
    return (h < 10 ? '0' : '') + h + ':' + (m < 10 ? '0' : '') + m + ':' + (s < 10 ? '0' : '') + s;
  }

  function addEvent(bot, status) {
    state.events.unshift({
      id: uid(),
      botId: bot.id,
      botName: bot.name,
      status: status,
      time: Date.now()
    });
    if (state.events.length > 100) state.events.length = 100;
  }

  function applyResult(bot, result) {
    var prev = bot.status;
    bot.lastCheck = Date.now();
    if (result.ok) {
      bot.status = 'online';
      bot.latency = result.latency;
      bot.httpStatus = result.httpStatus === undefined ? null : result.httpStatus;
      bot.error = result.note || null;
      if (prev !== 'online' || !bot.onlineSince) bot.onlineSince = Date.now();
    } else {
      bot.status = 'offline';
      bot.latency = null;
      bot.httpStatus = result.httpStatus === undefined ? null : result.httpStatus;
      bot.error = result.error || 'Unreachable';
      bot.onlineSince = null;
    }
    if (prev !== 'unknown' && prev !== bot.status) {
      addEvent(bot, bot.status);
    }
  }

  async function probe(bot) {
    var controller = new AbortController();
    var timer = setTimeout(function () { controller.abort(); }, CHECK_TIMEOUT);
    var start = performance.now();
    var headers = {};
    if (bot.token) headers.Authorization = 'Bearer ' + bot.token;
    try {
      var res = await fetch(bot.endpoint, {
        method: 'GET',
        headers: headers,
        mode: 'cors',
        cache: 'no-store',
        signal: controller.signal
      });
      clearTimeout(timer);
      var latency = Math.round(performance.now() - start);
      if (res.status >= 500) {
        return { ok: false, error: 'HTTP ' + res.status, httpStatus: res.status };
      }
      return { ok: true, latency: latency, httpStatus: res.status };
    } catch (err) {
      // CORS or network failure: try an opaque request to distinguish
      // "blocked by CORS" from "endpoint is down".
      try {
        var res2 = await fetch(bot.endpoint, {
          method: 'GET',
          mode: 'no-cors',
          cache: 'no-store',
          signal: controller.signal
        });
        clearTimeout(timer);
        var latency2 = Math.round(performance.now() - start);
        if (res2 && (res2.type === 'opaque' || res2.status === 0)) {
          return { ok: true, latency: latency2, httpStatus: null, note: 'Reachable (response blocked by CORS)' };
        }
        return { ok: false, error: 'HTTP ' + res2.status, httpStatus: res2.status };
      } catch (err2) {
        clearTimeout(timer);
        var message = err && err.name === 'AbortError' ? 'Timed out after ' + (CHECK_TIMEOUT / 1000) + 's' : 'Unreachable';
        return { ok: false, error: message };
      }
    }
  }

  async function checkBot(bot) {
    var result;
    if (bot.simulated) {
      var start = performance.now();
      var wait = 60 + Math.random() * 260;
      await delay(wait);
      var online = Math.random() < (bot.reliability === undefined ? 0.85 : bot.reliability);
      result = online
        ? { ok: true, latency: Math.round(performance.now() - start), httpStatus: 200 }
        : { ok: false, error: 'No response (simulated)' };
    } else {
      result = await probe(bot);
    }
    applyResult(bot, result);
    saveState();
    render();
  }

  async function checkAll() {
    var bots = state.bots.slice();
    await Promise.all(bots.map(function (bot) { return checkBot(bot); }));
  }

  function renderStats() {
    var online = 0;
    var offline = 0;
    var latencySum = 0;
    var latencyCount = 0;
    state.bots.forEach(function (bot) {
      if (bot.status === 'online') {
        online++;
        if (typeof bot.latency === 'number') {
          latencySum += bot.latency;
          latencyCount++;
        }
      } else if (bot.status === 'offline') {
        offline++;
      }
    });
    var avg = latencyCount ? Math.round(latencySum / latencyCount) + ' ms' : '—';
    els.stats.innerHTML =
      '<div class="stat-card online"><span class="stat-value">' + online + '</span><span class="stat-label">Online</span></div>' +
      '<div class="stat-card offline"><span class="stat-value">' + offline + '</span><span class="stat-label">Offline</span></div>' +
      '<div class="stat-card"><span class="stat-value">' + avg + '</span><span class="stat-label">Avg latency</span></div>' +
      '<div class="stat-card"><span class="stat-value">' + state.bots.length + '</span><span class="stat-label">Bots</span></div>';
  }

  function renderBots() {
    if (!state.bots.length) {
      els.botList.innerHTML = '<div class="empty">No bots yet. Add a bot to start checking its health.</div>';
      return;
    }
    els.botList.innerHTML = state.bots.map(function (bot) {
      var endpointLabel = bot.simulated ? 'Simulated bot' : esc(bot.endpoint);
      var latency = typeof bot.latency === 'number' ? bot.latency + ' ms' : '—';
      var uptime = bot.status === 'online' && bot.onlineSince ? formatDuration(Date.now() - bot.onlineSince) : '—';
      var errorLine = bot.error && bot.status !== 'online'
        ? '<div class="bot-error">' + esc(bot.error) + '</div>'
        : (bot.error ? '<div class="bot-error" style="color:var(--muted)">' + esc(bot.error) + '</div>' : '');
      return (
        '<article class="bot-card ' + bot.status + '">' +
          '<div class="bot-top">' +
            '<div class="bot-id">' +
              '<span class="dot ' + bot.status + '"></span>' +
              '<div>' +
                '<div class="bot-name">' + esc(bot.name) + '</div>' +
                '<div class="bot-endpoint">' + endpointLabel + '</div>' +
              '</div>' +
            '</div>' +
            '<span class="badge ' + bot.status + '">' + bot.status + '</span>' +
          '</div>' +
          '<div class="metrics">' +
            '<div class="metric"><span class="metric-label">Latency</span><span class="metric-value">' + latency + '</span></div>' +
            '<div class="metric"><span class="metric-label">Uptime</span><span class="metric-value">' + uptime + '</span></div>' +
            '<div class="metric"><span class="metric-label">Last heartbeat</span><span class="metric-value">' + timeAgo(bot.lastCheck) + '</span></div>' +
          '</div>' +
          errorLine +
          '<div class="bot-actions">' +
            '<button class="text-btn" data-action="check" data-id="' + bot.id + '">Check now</button>' +
            '<button class="text-btn" data-action="edit" data-id="' + bot.id + '">Edit</button>' +
            '<button class="text-btn danger" data-action="delete" data-id="' + bot.id + '">Delete</button>' +
          '</div>' +
        '</article>'
      );
    }).join('');
  }

  function renderHistory() {
    if (!state.events.length) {
      els.history.innerHTML = '<div class="empty">No status changes yet. History will appear when a bot goes online or offline.</div>';
      return;
    }
    els.history.innerHTML = state.events.map(function (ev) {
      return (
        '<div class="history-item">' +
          '<span class="dot ' + ev.status + '"></span>' +
          '<span class="history-text"><strong>' + esc(ev.botName) + '</strong> went ' + esc(ev.status) + '</span>' +
          '<span class="history-time">' + formatClock(ev.time) + '</span>' +
        '</div>'
      );
    }).join('');
  }

  function render() {
    renderStats();
    renderBots();
    renderHistory();
    els.summary.textContent = 'Monitoring ' + state.bots.length + (state.bots.length === 1 ? ' bot' : ' bots');
    els.autoCheck.checked = state.autoCheck;
  }

  function openModal(bot) {
    var editing = !!bot;
    var b = bot || { name: '', endpoint: '', token: '' };
    els.modalRoot.innerHTML =
      '<div class="modal-backdrop" data-action="close-modal">' +
        '<form class="modal" id="bot-form">' +
          '<h3>' + (editing ? 'Edit bot' : 'Add bot') + '</h3>' +
          '<div class="field">' +
            '<label for="f-name">Name</label>' +
            '<input id="f-name" name="name" placeholder="Support Bot" value="' + esc(b.name) + '" required>' +
          '</div>' +
          '<div class="field">' +
            '<label for="f-endpoint">Health endpoint URL</label>' +
            '<input id="f-endpoint" name="endpoint" placeholder="https://mybot.example.com/health" value="' + esc(b.endpoint) + '">' +
          '</div>' +
          '<div class="field">' +
            '<label for="f-token">Bearer token (optional)</label>' +
            '<input id="f-token" name="token" type="password" placeholder="Token for the health endpoint" value="' + esc(b.token) + '">' +
          '</div>' +
          '<p class="hint">Leave the URL empty to create a simulated bot for testing the dashboard.</p>' +
          '<div class="modal-actions">' +
            '<button type="button" class="secondary" data-action="close-modal">Cancel</button>' +
            '<button type="submit" class="primary">' + (editing ? 'Save' : 'Add bot') + '</button>' +
          '</div>' +
        '</form>' +
      '</div>';
    var form = document.getElementById('bot-form');
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var name = form.name.value.trim();
      var endpoint = form.endpoint.value.trim();
      var token = form.token.value.trim();
      if (!name) return;
      if (editing) {
        bot.name = name;
        bot.token = token;
        if (endpoint !== bot.endpoint) {
          bot.endpoint = endpoint;
          bot.simulated = !endpoint;
          bot.status = 'unknown';
          bot.latency = null;
          bot.onlineSince = null;
          bot.lastCheck = null;
          bot.error = null;
        }
      } else {
        state.bots.push({
          id: uid(),
          name: name,
          endpoint: endpoint || 'simulated://' + name.toLowerCase().replace(/\s+/g, '-'),
          token: token,
          simulated: !endpoint,
          reliability: 0.85,
          status: 'unknown',
          latency: null,
          httpStatus: null,
          error: null,
          lastCheck: null,
          onlineSince: null
        });
      }
      saveState();
      closeModal();
      render();
    });
    var nameInput = document.getElementById('f-name');
    if (nameInput) nameInput.focus();
  }

  function closeModal() {
    els.modalRoot.innerHTML = '';
  }

  function findBot(id) {
    for (var i = 0; i < state.bots.length; i++) {
      if (state.bots[i].id === id) return state.bots[i];
    }
    return null;
  }

  document.addEventListener('click', function (e) {
    var target = e.target.closest('[data-action]');
    if (!target) return;
    var action = target.getAttribute('data-action');
    var id = target.getAttribute('data-id');

    if (action === 'close-modal') {
      if (target.classList.contains('modal-backdrop') && e.target !== target) return;
      closeModal();
      return;
    }
    if (action === 'check' && id) {
      var bot = findBot(id);
      if (bot) checkBot(bot);
      return;
    }
    if (action === 'edit' && id) {
      var editBot = findBot(id);
      if (editBot) openModal(editBot);
      return;
    }
    if (action === 'delete' && id) {
      var delBot = findBot(id);
      if (!delBot) return;
      if (!confirm('Delete ' + delBot.name + '?')) return;
      state.bots = state.bots.filter(function (b) { return b.id !== id; });
      saveState();
      render();
      return;
    }
  });

  document.getElementById('btn-add').addEventListener('click', function () {
    openModal(null);
  });

  document.getElementById('btn-check-all').addEventListener('click', function () {
    checkAll();
  });

  document.getElementById('btn-clear-history').addEventListener('click', function () {
    state.events = [];
    saveState();
    render();
  });

  els.autoCheck.addEventListener('change', function () {
    state.autoCheck = els.autoCheck.checked;
    saveState();
    setupAutoCheck();
  });

  function setupAutoCheck() {
    if (autoTimer) {
      clearInterval(autoTimer);
      autoTimer = null;
    }
    if (state.autoCheck) {
      autoTimer = setInterval(function () {
        if (document.visibilityState === 'visible') checkAll();
      }, AUTO_INTERVAL);
    }
  }

  render();
  setupAutoCheck();
  checkAll();
  setInterval(render, 10000);
})();
