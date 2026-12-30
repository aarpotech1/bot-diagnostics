(function () {
  'use strict';

  var STORAGE_KEY = 'bot-diagnostics-v1';
  var CHECK_TIMEOUT = 8000;
  var AUTO_TICK = 5000;
  var RETRY_DELAY_MS = 1500;
  var HEARTBEAT_HISTORY_LIMIT = 10;

  var els = {
    stats: document.getElementById('stats'),
    botList: document.getElementById('bot-list'),
    history: document.getElementById('history'),
    historySearch: document.getElementById('history-search'),
    historyClearFilters: document.getElementById('history-clear-filters'),
    historyStatusChips: document.getElementById('history-status-chips'),
    summary: document.getElementById('summary'),
    autoCheck: document.getElementById('auto-check'),
    modalRoot: document.getElementById('modal-root'),
    logBot: document.getElementById('log-bot'),
    logPause: document.getElementById('log-pause'),
    logChips: document.getElementById('log-chips'),
    logSearch: document.getElementById('log-search'),
    logConsole: document.getElementById('log-console'),
    btnExportLogs: document.getElementById('btn-export-logs'),
    logSaveFilter: document.getElementById('log-save-filter'),
    logFilters: document.getElementById('log-filters'),
    cmdBot: document.getElementById('cmd-bot'),
    cmdForm: document.getElementById('cmd-form'),
    cmdInput: document.getElementById('cmd-input'),
    cmdSend: document.getElementById('cmd-send'),
    cmdResult: document.getElementById('cmd-result'),
    cmdHistory: document.getElementById('cmd-history'),
    cmdClear: document.getElementById('cmd-clear'),
    cmdPresets: document.getElementById('cmd-presets'),
    cmdSavePreset: document.getElementById('cmd-save-preset'),
    cmdRunPresets: document.getElementById('cmd-run-presets'),
    cmdBatch: document.getElementById('cmd-batch'),
    incidentFilter: document.getElementById('incident-filter'),
    btnExportIncidents: document.getElementById('btn-export-incidents'),
    btnExportBundle: document.getElementById('btn-export-bundle'),
    bulkSelectAll: document.getElementById('bulk-select-all'),
    bulkCount: document.getElementById('bulk-count'),
    bulkCheck: document.getElementById('bulk-check'),
    bulkMute: document.getElementById('bulk-mute'),
    bulkUnmute: document.getElementById('bulk-unmute'),
    bulkEnv: document.getElementById('bulk-env'),
    bulkThresholds: document.getElementById('bulk-thresholds'),
    bulkBudget: document.getElementById('bulk-budget'),
    bulkFeedback: document.getElementById('bulk-feedback'),
    undoDelaySelect: document.getElementById('undo-delay-select'),
    botSearch: document.getElementById('bot-search'),
    botSearchClear: document.getElementById('bot-search-clear'),
    csvImport: document.getElementById('csv-import'),
    csvFeedback: document.getElementById('csv-feedback'),
    btnImportJson: document.getElementById('btn-import-json'),
    exportBotsCsv: document.getElementById('export-bots-csv'),
    badgeBot: document.getElementById('badge-bot'),
    badgePreview: document.getElementById('badge-preview'),
    badgeMarkdown: document.getElementById('badge-markdown'),
    badgeCopyMd: document.getElementById('badge-copy-md'),
    badgeCopyLink: document.getElementById('badge-copy-link'),
    badgeFeedback: document.getElementById('badge-feedback'),
    themeSelect: document.getElementById('theme-select'),
    alertSoundToggle: document.getElementById('alert-sound-toggle'),
    alertSoundVolume: document.getElementById('alert-sound-volume'),
    alertSoundVolumeLabel: document.getElementById('alert-sound-volume-label'),
    retentionRows: document.getElementById('retention-rows'),
    retentionFeedback: document.getElementById('retention-feedback'),
    passcodeSettings: document.getElementById('passcode-settings'),
    passcodeFeedback: document.getElementById('passcode-feedback'),
    lockRoot: document.getElementById('lock-root'),
    btnSearch: document.getElementById('btn-search'),
    btnQuickAdd: document.getElementById('btn-quick-add'),
    btnShortcuts: document.getElementById('btn-shortcuts'),
    searchRoot: document.getElementById('search-root'),
    prettyJsonCmd: document.getElementById('pretty-json-cmd'),
    prettyJsonWebhook: document.getElementById('pretty-json-webhook'),
    incidents: document.getElementById('incidents'),
    webhookBot: document.getElementById('webhook-bot'),
    webhookList: document.getElementById('webhook-list'),
    testForm: document.getElementById('webhook-composer'),
    testMethod: document.getElementById('test-method'),
    testStatus: document.getElementById('test-status'),
    testBody: document.getElementById('test-body'),
    testResult: document.getElementById('test-result'),
    webhookSearch: document.getElementById('webhook-search'),
    webhookClearFilters: document.getElementById('webhook-clear-filters'),
    webhookExportCsv: document.getElementById('webhook-export-csv'),
    webhookMethodFilter: document.getElementById('webhook-method-filter'),
    webhookStatusFilter: document.getElementById('webhook-status-filter'),
    templateSelect: document.getElementById('template-select'),
    templateSave: document.getElementById('template-save'),
    templateDelete: document.getElementById('template-delete'),
    detailRoot: document.getElementById('detail-root'),
    overview: document.getElementById('overview'),
    btnNotify: document.getElementById('btn-notify'),
    toastRoot: document.getElementById('toast-root'),
    btnExport: document.getElementById('btn-export'),
    fileImport: document.getElementById('file-import'),
    backupFeedback: document.getElementById('backup-feedback'),
    btnExportPrefs: document.getElementById('btn-export-prefs'),
    fileImportPrefs: document.getElementById('file-import-prefs'),
    prefsFeedback: document.getElementById('prefs-feedback'),
    reportRoot: document.getElementById('report-root'),
    btnReport: document.getElementById('btn-report'),
    alertLogRoot: document.getElementById('alertlog-root'),
    btnAlerts: document.getElementById('btn-alerts'),
    wallRoot: document.getElementById('wall-root'),
    btnWall: document.getElementById('btn-wall'),
    shareRoot: document.getElementById('share-root'),
    btnShare: document.getElementById('btn-share'),
    deliveryLogRoot: document.getElementById('deliverylog-root'),
    btnDeliveryLog: document.getElementById('btn-delivery-log'),
    deliveryLogSummary: document.getElementById('delivery-log-summary'),
    deliveryLogRecent: document.getElementById('delivery-log-recent'),
    envFilter: document.getElementById('env-filter'),
    fleetBanner: document.getElementById('fleet-banner'),
    overviewSort: document.getElementById('overview-sort'),
    btnCheckEnv: document.getElementById('btn-check-env'),
    forwardUrl: document.getElementById('forward-url'),
    forwardSave: document.getElementById('forward-save'),
    forwardTest: document.getElementById('forward-test'),
    forwardStatus: document.getElementById('forward-status'),
    forwardQueue: document.getElementById('forward-queue'),
    forwardOverrides: document.getElementById('forward-overrides'),
    forwardRoutes: document.getElementById('forward-routes'),
    digestEnabled: document.getElementById('digest-enabled'),
    digestFrequency: document.getElementById('digest-frequency'),
    digestSend: document.getElementById('digest-send'),
    digestStatus: document.getElementById('digest-status')
  };

  var state = loadState();
  var autoTimer = null;
  applyTheme();
  applyRetention();

  function uid() {
    return Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
  }

  function makeDemoBot(name, endpoint, reliability, environment) {
    return {
      id: uid(),
      name: name,
      endpoint: endpoint,
      checkPath: '',
      checkQuery: '',
      logsUrl: '',
      commandUrl: '',
      eventsUrl: '',
      heartbeatUrl: '',
      heartbeatLastAt: null,
      heartbeatPayload: '',
      heartbeatHistory: [],
      environment: environment || '',
      owner: '',
      tags: [],
      alertWebhookUrl: '',
      runbook: '',
      token: '',
      simulated: true,
      reliability: reliability,
      muted: false,
      errorLogAlerts: true,
      status: 'unknown',
      latency: null,
      httpStatus: null,
      error: null,
      lastCheck: null,
      lastOk: null,
      onlineSince: null,
      latencyHistory: [],
      checkResults: [],
      intervalSec: 30,
      latencyThresholdMs: 300,
      missedHeartbeats: 2,
      uptimeThreshold: 95,
      escalationMinutes: 0,
      responseBudgetMs: 0,
      checkMethod: 'GET',
      checkHeaders: '',
      expectedStatus: 200,
      responseHeaderName: '',
      responseHeaderValue: '',
      healthJsonPath: '',
      healthJsonValue: '',
      retryCount: 2,
      maintenanceStart: '',
      maintenanceEnd: '',
      maintenanceDays: [0, 1, 2, 3, 4, 5, 6]
    };
  }

  function defaultState() {
    return {
      bots: [
        makeDemoBot('Support Bot', 'demo://support', 0.92, 'production'),
        makeDemoBot('Deploy Bot', 'demo://deploy', 0.8, 'staging'),
        makeDemoBot('Alerts Bot', 'demo://alerts', 0.65, 'dev')
      ],
      events: [],
      tests: [],
      incidents: [],
      webhookEvents: [],
      presets: [
        { id: uid(), name: 'Ping', text: '/ping' },
        { id: uid(), name: 'Status', text: '/status' }
      ],
      alertWebhookUrl: '',
      environmentWebhooks: {},
      alertHistory: [],
      digestEnabled: false,
      digestFrequency: 'daily',
      digestLastSent: 0,
      webhookQueue: [],
      deliveryLog: [],
      webhookTemplates: [],
      logFilters: [],
      theme: 'system',
      alertSound: false,
      alertSoundVolume: 0.6,
      passcodeHash: '',
      overviewSort: 'default',
      pinnedBots: [],
      prettyJson: false,
      collapsedPanels: {},
      undoDelaySec: 8,
      retention: { events: 100, tests: 50, incidents: 100, webhookEvents: 100, alertHistory: 100 },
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
      if (!Array.isArray(parsed.tests)) parsed.tests = [];
      if (!Array.isArray(parsed.incidents)) parsed.incidents = [];
      parsed.incidents.forEach(function (inc) {
        if (inc && typeof inc.note !== 'string') inc.note = '';
        if (inc && typeof inc.resolution !== 'string') inc.resolution = '';
        if (inc && inc.severity !== 'low' && inc.severity !== 'high') inc.severity = 'medium';
      });
      if (!Array.isArray(parsed.webhookEvents)) parsed.webhookEvents = [];
      if (!Array.isArray(parsed.presets)) parsed.presets = [];
      parsed.presets = parsed.presets.filter(function (p) {
        return p && typeof p.name === 'string' && typeof p.text === 'string';
      });
      if (typeof parsed.alertWebhookUrl !== 'string') parsed.alertWebhookUrl = '';
      if (!parsed.environmentWebhooks || typeof parsed.environmentWebhooks !== 'object') parsed.environmentWebhooks = {};
      Object.keys(parsed.environmentWebhooks).forEach(function (key) {
        if (typeof parsed.environmentWebhooks[key] !== 'string') delete parsed.environmentWebhooks[key];
      });
      if (!Array.isArray(parsed.alertHistory)) parsed.alertHistory = [];
      parsed.alertHistory = parsed.alertHistory.filter(function (entry) {
        return entry && typeof entry.title === 'string' && typeof entry.type === 'string';
      }).slice(0, 100);
      if (typeof parsed.digestEnabled !== 'boolean') parsed.digestEnabled = false;
      if (parsed.digestFrequency !== 'daily' && parsed.digestFrequency !== 'weekly') parsed.digestFrequency = 'daily';
      if (typeof parsed.digestLastSent !== 'number') parsed.digestLastSent = 0;
      if (!Array.isArray(parsed.deliveryLog)) parsed.deliveryLog = [];
      parsed.deliveryLog = parsed.deliveryLog.filter(function (entry) {
        return entry && typeof entry.channel === 'string' && typeof entry.title === 'string';
      }).slice(0, 200);
      if (!Array.isArray(parsed.webhookQueue)) parsed.webhookQueue = [];
      parsed.webhookQueue = parsed.webhookQueue.filter(function (entry) {
        return entry && typeof entry.url === 'string' && entry.payload && typeof entry.payload === 'object';
      }).slice(0, 20);
      if (parsed.theme !== 'light' && parsed.theme !== 'dark') parsed.theme = 'system';
      if (typeof parsed.passcodeHash !== 'string') parsed.passcodeHash = '';
      if (['default', 'name', 'status', 'latency', 'environment'].indexOf(parsed.overviewSort) === -1) parsed.overviewSort = 'default';
      if (!Array.isArray(parsed.pinnedBots)) parsed.pinnedBots = [];
      parsed.pinnedBots = parsed.pinnedBots.filter(function (id) { return typeof id === 'string' && id; });
      if (typeof parsed.prettyJson !== 'boolean') parsed.prettyJson = false;
      if (!Array.isArray(parsed.webhookTemplates)) parsed.webhookTemplates = [];
      parsed.webhookTemplates = parsed.webhookTemplates.filter(function (t) {
        return t && typeof t.name === 'string';
      }).map(function (t) {
        return {
          id: t.id || uid(),
          name: t.name,
          method: typeof t.method === 'string' ? t.method : 'POST',
          status: typeof t.status === 'number' ? t.status : 200,
          body: typeof t.body === 'string' ? t.body : '{}'
        };
      });
      if (!parsed.collapsedPanels || typeof parsed.collapsedPanels !== 'object') parsed.collapsedPanels = {};
      if (typeof parsed.undoDelaySec !== 'number' || parsed.undoDelaySec < 1) parsed.undoDelaySec = 8;
      if (typeof parsed.alertSound !== 'boolean') parsed.alertSound = false;
      if (typeof parsed.alertSoundVolume !== 'number' || !(parsed.alertSoundVolume >= 0 && parsed.alertSoundVolume <= 1)) parsed.alertSoundVolume = 0.6;
      if (!Array.isArray(parsed.logFilters)) parsed.logFilters = [];
      parsed.logFilters = parsed.logFilters.filter(function (f) {
        return f && typeof f.name === 'string';
      }).map(function (f) {
        return {
          id: f.id || uid(),
          name: f.name,
          level: f.level === 'info' || f.level === 'warn' || f.level === 'error' ? f.level : 'all',
          query: typeof f.query === 'string' ? f.query : ''
        };
      });
      if (!parsed.retention || typeof parsed.retention !== 'object') parsed.retention = {};
      var retentionDefaults = { events: 100, tests: 50, incidents: 100, webhookEvents: 100, alertHistory: 100 };
      Object.keys(retentionDefaults).forEach(function (key) {
        var val = parsed.retention[key];
        if (typeof val !== 'number' || val < 1 || val > 1000) val = retentionDefaults[key];
        parsed.retention[key] = Math.floor(val);
      });
      if (typeof parsed.autoCheck !== 'boolean') parsed.autoCheck = true;
      parsed.bots.forEach(function (bot) {
        if (typeof bot.intervalSec !== 'number' || bot.intervalSec < 5) bot.intervalSec = 30;
        if (typeof bot.latencyThresholdMs !== 'number' || bot.latencyThresholdMs < 1) bot.latencyThresholdMs = 300;
        if (typeof bot.missedHeartbeats !== 'number' || bot.missedHeartbeats < 1) bot.missedHeartbeats = 2;
        if (typeof bot.uptimeThreshold !== 'number' || bot.uptimeThreshold < 1 || bot.uptimeThreshold > 100) bot.uptimeThreshold = 95;
        if (typeof bot.escalationMinutes !== 'number' || bot.escalationMinutes < 0) bot.escalationMinutes = 0;
        if (typeof bot.responseBudgetMs !== 'number' || bot.responseBudgetMs < 0) bot.responseBudgetMs = 0;
        if (typeof bot.responseHeaderName !== 'string') bot.responseHeaderName = '';
        if (typeof bot.responseHeaderValue !== 'string') bot.responseHeaderValue = '';
        if (typeof bot.healthJsonPath !== 'string') bot.healthJsonPath = '';
        if (typeof bot.healthJsonValue !== 'string') bot.healthJsonValue = '';
        if (bot.lastOk === undefined) bot.lastOk = bot.status === 'online' ? bot.lastCheck || null : null;
        if (typeof bot.muted !== 'boolean') bot.muted = false;
        if (typeof bot.snoozedUntil !== 'number' || !(bot.snoozedUntil > 0)) bot.snoozedUntil = 0;
        if (bot.snoozedUntil && bot.snoozedUntil < Date.now()) bot.snoozedUntil = 0;
        if (typeof bot.errorLogAlerts !== 'boolean') bot.errorLogAlerts = true;
        if (typeof bot.heartbeatUrl !== 'string') bot.heartbeatUrl = '';
        bot.checkSchedule = normalizeSchedule(bot.checkSchedule);
        if (typeof bot.heartbeatLastAt !== 'number' || !(bot.heartbeatLastAt > 0)) bot.heartbeatLastAt = null;
        if (typeof bot.heartbeatPayload !== 'string') bot.heartbeatPayload = '';
        if (!Array.isArray(bot.heartbeatHistory)) bot.heartbeatHistory = [];
        bot.heartbeatHistory = bot.heartbeatHistory.filter(function (h) {
          return h && typeof h.t === 'number' && typeof h.body === 'string';
        }).slice(0, HEARTBEAT_HISTORY_LIMIT);
        if (!Array.isArray(bot.latencyHistory)) bot.latencyHistory = [];
        if (!Array.isArray(bot.uptimeDays)) bot.uptimeDays = [];
        bot.uptimeDays = bot.uptimeDays.filter(function (row) {
          return row && typeof row.d === 'string' && typeof row.total === 'number' && typeof row.ok === 'number';
        }).slice(-14);
        if (!Array.isArray(bot.checkResults)) bot.checkResults = [];
        bot.checkResults = bot.checkResults.filter(function (r) {
          return r && typeof r.ok === 'boolean';
        }).slice(-20);
        if (bot.checkMethod !== 'GET' && bot.checkMethod !== 'HEAD' && bot.checkMethod !== 'POST') bot.checkMethod = 'GET';
        if (typeof bot.checkHeaders !== 'string') bot.checkHeaders = '';
        if (typeof bot.checkPath !== 'string') bot.checkPath = '';
        if (typeof bot.checkQuery !== 'string') bot.checkQuery = '';
        if (typeof bot.expectedStatus !== 'number' || bot.expectedStatus < 100 || bot.expectedStatus > 599) bot.expectedStatus = 200;
        if (typeof bot.retryCount !== 'number' || bot.retryCount < 0 || bot.retryCount > 5) bot.retryCount = 2;
        bot.retryCount = Math.floor(bot.retryCount);
        if (typeof bot.environment !== 'string') bot.environment = '';
        if (typeof bot.owner !== 'string') bot.owner = '';
        if (typeof bot.alertWebhookUrl !== 'string') bot.alertWebhookUrl = '';
        if (typeof bot.runbook !== 'string') bot.runbook = '';
        bot.tags = parseTagList(bot.tags);
        if (typeof bot.maintenanceStart !== 'string') bot.maintenanceStart = '';
        if (typeof bot.maintenanceEnd !== 'string') bot.maintenanceEnd = '';
        if (!Array.isArray(bot.maintenanceDays)) bot.maintenanceDays = [0, 1, 2, 3, 4, 5, 6];
        bot.maintenanceDays = bot.maintenanceDays.filter(function (d) {
          return typeof d === 'number' && d >= 0 && d <= 6;
        });
      });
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

  function parseTagList(value) {
    var raw = Array.isArray(value) ? value : String(value === null || value === undefined ? '' : value).split(',');
    var out = [];
    var seen = {};
    raw.forEach(function (item) {
      var tag = String(item === null || item === undefined ? '' : item).trim();
      if (!tag) return;
      if (tag.length > 24) tag = tag.slice(0, 24);
      var key = tag.toLowerCase();
      if (seen[key]) return;
      seen[key] = true;
      out.push(tag);
    });
    return out;
  }

  function botTags(bot) {
    return bot && Array.isArray(bot.tags) ? bot.tags : [];
  }

  function botTagChipsHtml(bot) {
    return botTags(bot).map(function (tag) {
      return '<span class="tag-chip">' + esc(tag) + '</span>';
    }).join('');
  }

  function allTags() {
    var out = [];
    var seen = {};
    state.bots.forEach(function (bot) {
      botTags(bot).forEach(function (tag) {
        var key = tag.toLowerCase();
        if (seen[key]) return;
        seen[key] = true;
        out.push(tag);
      });
    });
    out.sort(function (a, b) { return a.localeCompare(b, undefined, { sensitivity: 'base' }); });
    return out;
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
    if (state.events.length > retentionLimit('events')) state.events.length = retentionLimit('events');
  }

  function currentOpenIncident(bot) {
    for (var i = 0; i < state.incidents.length; i++) {
      var inc = state.incidents[i];
      if (inc.botId === bot.id && inc.endedAt === null) return inc;
    }
    return null;
  }

  function alertsSuppressed(bot) {
    return !!bot && (bot.muted || isMaintenanceActive(bot) || isSnoozed(bot));
  }

  function checkEscalation(bot) {
    if (!bot || bot.status !== 'offline') return;
    var minutes = typeof bot.escalationMinutes === 'number' ? bot.escalationMinutes : 0;
    if (!(minutes > 0)) return;
    if (bot._escalationFired) return;
    var inc = currentOpenIncident(bot);
    if (!inc) return;
    var downMs = Date.now() - inc.startedAt;
    if (downMs < minutes * 60000) return;
    bot._escalationFired = true;
    if (alertsSuppressed(bot)) return;
    notifyAlert(
      bot,
      'down',
      bot.name + ' is still down',
      bot.name + ' has been down for ' + formatDuration(downMs) + '.'
    );
  }

  function escalationTick() {
    if (document.visibilityState !== 'visible') return;
    state.bots.forEach(function (bot) {
      if (bot.status === 'offline') checkEscalation(bot);
    });
  }

  function startIncident(bot) {
    var open = state.incidents.some(function (inc) {
      return inc.botId === bot.id && inc.endedAt === null;
    });
    if (open) return;
    state.incidents.unshift({
      id: uid(),
      botId: bot.id,
      botName: bot.name,
      startedAt: Date.now(),
      endedAt: null,
      note: '',
      resolution: '',
      severity: 'medium'
    });
    if (state.incidents.length > retentionLimit('incidents')) state.incidents.length = retentionLimit('incidents');
  }

  function endIncident(bot) {
    for (var i = 0; i < state.incidents.length; i++) {
      var inc = state.incidents[i];
      if (inc.botId === bot.id && inc.endedAt === null) {
        inc.endedAt = Date.now();
        break;
      }
    }
  }

  function dayKey(ts) {
    var d = new Date(ts);
    var m = d.getMonth() + 1;
    var day = d.getDate();
    return d.getFullYear() + '-' + (m < 10 ? '0' : '') + m + '-' + (day < 10 ? '0' : '') + day;
  }

  function recordDailyCheck(bot, ok, ts) {
    if (!Array.isArray(bot.uptimeDays)) bot.uptimeDays = [];
    var key = dayKey(ts);
    var entry = null;
    for (var i = bot.uptimeDays.length - 1; i >= 0; i--) {
      if (bot.uptimeDays[i] && bot.uptimeDays[i].d === key) {
        entry = bot.uptimeDays[i];
        break;
      }
    }
    if (!entry) {
      entry = { d: key, ok: 0, total: 0 };
      bot.uptimeDays.push(entry);
    }
    entry.total++;
    if (ok) entry.ok++;
    if (bot.uptimeDays.length > 14) {
      bot.uptimeDays.sort(function (a, b) { return a.d < b.d ? -1 : (a.d > b.d ? 1 : 0); });
      bot.uptimeDays = bot.uptimeDays.slice(-14);
    }
  }

  function applyResult(bot, result) {
    var prev = bot.status;
    bot.lastCheck = Date.now();
    if (!Array.isArray(bot.checkResults)) bot.checkResults = [];
    bot.checkResults.push({ t: Date.now(), ok: !!result.ok });
    if (bot.checkResults.length > 20) {
      bot.checkResults.splice(0, bot.checkResults.length - 20);
    }
    recordDailyCheck(bot, !!result.ok, Date.now());
    if (result.ok) {
      bot.status = 'online';
      bot.latency = result.latency;
      bot.httpStatus = result.httpStatus === undefined ? null : result.httpStatus;
      bot.error = result.degraded ? ('Degraded: ' + result.note) : (result.note || null);
      bot.degraded = !!result.degraded;
      bot.lastOk = Date.now();
      if (prev !== 'online' || !bot.onlineSince) bot.onlineSince = Date.now();
      if (!Array.isArray(bot.latencyHistory)) bot.latencyHistory = [];
      bot.latencyHistory.push({ t: Date.now(), ms: result.latency });
      if (bot.latencyHistory.length > 60) {
        bot.latencyHistory.splice(0, bot.latencyHistory.length - 60);
      }
    } else {
      bot.status = 'offline';
      bot.latency = null;
      bot.httpStatus = result.httpStatus === undefined ? null : result.httpStatus;
      bot.error = result.error || 'Unreachable';
      bot.degraded = false;
      bot.onlineSince = null;
    }
    if (prev !== 'unknown' && prev !== bot.status) {
      addEvent(bot, bot.status);
    }
    if (bot.status === 'offline' && prev !== 'offline') {
      startIncident(bot);
      bot._escalationFired = false;
      if (!alertsSuppressed(bot)) {
        notifyAlert(bot, 'down', bot.name + ' is down', bot.error || 'The bot is not responding.');
      }
    } else if (bot.status === 'online' && prev === 'offline') {
      endIncident(bot);
      bot._escalationFired = false;
      if (!alertsSuppressed(bot)) {
        notifyAlert(bot, 'recover', bot.name + ' recovered', bot.name + ' is back online.');
      }
    }
    if (bot.status === 'offline') {
      checkEscalation(bot);
    }
    if (bot.status === 'online') {
      var highLatency = typeof bot.latency === 'number' && bot.latency > bot.latencyThresholdMs;
      if (highLatency && !bot._highLatency && prev === 'online' && !alertsSuppressed(bot)) {
        notifyAlert(
          bot,
          'latency',
          bot.name + ' latency spike',
          bot.latency + ' ms is above the ' + bot.latencyThresholdMs + ' ms limit.'
        );
      }
      bot._highLatency = highLatency;
    } else {
      bot._highLatency = false;
    }
  }

  function buildCheckUrlParts(base, path, query) {
    var url = String(base || '').trim();
    var p = String(path || '').trim();
    var q = String(query || '').trim();
    if (!url) return '';
    if (p) {
      if (/^https?:\/\//i.test(p)) {
        url = p;
      } else if (p.charAt(0) === '?') {
        url = url.replace(/\/+$/, '') + p;
        p = '';
      } else {
        url = url.replace(/\/+$/, '') + (p.charAt(0) === '/' ? p : '/' + p);
      }
    }
    if (q) {
      q = q.replace(/^[?&]+/, '');
      if (q) url += (url.indexOf('?') === -1 ? '?' : '&') + q;
    }
    return url;
  }

  function buildCheckUrl(bot) {
    return buildCheckUrlParts(bot.endpoint, bot.checkPath, bot.checkQuery);
  }

  function parseCustomHeaders(text) {
    var headers = {};
    String(text || '').split(/\r?\n/).forEach(function (line) {
      var idx = line.indexOf(':');
      if (idx <= 0) return;
      var key = line.slice(0, idx).trim();
      var value = line.slice(idx + 1).trim();
      if (key) headers[key] = value;
    });
    return headers;
  }

  function hasHeader(headers, name) {
    var lower = name.toLowerCase();
    return Object.keys(headers).some(function (key) {
      return key.toLowerCase() === lower;
    });
  }

  function verifyResponseHeader(bot, headers) {
    var name = (bot.responseHeaderName || '').trim();
    if (!name || !headers) return '';
    var expectedValue = typeof bot.responseHeaderValue === 'string' ? bot.responseHeaderValue.trim() : '';
    var actual = null;
    try {
      actual = headers.get(name);
    } catch (e) {
      actual = null;
    }
    if (actual === null || actual === undefined) {
      return 'Degraded: response header "' + name + '" is missing' +
        (expectedValue ? ' (expected "' + expectedValue + '")' : '');
    }
    if (expectedValue && actual.trim() !== expectedValue) {
      return 'Degraded: response header "' + name + '" was "' + actual + '", expected "' + expectedValue + '"';
    }
    return '';
  }

  function getJsonPathValue(obj, path) {
    var parts = String(path || '').split('.');
    var current = obj;
    for (var i = 0; i < parts.length; i++) {
      var key = parts[i];
      if (key === '') continue;
      if (current === null || current === undefined || typeof current !== 'object') {
        return { found: false };
      }
      if (Array.isArray(current) && /^\d+$/.test(key)) {
        if (parseInt(key, 10) >= current.length) return { found: false };
        current = current[parseInt(key, 10)];
      } else if (Object.prototype.hasOwnProperty.call(current, key)) {
        current = current[key];
      } else {
        return { found: false };
      }
    }
    return { found: true, value: current };
  }

  async function verifyJsonPathAssertion(bot, res) {
    var path = (bot.healthJsonPath || '').trim();
    if (!path) return '';
    var expectedRaw = typeof bot.healthJsonValue === 'string' ? bot.healthJsonValue.trim() : '';
    var bodyText;
    try {
      bodyText = await res.text();
    } catch (e) {
      return 'Degraded: could not read response body to check "' + path + '"';
    }
    var parsed;
    try {
      parsed = JSON.parse(bodyText);
    } catch (e) {
      return 'Degraded: response is not valid JSON (cannot check "' + path + '")';
    }
    var result = getJsonPathValue(parsed, path);
    if (!result.found) {
      return 'Degraded: JSON path "' + path + '" was not found in the response' +
        (expectedRaw ? ' (expected ' + expectedRaw + ')' : '');
    }
    if (!expectedRaw) return '';
    var actual = result.value;
    var actualStr = typeof actual === 'string' ? actual : JSON.stringify(actual);
    var expectedParsed;
    try {
      expectedParsed = JSON.parse(expectedRaw);
    } catch (e) {
      expectedParsed = expectedRaw;
    }
    var matches = typeof expectedParsed === 'string'
      ? String(actualStr) === expectedParsed
      : JSON.stringify(expectedParsed) === JSON.stringify(actual);
    if (!matches) {
      return 'Degraded: JSON path "' + path + '" was ' + actualStr + ', expected ' + expectedRaw;
    }
    return '';
  }

  async function probe(bot) {
    var controller = new AbortController();
    var timer = setTimeout(function () { controller.abort(); }, CHECK_TIMEOUT);
    var start = performance.now();
    var method = bot.checkMethod === 'HEAD' || bot.checkMethod === 'POST' ? bot.checkMethod : 'GET';
    var expected = (typeof bot.expectedStatus === 'number' && bot.expectedStatus >= 100 && bot.expectedStatus <= 599)
      ? bot.expectedStatus
      : 200;
    var headers = parseCustomHeaders(bot.checkHeaders);
    if (bot.token && !hasHeader(headers, 'authorization')) {
      headers.Authorization = 'Bearer ' + bot.token;
    }
    var targetUrl = buildCheckUrl(bot);
    try {
      var res = await fetch(targetUrl, {
        method: method,
        headers: headers,
        mode: 'cors',
        cache: 'no-store',
        signal: controller.signal
      });
      clearTimeout(timer);
      var latency = Math.round(performance.now() - start);
      if (res.status !== expected) {
        return { ok: false, error: 'Expected HTTP ' + expected + ', got ' + res.status, httpStatus: res.status };
      }
      var headerCheck = verifyResponseHeader(bot, res.headers);
      if (headerCheck) {
        return { ok: true, degraded: true, latency: latency, httpStatus: res.status, note: headerCheck };
      }
      var jsonCheck = await verifyJsonPathAssertion(bot, res);
      if (jsonCheck) {
        return { ok: true, degraded: true, latency: latency, httpStatus: res.status, note: jsonCheck };
      }
      return { ok: true, latency: latency, httpStatus: res.status };
    } catch (err) {
      // CORS or network failure: try an opaque request to distinguish
      // "blocked by CORS" from "endpoint is down".
      try {
        var res2 = await fetch(targetUrl, {
          method: method,
          mode: 'no-cors',
          cache: 'no-store',
          signal: controller.signal
        });
        clearTimeout(timer);
        var latency2 = Math.round(performance.now() - start);
        if (res2 && (res2.type === 'opaque' || res2.status === 0)) {
          return { ok: true, latency: latency2, httpStatus: null, note: 'Reachable (response blocked by CORS)' };
        }
        if (res2.status !== expected) {
          return { ok: false, error: 'Expected HTTP ' + expected + ', got ' + res2.status, httpStatus: res2.status };
        }
        return { ok: true, latency: latency2, httpStatus: res2.status };
      } catch (err2) {
        clearTimeout(timer);
        var message = err && err.name === 'AbortError' ? 'Timed out after ' + (CHECK_TIMEOUT / 1000) + 's' : 'Unreachable';
        return { ok: false, error: message };
      }
    }
  }

  async function attemptCheck(bot) {
    if (bot.simulated) {
      var start = performance.now();
      var wait = 60 + Math.random() * 260;
      await delay(wait);
      var online = Math.random() < (bot.reliability === undefined ? 0.85 : bot.reliability);
      return online
        ? { ok: true, latency: Math.round(performance.now() - start), httpStatus: 200 }
        : { ok: false, error: 'No response (simulated)' };
    }
    return probe(bot);
  }

  async function runCheckWithRetries(bot) {
    var retries = typeof bot.retryCount === 'number' ? Math.floor(bot.retryCount) : 2;
    if (retries < 0) retries = 0;
    if (retries > 5) retries = 5;
    var result = await attemptCheck(bot);
    var attempt = 0;
    while (!result.ok && attempt < retries) {
      attempt++;
      await delay(RETRY_DELAY_MS);
      result = await attemptCheck(bot);
    }
    return result;
  }

  async function checkBot(bot) {
    if (bot._checking) return;
    bot._checking = true;
    try {
      var result = await runCheckWithRetries(bot);
      applyResult(bot, result);
    } finally {
      bot._checking = false;
    }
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

  function parseTimeMinutes(value) {
    var match = /^(\d{1,2}):(\d{2})$/.exec(String(value || '').trim());
    if (!match) return null;
    var h = parseInt(match[1], 10);
    var m = parseInt(match[2], 10);
    if (h < 0 || h > 23 || m < 0 || m > 59) return null;
    return h * 60 + m;
  }

  var MAINT_DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

  function isMaintenanceActive(bot) {
    var start = parseTimeMinutes(bot.maintenanceStart);
    var end = parseTimeMinutes(bot.maintenanceEnd);
    if (start === null || end === null || start === end) return false;
    var now = new Date();
    if (Array.isArray(bot.maintenanceDays) && bot.maintenanceDays.indexOf(now.getDay()) === -1) return false;
    var mins = now.getHours() * 60 + now.getMinutes();
    if (start < end) return mins >= start && mins < end;
    return mins >= start || mins < end;
  }

  var SNOOZE_OPTIONS = [
    { minutes: 15, label: '15 minutes' },
    { minutes: 60, label: '1 hour' },
    { minutes: 240, label: '4 hours' },
    { minutes: 480, label: '8 hours' }
  ];

  function snoozeUntilTomorrow() {
    var d = new Date();
    d.setDate(d.getDate() + 1);
    d.setHours(8, 0, 0, 0);
    return d.getTime();
  }

  function isSnoozed(bot) {
    return !!bot && typeof bot.snoozedUntil === 'number' && bot.snoozedUntil > Date.now();
  }

  function snoozeRemaining(bot) {
    if (!isSnoozed(bot)) return 0;
    return bot.snoozedUntil - Date.now();
  }

  function snoozeTagHtml(bot) {
    if (!isSnoozed(bot)) return '';
    return '<span class="snooze-tag" title="Alert notifications are snoozed until ' +
      esc(new Date(bot.snoozedUntil).toLocaleString()) + '">' +
      'Snoozed ' + esc(formatDuration(snoozeRemaining(bot))) +
    '</span>';
  }

  /* Inbound heartbeat receiver */
  function heartbeatWindowMs(bot) {
    var intervalMs = (bot && bot.intervalSec ? bot.intervalSec : 30) * 1000;
    var beats = bot && bot.missedHeartbeats >= 1 ? bot.missedHeartbeats : 2;
    return intervalMs * beats;
  }

  function heartbeatUrlFor(bot) {
    return bot && typeof bot.heartbeatUrl === 'string' ? bot.heartbeatUrl.trim() : '';
  }

  function heartbeatMissed(bot) {
    if (!bot || !heartbeatUrlFor(bot)) return false;
    if (!bot.heartbeatLastAt) return false;
    return Date.now() - bot.heartbeatLastAt > heartbeatWindowMs(bot);
  }

  function heartbeatAgeLabel(bot) {
    if (!bot || !heartbeatUrlFor(bot)) return 'Not configured';
    if (!bot.heartbeatLastAt) return 'Waiting for first heartbeat';
    return timeAgo(bot.heartbeatLastAt) + ' · ' + formatClock(bot.heartbeatLastAt);
  }

  function receiveHeartbeat(bot, payload, at) {
    if (!bot) return false;
    var now = typeof at === 'number' ? at : Date.now();
    var body = payload === undefined || payload === null
      ? ''
      : (typeof payload === 'string' ? payload : JSON.stringify(payload, null, 2));
    bot.heartbeatLastAt = now;
    bot.heartbeatPayload = body;
    if (!Array.isArray(bot.heartbeatHistory)) bot.heartbeatHistory = [];
    bot.heartbeatHistory.unshift({ t: now, body: body });
    if (bot.heartbeatHistory.length > HEARTBEAT_HISTORY_LIMIT) {
      bot.heartbeatHistory.length = HEARTBEAT_HISTORY_LIMIT;
    }
    if (bot._heartbeatMissedAlerted) {
      bot._heartbeatMissedAlerted = false;
    }
    return true;
  }

  function simulateHeartbeatPayload(bot) {
    return JSON.stringify({
      event: 'heartbeat',
      bot: bot.name,
      shard: Math.floor(Math.random() * 4),
      guilds: 10 + Math.floor(Math.random() * 400),
      latency_ms: 20 + Math.floor(Math.random() * 180),
      sent_at: new Date().toISOString()
    }, null, 2);
  }

  function heartbeatTick() {
    if (document.visibilityState !== 'visible') return;
    var changed = false;
    state.bots.forEach(function (bot) {
      if (!heartbeatUrlFor(bot)) return;
      if (bot.simulated) {
        if (!bot.heartbeatLastAt || Date.now() - bot.heartbeatLastAt > (bot.intervalSec || 30) * 1000) {
          receiveHeartbeat(bot, simulateHeartbeatPayload(bot));
          changed = true;
        }
        return;
      }
      var missed = heartbeatMissed(bot);
      if (missed && !bot._heartbeatMissedAlerted) {
        bot._heartbeatMissedAlerted = true;
        if (!alertsSuppressed(bot)) {
          notifyAlert(
            bot,
            'missed',
            bot.name + ' missed a heartbeat',
            'No heartbeat received on ' + heartbeatUrlFor(bot) + ' for ' + formatDuration(Date.now() - bot.heartbeatLastAt) + '.'
          );
        }
        changed = true;
      }
    });
    if (changed) {
      saveState();
      render();
    }
  }

  function heartbeatTagHtml(bot) {
    if (!heartbeatUrlFor(bot)) return '';
    if (heartbeatMissed(bot)) {
      return '<span class="heartbeat-tag missed" title="No heartbeat received for ' +
        esc(formatDuration(Date.now() - bot.heartbeatLastAt)) + '">Heartbeat missed</span>';
    }
    return '';
  }

  function openSnoozeModal(bot) {
    if (!bot) return;
    var active = isSnoozed(bot);
    els.modalRoot.innerHTML =
      '<div class="modal-backdrop" data-action="close-modal">' +
        '<form class="modal" id="snooze-form">' +
          '<h3>Snooze alerts</h3>' +
          '<p class="hint">' + esc(bot.name) + ' — checks and status history keep running while alerts are quiet.' +
            (active ? ' Currently snoozed for ' + esc(formatDuration(snoozeRemaining(bot))) + '.' : '') +
          '</p>' +
          '<div class="field">' +
            '<label for="f-snooze-duration">Snooze for</label>' +
            '<select id="f-snooze-duration" name="duration">' +
              SNOOZE_OPTIONS.map(function (opt) {
                return '<option value="' + opt.minutes + '">' + opt.label + '</option>';
              }).join('') +
              '<option value="tomorrow">Until tomorrow (08:00)</option>' +
            '</select>' +
          '</div>' +
          '<div class="modal-actions">' +
            '<button type="button" class="secondary" data-action="close-modal">Cancel</button>' +
            '<button type="submit" class="primary">Snooze</button>' +
          '</div>' +
          (active
            ? '<div class="modal-actions">' +
                '<button type="button" class="secondary" data-action="unsnooze-bot" data-id="' + bot.id + '">Turn off snooze</button>' +
              '</div>'
            : '') +
        '</form>' +
      '</div>';
    var form = document.getElementById('snooze-form');
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var sel = document.getElementById('f-snooze-duration');
      var value = sel ? sel.value : '15';
      var until;
      if (value === 'tomorrow') {
        until = snoozeUntilTomorrow();
      } else {
        var minutes = parseInt(value, 10);
        if (!(minutes > 0)) minutes = 15;
        until = Date.now() + minutes * 60000;
      }
      var target = findBot(bot.id);
      if (target) target.snoozedUntil = until;
      saveState();
      closeModal();
      render();
    });
  }

  function botAlerts(bot) {
    var alerts = [];
    var now = Date.now();
    if (bot.status === 'offline') {
      alerts.push({ type: 'down', label: 'Down' });
      return alerts;
    }
    if (bot.status === 'online' && typeof bot.latency === 'number' && bot.latency > bot.latencyThresholdMs) {
      alerts.push({ type: 'latency', label: 'Latency spike: ' + bot.latency + ' ms > ' + bot.latencyThresholdMs + ' ms' });
    }
    var intervalMs = (bot.intervalSec || 30) * 1000;
    if (heartbeatUrlFor(bot)) {
      if (heartbeatMissed(bot)) {
        alerts.push({
          type: 'missed',
          label: 'Missed heartbeat: ' + formatDuration(Date.now() - bot.heartbeatLastAt) + ' since the last one'
        });
      }
    } else if (bot.lastOk && now - bot.lastOk > intervalMs * (bot.missedHeartbeats || 2)) {
      alerts.push({ type: 'missed', label: 'Missed heartbeats' });
    }
    return alerts;
  }

  var selectedBots = {};
  var botSearchQuery = '';
  var tagFilter = '';
  var bulkFeedbackTimer = null;

  function renderBulkBar() {
    if (!els.bulkSelectAll) return;
    var total = state.bots.length;
    var selectedCount = 0;
    state.bots.forEach(function (bot) {
      if (selectedBots[bot.id]) selectedCount++;
    });
    var scopedBots = tagFilter
      ? state.bots.filter(function (bot) { return botHasTag(bot, tagFilter); })
      : state.bots;
    var scopedSelected = 0;
    scopedBots.forEach(function (bot) {
      if (selectedBots[bot.id]) scopedSelected++;
    });
    if (els.bulkCount) els.bulkCount.textContent = selectedCount + ' selected';
    var bar = document.getElementById('bulk-bar');
    if (bar) bar.style.display = total ? '' : 'none';
    els.bulkSelectAll.checked = scopedBots.length > 0 && scopedSelected === scopedBots.length;
    els.bulkSelectAll.indeterminate = scopedSelected > 0 && scopedSelected < scopedBots.length;
    els.bulkSelectAll.disabled = scopedBots.length === 0;
    if (els.bulkCheck) els.bulkCheck.disabled = selectedCount === 0;
    if (els.bulkMute) els.bulkMute.disabled = selectedCount === 0;
    if (els.bulkUnmute) els.bulkUnmute.disabled = selectedCount === 0;
    if (els.bulkEnv) els.bulkEnv.disabled = selectedCount === 0;
    if (els.bulkThresholds) els.bulkThresholds.disabled = selectedCount === 0;
    if (els.bulkBudget) els.bulkBudget.disabled = selectedCount === 0;
  }

  var previousStatuses = {};
  var statusChangeUntil = {};

  function statusAnimationClass(bot) {
    if (!bot) return '';
    var until = statusChangeUntil[bot.id];
    return until && until > Date.now() ? ' status-changed' : '';
  }

  function trackStatusChanges() {
    var now = Date.now();
    state.bots.forEach(function (bot) {
      var prev = previousStatuses[bot.id];
      if (prev !== undefined && bot.status !== 'unknown' && prev !== bot.status) {
        statusChangeUntil[bot.id] = now + 1800;
      }
      previousStatuses[bot.id] = bot.status;
    });
    Object.keys(previousStatuses).forEach(function (id) {
      if (!findBot(id)) {
        delete previousStatuses[id];
        delete statusChangeUntil[id];
      }
    });
  }

  function renderCheckStrip(bot) {
    var results = Array.isArray(bot.checkResults) ? bot.checkResults.slice(-20) : [];
    if (!results.length) {
      return '<div class="check-strip"><span class="check-strip-label">No checks yet</span></div>';
    }
    var passed = 0;
    var squares = results.map(function (r) {
      if (r.ok) passed++;
      return '<span class="check-sq ' + (r.ok ? 'ok' : 'fail') + '" title="' + (r.ok ? 'Passed' : 'Failed') + '"></span>';
    }).join('');
    var pct = Math.round((passed / results.length) * 100);
    var threshold = typeof bot.uptimeThreshold === 'number' && bot.uptimeThreshold >= 1 && bot.uptimeThreshold <= 100
      ? bot.uptimeThreshold
      : 95;
    var pctClass = pct < threshold ? 'low' : 'ok';
    return '<div class="check-strip" title="Last ' + results.length + ' checks">' +
      squares +
      '<span class="check-strip-label">' + passed + '/' + results.length + ' passed</span>' +
      '<span class="uptime-pct ' + pctClass + '" title="Uptime below ' + threshold + '% is flagged">Uptime ' + pct + '%</span>' +
    '</div>';
  }

  function renderTagFilter() {
    var row = document.getElementById('tag-filter-row');
    if (!row) return;
    var tags = allTags();
    if (!tags.length) {
      row.hidden = true;
      row.innerHTML = '';
      return;
    }
    if (tagFilter && tags.indexOf(tagFilter) === -1) tagFilter = '';
    row.hidden = false;
    var html = '<span class="tag-filter-label">Tags</span>';
    html += '<button class="tag-filter-chip' + (!tagFilter ? ' active' : '') + '" type="button" data-action="tag-filter" data-tag="">All</button>';
    html += tags.map(function (tag) {
      var active = tagFilter && tag.toLowerCase() === tagFilter.toLowerCase();
      return '<button class="tag-filter-chip' + (active ? ' active' : '') + '" type="button" data-action="tag-filter" data-tag="' + esc(tag) + '">' + esc(tag) + '</button>';
    }).join('');
    if (tagFilter) {
      html += '<button class="text-btn tag-select-all" type="button" data-action="tag-select-all" data-tag="' + esc(tagFilter) + '">Select all with this tag</button>';
    }
    row.innerHTML = html;
  }

  function botHasTag(bot, tag) {
    if (!tag) return true;
    var key = tag.toLowerCase();
    return botTags(bot).some(function (t) { return t.toLowerCase() === key; });
  }

  function renderBots() {
    Object.keys(selectedBots).forEach(function (id) {
      if (!findBot(id)) delete selectedBots[id];
    });
    renderTagFilter();
    if (!state.bots.length) {
      els.botList.innerHTML = '<div class="empty">No bots yet. Add a bot to start checking its health.</div>';
      return;
    }
    var query = botSearchQuery.trim().toLowerCase();
    var visibleBots = state.bots.filter(function (bot) {
      if (tagFilter && !botHasTag(bot, tagFilter)) return false;
      if (!query) return true;
      var haystack = [
        bot.name || '',
        bot.environment || '',
        botTags(bot).join(' '),
        bot.simulated ? 'simulated' : buildCheckUrl(bot)
      ].join('\n').toLowerCase();
      return haystack.indexOf(query) !== -1;
    });
    if (!visibleBots.length) {
      els.botList.innerHTML = '<div class="empty">' + (query
        ? 'No bots match "' + esc(botSearchQuery.trim()) + '".'
        : 'No bots with the tag "' + esc(tagFilter) + '".') + '</div>';
      return;
    }
    els.botList.innerHTML = visibleBots.map(function (bot) {
      var alerts = botAlerts(bot);
      var flagged = alerts.length > 0;
      var endpointLabel = bot.simulated ? 'Simulated bot' : esc(buildCheckUrl(bot));
      var latency = typeof bot.latency === 'number' ? bot.latency + ' ms' : '—';
      var uptime = bot.status === 'online' && bot.onlineSince ? formatDuration(Date.now() - bot.onlineSince) : '—';
      var errorLine = bot.error && bot.status !== 'online'
        ? '<div class="bot-error">' + esc(bot.error) + '</div>'
        : (bot.error
            ? '<div class="bot-error" style="color:' + (bot.degraded ? '#b45309' : 'var(--muted)') + '">' + esc(bot.error) + '</div>'
            : '');
      if (bot.status === 'online' && bot.degraded) {
        alerts = alerts.concat([{ type: 'latency', label: 'Degraded: response header mismatch' }]);
        flagged = true;
      }
      var alertLine = '';
      if (flagged) {
        alertLine = '<div class="alert-badges">' + alerts.map(function (alert) {
          return '<span class="alert-badge ' + alert.type + statusAnimationClass(bot) + '">' + esc(alert.label) + '</span>';
        }).join('') + '</div>';
      }
      return (
        '<article class="bot-card ' + bot.status + (flagged ? ' flagged' : '') + '">' +
          '<div class="bot-card-top">' +
            '<label class="bot-select" title="Select bot">' +
              '<input type="checkbox" data-select-bot data-id="' + bot.id + '"' + (selectedBots[bot.id] ? ' checked' : '') + '>' +
            '</label>' +
            '<div class="bot-top" data-action="open-detail" data-id="' + bot.id + '">' +
              '<div class="bot-id">' +
              '<span class="dot ' + bot.status + statusAnimationClass(bot) + '"></span>' +
              '<div>' +
                '<div class="bot-name">' + esc(bot.name) + '</div>' +
                '<div class="bot-endpoint">' + endpointLabel + '</div>' +
                (bot.owner ? '<div class="bot-owner">Owner: ' + esc(bot.owner) + '</div>' : '') +
                (botTags(bot).length ? '<div class="tag-chips">' + botTagChipsHtml(bot) + '</div>' : '') +
              '</div>' +
            '</div>' +
            '<span class="bot-top-right">' +
              (isMaintenanceActive(bot) ? '<span class="maint-tag">Maintenance</span>' : '') +
              (bot.environment ? '<span class="env-tag">' + esc(bot.environment) + '</span>' : '') +
              (bot.muted ? '<span class="muted-tag">Muted</span>' : '') +
              snoozeTagHtml(bot) +
              heartbeatTagHtml(bot) +
              '<span class="badge ' + bot.status + statusAnimationClass(bot) + '">' + bot.status + '</span>' +
            '</span>' +
            '</div>' +
          '</div>' +
          '<div class="metrics">' +
            '<div class="metric"><span class="metric-label">Latency</span><span class="metric-value">' + latency + '</span></div>' +
            '<div class="metric"><span class="metric-label">Uptime</span><span class="metric-value">' + uptime + '</span></div>' +
            '<div class="metric"><span class="metric-label">Last heartbeat</span><span class="metric-value">' + timeAgo(bot.lastCheck) + '</span></div>' +
          '</div>' +
          renderCheckStrip(bot) +
          alertLine +
          errorLine +
          '<div class="bot-actions">' +
            '<button class="text-btn" data-action="check" data-id="' + bot.id + '">Check now</button>' +
            '<button class="text-btn" data-action="edit" data-id="' + bot.id + '">Edit</button>' +
            '<button class="text-btn" data-action="toggle-mute" data-id="' + bot.id + '">' + (bot.muted ? 'Unmute' : 'Mute') + '</button>' +
            '<button class="text-btn" data-action="snooze-bot" data-id="' + bot.id + '">' + (isSnoozed(bot) ? 'Snooze…' : 'Snooze') + '</button>' +
            '<button class="text-btn" data-action="copy-json" data-id="' + bot.id + '">Copy JSON</button>' +
            '<button class="text-btn" data-action="duplicate" data-id="' + bot.id + '">Duplicate</button>' +
            '<button class="text-btn danger" data-action="delete" data-id="' + bot.id + '">Delete</button>' +
          '</div>' +
        '</article>'
      );
    }).join('');
  }

  var historyFilter = { status: 'all', query: '' };

  function renderHistory() {
    if (!state.events.length) {
      els.history.innerHTML = '<div class="empty">No status changes yet. History will appear when a bot goes online or offline.</div>';
      return;
    }
    var needle = historyFilter.query.trim().toLowerCase();
    var filtered = state.events.filter(function (ev) {
      if (historyFilter.status !== 'all' && ev.status !== historyFilter.status) return false;
      if (needle && String(ev.botName || '').toLowerCase().indexOf(needle) === -1) return false;
      return true;
    });
    if (els.historyStatusChips) {
      var chips = els.historyStatusChips.querySelectorAll('.chip');
      for (var c = 0; c < chips.length; c++) {
        chips[c].classList.toggle('active', chips[c].getAttribute('data-history-status') === historyFilter.status);
      }
    }
    if (!filtered.length) {
      els.history.innerHTML = '<div class="empty">No status events match the current filters.</div>';
      return;
    }
    els.history.innerHTML = filtered.map(function (ev) {
      return (
        '<div class="history-item">' +
          '<span class="dot ' + ev.status + '"></span>' +
          '<span class="history-text"><strong>' + esc(ev.botName) + '</strong> went ' + esc(ev.status) + '</span>' +
          '<span class="history-time">' + formatClock(ev.time) + '</span>' +
        '</div>'
      );
    }).join('');
  }

  function initHistoryFilters() {
    if (els.historySearch) {
      els.historySearch.addEventListener('input', function () {
        historyFilter.query = els.historySearch.value;
        renderHistory();
      });
    }
    if (els.historyStatusChips) {
      els.historyStatusChips.addEventListener('click', function (e) {
        var chip = e.target.closest('[data-history-status]');
        if (!chip) return;
        historyFilter.status = chip.getAttribute('data-history-status') || 'all';
        renderHistory();
      });
    }
    if (els.historyClearFilters) {
      els.historyClearFilters.addEventListener('click', function () {
        historyFilter.status = 'all';
        historyFilter.query = '';
        if (els.historySearch) els.historySearch.value = '';
        renderHistory();
      });
    }
  }

  var incidentSeverityFilter = 'all';

  function incidentSeverity(inc) {
    return inc && (inc.severity === 'low' || inc.severity === 'high') ? inc.severity : 'medium';
  }

  function renderIncidents() {
    if (els.incidentFilter) els.incidentFilter.value = incidentSeverityFilter;
    if (!state.incidents.length) {
      els.incidents.innerHTML = '<div class="empty">No incidents recorded. Downtime will appear here as an incident timeline.</div>';
      return;
    }
    var visible = state.incidents.filter(function (inc) {
      return incidentSeverityFilter === 'all' || incidentSeverity(inc) === incidentSeverityFilter;
    });
    if (!visible.length) {
      els.incidents.innerHTML = '<div class="empty">No ' + esc(incidentSeverityFilter) + ' severity incidents.</div>';
      return;
    }
    els.incidents.innerHTML = visible.slice(0, 50).map(function (inc) {
      var ongoing = inc.endedAt === null;
      var severity = incidentSeverity(inc);
      var duration = ongoing
        ? formatDuration(Date.now() - inc.startedAt)
        : formatDuration(inc.endedAt - inc.startedAt);
      var meta = ongoing
        ? 'Ongoing for ' + duration + ' · started ' + timeAgo(inc.startedAt)
        : 'Duration ' + duration + ' · ended ' + timeAgo(inc.endedAt);
      var noteHtml = '';
      if (inc.note) {
        noteHtml += '<div class="incident-note"><span class="incident-note-label">Note:</span> ' + esc(inc.note) + '</div>';
      }
      if (inc.resolution) {
        noteHtml += '<div class="incident-note resolution"><span class="incident-note-label">Resolution:</span> ' + esc(inc.resolution) + '</div>';
      }
      noteHtml += '<div class="incident-actions">' +
        '<button class="text-btn" data-action="edit-incident-note" data-id="' + esc(inc.id) + '">' +
          ((inc.note || inc.resolution) ? 'Edit note' : 'Add note') +
        '</button>' +
      '</div>';
      return (
        '<div class="incident-item' + (ongoing ? ' ongoing' : '') + '">' +
          '<span class="dot ' + (ongoing ? 'offline' : 'online') + '" style="box-shadow:none"></span>' +
          '<div class="incident-body">' +
            '<div class="incident-head">' +
              '<div class="incident-title">' + esc(inc.botName) + (ongoing ? ' is down' : ' recovered') + '</div>' +
              '<span class="severity-badge ' + severity + '">' + severity + '</span>' +
            '</div>' +
            '<div class="incident-meta">' + meta + '</div>' +
            noteHtml +
          '</div>' +
        '</div>'
      );
    }).join('');
  }

  var overviewFilter = 'all';

  function renderOverviewSparkline(bot) {
    var history = Array.isArray(bot.latencyHistory) ? bot.latencyHistory.slice(-12) : [];
    if (!history.length) {
      return '<span class="sparkline-empty">No latency yet</span>';
    }
    var threshold = bot.latencyThresholdMs || 300;
    var W = 100;
    var H = 18;
    var pad = 2;
    var peak = 0;
    history.forEach(function (p) { if (p.ms > peak) peak = p.ms; });
    var maxMs = Math.max(peak, threshold);
    if (maxMs < 10) maxMs = 10;
    function yFor(ms) { return H - pad - (ms / maxMs) * (H - pad * 2); }
    function xFor(i) { return history.length === 1 ? W / 2 : pad + (i / (history.length - 1)) * (W - pad * 2); }
    var coords = history.map(function (p, i) {
      return { x: xFor(i), y: yFor(p.ms), ms: p.ms };
    });
    var points = coords.map(function (c) { return c.x.toFixed(1) + ',' + c.y.toFixed(1); }).join(' ');
    var limitY = yFor(threshold).toFixed(1);
    var spikes = '';
    coords.forEach(function (c) {
      if (c.ms > threshold) {
        spikes += '<circle class="sparkline-spike" cx="' + c.x.toFixed(1) + '" cy="' + c.y.toFixed(1) + '" r="1.6"/>';
      }
    });
    var last = coords[coords.length - 1];
    return '<svg class="sparkline" viewBox="0 0 ' + W + ' ' + H + '" preserveAspectRatio="none" role="img" aria-label="Recent latency trend">' +
      '<line class="sparkline-limit" x1="' + pad + '" y1="' + limitY + '" x2="' + (W - pad) + '" y2="' + limitY + '" stroke-width="1" stroke-dasharray="2 2"/>' +
      (coords.length > 1
        ? '<polyline class="sparkline-line" fill="none" stroke-width="1.6" stroke-linejoin="round" stroke-linecap="round" points="' + points + '"/>'
        : '') +
      spikes +
      '<circle class="sparkline-last" cx="' + last.x.toFixed(1) + '" cy="' + last.y.toFixed(1) + '" r="1.6"/>' +
    '</svg>';
  }

  function renderFleetBanner() {
    if (!els.fleetBanner) return;
    if (!state.bots.length) {
      els.fleetBanner.className = 'fleet-banner';
      els.fleetBanner.innerHTML = '';
      return;
    }
    var online = 0;
    var offline = 0;
    var degraded = 0;
    var alerted = 0;
    state.bots.forEach(function (bot) {
      if (bot.status === 'online') online++;
      else if (bot.status === 'offline') offline++;
      if (bot.status === 'online' && bot.degraded) degraded++;
      if (botAlerts(bot).length) alerted++;
    });
    var items = [
      { key: 'online', label: 'online', count: online },
      { key: 'offline', label: 'offline', count: offline },
      { key: 'degraded', label: 'degraded', count: degraded },
      { key: 'alerted', label: 'alerted', count: alerted }
    ];
    var cls = 'fleet-banner visible';
    if (offline > 0) cls += ' has-offline';
    else if (degraded > 0 || alerted > 0) cls += ' has-warning';
    els.fleetBanner.className = cls;
    els.fleetBanner.innerHTML = items.map(function (item) {
      return '<span class="fleet-banner-item ' + item.key + (item.count === 0 ? ' zero' : '') + '">' +
        '<span class="fleet-banner-dot"></span>' + item.count + ' ' + item.label +
      '</span>';
    }).join('');
  }

  function renderOverview() {
    renderFleetBanner();
    var envs = [];
    state.bots.forEach(function (bot) {
      var env = (bot.environment || '').trim();
      if (env && envs.indexOf(env) === -1) envs.push(env);
    });
    if (overviewFilter !== 'all' && envs.indexOf(overviewFilter) === -1) overviewFilter = 'all';
    if (els.envFilter) {
      els.envFilter.innerHTML = '<option value="all">All environments</option>' + envs.map(function (env) {
        return '<option value="' + esc(env) + '">' + esc(env) + '</option>';
      }).join('');
      els.envFilter.value = overviewFilter;
    }
    if (!state.bots.length) {
      els.overview.innerHTML = '<div class="empty">No bots yet. Add a bot to see fleet health here.</div>';
      return;
    }
    var pinned = Array.isArray(state.pinnedBots) ? state.pinnedBots : [];
    state.pinnedBots = pinned.filter(function (id) { return !!findBot(id); });
    function isPinned(bot) {
      return state.pinnedBots.indexOf(bot.id) !== -1;
    }
    var visibleBots = overviewFilter === 'all' ? state.bots.slice() : state.bots.filter(function (bot) {
      return (bot.environment || '').trim() === overviewFilter;
    });
    var sortMode = state.overviewSort || 'default';
    if (els.overviewSort) els.overviewSort.value = sortMode;
    if (sortMode === 'name') {
      visibleBots.sort(function (a, b) {
        return String(a.name || '').localeCompare(String(b.name || ''), undefined, { sensitivity: 'base' });
      });
    } else if (sortMode === 'status') {
      var rank = { offline: 0, unknown: 1, online: 2 };
      visibleBots.sort(function (a, b) {
        var ra = rank[a.status] === undefined ? 1 : rank[a.status];
        var rb = rank[b.status] === undefined ? 1 : rank[b.status];
        if (ra !== rb) return ra - rb;
        return String(a.name || '').localeCompare(String(b.name || ''), undefined, { sensitivity: 'base' });
      });
    } else if (sortMode === 'latency') {
      visibleBots.sort(function (a, b) {
        var la = typeof a.latency === 'number' ? a.latency : -1;
        var lb = typeof b.latency === 'number' ? b.latency : -1;
        if (la !== lb) return lb - la;
        return String(a.name || '').localeCompare(String(b.name || ''), undefined, { sensitivity: 'base' });
      });
    } else if (sortMode === 'environment') {
      visibleBots.sort(function (a, b) {
        var ea = (a.environment || '').toLowerCase();
        var eb = (b.environment || '').toLowerCase();
        if (ea !== eb) {
          if (!ea) return 1;
          if (!eb) return -1;
          return ea.localeCompare(eb);
        }
        return String(a.name || '').localeCompare(String(b.name || ''), undefined, { sensitivity: 'base' });
      });
    }
    var pinnedFirst = visibleBots.filter(function (bot) { return isPinned(bot); });
    var rest = visibleBots.filter(function (bot) { return !isPinned(bot); });
    visibleBots = pinnedFirst.concat(rest);
    var tiles = visibleBots.map(function (bot) {
      var alerts = botAlerts(bot);
      var flagged = alerts.length > 0;
      var latency = typeof bot.latency === 'number' ? bot.latency + ' ms' : '—';
      var flagHtml = '';
      if (flagged) {
        var down = alerts[0].type === 'down';
        var label = down
          ? 'Down'
          : (alerts[0].type === 'latency'
              ? 'High latency'
              : (String(alerts[0].label || '').indexOf('Missed heartbeat') === 0 ? 'Missed heartbeat' : 'Missed heartbeats'));
        flagHtml = '<span class="overview-tile-flag' + (down ? ' down' : '') + statusAnimationClass(bot) + '">' + label + '</span>';
      }
      var botPinned = isPinned(bot);
      return (
        '<div class="overview-tile-wrap' + (botPinned ? ' pinned' : '') + '">' +
          '<button class="overview-tile' + (flagged ? ' flagged' : '') + '" data-action="open-detail" data-id="' + bot.id + '">' +
            '<span class="overview-tile-top">' +
              '<span class="dot ' + bot.status + statusAnimationClass(bot) + '"></span>' +
              '<span class="overview-tile-name">' + esc(bot.name) + '</span>' +
            '</span>' +
            '<span class="overview-tile-latency">' + latency + '</span>' +
            renderOverviewSparkline(bot) +
            flagHtml +
          '</button>' +
          '<button class="overview-pin' + (botPinned ? ' pinned' : '') + '" data-action="toggle-pin" data-id="' + bot.id +
            '" type="button" title="' + (botPinned ? 'Unpin bot' : 'Pin bot to the top') +
            '" aria-label="' + (botPinned ? 'Unpin ' : 'Pin ') + esc(bot.name) + '" aria-pressed="' + (botPinned ? 'true' : 'false') + '">' +
            '<svg viewBox="0 0 24 24" width="14" height="14" fill="' + (botPinned ? 'currentColor' : 'none') +
              '" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
              '<path d="M12 17v5"/><path d="M9 10.76a2 2 0 0 1-1.11 1.79l-1.78.9A2 2 0 0 0 5 15.24V16a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-.76a2 2 0 0 0-1.11-1.79l-1.78-.9A2 2 0 0 1 15 10.76V7a1 1 0 0 1 1-1 2 2 0 0 0 0-4H8a2 2 0 0 0 0 4 1 1 0 0 1 1 1z"/>' +
            '</svg>' +
          '</button>' +
        '</div>'
      );
    }).join('');

    var alertItems = [];
    visibleBots.forEach(function (bot) {
      botAlerts(bot).forEach(function (alert) {
        alertItems.push({ bot: bot, alert: alert });
      });
    });

    var alertHtml = '';
    if (alertItems.length) {
      alertHtml = '<div class="overview-section">' +
        '<div class="overview-section-title">Recent alerts (' + alertItems.length + ')</div>' +
        '<div class="overview-alert-list">' +
        alertItems.slice(0, 5).map(function (item) {
          return (
            '<button class="overview-alert-item' + (item.alert.type === 'down' ? ' down' : '') + '" data-action="open-detail" data-id="' + item.bot.id + '">' +
              '<span class="dot ' + item.bot.status + '"></span>' +
              '<span class="overview-alert-text"><span class="overview-alert-bot">' + esc(item.bot.name) + '</span> — ' + esc(item.alert.label) + '</span>' +
            '</button>'
          );
        }).join('') +
        '</div></div>';
    }

    var openIncidents = state.incidents.filter(function (inc) {
      if (inc.endedAt !== null) return false;
      if (overviewFilter === 'all') return true;
      var bot = findBot(inc.botId);
      return !!bot && (bot.environment || '').trim() === overviewFilter;
    });
    var incidentHtml = '<div class="overview-section">' +
      '<div class="overview-section-title">Open incidents (' + openIncidents.length + ')</div>' +
      '<div class="overview-alert-list">' +
      (openIncidents.length
        ? openIncidents.slice(0, 5).map(function (inc) {
          return (
            '<button class="overview-alert-item down" data-action="open-detail" data-id="' + inc.botId + '">' +
              '<span class="dot offline"></span>' +
              '<span class="overview-alert-text"><span class="overview-alert-bot">' + esc(inc.botName) + '</span> — down for ' + formatDuration(Date.now() - inc.startedAt) + '</span>' +
            '</button>'
          );
        }).join('')
        : '<div class="overview-alert-item"><span class="overview-alert-text">No open incidents</span></div>') +
      '</div></div>';

    els.overview.innerHTML =
      '<div class="overview-grid">' +
        (tiles || '<div class="empty">No bots' + (overviewFilter !== 'all' ? ' in ' + esc(overviewFilter) : '') + '.</div>') +
      '</div>' +
      alertHtml +
      incidentHtml;
  }

  function checkEnvironment() {
    var targets = overviewFilter === 'all' ? state.bots.slice() : state.bots.filter(function (bot) {
      return (bot.environment || '').trim() === overviewFilter;
    });
    if (!targets.length) return;
    targets.forEach(function (bot) {
      checkBot(bot);
    });
  }

  function openImportJsonModal() {
    els.modalRoot.innerHTML =
      '<div class="modal-backdrop" data-action="close-modal">' +
        '<form class="modal" id="import-json-form">' +
          '<h3>Import bot from JSON</h3>' +
          '<p class="hint">Paste the JSON copied with Copy JSON.</p>' +
          '<div class="field">' +
            '<label for="f-import-json">Bot configuration JSON</label>' +
            '<textarea id="f-import-json" name="importJson" rows="8" spellcheck="false" placeholder=\'{"name": "Support Bot", "endpoint": "https://..."}\'></textarea>' +
          '</div>' +
          '<div id="import-json-error" class="backup-feedback error" role="alert"></div>' +
          '<div class="modal-actions">' +
            '<button type="button" class="secondary" data-action="close-modal">Cancel</button>' +
            '<button type="submit" class="primary">Import</button>' +
          '</div>' +
        '</form>' +
      '</div>';
    var form = document.getElementById('import-json-form');
    var errorEl = document.getElementById('import-json-error');
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var ta = document.getElementById('f-import-json');
      var raw = (ta ? ta.value : '').trim();
      if (errorEl) errorEl.textContent = '';
      if (!raw) {
        if (errorEl) errorEl.textContent = 'Paste a bot configuration JSON first.';
        return;
      }
      var data;
      try {
        data = JSON.parse(raw);
      } catch (err) {
        if (errorEl) errorEl.textContent = 'Invalid JSON: ' + (err && err.message ? err.message : 'parse error');
        return;
      }
      if (!data || typeof data !== 'object' || Array.isArray(data)) {
        if (errorEl) errorEl.textContent = 'Expected a single bot object.';
        return;
      }
      if (typeof data.name !== 'string' || !data.name.trim()) {
        if (errorEl) errorEl.textContent = 'Missing required "name" field.';
        return;
      }
      var endpoint = typeof data.endpoint === 'string' ? data.endpoint.trim() : '';
      if (endpoint && !/^(https?:\/\/|demo:\/\/|simulated:\/\/)/i.test(endpoint)) {
        if (errorEl) errorEl.textContent = '"endpoint" must be a URL starting with http:// or https://.';
        return;
      }
      var bot = serializeBot(data);
      bot.id = uid();
      bot.name = data.name.trim();
      bot.endpoint = endpoint || 'simulated://' + bot.name.toLowerCase().replace(/\s+/g, '-');
      bot.simulated = !endpoint || /^(demo:\/\/|simulated:\/\/)/i.test(bot.endpoint);
      bot.status = 'unknown';
      bot.latency = null;
      bot.httpStatus = null;
      bot.error = null;
      bot.lastCheck = null;
      bot.lastOk = null;
      bot.onlineSince = null;
      bot.latencyHistory = [];
      bot.checkResults = [];
      state.bots.push(bot);
      saveState();
      closeModal();
      render();
      checkBot(bot);
    });
    var input = document.getElementById('f-import-json');
    if (input) input.focus();
  }

  function openQuickAddModal() {
    els.modalRoot.innerHTML =
      '<div class="modal-backdrop" data-action="close-modal">' +
        '<form class="modal" id="quick-add-form">' +
          '<h3>Quick add bot</h3>' +
          '<div class="field">' +
            '<label for="f-quick-url">Health endpoint URL</label>' +
            '<input id="f-quick-url" name="quickUrl" type="url" placeholder="https://mybot.example.com/health" value="" required>' +
          '</div>' +
          '<div class="field">' +
            '<label for="f-quick-name">Name (optional)</label>' +
            '<input id="f-quick-name" name="quickName" placeholder="Derived from the URL if blank" value="">' +
          '</div>' +
          '<div class="field">' +
            '<label for="f-quick-env">Environment (optional)</label>' +
            '<input id="f-quick-env" name="quickEnv" placeholder="production, staging, dev" value="">' +
          '</div>' +
          '<p class="hint">Created with default thresholds (30s checks, 300 ms limit, 2 retries) and checked right away.</p>' +
          '<div class="modal-actions">' +
            '<button type="button" class="secondary" data-action="close-modal">Cancel</button>' +
            '<button type="submit" class="primary">Add and check</button>' +
          '</div>' +
        '</form>' +
      '</div>';
    var form = document.getElementById('quick-add-form');
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var urlEl = document.getElementById('f-quick-url');
      var nameEl = document.getElementById('f-quick-name');
      var envEl = document.getElementById('f-quick-env');
      var url = (urlEl ? urlEl.value : '').trim();
      if (!/^(https?:\/\/|demo:\/\/)/i.test(url)) {
        alert('Enter a URL starting with http:// or https://.');
        return;
      }
      var name = (nameEl ? nameEl.value : '').trim();
      if (!name) {
        try {
          var parsedUrl = new URL(url);
          name = parsedUrl.hostname || url;
        } catch (err) {
          name = url.slice(0, 40);
        }
      }
      var env = (envEl ? envEl.value : '').trim();
      var bot = {
        id: uid(),
        name: name,
        endpoint: url,
        checkPath: '',
        checkQuery: '',
        logsUrl: '',
        commandUrl: '',
        eventsUrl: '',
        environment: env,
        owner: '',
        tags: [],
        alertWebhookUrl: '',
        runbook: '',
        token: '',
        simulated: /^demo:\/\//i.test(url),
        reliability: 0.85,
        muted: false,
        errorLogAlerts: true,
        status: 'unknown',
        latency: null,
        httpStatus: null,
        error: null,
        lastCheck: null,
        lastOk: null,
        onlineSince: null,
        latencyHistory: [],
        checkResults: [],
        uptimeDays: [],
        intervalSec: 30,
        latencyThresholdMs: 300,
        missedHeartbeats: 2,
        uptimeThreshold: 95,
        escalationMinutes: 0,
        responseBudgetMs: 0,
        checkMethod: 'GET',
        checkHeaders: '',
        expectedStatus: 200,
        retryCount: 2,
        maintenanceStart: '',
        maintenanceEnd: '',
        maintenanceDays: [0, 1, 2, 3, 4, 5, 6]
      };
      state.bots.push(bot);
      saveState();
      closeModal();
      render();
      checkBot(bot);
    });
    var urlInput = document.getElementById('f-quick-url');
    if (urlInput) urlInput.focus();
  }

  function initOverview() {
    if (els.btnQuickAdd) {
      els.btnQuickAdd.addEventListener('click', openQuickAddModal);
    }
    if (els.envFilter) {
      els.envFilter.addEventListener('change', function () {
        overviewFilter = els.envFilter.value || 'all';
        renderOverview();
      });
    }
    if (els.btnCheckEnv) {
      els.btnCheckEnv.addEventListener('click', checkEnvironment);
    }
    if (els.overviewSort) {
      els.overviewSort.addEventListener('change', function () {
        var value = els.overviewSort.value;
        state.overviewSort = ['default', 'name', 'status', 'latency', 'environment'].indexOf(value) !== -1 ? value : 'default';
        saveState();
        renderOverview();
      });
    }
  }

  function render() {
    trackStatusChanges();
    renderOverview();
    renderStats();
    renderBots();
    renderBulkBar();
    renderHistory();
    renderIncidents();
    els.summary.textContent = 'Monitoring ' + state.bots.length + (state.bots.length === 1 ? ' bot' : ' bots');
    els.autoCheck.checked = state.autoCheck;
    if (logView.botId && !findBot(logView.botId)) {
      selectLogBot(state.bots.length ? state.bots[0].id : null);
    } else {
      renderLogBotOptions();
      renderLogConsole();
    }
    if (cmdView.botId && !findBot(cmdView.botId)) {
      cmdView.botId = state.bots.length ? state.bots[0].id : null;
    }
    renderCmdBotOptions();
    renderCmd();
    if (webhookView.botId && !findBot(webhookView.botId)) {
      webhookView.botId = state.bots.length ? state.bots[0].id : null;
    }
    renderWebhookBotOptions();
    renderWebhookList();
    renderDetail();
    if (reportView.open) renderReport();
    if (alertLogView.open) renderAlertLog();
    if (wallView.open) renderWall();
    if (shareView.open) renderShareScreen();
    renderDeliveryLogPanel();
    renderBadge();
    renderForwardOverrides();
    renderRetentionCounts();
    renderLogFilters();
    if (searchView.open) renderGlobalSearch();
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
            '<label for="f-environment">Environment (optional)</label>' +
            '<input id="f-environment" name="environment" list="env-suggestions" placeholder="production, staging, dev" value="' + esc(b.environment || '') + '">' +
            '<datalist id="env-suggestions">' +
              '<option value="production"></option>' +
              '<option value="staging"></option>' +
              '<option value="dev"></option>' +
            '</datalist>' +
          '</div>' +
          '<div class="field">' +
            '<label for="f-runbook">Runbook / note (optional)</label>' +
            '<textarea id="f-runbook" name="runbook" rows="3" placeholder="How to restart or debug this bot">' + esc(b.runbook || '') + '</textarea>' +
          '</div>' +
          '<div class="field">' +
            '<label for="f-owner">Owner / contact (optional)</label>' +
            '<input id="f-owner" name="owner" placeholder="Alex" value="' + esc(b.owner || '') + '">' +
          '</div>' +
          '<div class="field">' +
            '<label for="f-tags">Tags (optional, comma separated)</label>' +
            '<input id="f-tags" name="tags" placeholder="payments, critical, on-call" value="' + esc(botTags(b).join(', ')) + '">' +
            '<span class="hint">Tags are free-form labels for filtering and selecting bots in bulk.</span>' +
          '</div>' +
          '<div class="field">' +
            '<label for="f-endpoint">Base URL</label>' +
            '<input id="f-endpoint" name="endpoint" placeholder="https://mybot.example.com" value="' + esc(b.endpoint) + '">' +
          '</div>' +
          '<div class="field-row two">' +
            '<div class="field">' +
              '<label for="f-check-path">Path</label>' +
              '<input id="f-check-path" name="checkPath" placeholder="/health" value="' + esc(b.checkPath || '') + '">' +
            '</div>' +
            '<div class="field">' +
              '<label for="f-check-query">Query string</label>' +
              '<input id="f-check-query" name="checkQuery" placeholder="format=json&amp;verbose=1" value="' + esc(b.checkQuery || '') + '">' +
            '</div>' +
          '</div>' +
          '<div class="field">' +
            '<div class="url-preview" id="f-url-preview"></div>' +
          '</div>' +
          '<div class="field">' +
            '<label for="f-logsUrl">Logs endpoint URL (optional)</label>' +
            '<input id="f-logsUrl" name="logsUrl" placeholder="https://mybot.example.com/logs" value="' + esc(b.logsUrl || '') + '">' +
          '</div>' +
          '<div class="field">' +
            '<label for="f-commandUrl">Command endpoint URL (optional)</label>' +
            '<input id="f-commandUrl" name="commandUrl" placeholder="https://mybot.example.com/command" value="' + esc(b.commandUrl || '') + '">' +
          '</div>' +
          '<div class="field">' +
            '<label for="f-eventsUrl">Webhook events endpoint URL (optional)</label>' +
            '<input id="f-eventsUrl" name="eventsUrl" placeholder="https://mybot.example.com/events" value="' + esc(b.eventsUrl || '') + '">' +
          '</div>' +
          '<div class="field">' +
            '<label for="f-heartbeat-url">Heartbeat webhook URL (optional)</label>' +
            '<input id="f-heartbeat-url" name="heartbeatUrl" placeholder="https://mybot.example.com/heartbeat" value="' + esc(b.heartbeatUrl || '') + '">' +
            '<span class="hint">Where the bot sends its heartbeat. No heartbeat within the missed-beat window flags the bot as missed.</span>' +
          '</div>' +
          '<div class="field">' +
            '<label for="f-alert-webhook">Alert webhook override (optional)</label>' +
            '<input id="f-alert-webhook" name="alertWebhook" type="url" placeholder="Uses the global webhook URL" value="' + esc(b.alertWebhookUrl || '') + '">' +
          '</div>' +
          '<div class="field-row">' +
            '<div class="field">' +
              '<label for="f-method">Check method</label>' +
              '<select id="f-method" name="checkMethod">' +
                '<option value="GET"' + ((b.checkMethod || 'GET') === 'GET' ? ' selected' : '') + '>GET</option>' +
                '<option value="HEAD"' + (b.checkMethod === 'HEAD' ? ' selected' : '') + '>HEAD</option>' +
                '<option value="POST"' + (b.checkMethod === 'POST' ? ' selected' : '') + '>POST</option>' +
              '</select>' +
            '</div>' +
            '<div class="field">' +
              '<label for="f-expected">Expected status</label>' +
              '<input id="f-expected" name="expectedStatus" type="number" min="100" max="599" value="' + (b.expectedStatus || 200) + '">' +
            '</div>' +
            '<div class="field">' +
              '<label for="f-retry-count">Retries</label>' +
              '<input id="f-retry-count" name="retryCount" type="number" min="0" max="5" value="' + (typeof b.retryCount === 'number' ? b.retryCount : 2) + '">' +
            '</div>' +
          '</div>' +
          '<div class="field-row two">' +
            '<div class="field">' +
              '<label for="f-resp-header-name">Expected response header</label>' +
              '<input id="f-resp-header-name" name="responseHeaderName" placeholder="X-Bot-Status" value="' + esc(b.responseHeaderName || '') + '">' +
            '</div>' +
            '<div class="field">' +
              '<label for="f-resp-header-value">Expected value</label>' +
              '<input id="f-resp-header-value" name="responseHeaderValue" placeholder="ok" value="' + esc(b.responseHeaderValue || '') + '">' +
            '</div>' +
          '</div>' +
          '<div class="field-row two">' +
            '<div class="field">' +
              '<label for="f-json-path">Expected JSON path</label>' +
              '<input id="f-json-path" name="healthJsonPath" placeholder="status.healthy" value="' + esc(b.healthJsonPath || '') + '">' +
            '</div>' +
            '<div class="field">' +
              '<label for="f-json-value">Expected JSON value</label>' +
              '<input id="f-json-value" name="healthJsonValue" placeholder="true" value="' + esc(b.healthJsonValue || '') + '">' +
            '</div>' +
          '</div>' +
          '<div class="field">' +
            '<label for="f-headers">Custom headers (one per line, Name: Value)</label>' +
            '<textarea id="f-headers" name="checkHeaders" class="headers-input" rows="2" placeholder="X-Api-Key: secret">' + esc(b.checkHeaders || '') + '</textarea>' +
          '</div>' +
          '<div class="field-row">' +
            '<div class="field">' +
              '<label for="f-interval">Check every (s)</label>' +
              '<input id="f-interval" name="interval" type="number" min="5" value="' + (b.intervalSec || 30) + '">' +
            '</div>' +
            '<div class="field">' +
              '<label for="f-latency">Latency limit (ms)</label>' +
              '<input id="f-latency" name="latency" type="number" min="1" value="' + (b.latencyThresholdMs || 300) + '">' +
            '</div>' +
            '<div class="field">' +
              '<label for="f-missed">Missed beats</label>' +
              '<input id="f-missed" name="missed" type="number" min="1" value="' + (b.missedHeartbeats || 2) + '">' +
            '</div>' +
          '</div>' +
          '<div class="field">' +
            '<label for="f-uptime-threshold">Uptime threshold (%)</label>' +
            '<input id="f-uptime-threshold" name="uptimeThreshold" type="number" min="1" max="100" value="' + (b.uptimeThreshold || 95) + '">' +
          '</div>' +
          '<div class="field">' +
            '<label>Check schedule by hour (optional)</label>' +
            '<label class="schedule-toggle">' +
              '<input type="checkbox" id="f-schedule-enabled"' + (scheduleEnabled(b) ? ' checked' : '') + '>' +
              '<span>Use an hourly schedule instead of one interval</span>' +
            '</label>' +
            '<div class="schedule-quick">' +
              '<label for="f-schedule-day">Day (08:00–20:00) every</label>' +
              '<input id="f-schedule-day" type="number" min="10" step="10" placeholder="60" value="">' +
              '<span>s</span>' +
              '<label for="f-schedule-night">Night every</label>' +
              '<input id="f-schedule-night" type="number" min="10" step="10" placeholder="600" value="">' +
              '<span>s</span>' +
              '<button type="button" class="text-btn" id="f-schedule-fill">Apply to hours</button>' +
            '</div>' +
            '<div class="schedule-grid" id="f-schedule-grid">' +
              (function () {
                var sched = scheduleEnabled(b) ? b.checkSchedule : null;
                var rows = '';
                for (var h = 0; h < 24; h++) {
                  rows += '<label class="schedule-hour">' +
                    '<span>' + hourLabel(h) + '</span>' +
                    '<input type="number" min="0" step="10" data-schedule-hour="' + h + '" placeholder="off" value="' +
                      (sched && sched[h] >= SCHEDULE_MIN_SEC ? sched[h] : '') + '" aria-label="Check interval at ' + hourLabel(h) + ' in seconds">' +
                  '</label>';
                }
                return rows;
              })() +
            '</div>' +
            '<span class="hint">Seconds between checks for each hour of the day. Leave blank for off. Requires the schedule toggle above.</span>' +
          '</div>' +
          '<div class="field">' +
            '<label for="f-escalation">Escalation reminder after (minutes, 0 = off)</label>' +
            '<input id="f-escalation" name="escalationMinutes" type="number" min="0" value="' + (typeof b.escalationMinutes === 'number' ? b.escalationMinutes : 0) + '">' +
          '</div>' +
          '<div class="field">' +
            '<label for="f-response-budget">Command response budget (ms, 0 = off)</label>' +
            '<input id="f-response-budget" name="responseBudgetMs" type="number" min="0" value="' + (typeof b.responseBudgetMs === 'number' ? b.responseBudgetMs : 0) + '">' +
          '</div>' +
          '<div class="field-row two">' +
            '<div class="field">' +
              '<label for="f-maint-start">Maintenance start</label>' +
              '<input id="f-maint-start" name="maintenanceStart" type="time" value="' + esc(b.maintenanceStart || '') + '">' +
            '</div>' +
            '<div class="field">' +
              '<label for="f-maint-end">Maintenance end</label>' +
              '<input id="f-maint-end" name="maintenanceEnd" type="time" value="' + esc(b.maintenanceEnd || '') + '">' +
            '</div>' +
          '</div>' +
          '<div class="field">' +
            '<label>Maintenance days</label>' +
            '<div class="maint-days" id="f-maint-days">' +
              MAINT_DAYS.map(function (label, idx) {
                var days = Array.isArray(b.maintenanceDays) ? b.maintenanceDays : [0, 1, 2, 3, 4, 5, 6];
                var checked = days.indexOf(idx) !== -1;
                return '<label class="maint-day-toggle' + (checked ? ' checked' : '') + '">' +
                  '<input type="checkbox" value="' + idx + '"' + (checked ? ' checked' : '') + '>' +
                  '<span>' + label + '</span>' +
                '</label>';
              }).join('') +
            '</div>' +
          '</div>' +
          '<p class="hint">Alerts are suppressed during the maintenance window. Leave both times blank to disable it.</p>' +
          '<div class="field">' +
            '<label for="f-token">Bearer token (optional)</label>' +
            '<input id="f-token" name="token" type="password" placeholder="Token for the health endpoint" value="' + esc(b.token) + '">' +
          '</div>' +
          '<div class="field checkbox-field">' +
            '<label><input type="checkbox" id="f-logAlerts" name="logAlerts"' + (b.errorLogAlerts === false ? '' : ' checked') + '> Alert me when error logs appear</label>' +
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
      var checkPath = ((document.getElementById('f-check-path') || {}).value || '').trim();
      var checkQuery = ((document.getElementById('f-check-query') || {}).value || '').trim();
      var logsUrl = form.logsUrl.value.trim();
      var commandUrl = form.commandUrl.value.trim();
      var eventsUrl = form.eventsUrl.value.trim();
      var heartbeatUrl = ((document.getElementById('f-heartbeat-url') || {}).value || '').trim();
      var alertWebhook = ((document.getElementById('f-alert-webhook') || {}).value || '').trim();
      var token = form.token.value.trim();
      var intervalSec = parseInt(form.interval.value, 10);
      var scheduleOn = !!((document.getElementById('f-schedule-enabled') || {}).checked);
      var scheduleValues = [];
      var scheduleInputs = document.querySelectorAll('#f-schedule-grid input[data-schedule-hour]');
      for (var si = 0; si < scheduleInputs.length; si++) {
        var sv = parseInt(scheduleInputs[si].value, 10);
        scheduleValues.push(isNaN(sv) ? 0 : sv);
      }
      var checkSchedule = scheduleOn ? normalizeSchedule(scheduleValues) : null;
      var latencyThresholdMs = parseInt(form.latency.value, 10);
      var missedHeartbeats = parseInt(form.missed.value, 10);
      var logAlerts = form.logAlerts.checked;
      var checkMethod = (document.getElementById('f-method') || {}).value || 'GET';
      if (checkMethod !== 'GET' && checkMethod !== 'HEAD' && checkMethod !== 'POST') checkMethod = 'GET';
      var expectedStatus = parseInt((document.getElementById('f-expected') || {}).value, 10);
      if (!(expectedStatus >= 100 && expectedStatus <= 599)) expectedStatus = 200;
      var retryCount = parseInt((document.getElementById('f-retry-count') || {}).value, 10);
      if (isNaN(retryCount) || retryCount < 0) retryCount = 0;
      if (retryCount > 5) retryCount = 5;
      var uptimeThreshold = parseInt((document.getElementById('f-uptime-threshold') || {}).value, 10);
      if (!(uptimeThreshold >= 1 && uptimeThreshold <= 100)) uptimeThreshold = 95;
      var escalationMinutes = parseInt((document.getElementById('f-escalation') || {}).value, 10);
      if (isNaN(escalationMinutes) || escalationMinutes < 0) escalationMinutes = 0;
      var responseBudgetMs = parseInt((document.getElementById('f-response-budget') || {}).value, 10);
      if (isNaN(responseBudgetMs) || responseBudgetMs < 0) responseBudgetMs = 0;
      var checkHeaders = ((document.getElementById('f-headers') || {}).value || '').trim();
      var responseHeaderName = ((document.getElementById('f-resp-header-name') || {}).value || '').trim();
      var responseHeaderValue = ((document.getElementById('f-resp-header-value') || {}).value || '').trim();
      var healthJsonPath = ((document.getElementById('f-json-path') || {}).value || '').trim();
      var healthJsonValue = ((document.getElementById('f-json-value') || {}).value || '').trim();
      var environment = ((document.getElementById('f-environment') || {}).value || '').trim();
      var owner = ((document.getElementById('f-owner') || {}).value || '').trim();
      var tags = parseTagList((document.getElementById('f-tags') || {}).value || '');
      var runbook = ((document.getElementById('f-runbook') || {}).value || '').trim();
      var maintStart = ((document.getElementById('f-maint-start') || {}).value || '').trim();
      var maintEnd = ((document.getElementById('f-maint-end') || {}).value || '').trim();
      if (parseTimeMinutes(maintStart) === null || parseTimeMinutes(maintEnd) === null) {
        maintStart = '';
        maintEnd = '';
      }
      var maintDays = [];
      var maintDayEls = document.querySelectorAll('#f-maint-days input[type="checkbox"]');
      for (var md = 0; md < maintDayEls.length; md++) {
        if (maintDayEls[md].checked) maintDays.push(parseInt(maintDayEls[md].value, 10));
      }
      if (!(intervalSec >= 5)) intervalSec = 30;
      if (!(latencyThresholdMs >= 1)) latencyThresholdMs = 300;
      if (!(missedHeartbeats >= 1)) missedHeartbeats = 2;
      if (!name) return;
      if (editing) {
        bot.name = name;
        bot.token = token;
        bot.checkPath = checkPath;
        bot.checkQuery = checkQuery;
        bot.logsUrl = logsUrl;
        bot.commandUrl = commandUrl;
        bot.eventsUrl = eventsUrl;
        bot.heartbeatUrl = heartbeatUrl;
        bot.alertWebhookUrl = alertWebhook;
        bot.intervalSec = intervalSec;
        bot.checkSchedule = checkSchedule;
        bot.latencyThresholdMs = latencyThresholdMs;
        bot.missedHeartbeats = missedHeartbeats;
        bot.errorLogAlerts = logAlerts;
        bot.checkMethod = checkMethod;
        bot.checkHeaders = checkHeaders;
        bot.expectedStatus = expectedStatus;
        bot.responseHeaderName = responseHeaderName;
        bot.responseHeaderValue = responseHeaderValue;
        bot.healthJsonPath = healthJsonPath;
        bot.healthJsonValue = healthJsonValue;
        bot.retryCount = retryCount;
        bot.uptimeThreshold = uptimeThreshold;
        bot.escalationMinutes = escalationMinutes;
        bot.responseBudgetMs = responseBudgetMs;
        bot.environment = environment;
        bot.owner = owner;
        bot.tags = tags;
        bot.runbook = runbook;
        bot.maintenanceStart = maintStart;
        bot.maintenanceEnd = maintEnd;
        bot.maintenanceDays = maintDays;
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
          checkPath: checkPath,
          checkQuery: checkQuery,
          logsUrl: logsUrl,
          commandUrl: commandUrl,
          eventsUrl: eventsUrl,
          heartbeatUrl: heartbeatUrl,
          environment: environment,
          owner: owner,
          tags: tags,
          alertWebhookUrl: alertWebhook,
          runbook: runbook,
          token: token,
          simulated: !endpoint,
          reliability: 0.85,
          muted: false,
          errorLogAlerts: true,
          status: 'unknown',
          latency: null,
          httpStatus: null,
          error: null,
          lastCheck: null,
          lastOk: null,
          onlineSince: null,
          latencyHistory: [],
          checkResults: [],
          intervalSec: intervalSec,
          checkSchedule: checkSchedule,
          latencyThresholdMs: latencyThresholdMs,
          missedHeartbeats: missedHeartbeats,
          errorLogAlerts: logAlerts,
          checkMethod: checkMethod,
          checkHeaders: checkHeaders,
          expectedStatus: expectedStatus,
          responseHeaderName: responseHeaderName,
          responseHeaderValue: responseHeaderValue,
          healthJsonPath: healthJsonPath,
          healthJsonValue: healthJsonValue,
          retryCount: retryCount,
          uptimeThreshold: uptimeThreshold,
          escalationMinutes: escalationMinutes,
          responseBudgetMs: responseBudgetMs,
          maintenanceStart: maintStart,
          maintenanceEnd: maintEnd,
          maintenanceDays: maintDays
        });
      }
      saveState();
      closeModal();
      render();
    });
    var endpointEl = document.getElementById('f-endpoint');
    var scheduleToggle = document.getElementById('f-schedule-enabled');
    var scheduleGrid = document.getElementById('f-schedule-grid');
    var scheduleFill = document.getElementById('f-schedule-fill');
    var scheduleDay = document.getElementById('f-schedule-day');
    var scheduleNight = document.getElementById('f-schedule-night');
    function syncScheduleGrid() {
      if (!scheduleGrid || !scheduleToggle) return;
      scheduleGrid.classList.toggle('disabled', !scheduleToggle.checked);
      var inputs = scheduleGrid.querySelectorAll('input[data-schedule-hour]');
      for (var i = 0; i < inputs.length; i++) inputs[i].disabled = !scheduleToggle.checked;
    }
    if (scheduleToggle) {
      scheduleToggle.addEventListener('change', function () {
        if (scheduleToggle.checked && !scheduleGrid.querySelector('input[value]:not([value=""])')) {
          var inputs = scheduleGrid.querySelectorAll('input[data-schedule-hour]');
          for (var i = 0; i < inputs.length; i++) inputs[i].value = '';
        }
        syncScheduleGrid();
      });
      syncScheduleGrid();
    }
    if (scheduleFill && scheduleGrid) {
      scheduleFill.addEventListener('click', function () {
        var dayVal = parseInt(scheduleDay ? scheduleDay.value : '', 10);
        var nightVal = parseInt(scheduleNight ? scheduleNight.value : '', 10);
        if (isNaN(dayVal) || dayVal < SCHEDULE_MIN_SEC) dayVal = null;
        if (isNaN(nightVal) || nightVal < SCHEDULE_MIN_SEC) nightVal = null;
        if (dayVal === null && nightVal === null) return;
        if (scheduleToggle) scheduleToggle.checked = true;
        var inputs = scheduleGrid.querySelectorAll('input[data-schedule-hour]');
        for (var i = 0; i < inputs.length; i++) {
          var hour = parseInt(inputs[i].getAttribute('data-schedule-hour'), 10);
          var isDay = hour >= 8 && hour < 20;
          var val = isDay ? dayVal : nightVal;
          if (val !== null) inputs[i].value = String(val);
        }
        syncScheduleGrid();
      });
    }
    var pathEl = document.getElementById('f-check-path');
    var queryEl = document.getElementById('f-check-query');
    var previewEl = document.getElementById('f-url-preview');
    function updateUrlPreview() {
      if (!previewEl) return;
      var built = buildCheckUrlParts(
        endpointEl ? endpointEl.value : '',
        pathEl ? pathEl.value : '',
        queryEl ? queryEl.value : ''
      );
      previewEl.innerHTML = '<span class="url-preview-label">Full request URL</span>' +
        esc(built || '(no URL — simulated bot)');
    }
    [endpointEl, pathEl, queryEl].forEach(function (el) {
      if (el) el.addEventListener('input', updateUrlPreview);
    });
    updateUrlPreview();
      var maintDaysEl = document.getElementById('f-maint-days');
      if (maintDaysEl) {
        maintDaysEl.addEventListener('change', function (e) {
          var cb = e.target;
          if (!cb || cb.type !== 'checkbox') return;
          var label = cb.parentNode;
          if (label) label.classList.toggle('checked', cb.checked);
        });
      }
      var nameInput = document.getElementById('f-name');
      if (nameInput) nameInput.focus();
  }

  function openIncidentNoteModal(inc) {
    els.modalRoot.innerHTML =
      '<div class="modal-backdrop" data-action="close-modal">' +
        '<form class="modal" id="incident-note-form">' +
          '<h3>Incident note</h3>' +
          '<p class="hint">' +
            esc(inc.botName) + ' · started ' + formatClock(inc.startedAt) +
            (inc.endedAt === null ? ' · ongoing' : ' · ended ' + formatClock(inc.endedAt)) +
          '</p>' +
          '<div class="field">' +
            '<label for="f-inc-severity">Severity</label>' +
            '<select id="f-inc-severity" name="severity">' +
              '<option value="low"' + (incidentSeverity(inc) === 'low' ? ' selected' : '') + '>Low</option>' +
              '<option value="medium"' + (incidentSeverity(inc) === 'medium' ? ' selected' : '') + '>Medium</option>' +
              '<option value="high"' + (incidentSeverity(inc) === 'high' ? ' selected' : '') + '>High</option>' +
            '</select>' +
          '</div>' +
          '<div class="field">' +
            '<label for="f-inc-note">Note</label>' +
            '<textarea id="f-inc-note" name="note" placeholder="What happened or what to check">' + esc(inc.note || '') + '</textarea>' +
          '</div>' +
          '<div class="field">' +
            '<label for="f-inc-resolution">Resolution (optional)</label>' +
            '<textarea id="f-inc-resolution" name="resolution" placeholder="How it was fixed">' + esc(inc.resolution || '') + '</textarea>' +
          '</div>' +
          '<div class="modal-actions">' +
            '<button type="button" class="secondary" data-action="close-modal">Cancel</button>' +
            '<button type="submit" class="primary">Save note</button>' +
          '</div>' +
        '</form>' +
      '</div>';
    var form = document.getElementById('incident-note-form');
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var noteEl = document.getElementById('f-inc-note');
      var resEl = document.getElementById('f-inc-resolution');
      var sevEl = document.getElementById('f-inc-severity');
      var severity = sevEl ? sevEl.value : 'medium';
      if (severity !== 'low' && severity !== 'medium' && severity !== 'high') severity = 'medium';
      inc.severity = severity;
      inc.note = noteEl ? noteEl.value.trim() : '';
      inc.resolution = resEl ? resEl.value.trim() : '';
      saveState();
      closeModal();
      render();
    });
  }

  function fallbackCopyRaw(text) {
    try {
      var ta = document.createElement('textarea');
      ta.value = text;
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.focus();
      ta.select();
      var ok = document.execCommand('copy');
      document.body.removeChild(ta);
      return ok;
    } catch (e) {
      return false;
    }
  }

  function buildBotSummaryText(bot) {
    var latency = typeof bot.latency === 'number' ? bot.latency + ' ms' : '—';
    var uptime = bot.status === 'online' && bot.onlineSince ? formatDuration(Date.now() - bot.onlineSince) : '—';
    var lastCheck = bot.lastCheck ? timeAgo(bot.lastCheck) : 'never';
    var alerts = botAlerts(bot);
    var alertText = alerts.length ? alerts.map(function (a) { return a.label; }).join('; ') : 'none';
    return [
      'Bot: ' + bot.name,
      'Status: ' + bot.status + (bot.degraded ? ' (degraded)' : ''),
      'Latency: ' + latency,
      'Uptime: ' + uptime,
      'Last check: ' + lastCheck,
      'Open alerts: ' + alertText
    ].join('\n');
  }

  function copyBotSummary(bot, button) {
    if (!bot) return;
    var text = buildBotSummaryText(bot);
    function done(ok) {
      if (!button) return;
      button.textContent = ok ? 'Copied' : 'Copy failed';
      setTimeout(function () {
        if (button.parentNode) button.textContent = 'Copy summary';
      }, 1600);
    }
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(function () {
        done(true);
      }).catch(function () {
        done(fallbackCopyRaw(text));
      });
    } else {
      done(fallbackCopyRaw(text));
    }
  }

  function copyBotJson(bot, button) {
    if (!bot) return;
    var text = JSON.stringify(serializeBot(bot), null, 2);
    function done(ok) {
      if (!button) return;
      button.textContent = ok ? 'Copied' : 'Copy failed';
      setTimeout(function () {
        if (button.parentNode) button.textContent = 'Copy JSON';
      }, 1600);
    }
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(function () {
        done(true);
      }).catch(function () {
        done(fallbackCopyRaw(text));
      });
    } else {
      done(fallbackCopyRaw(text));
    }
  }

  function duplicateBot(bot) {
    var copy = serializeBot(bot);
    copy.id = uid();
    copy.name = bot.name + ' copy';
    copy.status = 'unknown';
    copy.latency = null;
    copy.httpStatus = null;
    copy.error = null;
    copy.lastCheck = null;
    copy.lastOk = null;
    copy.onlineSince = null;
    copy.latencyHistory = [];
    copy.checkResults = [];
    copy.uptimeDays = [];
    copy.heartbeatLastAt = null;
    copy.heartbeatPayload = '';
    copy.heartbeatHistory = [];
    state.bots.push(copy);
    saveState();
    render();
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
    if (action === 'toggle-pin' && id) {
      if (!findBot(id)) return;
      if (!Array.isArray(state.pinnedBots)) state.pinnedBots = [];
      var pinIndex = state.pinnedBots.indexOf(id);
      if (pinIndex === -1) state.pinnedBots.push(id);
      else state.pinnedBots.splice(pinIndex, 1);
      saveState();
      renderOverview();
      return;
    }
    if (action === 'open-detail' && id) {
      openDetail(id);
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
      showUndoToast(delBot);
      render();
      return;
    }
    if (action === 'undo-delete') {
      undoDelete();
      return;
    }
    if (action === 'toggle-mute' && id) {
      var muteBot = findBot(id);
      if (!muteBot) return;
      muteBot.muted = !muteBot.muted;
      saveState();
      render();
      return;
    }
    if (action === 'snooze-bot' && id) {
      var snoozeBot = findBot(id);
      if (snoozeBot) openSnoozeModal(snoozeBot);
      return;
    }
    if (action === 'unsnooze-bot' && id) {
      var snoozeOffBot = findBot(id);
      if (!snoozeOffBot) return;
      snoozeOffBot.snoozedUntil = 0;
      saveState();
      closeModal();
      render();
      return;
    }
    if (action === 'duplicate' && id) {
      var dupBot = findBot(id);
      if (dupBot) duplicateBot(dupBot);
      return;
    }
    if (action === 'copy-json' && id) {
      var jsonBot = findBot(id);
      if (jsonBot) copyBotJson(jsonBot, target);
      return;
    }
    if (action === 'copy-summary' && id) {
      var summaryBot = findBot(id);
      if (summaryBot) copyBotSummary(summaryBot, target);
      return;
    }
    if (action === 'tag-filter') {
      var tagValue = target.getAttribute('data-tag') || '';
      tagFilter = tagValue && tagFilter.toLowerCase() === tagValue.toLowerCase() ? '' : tagValue;
      renderBots();
      renderBulkBar();
      return;
    }
    if (action === 'tag-select-all') {
      var selectTag = target.getAttribute('data-tag') || tagFilter;
      if (!selectTag) return;
      var matched = 0;
      state.bots.forEach(function (bot) {
        if (botHasTag(bot, selectTag)) {
          selectedBots[bot.id] = true;
          matched++;
        }
      });
      saveState();
      renderBots();
      renderBulkBar();
      showBulkFeedback('Selected ' + matched + (matched === 1 ? ' bot' : ' bots') + ' tagged "' + selectTag + '".');
      return;
    }
    if (action === 'apply-log-filter' && id) {
      for (var lf = 0; lf < state.logFilters.length; lf++) {
        if (state.logFilters[lf].id === id) {
          var saved = state.logFilters[lf];
          logView.level = saved.level === 'info' || saved.level === 'warn' || saved.level === 'error' ? saved.level : 'all';
          logView.query = saved.query || '';
          if (els.logSearch) els.logSearch.value = logView.query;
          renderLogConsole();
          break;
        }
      }
      return;
    }
    if (action === 'delete-log-filter' && id) {
      state.logFilters = state.logFilters.filter(function (f) { return f.id !== id; });
      saveState();
      renderLogFilters();
      return;
    }
    if (action === 'dismiss-toast' && id) {
      dismissToast(id);
      return;
    }
    if (action === 'edit-incident-note' && id) {
      for (var k = 0; k < state.incidents.length; k++) {
        if (state.incidents[k].id === id) {
          openIncidentNoteModal(state.incidents[k]);
          break;
        }
      }
      return;
    }
    if (action === 'run-preset' && id) {
      for (var pi = 0; pi < state.presets.length; pi++) {
        if (state.presets[pi].id === id) {
          els.cmdInput.value = state.presets[pi].text;
          sendCommand();
          break;
        }
      }
      return;
    }
    if (action === 'delete-preset' && id) {
      state.presets = state.presets.filter(function (p) { return p.id !== id; });
      saveState();
      renderCmd();
      return;
    }
    if (action === 'edit-preset' && id) {
      for (var pe = 0; pe < state.presets.length; pe++) {
        if (state.presets[pe].id === id) {
          openPresetModal(state.presets[pe]);
          break;
        }
      }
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

  /* Day and night check schedules */
  var SCHEDULE_MIN_SEC = 10;

  function hourLabel(h) {
    var suffix = h < 12 ? 'am' : 'pm';
    var display = h % 12 === 0 ? 12 : h % 12;
    return display + suffix;
  }

  function normalizeSchedule(list) {
    if (!Array.isArray(list) || list.length !== 24) return null;
    var out = [];
    for (var i = 0; i < 24; i++) {
      var value = parseInt(list[i], 10);
      if (!(value >= SCHEDULE_MIN_SEC) || value > 86400) value = 0;
      out.push(value || 0);
    }
    var any = out.some(function (v) { return v >= SCHEDULE_MIN_SEC; });
    return any ? out : null;
  }

  function scheduleEnabled(bot) {
    return !!bot && Array.isArray(bot.checkSchedule) && bot.checkSchedule.length === 24;
  }

  function currentScheduleInterval(bot) {
    if (scheduleEnabled(bot)) {
      var hour = new Date().getHours();
      var value = bot.checkSchedule[hour];
      if (typeof value === 'number' && value >= SCHEDULE_MIN_SEC) return value;
      if (typeof value === 'number' && value === 0) return 0;
    }
    return bot && bot.intervalSec ? bot.intervalSec : 30;
  }

  function formatIntervalSeconds(sec) {
    if (!(sec >= SCHEDULE_MIN_SEC)) return 'off';
    if (sec >= 3600) {
      var hrs = Math.floor(sec / 3600);
      var rem = Math.round((sec % 3600) / 60);
      return hrs + 'h' + (rem ? ' ' + rem + 'm' : '');
    }
    if (sec >= 60) {
      var mins = Math.floor(sec / 60);
      var rest = sec % 60;
      return mins + 'm' + (rest ? ' ' + rest + 's' : '');
    }
    return sec + 's';
  }

  function scheduleSummary(bot) {
    if (!scheduleEnabled(bot)) return '';
    var parts = [];
    var runStart = null;
    var runValue = null;
    for (var h = 0; h <= 24; h++) {
      var v = h < 24 ? bot.checkSchedule[h] : -1;
      if (runStart !== null && v !== runValue) {
        var endLabel = hourLabel(h === 24 ? 0 : h);
        parts.push(hourLabel(runStart) + '–' + endLabel + ' ' +
          (runValue >= SCHEDULE_MIN_SEC ? formatIntervalSeconds(runValue) : 'off'));
        runStart = null;
        runValue = null;
      }
      if (h < 24 && v !== runValue && runStart === null) {
        runStart = h;
        runValue = v;
      }
    }
    if (!parts.length) return 'All hours off';
    return parts.join(' · ');
  }

  function setupAutoCheck() {
    if (autoTimer) {
      clearInterval(autoTimer);
      autoTimer = null;
    }
    if (state.autoCheck) {
      autoTimer = setInterval(function () {
        if (document.visibilityState !== 'visible') return;
        var now = Date.now();
        state.bots.forEach(function (bot) {
          if (bot._checking) return;
          var sec = currentScheduleInterval(bot);
          if (!(sec >= SCHEDULE_MIN_SEC)) return;
          var intervalMs = sec * 1000;
          if (!bot.lastCheck || now - bot.lastCheck >= intervalMs) {
            checkBot(bot);
          }
        });
      }, AUTO_TICK);
    }
  }

  /* Live log viewer */
  var logView = {
    botId: null,
    paused: false,
    level: 'all',
    query: '',
    entries: [],
    keys: {},
    hint: '',
    fetching: false,
    lastFetch: 0
  };

  function currentLogBot() {
    if (!logView.botId) return null;
    return findBot(logView.botId);
  }

  function resetLogsForBot(botId) {
    logView.botId = botId;
    logView.entries = [];
    logView.keys = {};
    logView.hint = '';
    logView.lastFetch = 0;
  }

  function addLogEntries(list) {
    if (!list.length) return;
    list.forEach(function (item) {
      var key = item.time + '|' + item.level + '|' + item.message;
      if (logView.keys[key]) return;
      logView.keys[key] = true;
      logView.entries.push({ id: uid(), time: item.time, level: item.level, message: item.message });
    });
    logView.entries.sort(function (a, b) { return a.time - b.time; });
    if (logView.entries.length > 500) {
      logView.entries = logView.entries.slice(-500);
      logView.keys = {};
      logView.entries.forEach(function (entry) {
        logView.keys[entry.time + '|' + entry.level + '|' + entry.message] = true;
      });
    }
  }

  function simulateLogLine() {
    var r = Math.random();
    var level = r < 0.68 ? 'info' : (r < 0.88 ? 'warn' : 'error');
    var pool;
    if (level === 'info') {
      pool = [
        'Heartbeat OK (' + (40 + Math.floor(Math.random() * 90)) + ' ms)',
        'Processed incoming event from user ' + (1000 + Math.floor(Math.random() * 9000)),
        'Command /status handled successfully',
        'Gateway connection healthy',
        'Scheduled task finished: cleanup'
      ];
    } else if (level === 'warn') {
      pool = [
        'Slow upstream response (' + (800 + Math.floor(Math.random() * 900)) + ' ms)',
        'Rate limit at ' + (70 + Math.floor(Math.random() * 25)) + '%',
        'Retrying request (attempt 2)',
        'Cache miss for channel config'
      ];
    } else {
      pool = [
        'Unhandled exception: request timed out',
        'Failed to send message: HTTP 503',
        'Auth token rejected by gateway',
        'Webhook delivery failed after 3 retries'
      ];
    }
    return {
      time: Date.now(),
      level: level,
      message: pool[Math.floor(Math.random() * pool.length)]
    };
  }

  function normalizeLevel(value) {
    var v = String(value || '').toLowerCase();
    if (v.indexOf('err') === 0 || v === 'fatal' || v === 'critical') return 'error';
    if (v.indexOf('warn') === 0) return 'warn';
    return 'info';
  }

  function parseLogLine(line) {
    var text = String(line);
    var level = 'info';
    if (/\b(error|err|fatal|critical|exception)\b/i.test(text)) level = 'error';
    else if (/\b(warn|warning)\b/i.test(text)) level = 'warn';
    return { time: Date.now(), level: level, message: text };
  }

  function parseLogPayload(text) {
    var trimmed = String(text || '').trim();
    if (!trimmed) return [];
    try {
      var data = JSON.parse(trimmed);
      var items = Array.isArray(data)
        ? data
        : (data && Array.isArray(data.lines) ? data.lines : (data && Array.isArray(data.entries) ? data.entries : null));
      if (items) {
        return items.map(function (item) {
          if (typeof item === 'string') return parseLogLine(item);
          var ts = item.time !== undefined ? item.time : item.timestamp;
          var time = typeof ts === 'number' ? ts : (ts ? Date.parse(ts) : Date.now());
          if (!time || isNaN(time)) time = Date.now();
          return {
            time: time,
            level: normalizeLevel(item.level || item.severity || item.type),
            message: String(item.message || item.msg || item.text || JSON.stringify(item))
          };
        });
      }
    } catch (e) {
      // Not JSON; treat as plain text lines.
    }
    return trimmed.split(/\r?\n/).filter(Boolean).map(parseLogLine);
  }

  async function fetchRealLogs(bot) {
    if (!bot.logsUrl) {
      logView.hint = 'No logs endpoint set for this bot. Use Edit bot to add one.';
      renderLogConsole();
      return;
    }
    if (logView.fetching) return;
    logView.fetching = true;
    try {
      var headers = {};
      if (bot.token) headers.Authorization = 'Bearer ' + bot.token;
      var res = await fetch(bot.logsUrl, {
        method: 'GET',
        headers: headers,
        mode: 'cors',
        cache: 'no-store'
      });
      if (!res.ok) throw new Error('HTTP ' + res.status);
      var text = await res.text();
      if (logView.botId === bot.id) {
        logView.hint = '';
        var logEntries = parseLogPayload(text);
        addLogEntries(logEntries);
        checkLogErrorAlerts(bot, logEntries);
      }
    } catch (err) {
      if (logView.botId === bot.id) {
        logView.hint = 'Could not fetch logs: ' + (err && err.message ? err.message : 'unreachable');
      }
    }
    logView.fetching = false;
    logView.lastFetch = Date.now();
    renderLogConsole();
  }

  function renderLogBotOptions() {
    if (!state.bots.length) {
      els.logBot.innerHTML = '<option value="">No bots</option>';
      els.logBot.disabled = true;
      return;
    }
    els.logBot.disabled = false;
    var selected = logView.botId || state.bots[0].id;
    els.logBot.innerHTML = state.bots.map(function (bot) {
      return '<option value="' + esc(bot.id) + '">' + esc(bot.name) + '</option>';
    }).join('');
    els.logBot.value = selected;
  }

  function renderLogConsole() {
    var bot = currentLogBot();
    var needle = logView.query.toLowerCase();
    var filtered = logView.entries.filter(function (entry) {
      if (logView.level !== 'all' && entry.level !== logView.level) return false;
      if (needle && entry.message.toLowerCase().indexOf(needle) === -1) return false;
      return true;
    });

    var c = els.logConsole;
    var nearBottom = c.scrollHeight - c.scrollTop - c.clientHeight <= 60;
    var html = '';

    if (logView.hint) html += '<div class="log-hint">' + esc(logView.hint) + '</div>';

    if (!bot) {
      html += '<div class="log-empty">Add a bot to view its logs.</div>';
    } else if (!filtered.length) {
      var emptyText;
      if (logView.paused) emptyText = 'Paused. Tap Resume to continue receiving logs.';
      else if (logView.entries.length) emptyText = 'No log lines match the filter.';
      else emptyText = 'Waiting for log lines…';
      html += '<div class="log-empty">' + emptyText + '</div>';
    } else {
      html += filtered.map(function (entry) {
        return (
          '<div class="log-line ' + entry.level + '">' +
            '<span class="log-time">' + formatClock(entry.time) + '</span>' +
            '<span class="log-level ' + entry.level + '">' + entry.level + '</span>' +
            '<span class="log-msg">' + esc(entry.message) + '</span>' +
          '</div>'
        );
      }).join('');
    }

    c.innerHTML = html;
    if (nearBottom) c.scrollTop = c.scrollHeight;

    var chips = els.logChips.querySelectorAll('.chip');
    for (var i = 0; i < chips.length; i++) {
      chips[i].classList.toggle('active', chips[i].getAttribute('data-level') === logView.level);
    }
    els.logBot.value = logView.botId || (state.bots[0] ? state.bots[0].id : '');
    els.logPause.textContent = logView.paused ? 'Resume' : 'Pause';
  }

  function selectLogBot(botId) {
    resetLogsForBot(botId);
    var bot = currentLogBot();
    if (bot && bot.simulated) {
      var now = Date.now();
      for (var i = 8; i > 0; i--) {
        var line = simulateLogLine();
        line.time = now - i * 1200;
        addLogEntries([line]);
      }
    }
    renderLogBotOptions();
    renderLogConsole();
    if (bot && !bot.simulated) fetchRealLogs(bot);
  }

  function logTick() {
    if (logView.paused) return;
    var bot = currentLogBot();
    if (!bot) return;
    if (bot.simulated) {
      var count = Math.random() < 0.35 ? 2 : 1;
      var lines = [];
      for (var i = 0; i < count; i++) lines.push(simulateLogLine());
      addLogEntries(lines);
      checkLogErrorAlerts(bot, lines);
      renderLogConsole();
    } else if (bot.logsUrl && Date.now() - logView.lastFetch > 4000) {
      fetchRealLogs(bot);
    }
  }

  function exportLogsTxt() {
    var bot = currentLogBot();
    if (!bot) return;
    var needle = logView.query.toLowerCase();
    var lines = logView.entries.filter(function (entry) {
      if (logView.level !== 'all' && entry.level !== logView.level) return false;
      if (needle && entry.message.toLowerCase().indexOf(needle) === -1) return false;
      return true;
    });
    if (!lines.length) {
      alert('No log lines to export.');
      return;
    }
    var text = lines.map(function (entry) {
      return new Date(entry.time).toISOString() + ' [' + entry.level.toUpperCase() + '] ' + entry.message;
    }).join('\n') + '\n';
    try {
      var blob = new Blob([text], { type: 'text/plain;charset=utf-8' });
      var url = URL.createObjectURL(blob);
      var slug = String(bot.name || 'bot').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '') || 'bot';
      var d = new Date();
      var stamp = d.getFullYear() + '-' +
        String(d.getMonth() + 1).padStart(2, '0') + '-' +
        String(d.getDate()).padStart(2, '0');
      var a = document.createElement('a');
      a.href = url;
      a.download = slug + '-logs-' + stamp + '.txt';
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      setTimeout(function () { URL.revokeObjectURL(url); }, 1000);
    } catch (e) {
      alert('Could not export logs.');
    }
  }

  function renderLogFilters() {
    if (!els.logFilters) return;
    if (!state.logFilters.length) {
      els.logFilters.innerHTML = '<span class="cmd-presets-empty">No saved filters yet. Pick a level or search text and tap Save current filter.</span>';
      return;
    }
    els.logFilters.innerHTML = state.logFilters.map(function (filter) {
      var summary = filter.level === 'all' ? 'all levels' : filter.level + ' level';
      if (filter.query) summary += ' + "' + filter.query + '"';
      return (
        '<span class="preset-chip">' +
          '<button type="button" class="preset-run" data-action="apply-log-filter" data-id="' + esc(filter.id) + '" title="' + esc(summary) + '">' + esc(filter.name) + '</button>' +
          '<button type="button" class="preset-remove" data-action="delete-log-filter" data-id="' + esc(filter.id) + '" aria-label="Remove saved filter">×</button>' +
        '</span>'
      );
    }).join('');
  }

  function openLogFilterModal() {
    var level = logView.level;
    var query = logView.query;
    var summary = (level === 'all' ? 'All levels' : level + ' only') + (query ? ' · search "' + query + '"' : ' · no search text');
    els.modalRoot.innerHTML =
      '<div class="modal-backdrop" data-action="close-modal">' +
        '<form class="modal" id="log-filter-form">' +
          '<h3>Save log filter</h3>' +
          '<p class="hint">Current filter: ' + esc(summary) + '</p>' +
          '<div class="field">' +
            '<label for="f-logfilter-name">Name</label>' +
            '<input id="f-logfilter-name" name="filterName" placeholder="Errors only" required>' +
          '</div>' +
          '<div class="modal-actions">' +
            '<button type="button" class="secondary" data-action="close-modal">Cancel</button>' +
            '<button type="submit" class="primary">Save filter</button>' +
          '</div>' +
        '</form>' +
      '</div>';
    var form = document.getElementById('log-filter-form');
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var nameEl = document.getElementById('f-logfilter-name');
      var name = nameEl ? nameEl.value.trim() : '';
      if (!name) return;
      state.logFilters.push({
        id: uid(),
        name: name,
        level: logView.level,
        query: logView.query
      });
      saveState();
      closeModal();
      renderLogFilters();
    });
    var nameInput = document.getElementById('f-logfilter-name');
    if (nameInput) nameInput.focus();
  }

  function initLogs() {
    if (els.logSaveFilter) {
      els.logSaveFilter.addEventListener('click', openLogFilterModal);
    }
    if (els.btnExportLogs) {
      els.btnExportLogs.addEventListener('click', exportLogsTxt);
    }
    els.logBot.addEventListener('change', function () {
      selectLogBot(els.logBot.value || null);
    });
    els.logSearch.addEventListener('input', function () {
      logView.query = els.logSearch.value.trim();
      renderLogConsole();
    });
    els.logChips.addEventListener('click', function (e) {
      var chip = e.target.closest('.chip');
      if (!chip) return;
      logView.level = chip.getAttribute('data-level');
      renderLogConsole();
    });
    els.logPause.addEventListener('click', function () {
      logView.paused = !logView.paused;
      renderLogConsole();
    });
    if (state.bots.length) selectLogBot(state.bots[0].id);
    setInterval(logTick, 900);
  }

  /* Command and message tester */
  var cmdView = {
    botId: null,
    sending: false
  };

  var batchView = {
    running: false,
    botId: null,
    total: 0,
    results: []
  };

  function currentCmdBot() {
    if (!cmdView.botId) return null;
    return findBot(cmdView.botId);
  }

  function simulateCommand(text) {
    var lower = text.toLowerCase();
    var r = Math.random();
    if (r < 0.12 || lower.indexOf('fail') !== -1 || lower.indexOf('error') !== -1) {
      return { ok: false, error: 'Simulated error: the bot failed to handle the command', response: '' };
    }
    if (lower.indexOf('/ping') === 0) return { ok: true, response: 'pong' };
    if (lower.indexOf('/status') === 0) return { ok: true, response: 'status: online\nuptime: 2d 4h\nqueue: 0 pending' };
    if (lower.indexOf('/help') === 0) return { ok: true, response: 'commands: /ping /status /help /echo <text>' };
    if (lower.indexOf('/echo ') === 0) return { ok: true, response: text.slice(6) };
    return { ok: true, response: 'Received: ' + text };
  }

  async function runCommandTest(bot, text) {
    var start = performance.now();
    if (bot.simulated) {
      await delay(80 + Math.random() * 320);
      var sim = simulateCommand(text);
      return {
        ok: sim.ok,
        response: sim.response || '',
        error: sim.error || null,
        httpStatus: sim.ok ? 200 : 500,
        duration: Math.round(performance.now() - start)
      };
    }
    if (!bot.commandUrl) {
      return {
        ok: false,
        response: '',
        error: 'No command endpoint set for this bot. Use Edit bot to add one.',
        httpStatus: null,
        duration: Math.round(performance.now() - start)
      };
    }
    try {
      var headers = { 'Content-Type': 'application/json' };
      if (bot.token) headers.Authorization = 'Bearer ' + bot.token;
      var res = await fetch(bot.commandUrl, {
        method: 'POST',
        headers: headers,
        mode: 'cors',
        cache: 'no-store',
        body: JSON.stringify({ command: text })
      });
      var body = await res.text();
      var duration = Math.round(performance.now() - start);
      if (!res.ok) {
        return {
          ok: false,
          response: body,
          error: 'HTTP ' + res.status + (res.statusText ? ' ' + res.statusText : ''),
          httpStatus: res.status,
          duration: duration
        };
      }
      return { ok: true, response: body, error: null, httpStatus: res.status, duration: duration };
    } catch (err) {
      return {
        ok: false,
        response: '',
        error: err && err.message ? err.message : 'Request failed',
        httpStatus: null,
        duration: Math.round(performance.now() - start)
      };
    }
  }

  async function sendCommand() {
    if (cmdView.sending) return;
    var bot = currentCmdBot();
    if (!bot) return;
    var text = els.cmdInput.value.trim();
    if (!text) return;
    cmdView.sending = true;
    els.cmdSend.disabled = true;
    els.cmdSend.textContent = 'Sending…';
    var result = await runCommandTest(bot, text);
    var entry = {
      id: uid(),
      botId: bot.id,
      botName: bot.name,
      text: text,
      ok: result.ok,
      response: result.response || '',
      error: result.error || null,
      httpStatus: result.httpStatus === undefined ? null : result.httpStatus,
      duration: result.duration,
      time: Date.now()
    };
    state.tests.unshift(entry);
    if (state.tests.length > retentionLimit('tests')) state.tests.length = retentionLimit('tests');
    saveState();
    cmdView.sending = false;
    els.cmdSend.disabled = false;
    els.cmdSend.textContent = 'Send';
    els.cmdInput.value = '';
    renderCmd();
  }

  function renderCmdBotOptions() {
    if (!state.bots.length) {
      els.cmdBot.innerHTML = '<option value="">No bots</option>';
      els.cmdBot.disabled = true;
      return;
    }
    els.cmdBot.disabled = false;
    var selected = cmdView.botId || state.bots[0].id;
    els.cmdBot.innerHTML = state.bots.map(function (bot) {
      return '<option value="' + esc(bot.id) + '">' + esc(bot.name) + '</option>';
    }).join('');
    els.cmdBot.value = selected;
  }

  /* JSON pretty-print toggle */
  function formatJsonBody(text) {
    var raw = String(text === null || text === undefined ? '' : text);
    if (!state.prettyJson) return { valid: true, text: raw };
    try {
      var parsed = JSON.parse(raw);
      return { valid: true, text: JSON.stringify(parsed, null, 2) };
    } catch (e) {
      return {
        valid: false,
        text: raw ? raw + '\n\n(Not valid JSON)' : '(Not valid JSON: empty body)'
      };
    }
  }

  function syncPrettyJsonToggles() {
    if (els.prettyJsonCmd) els.prettyJsonCmd.checked = !!state.prettyJson;
    if (els.prettyJsonWebhook) els.prettyJsonWebhook.checked = !!state.prettyJson;
  }

  /* Collapsible dashboard panels */
  var CHEVRON_SVG = '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m6 9 6 6 6-6"/></svg>';

  function panelMeta(panel) {
    var head = panel.querySelector('.panel-head');
    var heading = head ? head.querySelector('h2') : null;
    var name = heading ? heading.textContent.trim() : 'panel';
    var id = name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '') || 'panel';
    return { head: head, name: name, id: id };
  }

  function applyCollapsedPanels() {
    var panels = document.querySelectorAll('main > section.panel');
    for (var i = 0; i < panels.length; i++) {
      var panel = panels[i];
      var meta = panelMeta(panel);
      if (!meta.head) continue;
      var collapsed = !!(state.collapsedPanels && state.collapsedPanels[meta.id]);
      panel.classList.toggle('panel-collapsed', collapsed);
      var btn = panel.querySelector('.panel-collapse-btn');
      if (btn) {
        btn.setAttribute('aria-expanded', collapsed ? 'false' : 'true');
        btn.setAttribute('aria-label', (collapsed ? 'Expand ' : 'Collapse ') + meta.name);
      }
    }
  }

  function initCollapsiblePanels() {
    var panels = document.querySelectorAll('main > section.panel');
    for (var i = 0; i < panels.length; i++) {
      var panel = panels[i];
      var meta = panelMeta(panel);
      if (!meta.head) continue;
      var btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'panel-collapse-btn';
      btn.setAttribute('data-panel-toggle', meta.id);
      btn.setAttribute('aria-expanded', 'true');
      btn.innerHTML = CHEVRON_SVG;
      meta.head.appendChild(btn);
      (function (idd) {
        btn.addEventListener('click', function () {
          if (!state.collapsedPanels || typeof state.collapsedPanels !== 'object') state.collapsedPanels = {};
          if (state.collapsedPanels[idd]) delete state.collapsedPanels[idd];
          else state.collapsedPanels[idd] = true;
          saveState();
          applyCollapsedPanels();
        });
      })(meta.id);
    }
    applyCollapsedPanels();
  }

  function initPrettyJson() {
    function onChange(checked) {
      state.prettyJson = !!checked;
      saveState();
      syncPrettyJsonToggles();
      renderCmd();
      renderWebhookList();
    }
    if (els.prettyJsonCmd) {
      els.prettyJsonCmd.addEventListener('change', function () {
        onChange(els.prettyJsonCmd.checked);
      });
    }
    if (els.prettyJsonWebhook) {
      els.prettyJsonWebhook.addEventListener('change', function () {
        onChange(els.prettyJsonWebhook.checked);
      });
    }
    syncPrettyJsonToggles();
  }

  function renderCmdPresets() {
    if (!els.cmdPresets) return;
    if (!state.presets.length) {
      els.cmdPresets.innerHTML = '<span class="cmd-presets-empty">No presets yet. Type a command and tap Save preset to reuse it with one tap.</span>';
      return;
    }
    els.cmdPresets.innerHTML = state.presets.map(function (preset) {
      return (
        '<span class="preset-chip">' +
          '<button type="button" class="preset-run" data-action="run-preset" data-id="' + esc(preset.id) + '" title="' + esc(preset.text) + '">' + esc(preset.name) + '</button>' +
          '<button type="button" class="preset-edit" data-action="edit-preset" data-id="' + esc(preset.id) + '" aria-label="Edit preset">' +
            '<svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z"/></svg>' +
          '</button>' +
          '<button type="button" class="preset-remove" data-action="delete-preset" data-id="' + esc(preset.id) + '" aria-label="Remove preset">×</button>' +
        '</span>'
      );
    }).join('');
  }

  function openPresetModal(preset) {
    var editing = !!preset;
    var current = els.cmdInput ? els.cmdInput.value.trim() : '';
    var formValues = editing ? preset : { name: '', text: current };
    els.modalRoot.innerHTML =
      '<div class="modal-backdrop" data-action="close-modal">' +
        '<form class="modal" id="preset-form">' +
          '<h3>' + (editing ? 'Edit command preset' : 'Save command preset') + '</h3>' +
          '<div class="field">' +
            '<label for="f-preset-name">Name</label>' +
            '<input id="f-preset-name" name="presetName" placeholder="Ping" value="' + esc(formValues.name) + '" required>' +
          '</div>' +
          '<div class="field">' +
            '<label for="f-preset-text">Command or message</label>' +
            '<textarea id="f-preset-text" name="presetText" placeholder="/ping" required>' + esc(formValues.text) + '</textarea>' +
          '</div>' +
          '<div class="modal-actions">' +
            '<button type="button" class="secondary" data-action="close-modal">Cancel</button>' +
            '<button type="submit" class="primary">' + (editing ? 'Save changes' : 'Save preset') + '</button>' +
          '</div>' +
        '</form>' +
      '</div>';
    var form = document.getElementById('preset-form');
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var nameEl = document.getElementById('f-preset-name');
      var textEl = document.getElementById('f-preset-text');
      var name = nameEl ? nameEl.value.trim() : '';
      var text = textEl ? textEl.value.trim() : '';
      if (!name || !text) return;
      if (editing) {
        preset.name = name;
        preset.text = text;
      } else {
        state.presets.push({ id: uid(), name: name, text: text });
      }
      saveState();
      closeModal();
      renderCmd();
    });
    var nameInput = document.getElementById('f-preset-name');
    if (nameInput) nameInput.focus();
  }

  function renderCmdBatch() {
    if (!els.cmdBatch) return;
    if (!batchView.botId || batchView.botId !== cmdView.botId || (!batchView.results.length && !batchView.running)) {
      els.cmdBatch.innerHTML = '';
      return;
    }
    var passed = 0;
    var failed = 0;
    batchView.results.forEach(function (r) {
      if (r.ok) passed++;
      else failed++;
    });
    var headText = batchView.running
      ? 'Running presets… ' + batchView.results.length + ' of ' + batchView.total
      : 'Preset run: ' + passed + ' passed' + (failed ? ', ' + failed + ' failed' : '');
    var rows = batchView.results.map(function (r) {
      var detail = r.ok ? (r.response || '(empty response)') : (r.error || r.response || 'Request failed');
      return (
        '<div class="cmd-batch-row ' + (r.ok ? 'ok' : 'fail') + '">' +
          '<span class="cmd-batch-status">' + (r.ok ? 'Pass' : 'Fail') + '</span>' +
          '<div class="cmd-batch-body">' +
            '<div class="cmd-batch-name">' + esc(r.name) + '</div>' +
            '<div class="cmd-batch-detail">' + esc(detail) + '</div>' +
          '</div>' +
          '<span class="cmd-batch-duration">' + r.duration + ' ms</span>' +
        '</div>'
      );
    }).join('');
    els.cmdBatch.innerHTML =
      '<div class="cmd-batch-card">' +
        '<div class="cmd-batch-head">' +
          '<span>' + esc(headText) + '</span>' +
        '</div>' +
        '<div class="cmd-batch-list">' + rows + '</div>' +
      '</div>';
  }

  async function runAllPresets() {
    if (batchView.running) return;
    var bot = currentCmdBot();
    if (!bot || !state.presets.length) return;
    var presets = state.presets.slice();
    batchView = {
      running: true,
      botId: bot.id,
      total: presets.length,
      results: []
    };
    renderCmd();
    for (var i = 0; i < presets.length; i++) {
      if (cmdView.botId !== bot.id) break;
      var preset = presets[i];
      var result = await runCommandTest(bot, preset.text);
      var entry = {
        id: uid(),
        botId: bot.id,
        botName: bot.name,
        text: preset.text,
        ok: result.ok,
        response: result.response || '',
        error: result.error || null,
        httpStatus: result.httpStatus === undefined ? null : result.httpStatus,
        duration: result.duration,
        time: Date.now()
      };
      state.tests.unshift(entry);
      if (state.tests.length > retentionLimit('tests')) {
        state.tests.length = retentionLimit('tests');
      }
      batchView.results.push({
        name: preset.name,
        ok: result.ok,
        response: result.response || '',
        error: result.error || null,
        duration: result.duration
      });
      saveState();
      renderCmd();
    }
    batchView.running = false;
    renderCmd();
  }

  function renderCmd() {
    renderCmdPresets();
    renderCmdBatch();
    if (els.cmdRunPresets) {
      els.cmdRunPresets.disabled = batchView.running || !state.presets.length || !currentCmdBot();
    }
    var bot = currentCmdBot();
    els.cmdBot.value = cmdView.botId || (state.bots[0] ? state.bots[0].id : '');

    if (!bot) {
      els.cmdResult.innerHTML = '<div class="cmd-empty">Add a bot to test commands.</div>';
      els.cmdHistory.innerHTML = '<div class="cmd-empty">No tests yet.</div>';
      return;
    }

    var botTests = state.tests.filter(function (t) { return t.botId === bot.id; });
    var budget = typeof bot.responseBudgetMs === 'number' && bot.responseBudgetMs > 0 ? bot.responseBudgetMs : 0;

    if (!botTests.length) {
      els.cmdResult.innerHTML = '<div class="cmd-empty">Send a command or message to test how this bot responds.</div>';
    } else {
      var latest = botTests[0];
      var meta = 'Round trip: ' + latest.duration + ' ms';
      if (latest.httpStatus !== null && latest.httpStatus !== undefined) meta += ' · HTTP ' + latest.httpStatus;
      var slowCount = 0;
      botTests.forEach(function (t) { if (budget && t.duration > budget) slowCount++; });
      var output = '';
      if (latest.ok) {
        output = latest.response ? esc(formatJsonBody(latest.response).text) : '(empty response)';
      } else {
        if (latest.error) output += 'Error: ' + esc(latest.error);
        if (latest.response) output += (output ? '\n\n' : '') + esc(latest.response);
      }
      var summaryHtml = '<div class="cmd-summary"><span>' + botTests.length + ' recent ' + (botTests.length === 1 ? 'test' : 'tests') + '</span>' +
        (budget
          ? '<span>Budget ' + budget + ' ms</span>' +
            '<span class="cmd-summary-warn">' + slowCount + ' slow ' + (slowCount === 1 ? 'warning' : 'warnings') + '</span>'
          : '') +
        '</div>';
      var slowBadge = budget && latest.duration > budget
        ? '<span class="slow-badge">Slow</span>'
        : '';
      els.cmdResult.innerHTML = summaryHtml +
        '<div class="cmd-result-card ' + (latest.ok ? 'ok' : 'fail') + '">' +
          '<div class="cmd-result-top">' +
            '<span class="cmd-result-status">' + (latest.ok ? 'Success' : 'Failed') + '</span>' +
            '<span>' + slowBadge + ' ' + meta + '</span>' +
          '</div>' +
          '<pre class="cmd-output">' + output + '</pre>' +
        '</div>';
    }

    if (!botTests.length) {
      els.cmdHistory.innerHTML = '<div class="cmd-empty">No tests yet.</div>';
      return;
    }
    els.cmdHistory.innerHTML = botTests.slice(0, 20).map(function (t) {
      var preview = t.ok ? (t.response || '(empty response)') : (t.error || 'Request failed');
      var isSlow = budget && t.duration > budget;
      return (
        '<div class="cmd-history-item ' + (t.ok ? 'ok' : 'fail') + (isSlow ? ' slow' : '') + '">' +
          '<div class="cmd-history-top">' +
            '<span class="history-time">' + formatClock(t.time) + '</span>' +
            '<span>' + t.duration + ' ms</span>' +
            (isSlow ? '<span class="slow-badge">Slow</span>' : '') +
            (t.httpStatus !== null && t.httpStatus !== undefined ? '<span>HTTP ' + t.httpStatus + '</span>' : '') +
          '</div>' +
          '<div class="cmd-history-command">' + esc(t.text) + '</div>' +
          '<div class="cmd-history-response' + (t.ok ? '' : ' fail') + '">' + esc(preview) + '</div>' +
        '</div>'
      );
    }).join('');
  }

  function initCommandTester() {
    els.cmdBot.addEventListener('change', function () {
      cmdView.botId = els.cmdBot.value || null;
      renderCmd();
    });
    els.cmdForm.addEventListener('submit', function (e) {
      e.preventDefault();
      sendCommand();
    });
    els.cmdClear.addEventListener('click', function () {
      if (!cmdView.botId) return;
      state.tests = state.tests.filter(function (t) { return t.botId !== cmdView.botId; });
      saveState();
      renderCmd();
    });
    if (els.cmdSavePreset) {
      els.cmdSavePreset.addEventListener('click', function () { openPresetModal(); });
    }
    if (els.cmdRunPresets) {
      els.cmdRunPresets.addEventListener('click', function () { runAllPresets(); });
    }
    if (state.bots.length) cmdView.botId = state.bots[0].id;
  }

  /* Webhook and event inspection */
  var webhookView = {
    botId: null,
    expanded: {},
    lastFetch: 0,
    hint: '',
    testResult: null,
    testSending: false,
    search: '',
    method: 'all',
    status: 'all'
  };

  function statusClass(status) {
    if (!status) return '';
    if (status >= 500) return 'err';
    if (status >= 400) return 'warn';
    if (status >= 200 && status < 300) return 'ok';
    return '';
  }

  function eventKey(ev) {
    return [ev.time, ev.method, ev.url, ev.status, ev.body].join('|');
  }

  function addWebhookEvent(bot, ev) {
    var key = eventKey(ev);
    var dup = state.webhookEvents.some(function (e) {
      return e.botId === bot.id && e.key === key;
    });
    if (dup) return false;
    var statusNum = typeof ev.status === 'number' ? ev.status : (parseInt(ev.status, 10) || 0);
    state.webhookEvents.unshift({
      id: uid(),
      key: key,
      botId: bot.id,
      botName: bot.name,
      time: typeof ev.time === 'number' ? ev.time : (ev.time ? Date.parse(ev.time) || Date.now() : Date.now()),
      method: String(ev.method || 'POST').toUpperCase(),
      url: String(ev.url || ev.path || '/webhook'),
      status: statusNum,
      headers: ev.headers && typeof ev.headers === 'object' ? ev.headers : {},
      body: typeof ev.body === 'string' ? ev.body : (ev.body === undefined || ev.body === null ? '' : JSON.stringify(ev.body, null, 2)),
      duration: typeof ev.duration === 'number' ? ev.duration : null,
      replay: null
    });
    if (state.webhookEvents.length > retentionLimit('webhookEvents')) state.webhookEvents.length = retentionLimit('webhookEvents');
    var hbUrl = heartbeatUrlFor(bot);
    if (hbUrl && eventMatchesHeartbeat(hbUrl, ev)) {
      receiveHeartbeat(
        bot,
        typeof ev.body === 'string' ? ev.body : (ev.body === undefined || ev.body === null ? '' : JSON.stringify(ev.body, null, 2)),
        state.webhookEvents[0].time
      );
    }
    return true;
  }

  function eventMatchesHeartbeat(hbUrl, ev) {
    var url = String(ev && (ev.url || ev.path) || '');
    if (!url) return false;
    try {
      var hb = new URL(hbUrl, window.location.href);
      var target = new URL(url, window.location.href);
      if (target.pathname === hb.pathname) return true;
    } catch (e) {
      // Fall through to the text comparison below.
    }
    return url.indexOf(hbUrl) !== -1 || hbUrl.indexOf(url) !== -1 || url.toLowerCase().indexOf('heartbeat') !== -1;
  }

  function simulateWebhookEvent(bot) {
    var methods = ['POST', 'POST', 'POST', 'GET', 'PUT'];
    var method = methods[Math.floor(Math.random() * methods.length)];
    var r = Math.random();
    var status = r < 0.74 ? (Math.random() < 0.5 ? 200 : 201) : (r < 0.88 ? 400 : (r < 0.95 ? 404 : 500));
    var payloads = [
      { event: 'message', channel: 'general', user: 'u' + (1000 + Math.floor(Math.random() * 9000)), text: 'Hello bot' },
      { event: 'member_join', guild: 'devs', user: 'u' + (1000 + Math.floor(Math.random() * 9000)) },
      { event: 'reaction_add', message: 'm' + (100 + Math.floor(Math.random() * 900)), emoji: '🔥' },
      { event: 'slash_command', command: '/status', user: 'u' + (1000 + Math.floor(Math.random() * 9000)) },
      { event: 'deploy', service: 'api', version: '1.' + Math.floor(Math.random() * 20) + '.0' }
    ];
    var bodyObj = payloads[Math.floor(Math.random() * payloads.length)];
    bodyObj.delivery_id = uid();
    return {
      time: Date.now(),
      method: method,
      url: '/webhook/' + String(bot.name || 'bot').toLowerCase().replace(/[^a-z0-9]+/g, '-'),
      status: status,
      headers: {
        'content-type': 'application/json',
        'user-agent': 'Webhook-Sender/1.0',
        'x-webhook-event': bodyObj.event
      },
      body: JSON.stringify(bodyObj, null, 2),
      duration: 20 + Math.round(Math.random() * 260)
    };
  }

  async function fetchBotEvents(bot) {
    if (!bot.eventsUrl || bot._fetchingEvents) return;
    bot._fetchingEvents = true;
    try {
      var headers = {};
      if (bot.token) headers.Authorization = 'Bearer ' + bot.token;
      var start = performance.now();
      var res = await fetch(bot.eventsUrl, { method: 'GET', headers: headers, mode: 'cors', cache: 'no-store' });
      var fetchDuration = Math.round(performance.now() - start);
      if (!res.ok) throw new Error('HTTP ' + res.status);
      var data = await res.json();
      var items = Array.isArray(data) ? data : (data && Array.isArray(data.events) ? data.events : []);
      var changed = false;
      items.forEach(function (item) {
        if (!item || typeof item !== 'object') return;
        if (item.duration === undefined) item.duration = fetchDuration;
        if (!item.time && !item.timestamp) item.time = Date.now();
        if (!item.time && item.timestamp) item.time = item.timestamp;
        if (addWebhookEvent(bot, item)) changed = true;
      });
      if (changed) saveState();
      if (webhookView.botId === bot.id) webhookView.hint = '';
    } catch (err) {
      if (webhookView.botId === bot.id) {
        webhookView.hint = 'Could not fetch events: ' + (err && err.message ? err.message : 'unreachable');
      }
    }
    bot._fetchingEvents = false;
    webhookView.lastFetch = Date.now();
    renderWebhookList();
  }

  async function replayWebhookEvent(ev) {
    var bot = findBot(ev.botId);
    if (!bot) return;
    var start = performance.now();
    if (bot.simulated || !/^https?:/i.test(ev.url)) {
      await delay(80 + Math.random() * 200);
      var r = Math.random();
      var status = r < 0.85 ? (ev.status >= 200 && ev.status < 300 ? 200 : (ev.status || 200)) : 500;
      ev.replay = {
        time: Date.now(),
        ok: status < 400,
        status: status,
        duration: Math.round(performance.now() - start),
        error: status >= 400 ? 'HTTP ' + status : null
      };
    } else {
      try {
        var headers = {};
        if (bot.token) headers.Authorization = 'Bearer ' + bot.token;
        if (ev.headers) {
          Object.keys(ev.headers).forEach(function (key) {
            if (key.toLowerCase() !== 'authorization' && key.toLowerCase() !== 'host' && key.toLowerCase() !== 'content-length') {
              headers[key] = ev.headers[key];
            }
          });
        }
        var body = (ev.method === 'GET' || ev.method === 'HEAD') ? undefined : ev.body;
        var res = await fetch(ev.url, {
          method: ev.method,
          headers: headers,
          body: body,
          mode: 'cors',
          cache: 'no-store'
        });
        ev.replay = {
          time: Date.now(),
          ok: res.ok,
          status: res.status,
          duration: Math.round(performance.now() - start),
          error: res.ok ? null : 'HTTP ' + res.status
        };
      } catch (err) {
        ev.replay = {
          time: Date.now(),
          ok: false,
          status: null,
          duration: Math.round(performance.now() - start),
          error: err && err.message ? err.message : 'Replay failed'
        };
      }
    }
    saveState();
    renderWebhookList();
  }

  function renderWebhookBotOptions() {
    if (!state.bots.length) {
      els.webhookBot.innerHTML = '<option value="">No bots</option>';
      els.webhookBot.disabled = true;
      return;
    }
    els.webhookBot.disabled = false;
    var selected = webhookView.botId || state.bots[0].id;
    els.webhookBot.innerHTML = state.bots.map(function (bot) {
      return '<option value="' + esc(bot.id) + '">' + esc(bot.name) + '</option>';
    }).join('');
    els.webhookBot.value = selected;
  }

  function filteredWebhookEvents(bot) {
    var items = state.webhookEvents.filter(function (e) { return e.botId === bot.id; });
    var needle = (webhookView.search || '').trim().toLowerCase();
    return items.filter(function (ev) {
      if (webhookView.method !== 'all' && ev.method !== webhookView.method) return false;
      if (webhookView.status !== 'all') {
        var statusClassNum = Math.floor((ev.status || 0) / 100);
        if (String(statusClassNum) !== webhookView.status) return false;
      }
      if (needle) {
        var headersText = Object.keys(ev.headers || {}).map(function (key) {
          return key + ' ' + ev.headers[key];
        }).join(' ');
        var haystack = [ev.method, ev.url, String(ev.status), ev.body || '', headersText].join('\n').toLowerCase();
        if (haystack.indexOf(needle) === -1) return false;
      }
      return true;
    });
  }

  function exportWebhookEventsCsv() {
    var bot = webhookView.botId ? findBot(webhookView.botId) : null;
    if (!bot) return;
    var events = filteredWebhookEvents(bot);
    if (!events.length) {
      forwardView.lastStatus = { ok: false, text: 'No events to export.', time: Date.now() };
      renderForwardStatus();
      return;
    }
    var rows = [['time', 'method', 'url', 'status', 'duration', 'body']];
    events.forEach(function (ev) {
      rows.push([
        new Date(ev.time).toISOString(),
        ev.method || '',
        ev.url || '',
        ev.status === null || ev.status === undefined ? '' : ev.status,
        ev.duration === null || ev.duration === undefined ? '' : ev.duration,
        ev.body || ''
      ]);
    });
    var csv = '\uFEFF' + rows.map(function (row) {
      return row.map(function (cell) {
        var text = String(cell === null || cell === undefined ? '' : cell);
        return /[",\r\n]/.test(text) ? '"' + text.replace(/"/g, '""') + '"' : text;
      }).join(',');
    }).join('\r\n') + '\r\n';
    try {
      var blob = new Blob([csv], { type: 'text/csv;charset=utf-8' });
      var url = URL.createObjectURL(blob);
      var slug = String(bot.name || 'bot').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '') || 'bot';
      var d = new Date();
      var stamp = d.getFullYear() + '-' +
        String(d.getMonth() + 1).padStart(2, '0') + '-' +
        String(d.getDate()).padStart(2, '0');
      var a = document.createElement('a');
      a.href = url;
      a.download = slug + '-events-' + stamp + '.csv';
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      setTimeout(function () { URL.revokeObjectURL(url); }, 1000);
    } catch (e) {
      forwardView.lastStatus = { ok: false, text: 'Could not export events.', time: Date.now() };
      renderForwardStatus();
    }
  }

  function renderWebhookList() {
    var bot = webhookView.botId ? findBot(webhookView.botId) : null;
    els.webhookBot.value = webhookView.botId || (state.bots[0] ? state.bots[0].id : '');

    if (!bot) {
      els.webhookList.innerHTML = '<div class="empty">Add a bot to inspect its webhook events.</div>';
      return;
    }

    var items = state.webhookEvents.filter(function (e) { return e.botId === bot.id; });
    var html = '';

    if (webhookView.hint) {
      html += '<div class="webhook-hint">' + esc(webhookView.hint) + '</div>';
    }

    if (!items.length) {
      var msg = (!bot.simulated && !bot.eventsUrl)
        ? 'No events endpoint set for this bot. Use Edit bot to add one.'
        : 'Waiting for incoming webhook requests and bot events…';
      html += '<div class="empty">' + msg + '</div>';
      els.webhookList.innerHTML = html;
      return;
    }

    var items = state.webhookEvents.filter(function (e) { return e.botId === bot.id; });

    if (!items.length) {
      html += '<div class="empty">' + msg + '</div>';
      els.webhookList.innerHTML = html;
      return;
    }

    var filtered = filteredWebhookEvents(bot);

    if (!filtered.length) {
      html += '<div class="empty">No events match the current filters.</div>';
      els.webhookList.innerHTML = html;
      return;
    }

    html += filtered.slice(0, 50).map(function (ev) {
      var stClass = statusClass(ev.status);
      var method = ev.method.toLowerCase();
      var expanded = !!webhookView.expanded[ev.id];
      var headerLines = Object.keys(ev.headers || {}).map(function (key) {
        return key + ': ' + ev.headers[key];
      }).join('\n') || '(no headers)';
      var bodyText = ev.body ? formatJsonBody(ev.body).text : '';
      var preview = bodyText.length > 180 ? bodyText.slice(0, 180) + '…' : bodyText;
      var metaParts = [];
      if (ev.duration !== null) metaParts.push(ev.duration + ' ms');
      metaParts.push(Object.keys(ev.headers || {}).length + ' headers');
      metaParts.push(ev.body.length + ' B body');
      var replayHtml = '';
      if (ev.replay) {
        replayHtml = '<span class="replay-result ' + (ev.replay.ok ? 'ok' : 'fail') + '">' +
          'Replayed ' + formatClock(ev.replay.time) + ' · ' +
          (ev.replay.status !== null ? ev.replay.status + ' · ' : '') +
          ev.replay.duration + ' ms' +
          (ev.replay.error ? ' · ' + esc(ev.replay.error) : '') +
          '</span>';
      }
      return (
        '<div class="event-item ' + stClass + '">' +
          '<div class="event-main">' +
            '<span class="method-badge ' + method + '">' + esc(ev.method) + '</span>' +
            '<span class="event-url">' + esc(ev.url) + '</span>' +
            '<span class="status-badge ' + stClass + '">' + (ev.status || '—') + '</span>' +
            '<span class="event-time">' + formatClock(ev.time) + '</span>' +
          '</div>' +
          '<div class="event-meta">' + metaParts.join(' · ') + '</div>' +
          (ev.body ? '<pre class="event-preview">' + esc(preview) + '</pre>' : '') +
          '<div class="event-actions">' +
            '<button class="text-btn" data-action="toggle-event" data-id="' + ev.id + '">' + (expanded ? 'Hide details' : 'Details') + '</button>' +
            '<button class="text-btn" data-action="replay-event" data-id="' + ev.id + '">Replay</button>' +
            replayHtml +
          '</div>' +
          (expanded
            ? '<div class="event-details">' +
                '<div class="event-detail-label">Headers</div>' +
                '<pre class="event-headers">' + esc(headerLines) + '</pre>' +
                '<div class="event-detail-label">Body</div>' +
                '<pre class="event-full-body">' + esc(ev.body ? bodyText : '(empty body)') + '</pre>' +
              '</div>'
            : '') +
        '</div>'
      );
    }).join('');

    els.webhookList.innerHTML = html;
  }

  function webhookTick() {
    if (document.visibilityState !== 'visible') return;
    var simBots = state.bots.filter(function (b) { return b.simulated; });
    if (simBots.length && Math.random() < 0.55) {
      var bot = simBots[Math.floor(Math.random() * simBots.length)];
      addWebhookEvent(bot, simulateWebhookEvent(bot));
      saveState();
      renderWebhookList();
    }
    var now = Date.now();
    if (now - webhookView.lastFetch > 4000) {
      webhookView.lastFetch = now;
      state.bots.forEach(function (b) {
        if (!b.simulated && b.eventsUrl) fetchBotEvents(b);
      });
    }
  }

  function renderWebhookTestResult() {
    if (!els.testResult) return;
    if (!webhookView.testResult) {
      els.testResult.textContent = '';
      els.testResult.className = 'webhook-test-result';
      return;
    }
    els.testResult.textContent = webhookView.testResult.text;
    els.testResult.className = 'webhook-test-result ' + (webhookView.testResult.ok ? 'ok' : 'fail');
  }

  async function sendWebhookTest() {
    if (webhookView.testSending) return;
    var bot = webhookView.botId ? findBot(webhookView.botId) : null;
    if (!bot) return;
    var bodyText = els.testBody.value.trim() || '{}';
    var parsed;
    try {
      parsed = JSON.parse(bodyText);
    } catch (e) {
      webhookView.testResult = { ok: false, text: 'Invalid JSON body: ' + (e && e.message ? e.message : 'parse error') };
      renderWebhookTestResult();
      return;
    }
    var method = els.testMethod.value;
    var chosenStatus = parseInt(els.testStatus.value, 10) || 200;
    webhookView.testSending = true;
    var sendBtn = document.getElementById('test-send');
    if (sendBtn) {
      sendBtn.disabled = true;
      sendBtn.textContent = 'Sending…';
    }
    var start = performance.now();
    var actual = null;
    if (!bot.simulated && bot.commandUrl) {
      try {
        var headers = { 'Content-Type': 'application/json' };
        if (bot.token) headers.Authorization = 'Bearer ' + bot.token;
        var res = await fetch(bot.commandUrl, {
          method: method === 'GET' ? 'GET' : 'POST',
          headers: headers,
          body: method === 'GET' ? undefined : JSON.stringify(parsed),
          mode: 'cors',
          cache: 'no-store'
        });
        var respText = await res.text();
        actual = {
          ok: res.ok,
          status: res.status,
          text: respText,
          duration: Math.round(performance.now() - start)
        };
      } catch (err) {
        actual = {
          ok: false,
          status: 0,
          text: '',
          error: err && err.message ? err.message : 'Request failed',
          duration: Math.round(performance.now() - start)
        };
      }
    } else {
      await delay(60 + Math.random() * 200);
    }
    var duration = actual ? actual.duration : Math.round(performance.now() - start);
    var status = actual && actual.status ? actual.status : chosenStatus;
    addWebhookEvent(bot, {
      time: Date.now(),
      method: method,
      url: '/webhook/' + String(bot.name || 'bot').toLowerCase().replace(/[^a-z0-9]+/g, '-'),
      status: status,
      headers: { 'content-type': 'application/json', 'x-test-event': 'true' },
      body: JSON.stringify(parsed, null, 2),
      duration: duration
    });
    saveState();
    renderWebhookList();
    var ok = actual ? actual.ok : chosenStatus < 400;
    var summary = 'Response: ' + (status || '—') + ' in ' + duration + ' ms';
    if (actual) {
      if (actual.ok) {
        if (actual.text) summary += ' — ' + actual.text.slice(0, 160);
      } else {
        summary += ' — ' + (actual.error || actual.text.slice(0, 160) || 'Request failed');
      }
    } else {
      summary += ' — delivered to ' + bot.name;
    }
    webhookView.testResult = { ok: ok, text: summary };
    renderWebhookTestResult();
    webhookView.testSending = false;
    var sendBtnAfter = document.getElementById('test-send');
    if (sendBtnAfter) {
      sendBtnAfter.disabled = false;
      sendBtnAfter.textContent = 'Send test event';
    }
  }

  function renderTemplateSelect() {
    if (!els.templateSelect) return;
    var current = els.templateSelect.value;
    els.templateSelect.innerHTML = '<option value="">Load a template…</option>' +
      state.webhookTemplates.map(function (t) {
        return '<option value="' + esc(t.id) + '">' + esc(t.name) + ' (' + esc(t.method) + ' ' + esc(t.status) + ')</option>';
      }).join('');
    if (current && state.webhookTemplates.some(function (t) { return t.id === current; })) {
      els.templateSelect.value = current;
    }
    if (els.templateDelete) els.templateDelete.disabled = !els.templateSelect.value;
  }

  function applyTemplate(id) {
    for (var i = 0; i < state.webhookTemplates.length; i++) {
      var t = state.webhookTemplates[i];
      if (t.id === id) {
        els.testMethod.value = t.method;
        els.testStatus.value = String(t.status);
        if (!els.testStatus.value) els.testStatus.value = '200';
        els.testBody.value = t.body;
        els.templateSelect.value = t.id;
        if (els.templateDelete) els.templateDelete.disabled = false;
        return;
      }
    }
  }

  function saveCurrentTemplate() {
    var name = prompt('Name for this event template:', '');
    if (name === null) return;
    name = String(name).trim();
    if (!name) return;
    state.webhookTemplates.push({
      id: uid(),
      name: name,
      method: els.testMethod.value || 'POST',
      status: parseInt(els.testStatus.value, 10) || 200,
      body: els.testBody.value
    });
    saveState();
    renderTemplateSelect();
    els.templateSelect.value = state.webhookTemplates[state.webhookTemplates.length - 1].id;
    if (els.templateDelete) els.templateDelete.disabled = false;
  }

  function deleteSelectedTemplate() {
    var id = els.templateSelect.value;
    if (!id) return;
    state.webhookTemplates = state.webhookTemplates.filter(function (t) { return t.id !== id; });
    saveState();
    els.templateSelect.value = '';
    renderTemplateSelect();
  }

  function initWebhook() {
    if (els.templateSelect) {
      els.templateSelect.addEventListener('change', function () {
        if (els.templateSelect.value) applyTemplate(els.templateSelect.value);
        else if (els.templateDelete) els.templateDelete.disabled = true;
      });
    }
    if (els.templateSave) els.templateSave.addEventListener('click', saveCurrentTemplate);
    if (els.templateDelete) els.templateDelete.addEventListener('click', deleteSelectedTemplate);
    renderTemplateSelect();
    if (els.webhookExportCsv) {
      els.webhookExportCsv.addEventListener('click', exportWebhookEventsCsv);
    }
    if (els.webhookSearch) {
      els.webhookSearch.addEventListener('input', function () {
        webhookView.search = els.webhookSearch.value;
        renderWebhookList();
      });
    }
    if (els.webhookMethodFilter) {
      els.webhookMethodFilter.addEventListener('change', function () {
        webhookView.method = els.webhookMethodFilter.value || 'all';
        renderWebhookList();
      });
    }
    if (els.webhookStatusFilter) {
      els.webhookStatusFilter.addEventListener('change', function () {
        webhookView.status = els.webhookStatusFilter.value || 'all';
        renderWebhookList();
      });
    }
    if (els.webhookClearFilters) {
      els.webhookClearFilters.addEventListener('click', function () {
        webhookView.search = '';
        webhookView.method = 'all';
        webhookView.status = 'all';
        if (els.webhookSearch) els.webhookSearch.value = '';
        if (els.webhookMethodFilter) els.webhookMethodFilter.value = 'all';
        if (els.webhookStatusFilter) els.webhookStatusFilter.value = 'all';
        renderWebhookList();
      });
    }
    els.testForm.addEventListener('submit', function (e) {
      e.preventDefault();
      sendWebhookTest();
    });
    els.webhookBot.addEventListener('change', function () {
      webhookView.botId = els.webhookBot.value || null;
      webhookView.hint = '';
      renderWebhookList();
    });
    els.webhookList.addEventListener('click', function (e) {
      var target = e.target.closest('[data-action]');
      if (!target) return;
      var action = target.getAttribute('data-action');
      var id = target.getAttribute('data-id');
      var ev = null;
      for (var i = 0; i < state.webhookEvents.length; i++) {
        if (state.webhookEvents[i].id === id) { ev = state.webhookEvents[i]; break; }
      }
      if (!ev) return;
      if (action === 'toggle-event') {
        if (webhookView.expanded[ev.id]) delete webhookView.expanded[ev.id];
        else webhookView.expanded[ev.id] = true;
        renderWebhookList();
      } else if (action === 'replay-event') {
        replayWebhookEvent(ev);
      }
    });
    if (state.bots.length) webhookView.botId = state.bots[0].id;
    setInterval(webhookTick, 2500);
  }

  /* Bot detail screen */
  var detailView = {
    botId: null,
    tab: 'logs',
    logEntries: [],
    logKeys: {},
    logHint: '',
    logFetching: false,
    logLastFetch: 0,
    lastBotId: null
  };

  function addDetailLogs(list) {
    if (!list.length) return;
    list.forEach(function (item) {
      var key = item.time + '|' + item.level + '|' + item.message;
      if (detailView.logKeys[key]) return;
      detailView.logKeys[key] = true;
      detailView.logEntries.push({ id: uid(), time: item.time, level: item.level, message: item.message });
    });
    detailView.logEntries.sort(function (a, b) { return a.time - b.time; });
    if (detailView.logEntries.length > 200) {
      detailView.logEntries = detailView.logEntries.slice(-200);
      detailView.logKeys = {};
      detailView.logEntries.forEach(function (entry) {
        detailView.logKeys[entry.time + '|' + entry.level + '|' + entry.message] = true;
      });
    }
  }

  async function fetchDetailLogs(bot) {
    if (!bot.logsUrl || detailView.logFetching) return;
    detailView.logFetching = true;
    try {
      var headers = {};
      if (bot.token) headers.Authorization = 'Bearer ' + bot.token;
      var res = await fetch(bot.logsUrl, { method: 'GET', headers: headers, mode: 'cors', cache: 'no-store' });
      if (!res.ok) throw new Error('HTTP ' + res.status);
      var text = await res.text();
      if (detailView.botId === bot.id) {
        detailView.logHint = '';
        var detailEntries = parseLogPayload(text);
        addDetailLogs(detailEntries);
        checkLogErrorAlerts(bot, detailEntries);
      }
    } catch (err) {
      if (detailView.botId === bot.id) {
        detailView.logHint = 'Could not fetch logs: ' + (err && err.message ? err.message : 'unreachable');
      }
    }
    detailView.logFetching = false;
    detailView.logLastFetch = Date.now();
    renderDetail();
  }

  function openDetail(botId, tab) {
    detailView.botId = botId;
    detailView.tab = tab === 'tests' || tab === 'events' ? tab : 'logs';
    detailView.logEntries = [];
    detailView.logKeys = {};
    detailView.logHint = '';
    detailView.logFetching = false;
    detailView.logLastFetch = 0;
    var bot = findBot(botId);
    if (bot && bot.simulated) {
      var now = Date.now();
      for (var i = 8; i > 0; i--) {
        var line = simulateLogLine();
        line.time = now - i * 1200;
        addDetailLogs([line]);
      }
    }
    renderDetail();
    if (bot && !bot.simulated) fetchDetailLogs(bot);
  }

  function renderLatencyChart(bot) {
    var history = Array.isArray(bot.latencyHistory) ? bot.latencyHistory.slice(-60) : [];
    var threshold = bot.latencyThresholdMs || 300;
    if (!history.length) {
      return '<div class="latency-chart-wrap">' +
        '<div class="latency-chart-head"><strong>Latency trend</strong><span>No data yet</span></div>' +
        '<div class="latency-chart-empty">Latency will be charted after the next health check.</div>' +
      '</div>';
    }
    var W = 300;
    var left = 6;
    var right = 294;
    var top = 8;
    var bottom = 80;
    var sum = 0;
    var peak = 0;
    history.forEach(function (p) {
      sum += p.ms;
      if (p.ms > peak) peak = p.ms;
    });
    var maxMs = Math.max(peak, threshold) * 1.15;
    if (maxMs < 10) maxMs = 10;
    function yFor(ms) {
      return bottom - (ms / maxMs) * (bottom - top);
    }
    function xFor(i) {
      return history.length === 1 ? (left + right) / 2 : left + (i / (history.length - 1)) * (right - left);
    }
    var pointCoords = history.map(function (p, i) {
      return { x: xFor(i), y: yFor(p.ms), ms: p.ms };
    });
    var points = pointCoords.map(function (c) { return c.x.toFixed(1) + ',' + c.y.toFixed(1); }).join(' ');
    var limitY = yFor(threshold).toFixed(1);
    var spikes = '';
    pointCoords.forEach(function (c) {
      if (c.ms > threshold) {
        spikes += '<circle class="latency-spike" cx="' + c.x.toFixed(1) + '" cy="' + c.y.toFixed(1) + '" r="2.6"/>';
      }
    });
    var last = pointCoords[pointCoords.length - 1];
    var lastDot = '<circle class="latency-last" cx="' + last.x.toFixed(1) + '" cy="' + last.y.toFixed(1) + '" r="2.4"/>';
    var avg = Math.round(sum / history.length);
    var label = 'Limit ' + threshold + ' ms';

    return '<div class="latency-chart-wrap">' +
      '<div class="latency-chart-head">' +
        '<strong>Latency trend</strong>' +
        '<span>last ' + history.length + (history.length === 1 ? ' check' : ' checks') + ' · avg ' + avg + ' ms · peak ' + Math.round(peak) + ' ms</span>' +
      '</div>' +
      '<svg class="latency-chart" viewBox="0 0 ' + W + ' 90" role="img" aria-label="Latency trend for ' + esc(bot.name) + '">' +
        '<line class="latency-base" x1="' + left + '" y1="' + bottom + '" x2="' + right + '" y2="' + bottom + '" stroke-width="1"/>' +
        '<line class="latency-limit" x1="' + left + '" y1="' + limitY + '" x2="' + right + '" y2="' + limitY + '" stroke-width="1" stroke-dasharray="4 3"/>' +
        '<text class="latency-limit-label" x="' + right + '" y="' + (parseFloat(limitY) - 3).toFixed(1) + '" text-anchor="end">' + esc(label) + '</text>' +
        (pointCoords.length > 1
          ? '<polyline class="latency-line" fill="none" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round" points="' + points + '"/>'
          : '') +
        spikes +
        lastDot +
      '</svg>' +
    '</div>';
  }

  function uptimeHistoryDays(bot) {
    var out = [];
    var byKey = {};
    var rows = Array.isArray(bot.uptimeDays) ? bot.uptimeDays : [];
    rows.forEach(function (row) {
      if (!row || typeof row.d !== 'string' || !row.total) return;
      byKey[row.d] = row;
    });
    var now = new Date();
    for (var back = 13; back >= 0; back--) {
      var d = new Date(now.getFullYear(), now.getMonth(), now.getDate() - back);
      var key = dayKey(d.getTime());
      var row = byKey[key];
      out.push({
        key: key,
        date: d,
        total: row ? row.total : 0,
        pct: row && row.total ? Math.round((row.ok / row.total) * 100) : null
      });
    }
    return out;
  }

  var detailUptimeDay = null;

  function renderUptimeChart(bot) {
    var days = uptimeHistoryDays(bot);
    var threshold = typeof bot.uptimeThreshold === 'number' && bot.uptimeThreshold >= 1 && bot.uptimeThreshold <= 100
      ? bot.uptimeThreshold
      : 95;
    var withData = days.filter(function (d) { return d.pct !== null; });
    if (!withData.length) {
      return '<div class="latency-chart-wrap uptime-chart-wrap">' +
        '<div class="latency-chart-head"><strong>Daily uptime</strong><span>No data yet</span></div>' +
        '<div class="latency-chart-empty">Daily uptime will be charted as health checks are recorded.</div>' +
      '</div>';
    }
    var mostRecent = withData[withData.length - 1];
    var selected = null;
    if (detailUptimeDay) {
      days.forEach(function (d) {
        if (d.key === detailUptimeDay && d.pct !== null) selected = d;
      });
    }
    var W = 300;
    var slotW = W / days.length;
    var barW = slotW - 4;
    var top = 4;
    var bottom = 84;
    var bars = days.map(function (d, i) {
      var x = (i * slotW + 2).toFixed(1);
      if (d.pct === null) {
        return '<rect class="uptime-bar-empty" x="' + x + '" y="' + (bottom - 2) + '" width="' + barW.toFixed(1) +
          '" height="2" rx="1"/>';
      }
      var h = Math.max(2, (d.pct / 100) * (bottom - top));
      var y = (bottom - h).toFixed(1);
      var cls = d.pct < threshold ? 'low' : 'ok';
      if (selected && selected.key === d.key) cls += ' selected';
      return '<rect class="uptime-bar ' + cls + '" data-uptime-day="' + d.key + '" x="' + x + '" y="' + y +
        '" width="' + barW.toFixed(1) + '" height="' + h.toFixed(1) + '" rx="2">' +
        '<title>' + esc(uptimeDayLabel(d)) + '</title></rect>';
    }).join('');
    var readout = selected
      ? '<span class="uptime-readout">' + esc(uptimeDayLabel(selected)) + '</span>'
      : '<span>Last 14 days · today ' + mostRecent.pct + '%</span>';

    return '<div class="latency-chart-wrap uptime-chart-wrap">' +
      '<div class="latency-chart-head">' +
        '<strong>Daily uptime</strong>' +
        readout +
      '</div>' +
      '<svg class="latency-chart uptime-chart" viewBox="0 0 ' + W + ' 88" role="img" aria-label="Daily uptime for ' + esc(bot.name) + ' over the last 14 days">' +
        '<line class="latency-base" x1="0" y1="' + bottom + '" x2="' + W + '" y2="' + bottom + '" stroke-width="1"/>' +
        bars +
      '</svg>' +
      '<div class="uptime-chart-axis"><span>14 days ago</span><span>Today</span></div>' +
    '</div>';
  }

  function uptimeDayLabel(day) {
    var label = day.date.toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
    if (day.pct === null) return label + ': no checks';
    return label + ': ' + day.pct + '% uptime (' + day.total + (day.total === 1 ? ' check' : ' checks') + ')';
  }

  function renderSchedulePanel(bot) {
    if (!scheduleEnabled(bot)) return '';
    var now = new Date();
    var current = currentScheduleInterval(bot);
    var nextHour = (now.getHours() + 1) % 24;
    var nextVal = bot.checkSchedule[nextHour];
    return '<div class="latency-chart-wrap schedule-panel">' +
      '<div class="latency-chart-head">' +
        '<strong>Check schedule</strong>' +
        '<span>' + esc(hourLabel(now.getHours()) + ': ' + formatIntervalSeconds(current)) + '</span>' +
      '</div>' +
      '<div class="schedule-bar">' +
        bot.checkSchedule.map(function (v, h) {
          var cls = v >= SCHEDULE_MIN_SEC ? 'day' : 'off';
          if (h === now.getHours()) cls += ' current';
          return '<span class="schedule-bar-hour ' + cls + '" title="' + esc(hourLabel(h) + ': ' + formatIntervalSeconds(v)) + '"></span>';
        }).join('') +
      '</div>' +
      '<div class="schedule-axis"><span>' + esc(hourLabel(0)) + '</span><span>' + esc(hourLabel(12)) + '</span><span>' + esc(hourLabel(23)) + '</span></div>' +
      '<div class="schedule-summary">' + esc(scheduleSummary(bot)) + '</div>' +
      '<div class="schedule-next">Next ' + esc(hourLabel(nextHour)) + ': ' +
        esc(nextVal >= SCHEDULE_MIN_SEC ? 'every ' + formatIntervalSeconds(nextVal) : 'off') + '</div>' +
    '</div>';
  }

  function renderHeartbeatPanel(bot) {
    var url = heartbeatUrlFor(bot);
    if (!url) {
      return '<div class="latency-chart-wrap heartbeat-panel">' +
        '<div class="latency-chart-head"><strong>Inbound heartbeat</strong><span>Not configured</span></div>' +
        '<div class="latency-chart-empty">Add a heartbeat webhook URL in the bot settings to track beats sent by the bot.</div>' +
      '</div>';
    }
    var missed = heartbeatMissed(bot);
    var windowMs = heartbeatWindowMs(bot);
    var statusText = missed
      ? 'Missed — none for ' + formatDuration(Date.now() - bot.heartbeatLastAt)
      : (bot.heartbeatLastAt
          ? 'Last received ' + timeAgo(bot.heartbeatLastAt) + ' · ' + formatClock(bot.heartbeatLastAt)
          : 'Waiting for first heartbeat');
    var history = Array.isArray(bot.heartbeatHistory) ? bot.heartbeatHistory.slice(0, HEARTBEAT_HISTORY_LIMIT) : [];
    var body = bot.heartbeatPayload || (history[0] ? history[0].body : '');
    var bodyHtml;
    if (!body) {
      bodyHtml = '<div class="latency-chart-empty">No heartbeat payload received yet.</div>';
    } else {
      var shown = body.length > 4000 ? body.slice(0, 4000) + '…' : body;
      bodyHtml =
        '<div class="heartbeat-payload-label">Latest heartbeat payload</div>' +
        '<pre class="heartbeat-payload">' + esc(shown) + '</pre>';
    }
    var historyHtml = '';
    if (history.length > 1) {
      historyHtml = '<div class="heartbeat-history">' + history.map(function (h) {
        return '<span class="heartbeat-history-item" title="' + esc(formatClock(h.t)) + '">' +
          esc(formatClock(h.t)) +
        '</span>';
      }).join('') + '</div>';
    }
    return '<div class="latency-chart-wrap heartbeat-panel' + (missed ? ' missed' : '') + '">' +
      '<div class="latency-chart-head">' +
        '<strong>Inbound heartbeat</strong>' +
        '<span class="heartbeat-status' + (missed ? ' missed' : '') + '">' + esc(statusText) + '</span>' +
      '</div>' +
      '<div class="heartbeat-url" title="Heartbeat webhook URL">' + esc(url) + '</div>' +
      '<div class="heartbeat-window">Expects a beat every ' + (bot.intervalSec || 30) + 's, flags after ' +
        esc(formatDuration(windowMs)) + '</div>' +
      bodyHtml +
      historyHtml +
    '</div>';
  }

  function renderDetailActivityStrip(bot) {
    var items = [];
    state.events.forEach(function (ev) {
      if (ev.botId === bot.id) {
        items.push({
          time: ev.time,
          kind: 'status',
          ok: ev.status === 'online',
          label: ev.status === 'online' ? 'Went online' : 'Went offline'
        });
      }
    });
    state.tests.forEach(function (t) {
      if (t.botId === bot.id) {
        items.push({
          time: t.time,
          kind: 'test',
          ok: t.ok,
          label: (t.ok ? 'Test passed' : 'Test failed') + ': ' + (t.text || '')
        });
      }
    });
    items.sort(function (a, b) { return b.time - a.time; });
    items = items.slice(0, 8);
    var body;
    if (!items.length) {
      body = '<span class="activity-empty">No status changes or tests recorded yet.</span>';
    } else {
      body = items.map(function (it) {
        return (
          '<span class="activity-item" title="' + esc(it.label) + '">' +
            '<span class="activity-dot ' + (it.ok ? 'ok' : (it.kind === 'test' ? 'fail' : 'warn')) + '"></span>' +
            '<span>' + formatClock(it.time) + '</span>' +
          '</span>'
        );
      }).join('');
    }
    return '<div class="activity-strip">' +
      '<div class="activity-title">Recent activity</div>' +
      '<div class="activity-items">' + body + '</div>' +
    '</div>';
  }

  function renderDetail() {
    if (!detailView.botId) {
      els.detailRoot.innerHTML = '';
      document.body.classList.remove('detail-open');
      return;
    }
    var bot = findBot(detailView.botId);
    if (!bot) {
      detailView.botId = null;
      els.detailRoot.innerHTML = '';
      document.body.classList.remove('detail-open');
      return;
    }
    if (detailView.lastBotId !== bot.id) {
      detailView.lastBotId = bot.id;
      statusChangeUntil[bot.id] = 0;
    }

    var prevConsole = document.getElementById('detail-log-console');
    var nearBottom = true;
    if (prevConsole) {
      nearBottom = prevConsole.scrollHeight - prevConsole.scrollTop - prevConsole.clientHeight <= 60;
    }

    var alerts = botAlerts(bot);
    var alertHtml = '';
    if (alerts.length) {
      alertHtml = '<div class="alert-badges">' + alerts.map(function (alert) {
        return '<span class="alert-badge ' + alert.type + statusAnimationClass(bot) + '">' + esc(alert.label) + '</span>';
      }).join('') + '</div>';
    }
    var endpointLabel = bot.simulated ? 'Simulated bot' : esc(buildCheckUrl(bot));
    var latency = typeof bot.latency === 'number' ? bot.latency + ' ms' : '—';
    var uptime = bot.status === 'online' && bot.onlineSince ? formatDuration(Date.now() - bot.onlineSince) : '—';

    var contentHtml = '';
    if (detailView.tab === 'logs') {
      var html = '';
      if (detailView.logHint) html += '<div class="log-hint">' + esc(detailView.logHint) + '</div>';
      var recentLogs = detailView.logEntries.slice(-80);
      if (!recentLogs.length) {
        html += '<div class="empty">' + (bot.simulated ? 'Waiting for log lines…' : 'No recent log lines. Configure a logs endpoint to fetch them.') + '</div>';
      } else {
        html += recentLogs.map(function (entry) {
          return (
            '<div class="log-line ' + entry.level + '">' +
              '<span class="log-time">' + formatClock(entry.time) + '</span>' +
              '<span class="log-level ' + entry.level + '">' + entry.level + '</span>' +
              '<span class="log-msg">' + esc(entry.message) + '</span>' +
            '</div>'
          );
        }).join('');
      }
      contentHtml = '<div class="console detail-console" id="detail-log-console">' + html + '</div>';
    } else if (detailView.tab === 'tests') {
      var botTests = state.tests.filter(function (t) { return t.botId === bot.id; }).slice(0, 20);
      if (!botTests.length) {
        contentHtml = '<div class="empty">No tests yet. Use the command tester to send this bot a command or message.</div>';
      } else {
        contentHtml = '<div class="detail-list">' + botTests.map(function (t) {
          var preview = t.ok ? (t.response || '(empty response)') : (t.error || 'Request failed');
          return (
            '<div class="cmd-history-item ' + (t.ok ? 'ok' : 'fail') + '">' +
              '<div class="cmd-history-top">' +
                '<span class="history-time">' + formatClock(t.time) + '</span>' +
                '<span>' + t.duration + ' ms</span>' +
                (t.httpStatus !== null && t.httpStatus !== undefined ? '<span>HTTP ' + t.httpStatus + '</span>' : '') +
              '</div>' +
              '<div class="cmd-history-command">' + esc(t.text) + '</div>' +
              '<div class="cmd-history-response' + (t.ok ? '' : ' fail') + '">' + esc(preview) + '</div>' +
            '</div>'
          );
        }).join('') + '</div>';
      }
    } else {
      var botEvents = state.webhookEvents.filter(function (e) { return e.botId === bot.id; }).slice(0, 20);
      if (!botEvents.length) {
        contentHtml = '<div class="empty">No incoming events yet for this bot.</div>';
      } else {
        contentHtml = '<div class="detail-list">' + botEvents.map(function (ev) {
          var stClass = statusClass(ev.status);
          var preview = ev.body.length > 180 ? ev.body.slice(0, 180) + '…' : ev.body;
          return (
            '<div class="event-item ' + stClass + '">' +
              '<div class="event-main">' +
                '<span class="method-badge ' + ev.method.toLowerCase() + '">' + esc(ev.method) + '</span>' +
                '<span class="event-url">' + esc(ev.url) + '</span>' +
                '<span class="status-badge ' + stClass + '">' + (ev.status || '—') + '</span>' +
                '<span class="event-time">' + formatClock(ev.time) + '</span>' +
              '</div>' +
              '<div class="event-meta">' + (ev.duration !== null ? ev.duration + ' ms' : '—') + '</div>' +
              (ev.body ? '<pre class="event-preview">' + esc(preview) + '</pre>' : '') +
            '</div>'
          );
        }).join('') + '</div>';
      }
    }

    els.detailRoot.innerHTML =
      '<div class="detail-screen">' +
        '<header class="detail-header">' +
          '<button class="detail-back" data-action="close-detail" aria-label="Back">' +
            '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M15 18 9 12l6-6"/></svg>' +
          '</button>' +
          '<div class="detail-title">' + esc(bot.name) + '</div>' +
        '</header>' +
        '<div class="detail-body">' +
          renderDetailActivityStrip(bot) +
          '<section class="panel detail-summary">' +
            '<div class="bot-top">' +
              '<div class="bot-id">' +
                '<span class="dot ' + bot.status + statusAnimationClass(bot) + '"></span>' +
                '<div>' +
                  '<div class="bot-name">' + esc(bot.name) + '</div>' +
                  '<div class="bot-endpoint">' + endpointLabel + '</div>' +
                  (bot.owner ? '<div class="bot-owner">Owner: ' + esc(bot.owner) + '</div>' : '') +
                  (botTags(bot).length ? '<div class="tag-chips">' + botTagChipsHtml(bot) + '</div>' : '') +
                '</div>' +
              '</div>' +
              '<span class="bot-top-right">' +
                (isMaintenanceActive(bot) ? '<span class="maint-tag">Maintenance</span>' : '') +
                (bot.environment ? '<span class="env-tag">' + esc(bot.environment) + '</span>' : '') +
                (bot.muted ? '<span class="muted-tag">Muted</span>' : '') +
                snoozeTagHtml(bot) +
                heartbeatTagHtml(bot) +
                '<span class="badge ' + bot.status + statusAnimationClass(bot) + '">' + bot.status + '</span>' +
              '</span>' +
            '</div>' +
            '<div class="metrics">' +
              '<div class="metric"><span class="metric-label">Latency</span><span class="metric-value">' + latency + '</span></div>' +
              '<div class="metric"><span class="metric-label">Uptime</span><span class="metric-value">' + uptime + '</span></div>' +
              '<div class="metric"><span class="metric-label">Last heartbeat</span><span class="metric-value">' + timeAgo(bot.lastCheck) + '</span></div>' +
            '</div>' +
            renderCheckStrip(bot) +
            (bot.status === 'online' && bot.degraded ? '<div class="bot-error" style="color:#b45309">' + esc(bot.error || 'Degraded') + '</div>' : '') +
            renderLatencyChart(bot) +
            renderUptimeChart(bot) +
            renderHeartbeatPanel(bot) +
            renderSchedulePanel(bot) +
            (bot.runbook
              ? '<div class="bot-runbook"><span class="bot-runbook-label">Runbook / note</span>' + esc(bot.runbook) + '</div>'
              : '') +
            alertHtml +
            '<div class="detail-settings">' +
              '<span class="detail-setting">Check every ' + (bot.intervalSec || 30) + 's</span>' +
              (scheduleEnabled(bot)
                ? '<span class="detail-setting">Schedule: ' + esc(scheduleSummary(bot)) + '</span>'
                : '') +
              '<span class="detail-setting">Latency limit ' + (bot.latencyThresholdMs || 300) + ' ms</span>' +
              '<span class="detail-setting">Missed beats ' + (bot.missedHeartbeats || 2) + '</span>' +
              (bot.maintenanceStart && bot.maintenanceEnd
                ? '<span class="detail-setting">Maintenance ' + esc(bot.maintenanceStart) + '–' + esc(bot.maintenanceEnd) + '</span>'
                : '') +
            '</div>' +
            '<div class="bot-actions">' +
              '<button class="text-btn" data-action="check" data-id="' + bot.id + '">Check now</button>' +
              '<button class="text-btn" data-action="edit" data-id="' + bot.id + '">Edit</button>' +
              '<button class="text-btn" data-action="copy-summary" data-id="' + bot.id + '">Copy summary</button>' +
              '<button class="text-btn" data-action="toggle-mute" data-id="' + bot.id + '">' + (bot.muted ? 'Unmute' : 'Mute') + '</button>' +
              '<button class="text-btn" data-action="snooze-bot" data-id="' + bot.id + '">' + (isSnoozed(bot) ? 'Snooze…' : 'Snooze') + '</button>' +
              '<button class="text-btn" data-action="copy-json" data-id="' + bot.id + '">Copy JSON</button>' +
              '<button class="text-btn" data-action="duplicate" data-id="' + bot.id + '">Duplicate</button>' +
            '</div>' +
          '</section>' +
          '<div class="detail-tabs">' +
            '<button class="detail-tab' + (detailView.tab === 'logs' ? ' active' : '') + '" data-action="detail-tab" data-tab="logs">Logs</button>' +
            '<button class="detail-tab' + (detailView.tab === 'tests' ? ' active' : '') + '" data-action="detail-tab" data-tab="tests">Tests</button>' +
            '<button class="detail-tab' + (detailView.tab === 'events' ? ' active' : '') + '" data-action="detail-tab" data-tab="events">Events</button>' +
          '</div>' +
          '<div class="detail-content">' + contentHtml + '</div>' +
        '</div>' +
      '</div>';

    document.body.classList.add('detail-open');

    if (detailView.tab === 'logs') {
      var newConsole = document.getElementById('detail-log-console');
      if (newConsole && nearBottom) newConsole.scrollTop = newConsole.scrollHeight;
    }
  }

  function detailTick() {
    if (!detailView.botId || detailView.tab !== 'logs') return;
    var bot = findBot(detailView.botId);
    if (!bot) return;
    if (bot.simulated) {
      var lines = [simulateLogLine()];
      if (Math.random() < 0.35) lines.push(simulateLogLine());
      addDetailLogs(lines);
      checkLogErrorAlerts(bot, lines);
      renderDetail();
    } else if (bot.logsUrl && Date.now() - detailView.logLastFetch > 4000) {
      fetchDetailLogs(bot);
    }
  }

  function initDetail() {
    els.detailRoot.addEventListener('click', function (e) {
      var bar = e.target.closest ? e.target.closest('[data-uptime-day]') : null;
      if (bar) {
        var key = bar.getAttribute('data-uptime-day');
        detailUptimeDay = detailUptimeDay === key ? null : key;
        renderDetail();
        return;
      }
      var target = e.target.closest('[data-action]');
      if (!target) return;
      var action = target.getAttribute('data-action');
      if (action === 'close-detail') {
        detailView.botId = null;
        detailUptimeDay = null;
        renderDetail();
        return;
      }
      if (action === 'detail-tab') {
        var tab = target.getAttribute('data-tab');
        if (tab && tab !== detailView.tab) {
          detailView.tab = tab;
          renderDetail();
        }
      }
    });
    setInterval(detailTick, 900);
  }

  /* Alert notifications */
  var alertToasts = [];
  var undoState = null;
  var undoTimer = null;

  function showUndoToast(bot) {
    undoState = { bot: bot };
    renderToasts();
    clearTimeout(undoTimer);
    var delayMs = (typeof state.undoDelaySec === 'number' && state.undoDelaySec >= 1 ? state.undoDelaySec : 8) * 1000;
    undoTimer = setTimeout(function () {
      undoState = null;
      renderToasts();
    }, delayMs);
  }

  function undoDelete() {
    if (!undoState) return;
    var restored = serializeBot(undoState.bot);
    state.bots.push(restored);
    saveState();
    undoState = null;
    clearTimeout(undoTimer);
    renderToasts();
    render();
  }

  function renderToasts() {
    if (!els.toastRoot) return;
    var html = '';
    if (undoState) {
      html +=
        '<div class="toast info">' +
          '<div class="toast-body">' +
            '<div class="toast-title">Bot deleted</div>' +
            '<div class="toast-message">' + esc(undoState.bot.name) + ' was removed.</div>' +
          '</div>' +
          '<button class="toast-action" data-action="undo-delete" type="button">Undo</button>' +
        '</div>';
    }
    html += alertToasts.map(function (t) {
      return (
        '<div class="toast ' + t.type + '">' +
          '<button class="toast-body" data-action="open-detail" data-id="' + esc(t.botId) + '">' +
            '<div class="toast-title">' + esc(t.title) + '</div>' +
            '<div class="toast-message">' + esc(t.message) + '</div>' +
          '</button>' +
          '<button class="toast-close" data-action="dismiss-toast" data-id="' + esc(t.id) + '" aria-label="Dismiss">×</button>' +
        '</div>'
      );
    }).join('');
    els.toastRoot.innerHTML = html;
  }

  function dismissToast(id) {
    alertToasts = alertToasts.filter(function (t) { return t.id !== id; });
    renderToasts();
  }

  var alertAudioCtx = null;

  function alertToneSpec(type) {
    if (type === 'recover') return { freq: 660, second: 880, duration: 0.18, gap: 0.14 };
    return { freq: 440, second: 330, duration: 0.22, gap: 0.18 };
  }

  function playAlertSound(type) {
    if (!state.alertSound) return;
    if (document.visibilityState === 'hidden') return;
    var Ctx = window.AudioContext || window.webkitAudioContext;
    if (!Ctx) return;
    var volume = typeof state.alertSoundVolume === 'number' ? state.alertSoundVolume : 0.6;
    if (!(volume > 0)) return;
    try {
      if (!alertAudioCtx) alertAudioCtx = new Ctx();
      if (alertAudioCtx.state === 'suspended' && typeof alertAudioCtx.resume === 'function') {
        alertAudioCtx.resume();
      }
      var spec = alertToneSpec(type);
      var start = alertAudioCtx.currentTime;
      [spec.freq, spec.second].forEach(function (freq, index) {
        var at = start + index * (spec.duration + spec.gap);
        var osc = alertAudioCtx.createOscillator();
        var gain = alertAudioCtx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, at);
        gain.gain.setValueAtTime(0.0001, at);
        gain.gain.exponentialRampToValueAtTime(Math.max(0.0001, volume * 0.35), at + 0.02);
        gain.gain.exponentialRampToValueAtTime(0.0001, at + spec.duration);
        osc.connect(gain);
        gain.connect(alertAudioCtx.destination);
        osc.start(at);
        osc.stop(at + spec.duration + 0.02);
      });
    } catch (e) {
      // Sound is best-effort; alerts still show on screen.
    }
  }

  /* Alert delivery log */
  var DELIVERY_LOG_LIMIT = 200;

  function recordDelivery(entry) {
    if (!entry || !entry.channel) return;
    if (!Array.isArray(state.deliveryLog)) state.deliveryLog = [];
    state.deliveryLog.unshift({
      id: uid(),
      time: typeof entry.time === 'number' ? entry.time : Date.now(),
      channel: entry.channel,
      botId: entry.botId || null,
      botName: entry.botName || '',
      type: entry.type || 'alert',
      title: entry.title || '',
      message: entry.message || '',
      destination: entry.destination || '',
      ok: entry.ok !== false,
      detail: entry.detail || ''
    });
    if (state.deliveryLog.length > DELIVERY_LOG_LIMIT) state.deliveryLog.length = DELIVERY_LOG_LIMIT;
  }

  function channelLabel(channel) {
    if (channel === 'toast') return 'In-page toast';
    if (channel === 'system') return 'System notification';
    if (channel === 'webhook') return 'Webhook';
    if (channel === 'sound') return 'Sound';
    return channel || 'Unknown';
  }

  function notifyAlert(bot, type, title, message) {
    var toast = { id: uid(), type: type, title: title, message: message, botId: bot.id, time: Date.now() };
    if (!Array.isArray(state.alertHistory)) state.alertHistory = [];
    state.alertHistory.unshift({
      id: uid(),
      type: type,
      botId: bot ? bot.id : null,
      botName: bot ? bot.name : '',
      title: title,
      message: message,
      time: toast.time
    });
    if (state.alertHistory.length > retentionLimit('alertHistory')) state.alertHistory.length = retentionLimit('alertHistory');
    saveState();
    if (alertLogView.open) renderAlertLog();
    alertToasts.unshift(toast);
    if (alertToasts.length > 4) alertToasts.length = 4;
    renderToasts();
    setTimeout(function () { dismissToast(toast.id); }, 6000);
    recordDelivery({
      channel: 'toast',
      botId: bot ? bot.id : null,
      botName: bot ? bot.name : '',
      type: type,
      title: title,
      message: message,
      destination: 'On this page',
      ok: true,
      detail: 'Shown for 6 seconds'
    });
    if ('Notification' in window && Notification.permission === 'granted') {
      try {
        var n = new Notification(title, { body: message, tag: 'bot-' + bot.id + '-' + type });
        n.onclick = function () { window.focus(); n.close(); };
        recordDelivery({
          channel: 'system',
          botId: bot ? bot.id : null,
          botName: bot ? bot.name : '',
          type: type,
          title: title,
          message: message,
          destination: 'This device',
          ok: true,
          detail: 'System notification shown'
        });
      } catch (e) {
        // System notifications are best-effort; in-page alerts always show.
        recordDelivery({
          channel: 'system',
          botId: bot ? bot.id : null,
          botName: bot ? bot.name : '',
          type: type,
          title: title,
          message: message,
          destination: 'This device',
          ok: false,
          detail: 'Could not show a system notification'
        });
      }
    } else if ('Notification' in window) {
      recordDelivery({
        channel: 'system',
        botId: bot ? bot.id : null,
        botName: bot ? bot.name : '',
        type: type,
        title: title,
        message: message,
        destination: 'This device',
        ok: false,
        detail: Notification.permission === 'denied'
          ? 'Notifications are blocked for this site'
          : 'Notification permission not granted'
      });
    }
    forwardAlert(bot, type, title, message);
    if (type === 'down' || type === 'recover') playAlertSound(type);
    saveState();
    if (deliveryLogView.open) renderDeliveryLog();
  }

  /* Alert webhook forwarding */
  var forwardView = { lastStatus: null, sending: false };

  function renderForwardStatus() {
    if (!els.forwardStatus) return;
    var status = forwardView.lastStatus;
    if (!status) {
      els.forwardStatus.textContent = '';
      els.forwardStatus.className = 'forward-status';
      return;
    }
    els.forwardStatus.textContent = 'Last delivery at ' + formatClock(status.time) + ': ' + status.text;
    els.forwardStatus.className = 'forward-status ' + (status.ok ? 'ok' : 'fail');
  }

  async function postAlertWebhook(url, payload) {
    var start = performance.now();
    try {
      var res = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
        mode: 'cors',
        cache: 'no-store'
      });
      var text = await res.text();
      var duration = Math.round(performance.now() - start);
      if (!res.ok) {
        return {
          ok: false,
          text: 'Delivery failed: HTTP ' + res.status + (text ? ' — ' + text.slice(0, 120) : ''),
          time: Date.now()
        };
      }
      return { ok: true, text: 'Delivered (HTTP ' + res.status + ' in ' + duration + ' ms)', time: Date.now() };
    } catch (err) {
      try {
        var res2 = await fetch(url, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
          mode: 'no-cors',
          cache: 'no-store'
        });
        var duration2 = Math.round(performance.now() - start);
        return { ok: true, text: 'Delivered in ' + duration2 + ' ms (response hidden by CORS)', time: Date.now() };
      } catch (err2) {
        return {
          ok: false,
          text: 'Delivery failed: ' + (err && err.message ? err.message : 'unreachable'),
          time: Date.now()
        };
      }
    }
  }

  var FORWARD_RETRY_DELAYS = [5000, 15000, 45000];

  function renderForwardQueue() {
    if (!els.forwardQueue) return;
    var queue = Array.isArray(state.webhookQueue) ? state.webhookQueue : [];
    if (!queue.length) {
      els.forwardQueue.innerHTML = '';
      return;
    }
    var now = Date.now();
    els.forwardQueue.innerHTML =
      '<div class="forward-queue-title">Queued deliveries (' + queue.length + ')</div>' +
      queue.map(function (entry) {
        var pending = entry.status === 'pending';
        var meta;
        if (pending) {
          var secs = Math.max(0, Math.ceil(((entry.nextAt || now) - now) / 1000));
          meta = 'Retry ' + ((entry.attempts || 0) + 1) + ' of ' + FORWARD_RETRY_DELAYS.length + ' in ' + secs + 's';
        } else {
          meta = 'Failed after ' + (entry.attempts || 0) + ' retries';
        }
        var title = (entry.payload && entry.payload.title) || 'Alert';
        return (
          '<div class="forward-queue-item ' + (pending ? 'pending' : 'failed') + '">' +
            '<div class="forward-queue-body">' +
              '<div class="forward-queue-head">' +
                '<span class="forward-queue-badge ' + (pending ? 'pending' : 'failed') + '">' +
                  (entry._retrying ? 'Sending…' : (pending ? 'Pending' : 'Failed')) +
                '</span>' +
                '<span class="forward-queue-name">' + esc(title) + '</span>' +
              '</div>' +
              '<div class="forward-queue-meta">' + esc(meta) + '</div>' +
              (entry.lastError ? '<div class="forward-queue-error">' + esc(entry.lastError) + '</div>' : '') +
            '</div>' +
            '<button class="text-btn" data-action="retry-forward" data-id="' + esc(entry.id) + '"' +
              (entry._retrying ? ' disabled' : '') + '>Retry</button>' +
          '</div>'
        );
      }).join('');
  }

  function queueDelivery(url, payload, lastError) {
    if (!Array.isArray(state.webhookQueue)) state.webhookQueue = [];
    var serialized = JSON.stringify(payload);
    var duplicate = state.webhookQueue.some(function (entry) {
      return entry.status === 'pending' && entry.url === url && JSON.stringify(entry.payload) === serialized;
    });
    if (duplicate) return;
    var now = Date.now();
    state.webhookQueue.unshift({
      id: uid(),
      url: url,
      payload: payload,
      attempts: 0,
      status: 'pending',
      lastError: lastError || 'Delivery failed',
      createdAt: now,
      updatedAt: now,
      nextAt: now + FORWARD_RETRY_DELAYS[0]
    });
    if (state.webhookQueue.length > 20) state.webhookQueue.length = 20;
    saveState();
    renderForwardQueue();
  }

  function removeQueueEntry(id) {
    state.webhookQueue = (state.webhookQueue || []).filter(function (entry) {
      return entry.id !== id;
    });
  }

  async function retryDelivery(entry) {
    if (entry._retrying) return;
    entry._retrying = true;
    renderForwardQueue();
    var status = await postAlertWebhook(entry.url, entry.payload);
    entry._retrying = false;
    if (status.ok) {
      var succeededAttempts = (entry.attempts || 0) + 1;
      var retryPayload = entry.payload || {};
      removeQueueEntry(entry.id);
      forwardView.lastStatus = {
        ok: true,
        text: 'Queued delivery succeeded after ' + succeededAttempts + (succeededAttempts === 1 ? ' attempt' : ' attempts') + ' (' + status.text + ')',
        time: Date.now()
      };
      renderForwardStatus();
      recordDelivery({
        channel: 'webhook',
        botName: retryPayload.bot || '',
        type: retryPayload.type || 'alert',
        title: retryPayload.title || 'Queued alert',
        message: retryPayload.message || '',
        destination: entry.url,
        ok: true,
        detail: 'Retry succeeded (' + status.text + ')'
      });
      if (deliveryLogView.open) renderDeliveryLog();
    } else {
      entry.attempts = (entry.attempts || 0) + 1;
      entry.lastError = status.text;
      entry.updatedAt = Date.now();
      if (entry.attempts >= FORWARD_RETRY_DELAYS.length) {
        entry.status = 'failed';
        entry.nextAt = 0;
      } else {
        entry.status = 'pending';
        entry.nextAt = Date.now() + FORWARD_RETRY_DELAYS[entry.attempts];
      }
      forwardView.lastStatus = status;
      renderForwardStatus();
      var failedPayload = entry.payload || {};
      recordDelivery({
        channel: 'webhook',
        botName: failedPayload.bot || '',
        type: failedPayload.type || 'alert',
        title: failedPayload.title || 'Queued alert',
        message: failedPayload.message || '',
        destination: entry.url,
        ok: false,
        detail: 'Retry attempt ' + entry.attempts + ': ' + status.text
      });
      if (deliveryLogView.open) renderDeliveryLog();
    }
    saveState();
    renderForwardQueue();
  }

  function forwardTick() {
    if (!Array.isArray(state.webhookQueue) || !state.webhookQueue.length) return;
    var now = Date.now();
    state.webhookQueue.slice().forEach(function (entry) {
      if (entry.status === 'pending' && entry.nextAt && entry.nextAt <= now && !entry._retrying) {
        retryDelivery(entry);
      }
    });
    renderForwardQueue();
  }

  function resolveAlertWebhookUrl(bot) {
    if (bot) {
      var env = (bot.environment || '').trim();
      if (env && state.environmentWebhooks && state.environmentWebhooks[env]) {
        return state.environmentWebhooks[env];
      }
      if (bot.alertWebhookUrl && bot.alertWebhookUrl.trim()) {
        return bot.alertWebhookUrl.trim();
      }
    }
    return state.alertWebhookUrl || '';
  }

  function renderForwardRoutes() {
    if (!els.forwardRoutes) return;
    var routes = state.environmentWebhooks || {};
    var names = Object.keys(routes);
    var envs = [];
    state.bots.forEach(function (bot) {
      var env = (bot.environment || '').trim();
      if (env && envs.indexOf(env) === -1) envs.push(env);
    });
    names.forEach(function (name) {
      if (envs.indexOf(name) === -1) envs.push(name);
    });
    var listHtml = names.length
      ? names.map(function (name) {
          return (
            '<div class="forward-override-item forward-route-item">' +
              '<div class="forward-route-text">' +
                '<span class="forward-queue-name">' + esc(name) + '</span> → ' +
                '<span class="forward-override-url">' + esc(routes[name]) + '</span>' +
              '</div>' +
              '<button class="text-btn danger" type="button" data-action="remove-env-route" data-env="' + esc(name) + '">Remove</button>' +
            '</div>'
          );
        }).join('')
      : '<div class="forward-route-empty">No environment routes yet. Alerts fall back to the bot override or global URL.</div>';
    els.forwardRoutes.innerHTML =
      '<div class="forward-overrides-title">Environment routing (' + names.length + ')</div>' +
      listHtml +
      '<div class="forward-route-form">' +
        '<input id="env-route-name" list="env-route-options" placeholder="Environment" autocomplete="off">' +
        '<datalist id="env-route-options">' + envs.map(function (env) {
          return '<option value="' + esc(env) + '"></option>';
        }).join('') + '</datalist>' +
        '<input id="env-route-url" type="url" placeholder="https://example.com/webhook" autocomplete="off">' +
        '<button class="text-btn" type="button" data-action="add-env-route">Add route</button>' +
      '</div>';
  }

  function forwardAlert(bot, type, title, message) {
    var url = resolveAlertWebhookUrl(bot);
    if (!url) return;
    var payload = {
      title: title,
      message: message,
      text: title + ': ' + message,
      content: title + ' — ' + message,
      type: type,
      bot: bot ? bot.name : null,
      time: new Date().toISOString()
    };
    postAlertWebhook(url, payload).then(function (status) {
      forwardView.lastStatus = status;
      renderForwardStatus();
      recordDelivery({
        channel: 'webhook',
        botId: bot ? bot.id : null,
        botName: bot ? bot.name : '',
        type: type,
        title: title,
        message: message,
        destination: url,
        ok: !!status.ok,
        detail: status.text
      });
      saveState();
      if (deliveryLogView.open) renderDeliveryLog();
      if (!status.ok) queueDelivery(url, payload, status.text);
    });
  }

  function saveForwardUrl() {
    var url = (els.forwardUrl.value || '').trim();
    if (url && !/^https?:\/\//i.test(url)) {
      forwardView.lastStatus = { ok: false, text: 'Enter a URL starting with http:// or https://', time: Date.now() };
      renderForwardStatus();
      return;
    }
    state.alertWebhookUrl = url;
    saveState();
    forwardView.lastStatus = {
      ok: true,
      text: url ? 'Webhook URL saved.' : 'Webhook forwarding turned off.',
      time: Date.now()
    };
    renderForwardStatus();
  }

  async function sendForwardTest() {
    if (forwardView.sending) return;
    var url = (els.forwardUrl.value || '').trim();
    if (!url || !/^https?:\/\//i.test(url)) {
      forwardView.lastStatus = { ok: false, text: 'Enter a webhook URL starting with http:// or https:// first.', time: Date.now() };
      renderForwardStatus();
      return;
    }
    forwardView.sending = true;
    els.forwardTest.disabled = true;
    els.forwardTest.textContent = 'Sending…';
    var status = await postAlertWebhook(url, {
      title: 'Test alert',
      message: 'This is a test alert from Bot Diagnostics.',
      text: 'Test alert: This is a test alert from Bot Diagnostics.',
      content: 'Test alert — This is a test alert from Bot Diagnostics.',
      type: 'test',
      bot: null,
      time: new Date().toISOString()
    });
    forwardView.lastStatus = status;
    renderForwardStatus();
    recordDelivery({
      channel: 'webhook',
      type: 'test',
      title: 'Test alert',
      message: 'This is a test alert from Bot Diagnostics.',
      destination: url,
      ok: !!status.ok,
      detail: status.text
    });
    saveState();
    if (deliveryLogView.open) renderDeliveryLog();
    forwardView.sending = false;
    els.forwardTest.disabled = false;
    els.forwardTest.textContent = 'Send test alert';
  }

  function renderForwardOverrides() {
    if (!els.forwardOverrides) return;
    var overrides = state.bots.filter(function (bot) {
      return bot.alertWebhookUrl && bot.alertWebhookUrl.trim();
    });
    if (!overrides.length) {
      els.forwardOverrides.innerHTML = '';
      return;
    }
    els.forwardOverrides.innerHTML =
      '<div class="forward-overrides-title">Per-bot overrides (' + overrides.length + ')</div>' +
      overrides.map(function (bot) {
        return (
          '<div class="forward-override-item">' +
            '<span class="forward-queue-name">' + esc(bot.name) + '</span> → ' +
            '<span class="forward-override-url">' + esc(bot.alertWebhookUrl.trim()) + '</span>' +
          '</div>'
        );
      }).join('');
  }

  function initForward() {
    if (els.forwardUrl) els.forwardUrl.value = state.alertWebhookUrl || '';
    if (els.forwardSave) els.forwardSave.addEventListener('click', saveForwardUrl);
    if (els.forwardTest) els.forwardTest.addEventListener('click', sendForwardTest);
    if (els.forwardQueue) {
      els.forwardQueue.addEventListener('click', function (e) {
        var target = e.target.closest('[data-action]');
        if (!target) return;
        if (target.getAttribute('data-action') !== 'retry-forward') return;
        var id = target.getAttribute('data-id');
        var entry = null;
        for (var i = 0; i < state.webhookQueue.length; i++) {
          if (state.webhookQueue[i].id === id) { entry = state.webhookQueue[i]; break; }
        }
        if (!entry) return;
        entry.attempts = 0;
        entry.status = 'pending';
        entry.nextAt = Date.now();
        saveState();
        retryDelivery(entry);
      });
    }
    renderForwardStatus();
    renderForwardQueue();
    renderForwardOverrides();
    renderForwardRoutes();
    if (els.forwardRoutes) {
      els.forwardRoutes.addEventListener('click', function (e) {
        var target = e.target.closest('[data-action]');
        if (!target) return;
        var action = target.getAttribute('data-action');
        if (action === 'add-env-route') {
          var nameEl = document.getElementById('env-route-name');
          var urlEl = document.getElementById('env-route-url');
          var name = ((nameEl ? nameEl.value : '') || '').trim();
          var url = ((urlEl ? urlEl.value : '') || '').trim();
          if (!name || !/^https?:\/\//i.test(url)) {
            forwardView.lastStatus = { ok: false, text: 'Enter an environment name and a URL starting with http:// or https://.', time: Date.now() };
            renderForwardStatus();
            return;
          }
          if (!state.environmentWebhooks || typeof state.environmentWebhooks !== 'object') state.environmentWebhooks = {};
          state.environmentWebhooks[name] = url;
          saveState();
          renderForwardRoutes();
          forwardView.lastStatus = { ok: true, text: 'Routing alerts for ' + name + ' to ' + url + '.', time: Date.now() };
          renderForwardStatus();
        } else if (action === 'remove-env-route') {
          var env = target.getAttribute('data-env');
          if (!env || !state.environmentWebhooks) return;
          delete state.environmentWebhooks[env];
          saveState();
          renderForwardRoutes();
          forwardView.lastStatus = { ok: true, text: 'Removed environment route for ' + env + '.', time: Date.now() };
          renderForwardStatus();
        }
      });
    }
    setInterval(forwardTick, 2000);
  }

  /* Scheduled summary digest */
  var digestView = { lastStatus: null, sending: false };

  function buildDigestSummary() {
    var now = Date.now();
    var online = 0;
    var offline = 0;
    var unknown = 0;
    var alertItems = [];
    var botLines = state.bots.map(function (bot) {
      if (bot.status === 'online') online++;
      else if (bot.status === 'offline') offline++;
      else unknown++;
      botAlerts(bot).forEach(function (alert) {
        alertItems.push(bot.name + ': ' + alert.label);
      });
      var latency = typeof bot.latency === 'number' ? bot.latency + ' ms' : '—';
      return '- ' + bot.name + (bot.owner ? ' [owner: ' + bot.owner + ']' : '') + ' (' + bot.status + ', ' + latency + ')';
    });
    var incidentLines = state.incidents.slice(0, 5).map(function (inc) {
      var ongoing = inc.endedAt === null;
      var duration = ongoing
        ? formatDuration(now - inc.startedAt)
        : formatDuration(inc.endedAt - inc.startedAt);
      var tail = inc.resolution || inc.note || '';
      return '- [' + incidentSeverity(inc) + '] ' + inc.botName +
        (ongoing ? ' down for ' + duration : ' recovered after ' + duration) +
        (tail ? ' — ' + tail : '');
    });
    var lines = [];
    lines.push('Fleet summary: ' + online + ' online, ' + offline + ' offline' + (unknown ? ', ' + unknown + ' unknown' : ''));
    lines.push('');
    lines.push('Bots:');
    lines.push(botLines.length ? botLines.join('\n') : '- No bots configured');
    lines.push('');
    lines.push('Open alerts (' + alertItems.length + '):');
    lines.push(alertItems.length ? alertItems.map(function (a) { return '- ' + a; }).join('\n') : '- None');
    lines.push('');
    lines.push('Recent incidents (' + Math.min(state.incidents.length, 5) + ' of ' + state.incidents.length + '):');
    lines.push(incidentLines.length ? incidentLines.join('\n') : '- None');
    return lines.join('\n');
  }

  function updateDigestControls() {
    if (!els.digestEnabled) return;
    els.digestEnabled.checked = !!state.digestEnabled;
    els.digestFrequency.value = state.digestFrequency === 'weekly' ? 'weekly' : 'daily';
    els.digestSend.disabled = digestView.sending;
    els.digestSend.textContent = digestView.sending ? 'Sending…' : 'Send now';
  }

  function renderDigestStatus() {
    if (!els.digestStatus) return;
    if (digestView.lastStatus) {
      var status = digestView.lastStatus;
      els.digestStatus.textContent = 'Last digest at ' + formatClock(status.time) + ': ' + status.text;
      els.digestStatus.className = 'forward-status ' + (status.ok ? 'ok' : 'fail');
      return;
    }
    var info;
    if (!state.digestEnabled) {
      info = 'Digest is off.';
    } else {
      info = 'Scheduled ' + state.digestFrequency + '. Last sent: ' +
        (state.digestLastSent ? timeAgo(state.digestLastSent) : 'never') + '.';
    }
    els.digestStatus.textContent = info;
    els.digestStatus.className = 'forward-status info';
  }

  async function sendDigest() {
    if (digestView.sending) return;
    var url = state.alertWebhookUrl;
    if (!url) {
      digestView.lastStatus = { ok: false, text: 'Set a webhook URL in Alert forwarding first.', time: Date.now() };
      renderDigestStatus();
      return;
    }
    digestView.sending = true;
    updateDigestControls();
    var summary = buildDigestSummary();
    var frequency = state.digestFrequency === 'weekly' ? 'weekly' : 'daily';
    var title = 'Fleet ' + frequency + ' digest';
    var digestPayload = {
      title: title,
      message: summary,
      text: title + '\n' + summary,
      content: title + '\n' + summary,
      type: 'digest',
      frequency: frequency,
      bot: null,
      time: new Date().toISOString()
    };
    var status = await postAlertWebhook(url, digestPayload);
    digestView.lastStatus = status;
    if (status.ok) {
      state.digestLastSent = Date.now();
      saveState();
    } else {
      queueDelivery(url, digestPayload, status.text);
    }
    renderDigestStatus();
    digestView.sending = false;
    updateDigestControls();
  }

  function digestTick() {
    if (document.visibilityState !== 'visible') return;
    if (!state.digestEnabled || !state.alertWebhookUrl) return;
    if (!state.digestLastSent) {
      state.digestLastSent = Date.now();
      saveState();
      renderDigestStatus();
      return;
    }
    var interval = (state.digestFrequency === 'weekly' ? 7 : 1) * 24 * 60 * 60 * 1000;
    if (Date.now() - state.digestLastSent >= interval) {
      sendDigest();
    }
  }

  function initDigest() {
    if (!els.digestEnabled) return;
    if (state.digestEnabled && !state.digestLastSent) {
      state.digestLastSent = Date.now();
      saveState();
    }
    els.digestEnabled.addEventListener('change', function () {
      state.digestEnabled = els.digestEnabled.checked;
      if (state.digestEnabled && !state.digestLastSent) state.digestLastSent = Date.now();
      digestView.lastStatus = null;
      saveState();
      updateDigestControls();
      renderDigestStatus();
    });
    els.digestFrequency.addEventListener('change', function () {
      state.digestFrequency = els.digestFrequency.value === 'weekly' ? 'weekly' : 'daily';
      saveState();
      renderDigestStatus();
    });
    els.digestSend.addEventListener('click', function () {
      sendDigest();
    });
    updateDigestControls();
    renderDigestStatus();
    setInterval(digestTick, 60000);
  }

  var LOG_ALERT_COOLDOWN = 15000;

  function checkLogErrorAlerts(bot, entries) {
    if (!bot || bot.errorLogAlerts === false || alertsSuppressed(bot)) return;
    if (!entries || !entries.length) return;
    var lastError = null;
    for (var i = entries.length - 1; i >= 0; i--) {
      if (entries[i].level === 'error') {
        lastError = entries[i];
        break;
      }
    }
    if (!lastError) return;
    var now = Date.now();
    if (bot._lastLogAlert && now - bot._lastLogAlert < LOG_ALERT_COOLDOWN) return;
    bot._lastLogAlert = now;
    notifyAlert(bot, 'logerror', bot.name + ' logged an error', lastError.message);
  }

  function renderNotifyButton() {
    if (!els.btnNotify) return;
    var supported = ('Notification' in window);
    els.btnNotify.hidden = !(supported && Notification.permission === 'default');
  }

  function initNotifications() {
    renderNotifyButton();
    if (els.btnNotify) {
      els.btnNotify.addEventListener('click', function () {
        if (!('Notification' in window)) return;
        try {
          var result = Notification.requestPermission();
          if (result && typeof result.then === 'function') {
            result.then(renderNotifyButton).catch(renderNotifyButton);
          } else {
            renderNotifyButton();
          }
        } catch (e) {
          renderNotifyButton();
        }
      });
    }
  }

  /* Backup and restore */
  function serializeBot(bot) {
    return {
      id: bot.id,
      name: bot.name,
      endpoint: bot.endpoint,
      checkPath: typeof bot.checkPath === 'string' ? bot.checkPath : '',
      checkQuery: typeof bot.checkQuery === 'string' ? bot.checkQuery : '',
      logsUrl: bot.logsUrl || '',
      commandUrl: bot.commandUrl || '',
      eventsUrl: bot.eventsUrl || '',
      heartbeatUrl: typeof bot.heartbeatUrl === 'string' ? bot.heartbeatUrl : '',
      heartbeatLastAt: typeof bot.heartbeatLastAt === 'number' && bot.heartbeatLastAt > 0 ? bot.heartbeatLastAt : null,
      heartbeatPayload: typeof bot.heartbeatPayload === 'string' ? bot.heartbeatPayload : '',
      heartbeatHistory: Array.isArray(bot.heartbeatHistory)
        ? bot.heartbeatHistory.filter(function (h) {
            return h && typeof h.t === 'number' && typeof h.body === 'string';
          }).slice(0, HEARTBEAT_HISTORY_LIMIT)
        : [],
      environment: typeof bot.environment === 'string' ? bot.environment : '',
      tags: parseTagList(bot.tags),
      owner: typeof bot.owner === 'string' ? bot.owner : '',
      alertWebhookUrl: typeof bot.alertWebhookUrl === 'string' ? bot.alertWebhookUrl : '',
      runbook: typeof bot.runbook === 'string' ? bot.runbook : '',
      token: bot.token || '',
      simulated: !!bot.simulated,
      reliability: typeof bot.reliability === 'number' ? bot.reliability : 0.85,
      muted: !!bot.muted,
      snoozedUntil: typeof bot.snoozedUntil === 'number' && bot.snoozedUntil > Date.now() ? bot.snoozedUntil : 0,
      errorLogAlerts: bot.errorLogAlerts !== false,
      status: bot.status || 'unknown',
      latency: typeof bot.latency === 'number' ? bot.latency : null,
      httpStatus: bot.httpStatus === undefined ? null : bot.httpStatus,
      error: bot.error || null,
      lastCheck: bot.lastCheck || null,
      lastOk: bot.lastOk || null,
      onlineSince: bot.onlineSince || null,
      latencyHistory: Array.isArray(bot.latencyHistory)
        ? bot.latencyHistory.filter(function (p) {
            return p && typeof p.ms === 'number' && typeof p.t === 'number';
          }).slice(-60)
        : [],
      uptimeDays: Array.isArray(bot.uptimeDays)
        ? bot.uptimeDays.filter(function (row) {
            return row && typeof row.d === 'string' && typeof row.total === 'number' && typeof row.ok === 'number';
          }).slice(-14)
        : [],
      checkResults: Array.isArray(bot.checkResults)
        ? bot.checkResults.filter(function (r) {
            return r && typeof r.ok === 'boolean';
          }).slice(-20)
        : [],
      intervalSec: typeof bot.intervalSec === 'number' && bot.intervalSec >= 5 ? bot.intervalSec : 30,
      checkSchedule: normalizeSchedule(bot.checkSchedule),
      latencyThresholdMs: typeof bot.latencyThresholdMs === 'number' && bot.latencyThresholdMs >= 1 ? bot.latencyThresholdMs : 300,
      missedHeartbeats: typeof bot.missedHeartbeats === 'number' && bot.missedHeartbeats >= 1 ? bot.missedHeartbeats : 2,
      uptimeThreshold: typeof bot.uptimeThreshold === 'number' && bot.uptimeThreshold >= 1 && bot.uptimeThreshold <= 100 ? bot.uptimeThreshold : 95,
      escalationMinutes: typeof bot.escalationMinutes === 'number' && bot.escalationMinutes >= 0 ? Math.floor(bot.escalationMinutes) : 0,
      responseBudgetMs: typeof bot.responseBudgetMs === 'number' && bot.responseBudgetMs >= 0 ? Math.floor(bot.responseBudgetMs) : 0,
      responseHeaderName: typeof bot.responseHeaderName === 'string' ? bot.responseHeaderName : '',
      responseHeaderValue: typeof bot.responseHeaderValue === 'string' ? bot.responseHeaderValue : '',
      healthJsonPath: typeof bot.healthJsonPath === 'string' ? bot.healthJsonPath : '',
      healthJsonValue: typeof bot.healthJsonValue === 'string' ? bot.healthJsonValue : '',
      checkMethod: bot.checkMethod === 'HEAD' || bot.checkMethod === 'POST' ? bot.checkMethod : 'GET',
      checkHeaders: typeof bot.checkHeaders === 'string' ? bot.checkHeaders : '',
      expectedStatus: typeof bot.expectedStatus === 'number' && bot.expectedStatus >= 100 && bot.expectedStatus <= 599 ? bot.expectedStatus : 200,
      retryCount: typeof bot.retryCount === 'number' && bot.retryCount >= 0 && bot.retryCount <= 5 ? Math.floor(bot.retryCount) : 2,
      maintenanceStart: typeof bot.maintenanceStart === 'string' ? bot.maintenanceStart : '',
      maintenanceEnd: typeof bot.maintenanceEnd === 'string' ? bot.maintenanceEnd : '',
      maintenanceDays: Array.isArray(bot.maintenanceDays)
        ? bot.maintenanceDays.filter(function (d) { return typeof d === 'number' && d >= 0 && d <= 6; })
        : [0, 1, 2, 3, 4, 5, 6]
    };
  }

  function normalizeBackup(data) {
    if (!data || typeof data !== 'object' || !Array.isArray(data.bots)) return null;
    var bots = data.bots.filter(function (b) {
      return b && typeof b === 'object' && typeof b.name === 'string' && b.name.trim();
    }).map(function (b) {
      var bot = serializeBot(b);
      if (!bot.id) bot.id = uid();
      if (!String(bot.endpoint || '').trim()) {
        bot.simulated = true;
        bot.endpoint = 'simulated://' + bot.name.toLowerCase().replace(/\s+/g, '-');
      }
      if (bot.status !== 'online' && bot.status !== 'offline') bot.status = 'unknown';
      return bot;
    });
    return {
      bots: bots,
      events: Array.isArray(data.events) ? data.events : [],
      tests: Array.isArray(data.tests) ? data.tests : [],
      incidents: Array.isArray(data.incidents) ? data.incidents : [],
      webhookEvents: Array.isArray(data.webhookEvents) ? data.webhookEvents : [],
      presets: Array.isArray(data.presets)
        ? data.presets.filter(function (p) {
            return p && typeof p.name === 'string' && typeof p.text === 'string';
          }).map(function (p) {
            return { id: p.id || uid(), name: p.name, text: p.text };
          })
        : [],
      alertWebhookUrl: typeof data.alertWebhookUrl === 'string' ? data.alertWebhookUrl : '',
      environmentWebhooks: (function () {
        var out = {};
        var src = data.environmentWebhooks && typeof data.environmentWebhooks === 'object' ? data.environmentWebhooks : {};
        Object.keys(src).forEach(function (key) {
          if (typeof src[key] === 'string' && src[key].trim()) out[key] = src[key].trim();
        });
        return out;
      })(),
      alertHistory: Array.isArray(data.alertHistory)
        ? data.alertHistory.filter(function (entry) {
            return entry && typeof entry.title === 'string' && typeof entry.type === 'string';
          }).slice(0, 100)
        : [],
      digestEnabled: data.digestEnabled === true,
      digestFrequency: data.digestFrequency === 'weekly' ? 'weekly' : 'daily',
      digestLastSent: typeof data.digestLastSent === 'number' ? data.digestLastSent : 0,
      webhookQueue: Array.isArray(data.webhookQueue)
        ? data.webhookQueue.filter(function (entry) {
            return entry && typeof entry.url === 'string' && entry.payload && typeof entry.payload === 'object';
          }).slice(0, 20)
        : [],
      deliveryLog: Array.isArray(data.deliveryLog)
        ? data.deliveryLog.filter(function (entry) {
            return entry && typeof entry.channel === 'string' && typeof entry.title === 'string';
          }).slice(0, DELIVERY_LOG_LIMIT)
        : [],
      logFilters: Array.isArray(data.logFilters)
        ? data.logFilters.filter(function (f) {
            return f && typeof f.name === 'string';
          }).map(function (f) {
            return {
              id: f.id || uid(),
              name: f.name,
              level: f.level === 'info' || f.level === 'warn' || f.level === 'error' ? f.level : 'all',
              query: typeof f.query === 'string' ? f.query : ''
            };
          })
        : [],
      theme: data.theme === 'light' || data.theme === 'dark' ? data.theme : 'system',
      alertSound: data.alertSound === true,
      alertSoundVolume: typeof data.alertSoundVolume === 'number' && data.alertSoundVolume >= 0 && data.alertSoundVolume <= 1 ? data.alertSoundVolume : 0.6,
      passcodeHash: typeof data.passcodeHash === 'string' ? data.passcodeHash : '',
      overviewSort: ['default', 'name', 'status', 'latency', 'environment'].indexOf(data.overviewSort) !== -1 ? data.overviewSort : 'default',
      pinnedBots: Array.isArray(data.pinnedBots) ? data.pinnedBots.filter(function (id) { return typeof id === 'string' && id; }) : [],
      prettyJson: data.prettyJson === true,
      webhookTemplates: Array.isArray(data.webhookTemplates)
        ? data.webhookTemplates.filter(function (t) {
            return t && typeof t.name === 'string';
          }).map(function (t) {
            return {
              id: t.id || uid(),
              name: t.name,
              method: typeof t.method === 'string' ? t.method : 'POST',
              status: typeof t.status === 'number' ? t.status : 200,
              body: typeof t.body === 'string' ? t.body : '{}'
            };
          })
        : [],
      collapsedPanels: data.collapsedPanels && typeof data.collapsedPanels === 'object' ? data.collapsedPanels : {},
      undoDelaySec: typeof data.undoDelaySec === 'number' && data.undoDelaySec >= 1 ? data.undoDelaySec : 8,
      retention: (function () {
        var defaults = { events: 100, tests: 50, incidents: 100, webhookEvents: 100, alertHistory: 100 };
        var src = data.retention && typeof data.retention === 'object' ? data.retention : {};
        var out = {};
        Object.keys(defaults).forEach(function (key) {
          var val = src[key];
          out[key] = typeof val === 'number' && val >= 1 && val <= 1000 ? Math.floor(val) : defaults[key];
        });
        return out;
      })(),
      autoCheck: typeof data.autoCheck === 'boolean' ? data.autoCheck : true
    };
  }

  function showBackupFeedback(message, kind) {
    if (!els.backupFeedback) return;
    els.backupFeedback.textContent = message;
    els.backupFeedback.className = 'backup-feedback' + (kind ? ' ' + kind : '');
  }

  function exportBackup() {
    var payload = {
      app: 'bot-diagnostics',
      version: 1,
      exportedAt: new Date().toISOString(),
      bots: state.bots.map(serializeBot),
      events: state.events,
      tests: state.tests,
      incidents: state.incidents,
      webhookEvents: state.webhookEvents,
      presets: state.presets,
      alertWebhookUrl: state.alertWebhookUrl,
      environmentWebhooks: state.environmentWebhooks,
      alertHistory: state.alertHistory,
      digestEnabled: state.digestEnabled,
      digestFrequency: state.digestFrequency,
      digestLastSent: state.digestLastSent,
      webhookQueue: state.webhookQueue,
      deliveryLog: state.deliveryLog,
      webhookTemplates: state.webhookTemplates,
      logFilters: state.logFilters,
      theme: state.theme,
      passcodeHash: state.passcodeHash,
      overviewSort: state.overviewSort,
      prettyJson: state.prettyJson,
      collapsedPanels: state.collapsedPanels,
      undoDelaySec: state.undoDelaySec,
      retention: state.retention,
      autoCheck: state.autoCheck
    };
    try {
      var blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
      var url = URL.createObjectURL(blob);
      var d = new Date();
      var stamp = d.getFullYear() + '-' +
        String(d.getMonth() + 1).padStart(2, '0') + '-' +
        String(d.getDate()).padStart(2, '0');
      var filename = 'bot-diagnostics-backup-' + stamp + '.json';
      var a = document.createElement('a');
      a.href = url;
      a.download = filename;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      setTimeout(function () { URL.revokeObjectURL(url); }, 1000);
      showBackupFeedback('Exported ' + payload.bots.length + (payload.bots.length === 1 ? ' bot' : ' bots') + ' and history to ' + filename + '.', 'ok');
    } catch (err) {
      showBackupFeedback('Could not export backup: ' + (err && err.message ? err.message : 'unknown error') + '.', 'error');
    }
  }

  function importBackupFile(file) {
    if (!file) return;
    var reader = new FileReader();
    reader.onload = function () {
      var data;
      try {
        data = JSON.parse(String(reader.result || ''));
      } catch (e) {
        showBackupFeedback('Import failed: the file is not valid JSON.', 'error');
        return;
      }
      var next = normalizeBackup(data);
      if (!next) {
        showBackupFeedback('Import failed: the file does not look like a backup.', 'error');
        return;
      }
      var summary = next.bots.length + (next.bots.length === 1 ? ' bot' : ' bots') + ', ' +
        next.events.length + ' status events, ' + next.tests.length + ' tests, ' +
        next.incidents.length + ' incidents, ' + next.webhookEvents.length + ' webhook events';
      if (state.bots.length && !confirm('Replace your current setup with the backup (' + summary + ')?')) {
        return;
      }
      state = next;
      saveState();
      alertToasts = [];
      undoState = null;
      clearTimeout(undoTimer);
      renderToasts();
      logView.botId = state.bots.length ? state.bots[0].id : null;
      logView.entries = [];
      logView.keys = {};
      logView.hint = '';
      logView.paused = false;
      cmdView.botId = state.bots.length ? state.bots[0].id : null;
      cmdView.sending = false;
      webhookView.botId = state.bots.length ? state.bots[0].id : null;
      webhookView.expanded = {};
      webhookView.hint = '';
      webhookView.testResult = null;
      detailView.botId = null;
      closeReport();
      closeAlertLog();
      closeWall();
      closeSearch();
      sessionUnlocked = false;
      lockPin = '';
      lockError = '';
      renderPasscodeSettings();
      renderLock();
      applyTheme();
      if (els.themeSelect) els.themeSelect.value = state.theme;
      syncRetentionInputs();
      if (els.undoDelaySelect) {
        var undoVal = typeof state.undoDelaySec === 'number' ? state.undoDelaySec : 8;
        els.undoDelaySelect.value = String(undoVal);
        if (els.undoDelaySelect.value !== String(undoVal)) els.undoDelaySelect.value = '8';
      }
      renderTemplateSelect();
      applyRetention();
      forwardView.lastStatus = null;
      renderForwardStatus();
      renderForwardQueue();
      renderForwardRoutes();
      if (els.forwardUrl) els.forwardUrl.value = state.alertWebhookUrl || '';
      digestView.lastStatus = null;
      updateDigestControls();
      renderDigestStatus();
      selectedBots = {};
      botSearchQuery = '';
      tagFilter = '';
      if (els.botSearch) els.botSearch.value = '';
      if (els.botSearchClear) els.botSearchClear.hidden = true;
      render();
      renderWebhookTestResult();
      if (state.bots.length) selectLogBot(state.bots[0].id);
      setupAutoCheck();
      showBackupFeedback('Imported ' + summary + '.', 'ok');
    };
    reader.onerror = function () {
      showBackupFeedback('Import failed: the file could not be read.', 'error');
    };
    reader.readAsText(file);
  }

  function showPrefsFeedback(message, kind) {
    if (!els.prefsFeedback) return;
    els.prefsFeedback.textContent = message;
    els.prefsFeedback.className = 'backup-feedback' + (kind ? ' ' + kind : '');
  }

  function exportPreferences() {
    var payload = {
      app: 'bot-diagnostics',
      kind: 'preferences',
      version: 1,
      exportedAt: new Date().toISOString(),
      theme: state.theme,
      alertSound: state.alertSound,
      alertSoundVolume: state.alertSoundVolume,
      undoDelaySec: state.undoDelaySec,
      retention: state.retention,
      collapsedPanels: state.collapsedPanels,
      prettyJson: state.prettyJson,
      digestEnabled: state.digestEnabled,
      digestFrequency: state.digestFrequency,
      overviewSort: state.overviewSort,
      pinnedBots: Array.isArray(state.pinnedBots) ? state.pinnedBots : []
    };
    try {
      var blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
      var url = URL.createObjectURL(blob);
      var d = new Date();
      var stamp = d.getFullYear() + '-' +
        String(d.getMonth() + 1).padStart(2, '0') + '-' +
        String(d.getDate()).padStart(2, '0');
      var filename = 'bot-diagnostics-settings-' + stamp + '.json';
      var a = document.createElement('a');
      a.href = url;
      a.download = filename;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      setTimeout(function () { URL.revokeObjectURL(url); }, 1000);
      showPrefsFeedback('Exported preferences to ' + filename + '.', 'ok');
    } catch (err) {
      showPrefsFeedback('Could not export settings: ' + (err && err.message ? err.message : 'unknown error') + '.', 'error');
    }
  }

  function applyImportedPreferences(data) {
    var applied = [];
    if (data.theme === 'system' || data.theme === 'light' || data.theme === 'dark') {
      state.theme = data.theme;
      applied.push('theme');
    }
    if (typeof data.alertSound === 'boolean') {
      state.alertSound = data.alertSound;
      applied.push('alert sound');
    }
    if (typeof data.alertSoundVolume === 'number' && data.alertSoundVolume >= 0 && data.alertSoundVolume <= 1) {
      state.alertSoundVolume = data.alertSoundVolume;
      applied.push('alert volume');
    }
    if (typeof data.undoDelaySec === 'number' && data.undoDelaySec >= 1) {
      state.undoDelaySec = data.undoDelaySec;
      applied.push('undo delay');
    }
    if (data.retention && typeof data.retention === 'object') {
      var defaults = { events: 100, tests: 50, incidents: 100, webhookEvents: 100, alertHistory: 100 };
      var ret = {};
      Object.keys(defaults).forEach(function (key) {
        var val = data.retention[key];
        ret[key] = typeof val === 'number' && val >= 1 && val <= 1000 ? Math.floor(val) : (state.retention && state.retention[key]) || defaults[key];
      });
      state.retention = ret;
      applied.push('retention');
    }
    if (data.collapsedPanels && typeof data.collapsedPanels === 'object') {
      state.collapsedPanels = data.collapsedPanels;
      applied.push('panel layout');
    }
    if (typeof data.prettyJson === 'boolean') {
      state.prettyJson = data.prettyJson;
      applied.push('pretty-print');
    }
    if (typeof data.digestEnabled === 'boolean') {
      state.digestEnabled = data.digestEnabled;
      applied.push('digest');
    }
    if (data.digestFrequency === 'daily' || data.digestFrequency === 'weekly') {
      state.digestFrequency = data.digestFrequency;
      applied.push('digest frequency');
    }
    if (Array.isArray(data.pinnedBots)) {
      state.pinnedBots = data.pinnedBots.filter(function (id) { return typeof id === 'string' && id; });
      applied.push('pinned bots');
    }
    if (['default', 'name', 'status', 'latency', 'environment'].indexOf(data.overviewSort) !== -1) {
      state.overviewSort = data.overviewSort;
      applied.push('overview sort');
    }
    return applied;
  }

  function importPreferencesFile(file) {
    if (!file) return;
    var reader = new FileReader();
    reader.onload = function () {
      var data;
      try {
        data = JSON.parse(String(reader.result || ''));
      } catch (e) {
        showPrefsFeedback('Import failed: the file is not valid JSON.', 'error');
        return;
      }
      if (!data || typeof data !== 'object' || (data.kind && data.kind !== 'preferences')) {
        showPrefsFeedback('Import failed: the file does not look like a settings export.', 'error');
        return;
      }
      var applied = applyImportedPreferences(data);
      if (!applied.length) {
        showPrefsFeedback('Import failed: no recognizable settings found in the file.', 'error');
        return;
      }
      saveState();
      applyTheme();
      if (els.themeSelect) els.themeSelect.value = state.theme;
      syncRetentionInputs();
      if (els.undoDelaySelect) els.undoDelaySelect.value = String(state.undoDelaySec);
      syncPrettyJsonToggles();
      applyCollapsedPanels();
      updateDigestControls();
      renderDigestStatus();
      applyRetention();
      render();
      showPrefsFeedback('Imported ' + applied.join(', ') + '. Bots and history were left untouched.', 'ok');
    };
    reader.onerror = function () {
      showPrefsFeedback('Import failed: the file could not be read.', 'error');
    };
    reader.readAsText(file);
  }

  function initBackup() {
    if (els.btnExportPrefs) els.btnExportPrefs.addEventListener('click', exportPreferences);
    if (els.fileImportPrefs) {
      els.fileImportPrefs.addEventListener('change', function () {
        var file = els.fileImportPrefs.files && els.fileImportPrefs.files[0];
        importPreferencesFile(file);
        els.fileImportPrefs.value = '';
      });
    }
    els.btnExport.addEventListener('click', exportBackup);
    els.fileImport.addEventListener('change', function () {
      var file = els.fileImport.files && els.fileImport.files[0];
      importBackupFile(file);
      els.fileImport.value = '';
    });
  }

  /* Printable status report */
  var reportView = { open: false };

  function openReport() {
    reportView.open = true;
    renderReport();
  }

  function closeReport() {
    reportView.open = false;
    els.reportRoot.innerHTML = '';
    document.body.classList.remove('report-open');
  }

  function renderReport() {
    if (!reportView.open) return;
    var now = Date.now();
    var online = 0;
    var offline = 0;
    var alertCount = 0;
    var openIncidents = state.incidents.filter(function (inc) { return inc.endedAt === null; }).length;

    var rows = state.bots.map(function (bot) {
      var alerts = botAlerts(bot);
      if (bot.status === 'online') online++;
      else if (bot.status === 'offline') offline++;
      alertCount += alerts.length;
      var latency = typeof bot.latency === 'number' ? bot.latency + ' ms' : '—';
      var uptime = bot.status === 'online' && bot.onlineSince ? formatDuration(Date.now() - bot.onlineSince) : '—';
      var lastBeat = bot.lastCheck ? formatClock(bot.lastCheck) + ' (' + timeAgo(bot.lastCheck) + ')' : '—';
      var alertText = alerts.length
        ? alerts.map(function (a) { return esc(a.label); }).join('; ')
        : 'None';
      return (
        '<tr>' +
          '<td>' + esc(bot.name) + (bot.muted ? ' <span class="report-muted">(muted)</span>' : '') + (isSnoozed(bot) ? ' <span class="report-muted">(snoozed)</span>' : '') + '</td>' +
          '<td>' + (bot.owner ? esc(bot.owner) : '—') + '</td>' +
          '<td><span class="report-status ' + bot.status + '">' + bot.status + '</span></td>' +
          '<td>' + latency + '</td>' +
          '<td>' + uptime + '</td>' +
          '<td>' + lastBeat + '</td>' +
          '<td>' + alertText + '</td>' +
        '</tr>'
      );
    }).join('');

    if (!rows) {
      rows = '<tr><td colspan="7" class="report-empty">No bots configured.</td></tr>';
    }

    var incidentsHtml;
    var recentIncidents = state.incidents.slice(0, 20);
    if (!recentIncidents.length) {
      incidentsHtml = '<div class="report-empty">No incidents recorded.</div>';
    } else {
      incidentsHtml = recentIncidents.map(function (inc) {
        var ongoing = inc.endedAt === null;
        var duration = ongoing
          ? formatDuration(now - inc.startedAt)
          : formatDuration(inc.endedAt - inc.startedAt);
        var meta = ongoing
          ? 'Ongoing for ' + duration + ' · started ' + formatClock(inc.startedAt)
          : 'Resolved · ' + formatClock(inc.startedAt) + ' – ' + formatClock(inc.endedAt) + ' · ' + duration;
        return (
          '<div class="report-incident' + (ongoing ? ' ongoing' : '') + '">' +
            '<span><strong>' + esc(inc.botName) + '</strong> ' + (ongoing ? 'is down' : 'recovered') + '</span>' +
            '<span class="report-incident-meta">' + meta + '</span>' +
          '</div>'
        );
      }).join('');
    }

    els.reportRoot.innerHTML =
      '<div class="report-screen">' +
        '<header class="report-header">' +
          '<button class="detail-back" data-action="close-report" aria-label="Back">' +
            '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M15 18 9 12l6-6"/></svg>' +
          '</button>' +
          '<div class="report-header-title">Fleet status report</div>' +
          '<button class="ghost" data-action="export-report-md" type="button">Export Markdown</button>' +
          '<button class="primary" data-action="print-report" type="button">Print / Save PDF</button>' +
        '</header>' +
        '<div class="report-body">' +
          '<div class="report-doc">' +
            '<h1>Fleet status report</h1>' +
            '<div class="report-generated">Generated ' + esc(new Date(now).toLocaleString()) + '</div>' +
            '<div class="report-summary-line">' +
              online + ' online · ' + offline + ' offline · ' + alertCount + ' open ' +
              (alertCount === 1 ? 'alert' : 'alerts') + ' · ' + openIncidents + ' open ' +
              (openIncidents === 1 ? 'incident' : 'incidents') +
            '</div>' +
            '<div class="report-section-title">Bots</div>' +
            '<div class="report-table-wrap">' +
              '<table class="report-table">' +
                '<thead><tr><th>Bot</th><th>Owner</th><th>Status</th><th>Latency</th><th>Uptime</th><th>Last heartbeat</th><th>Open alerts</th></tr></thead>' +
                '<tbody>' + rows + '</tbody>' +
              '</table>' +
            '</div>' +
            '<div class="report-section-title">Recent incidents</div>' +
            '<div class="report-incident-list">' + incidentsHtml + '</div>' +
          '</div>' +
        '</div>' +
      '</div>';

    document.body.classList.add('report-open');
  }

  function mdEscape(value) {
    return String(value === null || value === undefined ? '' : value).replace(/\|/g, '\\|').replace(/\r?\n/g, ' ');
  }

  function buildReportMarkdown() {
    var now = Date.now();
    var online = 0;
    var offline = 0;
    var alertLines = [];
    var botLines = state.bots.map(function (bot) {
      if (bot.status === 'online') online++;
      else if (bot.status === 'offline') offline++;
      var alerts = botAlerts(bot);
      alerts.forEach(function (a) { alertLines.push(bot.name + ': ' + a.label); });
      var latency = typeof bot.latency === 'number' ? bot.latency + ' ms' : '—';
      var uptime = bot.status === 'online' && bot.onlineSince ? formatDuration(Date.now() - bot.onlineSince) : '—';
      var lastBeat = bot.lastCheck ? formatClock(bot.lastCheck) + ' (' + timeAgo(bot.lastCheck) + ')' : '—';
      var alertText = alerts.length ? alerts.map(function (a) { return a.label; }).join('; ') : 'None';
      return '| ' + mdEscape(bot.name) + (isSnoozed(bot) ? ' (snoozed)' : '') + ' | ' + (bot.owner ? mdEscape(bot.owner) : '—') + ' | ' + bot.status +
        ' | ' + latency + ' | ' + uptime + ' | ' + lastBeat + ' | ' + mdEscape(alertText) + ' |';
    });
    if (!botLines.length) {
      botLines.push('| _No bots configured_ | | | | | | |');
    }
    var incidentLines = state.incidents.slice(0, 20).map(function (inc) {
      var ongoing = inc.endedAt === null;
      var duration = ongoing
        ? formatDuration(now - inc.startedAt)
        : formatDuration(inc.endedAt - inc.startedAt);
      var meta = ongoing
        ? 'ongoing for ' + duration + ', started ' + formatClock(inc.startedAt)
        : 'resolved, ' + formatClock(inc.startedAt) + ' – ' + formatClock(inc.endedAt) + ', ' + duration;
      var note = inc.resolution ? ' — resolution: ' + inc.resolution : (inc.note ? ' — note: ' + inc.note : '');
      return '- **' + mdEscape(inc.botName) + '** ' + (ongoing ? 'is down' : 'recovered') +
        ' (' + incidentSeverity(inc) + '): ' + meta + mdEscape(note);
    });

    var out = [];
    out.push('# Fleet status report');
    out.push('');
    out.push('_Generated ' + new Date(now).toISOString() + '_');
    out.push('');
    out.push('**' + online + ' online · ' + offline + ' offline · ' + alertLines.length + ' open ' +
      (alertLines.length === 1 ? 'alert' : 'alerts') + ' · ' +
      state.incidents.filter(function (i) { return i.endedAt === null; }).length + ' open ' +
      (state.incidents.filter(function (i) { return i.endedAt === null; }).length === 1 ? 'incident' : 'incidents') + '**');
    out.push('');
    out.push('## Bots');
    out.push('');
    out.push('| Bot | Owner | Status | Latency | Uptime | Last heartbeat | Open alerts |');
    out.push('| --- | --- | --- | --- | --- | --- | --- |');
    out = out.concat(botLines);
    out.push('');
    out.push('## Open alerts');
    out.push('');
    if (alertLines.length) {
      alertLines.forEach(function (line) { out.push('- ' + mdEscape(line)); });
    } else {
      out.push('- None');
    }
    out.push('');
    out.push('## Recent incidents');
    out.push('');
    if (incidentLines.length) {
      out = out.concat(incidentLines);
    } else {
      out.push('- None');
    }
    out.push('');
    return out.join('\n');
  }

  function exportReportMarkdown() {
    var md = buildReportMarkdown();
    try {
      var blob = new Blob([md], { type: 'text/markdown;charset=utf-8' });
      var url = URL.createObjectURL(blob);
      var d = new Date();
      var stamp = d.getFullYear() + '-' +
        String(d.getMonth() + 1).padStart(2, '0') + '-' +
        String(d.getDate()).padStart(2, '0');
      var a = document.createElement('a');
      a.href = url;
      a.download = 'fleet-status-report-' + stamp + '.md';
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      setTimeout(function () { URL.revokeObjectURL(url); }, 1000);
    } catch (e) {
      alert('Could not export the Markdown report.');
    }
  }

  function initReport() {
    els.btnReport.addEventListener('click', openReport);
    els.reportRoot.addEventListener('click', function (e) {
      var target = e.target.closest('[data-action]');
      if (!target) return;
      var action = target.getAttribute('data-action');
      if (action === 'close-report') {
        closeReport();
      } else if (action === 'print-report') {
        window.print();
      } else if (action === 'export-report-md') {
        exportReportMarkdown();
      }
    });
  }

  function csvEscape(value) {
    var text = String(value === null || value === undefined ? '' : value);
    if (/[",\r\n]/.test(text)) {
      return '"' + text.replace(/"/g, '""') + '"';
    }
    return text;
  }

  function exportIncidentsCsv() {
    var incidents = state.incidents.filter(function (inc) {
      return incidentSeverityFilter === 'all' || incidentSeverity(inc) === incidentSeverityFilter;
    });
    if (!incidents.length) {
      alert('No incidents to export.');
      return;
    }
    var now = Date.now();
    var rows = [['Severity', 'Bot', 'Start', 'End', 'Duration', 'Note', 'Resolution']];
    incidents.forEach(function (inc) {
      var ongoing = inc.endedAt === null;
      var duration = ongoing
        ? formatDuration(now - inc.startedAt)
        : formatDuration(inc.endedAt - inc.startedAt);
      rows.push([
        incidentSeverity(inc),
        inc.botName || '',
        new Date(inc.startedAt).toISOString(),
        ongoing ? '' : new Date(inc.endedAt).toISOString(),
        duration,
        inc.note || '',
        inc.resolution || ''
      ]);
    });
    var csv = '\uFEFF' + rows.map(function (row) {
      return row.map(csvEscape).join(',');
    }).join('\r\n') + '\r\n';
    try {
      var blob = new Blob([csv], { type: 'text/csv;charset=utf-8' });
      var url = URL.createObjectURL(blob);
      var d = new Date();
      var stamp = d.getFullYear() + '-' +
        String(d.getMonth() + 1).padStart(2, '0') + '-' +
        String(d.getDate()).padStart(2, '0');
      var suffix = incidentSeverityFilter === 'all' ? '' : '-' + incidentSeverityFilter;
      var a = document.createElement('a');
      a.href = url;
      a.download = 'incidents' + suffix + '-' + stamp + '.csv';
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      setTimeout(function () { URL.revokeObjectURL(url); }, 1000);
    } catch (e) {
      alert('Could not export incidents.');
    }
  }

  function exportIncidentBundle() {
    var incidents = state.incidents.filter(function (inc) {
      return incidentSeverityFilter === 'all' || incidentSeverity(inc) === incidentSeverityFilter;
    });
    if (!incidents.length) {
      alert('No incidents to bundle.');
      return;
    }
    var botIds = {};
    incidents.forEach(function (inc) {
      if (inc.botId) botIds[inc.botId] = true;
    });
    var botNames = {};
    incidents.forEach(function (inc) {
      if (inc.botName) botNames[inc.botName] = true;
    });
    var inRange = function (time) {
      for (var i = 0; i < incidents.length; i++) {
        var inc = incidents[i];
        var end = inc.endedAt === null ? Infinity : inc.endedAt;
        if (time >= inc.startedAt - 60000 && time <= end + 60000) return true;
      }
      return false;
    };
    var relatedEvents = state.events.filter(function (ev) {
      if (!inRange(ev.time)) return false;
      return botIds[ev.botId] || (!ev.botId && botNames[ev.botName]);
    });
    var relatedBots = state.bots.filter(function (bot) {
      return botIds[bot.id];
    }).map(function (bot) {
      var config = serializeBot(bot);
      delete config.token;
      return config;
    });
    var bundle = {
      format: 'bot-diagnostics-incident-bundle',
      version: 1,
      generatedAt: new Date().toISOString(),
      severityFilter: incidentSeverityFilter,
      incidents: incidents.map(function (inc) {
        var ongoing = inc.endedAt === null;
        return {
          id: inc.id,
          botId: inc.botId || null,
          botName: inc.botName || '',
          severity: incidentSeverity(inc),
          startedAt: inc.startedAt,
          startedAtIso: new Date(inc.startedAt).toISOString(),
          endedAt: ongoing ? null : inc.endedAt,
          endedAtIso: ongoing ? null : new Date(inc.endedAt).toISOString(),
          ongoing: ongoing,
          durationMs: ongoing ? Date.now() - inc.startedAt : inc.endedAt - inc.startedAt,
          duration: formatDuration(ongoing ? Date.now() - inc.startedAt : inc.endedAt - inc.startedAt),
          note: inc.note || '',
          resolution: inc.resolution || ''
        };
      }),
      events: relatedEvents.map(function (ev) {
        return {
          botId: ev.botId || null,
          botName: ev.botName || '',
          status: ev.status,
          time: ev.time,
          timeIso: new Date(ev.time).toISOString()
        };
      }),
      bots: relatedBots
    };
    try {
      var blob = new Blob([JSON.stringify(bundle, null, 2)], { type: 'application/json;charset=utf-8' });
      var url = URL.createObjectURL(blob);
      var d = new Date();
      var stamp = d.getFullYear() + '-' +
        String(d.getMonth() + 1).padStart(2, '0') + '-' +
        String(d.getDate()).padStart(2, '0');
      var suffix = incidentSeverityFilter === 'all' ? '' : '-' + incidentSeverityFilter;
      var a = document.createElement('a');
      a.href = url;
      a.download = 'incident-bundle' + suffix + '-' + stamp + '.json';
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      setTimeout(function () { URL.revokeObjectURL(url); }, 1000);
    } catch (e) {
      alert('Could not download the incident bundle.');
    }
  }

  function initIncidentFilter() {
    if (els.incidentFilter) {
      els.incidentFilter.addEventListener('change', function () {
        incidentSeverityFilter = els.incidentFilter.value || 'all';
        renderIncidents();
      });
    }
    if (els.btnExportIncidents) {
      els.btnExportIncidents.addEventListener('click', exportIncidentsCsv);
    }
    if (els.btnExportBundle) {
      els.btnExportBundle.addEventListener('click', exportIncidentBundle);
    }
  }

  function showBulkFeedback(message) {
    if (!els.bulkFeedback) return;
    els.bulkFeedback.textContent = message;
    clearTimeout(bulkFeedbackTimer);
    bulkFeedbackTimer = setTimeout(function () {
      if (els.bulkFeedback) els.bulkFeedback.textContent = '';
    }, 5000);
  }

  function openBulkThresholdsModal() {
    var selected = state.bots.filter(function (bot) { return selectedBots[bot.id]; });
    if (!selected.length) return;
    els.modalRoot.innerHTML =
      '<div class="modal-backdrop" data-action="close-modal">' +
        '<form class="modal" id="bulk-thresholds-form">' +
          '<h3>Bulk thresholds</h3>' +
          '<p class="hint">' + selected.length + ' selected ' + (selected.length === 1 ? 'bot' : 'bots') +
            '. Leave a field blank to keep its current value.</p>' +
          '<div class="field">' +
            '<label for="f-bulk-latency">Latency limit (ms)</label>' +
            '<input id="f-bulk-latency" name="bulkLatency" type="number" min="1" placeholder="Keep current">' +
          '</div>' +
          '<div class="field">' +
            '<label for="f-bulk-interval">Check interval (s)</label>' +
            '<input id="f-bulk-interval" name="bulkInterval" type="number" min="5" placeholder="Keep current">' +
          '</div>' +
          '<div class="field">' +
            '<label for="f-bulk-missed">Missed heartbeats</label>' +
            '<input id="f-bulk-missed" name="bulkMissed" type="number" min="1" placeholder="Keep current">' +
          '</div>' +
          '<div class="modal-actions">' +
            '<button type="button" class="secondary" data-action="close-modal">Cancel</button>' +
            '<button type="submit" class="primary">Apply</button>' +
          '</div>' +
        '</form>' +
      '</div>';
    var form = document.getElementById('bulk-thresholds-form');
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var latEl = document.getElementById('f-bulk-latency');
      var intEl = document.getElementById('f-bulk-interval');
      var misEl = document.getElementById('f-bulk-missed');
      var latRaw = latEl ? latEl.value.trim() : '';
      var intRaw = intEl ? intEl.value.trim() : '';
      var misRaw = misEl ? misEl.value.trim() : '';
      var changes = [];
      var latVal = null;
      var intVal = null;
      var misVal = null;
      if (latRaw !== '') {
        latVal = parseInt(latRaw, 10);
        if (!(latVal >= 1)) {
          alert('Latency limit must be at least 1 ms.');
          return;
        }
        changes.push('latency limit');
      }
      if (intRaw !== '') {
        intVal = parseInt(intRaw, 10);
        if (!(intVal >= 5)) {
          alert('Check interval must be at least 5 seconds.');
          return;
        }
        changes.push('check interval');
      }
      if (misRaw !== '') {
        misVal = parseInt(misRaw, 10);
        if (!(misVal >= 1)) {
          alert('Missed heartbeats must be at least 1.');
          return;
        }
        changes.push('missed heartbeats');
      }
      if (!changes.length) {
        closeModal();
        return;
      }
      selected.forEach(function (bot) {
        if (latVal !== null) bot.latencyThresholdMs = latVal;
        if (intVal !== null) bot.intervalSec = intVal;
        if (misVal !== null) bot.missedHeartbeats = misVal;
      });
      saveState();
      closeModal();
      render();
      showBulkFeedback('Updated ' + selected.length + (selected.length === 1 ? ' bot' : ' bots') + ' (' + changes.join(', ') + ').');
    });
    var firstInput = document.getElementById('f-bulk-latency');
    if (firstInput) firstInput.focus();
  }

  function initBulkActions() {
    if (!els.bulkSelectAll) return;
    els.bulkSelectAll.addEventListener('change', function () {
      if (els.bulkSelectAll.checked) {
        state.bots.forEach(function (bot) {
          if (!tagFilter || botHasTag(bot, tagFilter)) selectedBots[bot.id] = true;
        });
      } else {
        if (tagFilter) {
          state.bots.forEach(function (bot) {
            if (botHasTag(bot, tagFilter)) delete selectedBots[bot.id];
          });
        } else {
          selectedBots = {};
        }
      }
      renderBots();
      renderBulkBar();
    });
    els.botList.addEventListener('change', function (e) {
      var input = e.target && e.target.closest ? e.target.closest('input[data-select-bot]') : null;
      if (!input) return;
      var id = input.getAttribute('data-id');
      if (input.checked) selectedBots[id] = true;
      else delete selectedBots[id];
      renderBulkBar();
    });
    els.bulkCheck.addEventListener('click', function () {
      state.bots.forEach(function (bot) {
        if (selectedBots[bot.id]) checkBot(bot);
      });
    });
    els.bulkMute.addEventListener('click', function () {
      state.bots.forEach(function (bot) {
        if (selectedBots[bot.id]) bot.muted = true;
      });
      saveState();
      render();
    });
    els.bulkUnmute.addEventListener('click', function () {
      state.bots.forEach(function (bot) {
        if (selectedBots[bot.id]) bot.muted = false;
      });
      saveState();
      render();
    });
    if (els.bulkEnv) {
      els.bulkEnv.addEventListener('click', function () {
        var selected = state.bots.filter(function (bot) { return selectedBots[bot.id]; });
        if (!selected.length) return;
        var value = prompt(
          'Environment for ' + selected.length + ' selected ' + (selected.length === 1 ? 'bot' : 'bots') +
          ' (leave blank to clear):',
          ''
        );
        if (value === null) return;
        var env = String(value).trim();
        selected.forEach(function (bot) {
          bot.environment = env;
        });
        saveState();
        render();
        showBulkFeedback('Updated ' + selected.length + (selected.length === 1 ? ' bot' : ' bots') +
          (env ? ' to ' + env : ' — environment cleared') + '.');
      });
    }
    if (els.bulkThresholds) {
      els.bulkThresholds.addEventListener('click', openBulkThresholdsModal);
    }
    if (els.bulkBudget) {
      els.bulkBudget.addEventListener('click', function () {
        var selected = state.bots.filter(function (bot) { return selectedBots[bot.id]; });
        if (!selected.length) return;
        var value = prompt(
          'Command response budget in ms for ' + selected.length + ' selected ' + (selected.length === 1 ? 'bot' : 'bots') +
          ' (0 turns it off):',
          String(selected[0].responseBudgetMs || 0)
        );
        if (value === null) return;
        var ms = parseInt(String(value).trim(), 10);
        if (isNaN(ms) || ms < 0) {
          showBulkFeedback('Enter a whole number of milliseconds (0 or more).');
          return;
        }
        selected.forEach(function (bot) {
          bot.responseBudgetMs = ms;
        });
        saveState();
        render();
        showBulkFeedback('Updated ' + selected.length + (selected.length === 1 ? ' bot' : ' bots') +
          (ms > 0 ? ' — budget set to ' + ms + ' ms' : ' — budget turned off') + '.');
      });
    }
  }

  /* Alert history log */
  var alertLogView = { open: false, filter: 'all' };

  function alertTypeLabel(type) {
    if (type === 'down') return 'Down';
    if (type === 'recover') return 'Recovered';
    if (type === 'latency') return 'Latency';
    if (type === 'logerror') return 'Error log';
    if (type === 'missed') return 'Missed heartbeat';
    return 'Alert';
  }

  function alertIconSvg(type) {
    if (type === 'recover') {
      return '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 6 9 17l-5-5"/></svg>';
    }
    if (type === 'latency') {
      return '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M13 2 4 14h6l-1 8 9-12h-6z"/></svg>';
    }
    if (type === 'logerror') {
      return '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3 2 20h20L12 3z"/><path d="M12 10v4M12 17h.01"/></svg>';
    }
    return '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><path d="M12 8v4M12 16h.01"/></svg>';
  }

  function openAlertLog() {
    alertLogView.open = true;
    renderAlertLog();
  }

  function closeAlertLog() {
    alertLogView.open = false;
    if (els.alertLogRoot) els.alertLogRoot.innerHTML = '';
    document.body.classList.remove('alertlog-open');
  }

  function renderAlertLog() {
    if (!alertLogView.open) return;
    var filters = [
      { value: 'all', label: 'All' },
      { value: 'down', label: 'Down' },
      { value: 'recover', label: 'Recovered' },
      { value: 'latency', label: 'Latency' },
      { value: 'logerror', label: 'Error log' }
    ];
    var entries = state.alertHistory.filter(function (entry) {
      return alertLogView.filter === 'all' || entry.type === alertLogView.filter;
    });
    var chips = filters.map(function (f) {
      return '<button type="button" class="alert-chip' + (alertLogView.filter === f.value ? ' active' : '') +
        '" data-action="alert-log-filter" data-filter="' + f.value + '">' + f.label + '</button>';
    }).join('');

    var listHtml;
    if (!entries.length) {
      listHtml = '<div class="empty">' +
        (state.alertHistory.length
          ? 'No alerts of this type.'
          : 'No alerts yet. Notifications will appear here when they fire.') +
      '</div>';
    } else {
      listHtml = '<div class="alert-log-list">' + entries.map(function (entry) {
        return (
          '<div class="alert-entry ' + esc(entry.type) + '">' +
            '<span class="alert-icon ' + esc(entry.type) + '">' + alertIconSvg(entry.type) + '</span>' +
            '<div class="alert-entry-body">' +
              '<div class="alert-entry-title">' + esc(entry.title) + '</div>' +
              '<div class="alert-entry-meta">' +
                esc(alertTypeLabel(entry.type)) +
                (entry.botName ? ' · ' + esc(entry.botName) : '') +
                ' · ' + formatClock(entry.time) +
              '</div>' +
              '<div class="alert-entry-message">' + esc(entry.message || '') + '</div>' +
            '</div>' +
          '</div>'
        );
      }).join('') + '</div>';
    }

    els.alertLogRoot.innerHTML =
      '<div class="alert-log-screen">' +
        '<header class="alert-log-header">' +
          '<button class="detail-back" data-action="close-alert-log" aria-label="Back">' +
            '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M15 18 9 12l6-6"/></svg>' +
          '</button>' +
          '<div class="alert-log-title">Alert log</div>' +
        '</header>' +
        '<div class="alert-log-body">' +
          '<div class="alert-filter-chips">' + chips + '</div>' +
          listHtml +
        '</div>' +
      '</div>';

    document.body.classList.add('alertlog-open');
  }

  /* Alert delivery log */
  var deliveryLogView = { open: false, bot: 'all', channel: 'all', result: 'all' };

  function deliveryLogEntries() {
    var log = Array.isArray(state.deliveryLog) ? state.deliveryLog : [];
    return log.filter(function (entry) {
      if (deliveryLogView.bot !== 'all' && entry.botName !== deliveryLogView.bot) return false;
      if (deliveryLogView.channel !== 'all' && entry.channel !== deliveryLogView.channel) return false;
      if (deliveryLogView.result === 'ok' && entry.ok === false) return false;
      if (deliveryLogView.result === 'fail' && entry.ok !== false) return false;
      return true;
    });
  }

  function deliveryLogBotNames() {
    var names = [];
    (state.deliveryLog || []).forEach(function (entry) {
      if (entry.botName && names.indexOf(entry.botName) === -1) names.push(entry.botName);
    });
    names.sort(function (a, b) { return a.localeCompare(b, undefined, { sensitivity: 'base' }); });
    return names;
  }

  function deliveryFailureCounts(log) {
    var counts = {};
    var channels = ['toast', 'system', 'webhook'];
    channels.forEach(function (channel) {
      counts[channel] = { ok: 0, fail: 0 };
    });
    (log || []).forEach(function (entry) {
      var bucket = counts[entry.channel];
      if (!bucket) bucket = counts[entry.channel] = { ok: 0, fail: 0 };
      if (entry.ok === false) bucket.fail++;
      else bucket.ok++;
    });
    return counts;
  }

  function deliveryEntryHtml(entry) {
    return (
      '<div class="delivery-entry' + (entry.ok === false ? ' fail' : ' ok') + '">' +
        '<span class="delivery-channel delivery-channel-' + esc(entry.channel) + '">' + esc(channelLabel(entry.channel)) + '</span>' +
        '<div class="delivery-entry-body">' +
          '<div class="delivery-entry-title">' + esc(entry.title || '(no title)') + '</div>' +
          '<div class="delivery-entry-meta">' +
            (entry.botName ? esc(entry.botName) + ' · ' : '') +
            esc(alertTypeLabel(entry.type)) +
            ' · ' + esc(formatClock(entry.time)) +
          '</div>' +
          (entry.destination ? '<div class="delivery-entry-dest">To: ' + esc(entry.destination) + '</div>' : '') +
          (entry.message ? '<div class="delivery-entry-message">' + esc(entry.message) + '</div>' : '') +
          '<div class="delivery-entry-result ' + (entry.ok === false ? 'fail' : 'ok') + '">' +
            (entry.ok === false ? 'Failed' : 'Delivered') + (entry.detail ? ' — ' + esc(entry.detail) : '') +
          '</div>' +
        '</div>' +
      '</div>'
    );
  }

  function renderDeliveryLogPanel() {
    if (!els.deliveryLogSummary || !els.deliveryLogRecent) return;
    var log = Array.isArray(state.deliveryLog) ? state.deliveryLog : [];
    var counts = deliveryFailureCounts(log);
    var parts = ['toast', 'system', 'webhook'].map(function (channel) {
      var c = counts[channel];
      return '<span class="delivery-count' + (c.fail ? ' has-fail' : '') + '">' +
        esc(channelLabel(channel)) + ': ' + c.ok + ' ok' +
        (c.fail ? ', ' + c.fail + ' failed' : '') +
      '</span>';
    });
    els.deliveryLogSummary.innerHTML = log.length
      ? parts.join('') + '<span class="delivery-last">Last ' + timeAgo(log[0].time) + '</span>'
      : '<span class="delivery-count">No deliveries yet.</span>';
    els.deliveryLogRecent.innerHTML = log.slice(0, 5).map(deliveryEntryHtml).join('');
  }

  function renderDeliveryLog() {
    renderDeliveryLogPanel();
    if (!deliveryLogView.open) return;
    var all = Array.isArray(state.deliveryLog) ? state.deliveryLog : [];
    var entries = deliveryLogEntries();
    var counts = deliveryFailureCounts(all);
    var botNames = deliveryLogBotNames();

    var botOptions = '<option value="all">All bots</option>' + botNames.map(function (name) {
      return '<option value="' + esc(name) + '"' + (deliveryLogView.bot === name ? ' selected' : '') + '>' + esc(name) + '</option>';
    }).join('');
    var channelOptions = ['all', 'toast', 'system', 'webhook'].map(function (channel) {
      return '<option value="' + channel + '"' + (deliveryLogView.channel === channel ? ' selected' : '') + '>' +
        (channel === 'all' ? 'All channels' : channelLabel(channel)) + '</option>';
    }).join('');
    var resultOptions = [
      { value: 'all', label: 'Any result' },
      { value: 'ok', label: 'Delivered only' },
      { value: 'fail', label: 'Failed only' }
    ].map(function (opt) {
      return '<option value="' + opt.value + '"' + (deliveryLogView.result === opt.value ? ' selected' : '') + '>' + opt.label + '</option>';
    }).join('');

    var summaryChips = ['toast', 'system', 'webhook'].map(function (channel) {
      var c = counts[channel] || { ok: 0, fail: 0 };
      return '<span class="delivery-count' + (c.fail ? ' has-fail' : '') + '">' +
        esc(channelLabel(channel)) + ' ' + c.ok + ' ok' + (c.fail ? ' / ' + c.fail + ' failed' : '') +
      '</span>';
    }).join('');

    var listHtml = entries.length
      ? '<div class="delivery-log-list">' + entries.map(deliveryEntryHtml).join('') + '</div>'
      : '<div class="empty">' + (all.length
          ? 'No deliveries match these filters.'
          : 'No alert deliveries recorded yet. Deliveries appear here when an alert fires or a webhook is sent.') + '</div>';

    els.deliveryLogRoot.innerHTML =
      '<div class="alert-log-screen delivery-log-screen">' +
        '<header class="alert-log-header">' +
          '<button class="detail-back" data-action="close-delivery-log" aria-label="Back">' +
            '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M15 18 9 12l6-6"/></svg>' +
          '</button>' +
          '<div class="alert-log-title">Alert delivery log</div>' +
          '<button class="ghost" data-action="clear-delivery-log" type="button">Clear</button>' +
        '</header>' +
        '<div class="alert-log-body">' +
          '<div class="delivery-counts">' + summaryChips + '</div>' +
          '<div class="delivery-filters">' +
            '<select id="delivery-filter-bot" aria-label="Filter by bot">' + botOptions + '</select>' +
            '<select id="delivery-filter-channel" aria-label="Filter by channel">' + channelOptions + '</select>' +
            '<select id="delivery-filter-result" aria-label="Filter by result">' + resultOptions + '</select>' +
          '</div>' +
          '<div class="delivery-filtered-count">' + entries.length + ' of ' + all.length + ' deliveries</div>' +
          listHtml +
        '</div>' +
      '</div>';
    document.body.classList.add('deliverylog-open');
  }

  function openDeliveryLog() {
    deliveryLogView.open = true;
    renderDeliveryLog();
  }

  function closeDeliveryLog() {
    deliveryLogView.open = false;
    if (els.deliveryLogRoot) els.deliveryLogRoot.innerHTML = '';
    document.body.classList.remove('deliverylog-open');
  }

  function initDeliveryLog() {
    if (els.btnDeliveryLog) els.btnDeliveryLog.addEventListener('click', openDeliveryLog);
    renderDeliveryLogPanel();
    if (!els.deliveryLogRoot) return;
    els.deliveryLogRoot.addEventListener('click', function (e) {
      var target = e.target.closest('[data-action]');
      if (!target) return;
      var action = target.getAttribute('data-action');
      if (action === 'close-delivery-log') {
        closeDeliveryLog();
      } else if (action === 'clear-delivery-log') {
        state.deliveryLog = [];
        saveState();
        renderDeliveryLog();
      }
    });
    els.deliveryLogRoot.addEventListener('change', function (e) {
      var id = e.target && e.target.id;
      if (id === 'delivery-filter-bot') deliveryLogView.bot = e.target.value || 'all';
      else if (id === 'delivery-filter-channel') deliveryLogView.channel = e.target.value || 'all';
      else if (id === 'delivery-filter-result') deliveryLogView.result = e.target.value || 'all';
      else return;
      renderDeliveryLog();
    });
  }

  function initAlertLog() {
    if (els.btnAlerts) els.btnAlerts.addEventListener('click', openAlertLog);
    if (els.alertLogRoot) {
      els.alertLogRoot.addEventListener('click', function (e) {
        var target = e.target.closest('[data-action]');
        if (!target) return;
        var action = target.getAttribute('data-action');
        if (action === 'close-alert-log') {
          closeAlertLog();
        } else if (action === 'alert-log-filter') {
          alertLogView.filter = target.getAttribute('data-filter') || 'all';
          renderAlertLog();
        }
      });
    }
  }

  /* Full-screen status wall */
  var wallView = { open: false };

  function openWall() {
    wallView.open = true;
    renderWall();
  }

  function closeWall() {
    wallView.open = false;
    if (els.wallRoot) els.wallRoot.innerHTML = '';
    document.body.classList.remove('wall-open');
  }

  function renderWall() {
    if (!wallView.open) return;
    var tiles;
    if (!state.bots.length) {
      tiles = '<div class="wall-empty">No bots configured.</div>';
    } else {
      tiles = state.bots.map(function (bot) {
        var alerts = botAlerts(bot);
        var flagged = alerts.length > 0;
        var latency = typeof bot.latency === 'number' ? bot.latency + ' ms' : '—';
        var flagHtml = flagged
          ? '<span class="wall-flag">Alert: ' + esc(alerts[0].label) + '</span>'
          : '';
        var metaParts = [];
        if (bot.environment) metaParts.push(esc(bot.environment));
        metaParts.push('Heartbeat ' + timeAgo(bot.lastCheck));
        return (
          '<div class="wall-tile ' + bot.status + (flagged ? ' flagged' : '') + '">' +
            '<div class="wall-tile-head">' +
              '<span class="wall-dot ' + bot.status + '"></span>' +
              '<span class="wall-name">' + esc(bot.name) + '</span>' +
            '</div>' +
            '<div class="wall-status">' + esc(bot.status) + '</div>' +
            '<div class="wall-latency">' + latency + '</div>' +
            flagHtml +
            '<div class="wall-meta">' + metaParts.join(' · ') + '</div>' +
          '</div>'
        );
      }).join('');
    }
    els.wallRoot.innerHTML =
      '<div class="wall-screen">' +
        '<header class="wall-bar">' +
          '<div class="wall-title">Fleet status wall</div>' +
          '<button class="wall-exit" type="button" data-action="close-wall">Exit</button>' +
        '</header>' +
        '<div class="wall-grid">' + tiles + '</div>' +
      '</div>';
    document.body.classList.add('wall-open');
  }

  function initWall() {
    if (els.btnWall) els.btnWall.addEventListener('click', openWall);
    if (els.wallRoot) {
      els.wallRoot.addEventListener('click', function (e) {
        var target = e.target.closest('[data-action]');
        if (!target) return;
        if (target.getAttribute('data-action') === 'close-wall') closeWall();
      });
    }
  }

  /* Public status page share screen */
  var shareView = { open: false, selected: {}, feedback: '' };

  function decodeShareSnapshot(token) {
    try {
      var b64 = String(token || '').replace(/-/g, '+').replace(/_/g, '/');
      while (b64.length % 4) b64 += '=';
      var json = decodeURIComponent(escape(atob(b64)));
      var data = JSON.parse(json);
      if (!data || !Array.isArray(data.bots)) return null;
      return data.bots.filter(function (b) {
        return b && typeof b.name === 'string';
      }).map(function (b) {
        return {
          name: b.name,
          status: b.status === 'online' || b.status === 'offline' ? b.status : 'unknown',
          latency: typeof b.latency === 'number' ? b.latency : null,
          uptime: typeof b.uptime === 'number' ? b.uptime : null
        };
      });
    } catch (e) {
      return null;
    }
  }

  function renderSharedPage() {
    var match = /(?:^|[#&])status=([^&]+)/.exec(window.location.hash || '');
    if (!match) return false;
    var bots = decodeShareSnapshot(match[1]);
    if (!bots) return false;
    var host = document.getElementById('share-root') || document.body;
    document.body.classList.add('shared-page-open');
    var rows = bots.map(function (b) {
      var statusLabel = b.status === 'online' ? 'Operational' : (b.status === 'offline' ? 'Down' : 'Unknown');
      return '<tr class="shared-row ' + b.status + '">' +
        '<td>' + esc(b.name) + '</td>' +
        '<td><span class="shared-status ' + b.status + '">' + esc(statusLabel) + '</span></td>' +
        '<td>' + (typeof b.latency === 'number' ? b.latency + ' ms' : '—') + '</td>' +
        '<td>' + (typeof b.uptime === 'number' ? b.uptime + '%' : '—') + '</td>' +
      '</tr>';
    }).join('');
    host.innerHTML =
      '<div class="shared-page">' +
        '<div class="shared-page-head">Service status</div>' +
        '<table class="share-page-table shared-page-table-public">' +
          '<thead><tr><th>Bot</th><th>Status</th><th>Latency</th><th>Uptime</th></tr></thead>' +
          '<tbody>' + rows + '</tbody>' +
        '</table>' +
        '<div class="shared-page-foot">Read-only snapshot · updated ' + esc(new Date().toLocaleString()) + '</div>' +
      '</div>';
    return true;
  }

  function shareSelectedIds() {
    Object.keys(shareView.selected).forEach(function (id) {
      if (!shareView.selected[id] || !findBot(id)) delete shareView.selected[id];
    });
    return Object.keys(shareView.selected);
  }

  function shareSnapshotBots() {
    return shareSelectedIds().map(function (id) {
      var bot = findBot(id);
      if (!bot) return null;
      var results = Array.isArray(bot.checkResults) ? bot.checkResults.slice(-20) : [];
      var passed = results.filter(function (r) { return r.ok; }).length;
      return {
        name: bot.name,
        status: bot.status,
        latency: typeof bot.latency === 'number' ? bot.latency : null,
        uptime: results.length ? Math.round((passed / results.length) * 100) : null
      };
    }).filter(Boolean);
  }

  function encodeShareSnapshot(bots) {
    try {
      var json = JSON.stringify({ v: 1, t: Date.now(), bots: bots });
      var bytes = unescape(encodeURIComponent(json));
      return btoa(bytes).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
    } catch (e) {
      return '';
    }
  }

  function buildShareLink() {
    var token = encodeShareSnapshot(shareSnapshotBots());
    if (!token) return '';
    return window.location.origin + window.location.pathname + '#status=' + token;
  }

  function sharePageHtml(bots) {
    var rows = bots.map(function (b) {
      var statusLabel = b.status === 'online' ? 'Operational' : (b.status === 'offline' ? 'Down' : 'Unknown');
      return '<tr>' +
        '<td>' + esc(b.name) + '</td>' +
        '<td>' + esc(statusLabel) + '</td>' +
        '<td>' + (typeof b.latency === 'number' ? b.latency + ' ms' : '—') + '</td>' +
        '<td>' + (typeof b.uptime === 'number' ? b.uptime + '%' : '—') + '</td>' +
      '</tr>';
    }).join('');
    if (!bots.length) {
      rows = '<tr><td colspan="4">No bots selected.</td></tr>';
    }
    return '<div class="share-page">' +
      '<div class="share-page-head">Service status</div>' +
      '<table class="share-page-table">' +
        '<thead><tr><th>Bot</th><th>Status</th><th>Latency</th><th>Uptime</th></tr></thead>' +
        '<tbody>' + rows + '</tbody>' +
      '</table>' +
      '<div class="share-page-foot">Updated ' + esc(new Date().toLocaleString()) + '</div>' +
    '</div>';
  }

  function renderShareScreen() {
    if (!shareView.open) return;
    var ids = shareSelectedIds();
    var link = buildShareLink();
    var bots = shareSnapshotBots();
    var list = state.bots.map(function (bot) {
      var checked = !!shareView.selected[bot.id];
      return '<label class="share-bot-row">' +
        '<input type="checkbox" data-share-bot="' + esc(bot.id) + '"' + (checked ? ' checked' : '') + '>' +
        '<span class="dot ' + bot.status + '" style="box-shadow:none"></span>' +
        '<span class="share-bot-name">' + esc(bot.name) + '</span>' +
        '<span class="share-bot-status">' + esc(bot.status) + '</span>' +
      '</label>';
    }).join('');
    if (!state.bots.length) {
      list = '<div class="empty">No bots configured.</div>';
    }
    els.shareRoot.innerHTML =
      '<div class="share-screen">' +
        '<header class="report-header">' +
          '<button class="detail-back" data-action="close-share" aria-label="Back">' +
            '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M15 18 9 12l6-6"/></svg>' +
          '</button>' +
          '<div class="report-header-title">Share status page</div>' +
        '</header>' +
        '<div class="report-body">' +
          '<p class="hint">Choose the bots to include. The link contains a read-only snapshot of their status, latency and uptime.</p>' +
          '<div class="share-fields">' +
            '<label class="share-link-label" for="share-link-input">Share link</label>' +
            '<div class="share-link-row">' +
              '<input id="share-link-input" class="share-link-input" type="text" readonly value="' + esc(link) + '" placeholder="Select at least one bot">' +
              '<button class="primary" id="share-copy" type="button"' + (ids.length ? '' : ' disabled') + '>Copy link</button>' +
            '</div>' +
            '<div class="share-feedback" id="share-feedback" role="status">' + esc(shareView.feedback) + '</div>' +
          '</div>' +
          '<div class="report-section-title">Bots to include (' + ids.length + ')</div>' +
          '<div class="share-bot-list">' + list + '</div>' +
          '<div class="report-section-title">Preview</div>' +
          '<div class="share-preview">' + sharePageHtml(bots) + '</div>' +
        '</div>' +
      '</div>';
    document.body.classList.add('share-open');
  }

  function openShareScreen() {
    shareView.open = true;
    shareView.feedback = '';
    renderShareScreen();
  }

  function closeShareScreen() {
    shareView.open = false;
    shareView.feedback = '';
    if (els.shareRoot) els.shareRoot.innerHTML = '';
    document.body.classList.remove('share-open');
  }

  function initShareScreen() {
    if (els.btnShare) els.btnShare.addEventListener('click', openShareScreen);
    if (!els.shareRoot) return;
    els.shareRoot.addEventListener('click', function (e) {
      var actionEl = e.target.closest('[data-action]');
      if (actionEl && actionEl.getAttribute('data-action') === 'close-share') {
        closeShareScreen();
        return;
      }
      if (e.target.closest('#share-copy')) {
        var input = document.getElementById('share-link-input');
        var link = input ? input.value : '';
        if (!link) return;
        var ok = function () {
          shareView.feedback = 'Link copied.';
          var fb = document.getElementById('share-feedback');
          if (fb) fb.textContent = shareView.feedback;
        };
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(link).then(ok).catch(function () {
            if (fallbackCopyRaw(link)) ok();
          });
        } else if (fallbackCopyRaw(link)) {
          ok();
        }
      }
    });
    els.shareRoot.addEventListener('change', function (e) {
      var box = e.target && e.target.closest ? e.target.closest('input[data-share-bot]') : null;
      if (!box) return;
      var id = box.getAttribute('data-share-bot');
      if (box.checked) shareView.selected[id] = true;
      else delete shareView.selected[id];
      shareView.feedback = '';
      renderShareScreen();
    });
  }

  function parseCsv(text) {
    var rows = [];
    var row = [];
    var field = '';
    var inQuotes = false;
    var s = String(text || '').replace(/^\uFEFF/, '');
    for (var i = 0; i < s.length; i++) {
      var ch = s[i];
      if (inQuotes) {
        if (ch === '"') {
          if (s[i + 1] === '"') {
            field += '"';
            i++;
          } else {
            inQuotes = false;
          }
        } else {
          field += ch;
        }
      } else if (ch === '"') {
        inQuotes = true;
      } else if (ch === ',') {
        row.push(field);
        field = '';
      } else if (ch === '\n' || ch === '\r') {
        if (ch === '\r' && s[i + 1] === '\n') i++;
        row.push(field);
        field = '';
        if (row.length > 1 || row[0] !== '') rows.push(row);
        row = [];
      } else {
        field += ch;
      }
    }
    if (field !== '' || row.length) {
      row.push(field);
      if (row.length > 1 || row[0] !== '') rows.push(row);
    }
    return rows;
  }

  function normalizeCsvHeader(value) {
    return String(value || '').toLowerCase().replace(/[^a-z0-9]/g, '');
  }

  function showCsvFeedback(message, kind) {
    if (!els.csvFeedback) return;
    els.csvFeedback.textContent = message;
    els.csvFeedback.className = 'backup-feedback' + (kind ? ' ' + kind : '');
  }

  function importBotsCsv(text) {
    var rows = parseCsv(text);
    if (!rows.length) {
      showCsvFeedback('Import failed: the CSV file is empty.', 'error');
      return;
    }
    var header = rows[0].map(normalizeCsvHeader);
    function findCol(names) {
      for (var i = 0; i < names.length; i++) {
        var idx = header.indexOf(names[i]);
        if (idx !== -1) return idx;
      }
      return -1;
    }
    var cols = {
      name: findCol(['name', 'botname', 'bot']),
      endpoint: findCol(['endpoint', 'url', 'baseurl', 'endpointurl']),
      environment: findCol(['environment', 'env']),
      interval: findCol(['interval', 'intervalsec', 'intervalseconds', 'checkinterval', 'checkevery', 'checkeverysec']),
      latency: findCol(['latency', 'latencylimit', 'latencylimitms', 'latencythreshold', 'latencythresholdms']),
      missed: findCol(['missed', 'missedbeats', 'missedheartbeats']),
      owner: findCol(['owner', 'contact'])
    };
    if (cols.name === -1) {
      showCsvFeedback('Import failed: the CSV needs a "name" column.', 'error');
      return;
    }
    function cell(row, idx) {
      if (idx === -1 || idx >= row.length) return '';
      return String(row[idx] === undefined || row[idx] === null ? '' : row[idx]).trim();
    }
    var imported = 0;
    var skipped = [];
    for (var r = 1; r < rows.length; r++) {
      var row = rows[r];
      var rowNumber = r + 1;
      var name = cell(row, cols.name);
      if (!name) {
        skipped.push('row ' + rowNumber + ' (missing name)');
        continue;
      }
      var endpoint = cell(row, cols.endpoint);
      if (endpoint && !/^(https?:\/\/|demo:\/\/)/i.test(endpoint)) {
        skipped.push('row ' + rowNumber + ' (invalid endpoint URL)');
        continue;
      }
      var interval = 30;
      var intervalRaw = cell(row, cols.interval);
      if (intervalRaw) {
        interval = parseInt(intervalRaw, 10);
        if (!(interval >= 5 && interval <= 86400)) {
          skipped.push('row ' + rowNumber + ' (invalid check interval)');
          continue;
        }
      }
      var latency = 300;
      var latencyRaw = cell(row, cols.latency);
      if (latencyRaw) {
        latency = parseInt(latencyRaw, 10);
        if (!(latency >= 1)) {
          skipped.push('row ' + rowNumber + ' (invalid latency limit)');
          continue;
        }
      }
      var missed = 2;
      var missedRaw = cell(row, cols.missed);
      if (missedRaw) {
        missed = parseInt(missedRaw, 10);
        if (!(missed >= 1)) {
          skipped.push('row ' + rowNumber + ' (invalid missed heartbeats)');
          continue;
        }
      }
      var environment = cell(row, cols.environment);
      state.bots.push({
        id: uid(),
        name: name,
        endpoint: endpoint || 'simulated://' + name.toLowerCase().replace(/\s+/g, '-'),
        checkPath: '',
        checkQuery: '',
        logsUrl: '',
        commandUrl: '',
        eventsUrl: '',
        environment: environment,
        owner: cell(row, cols.owner),
        alertWebhookUrl: '',
        token: '',
        simulated: !endpoint,
        reliability: 0.85,
        muted: false,
        errorLogAlerts: true,
        status: 'unknown',
        latency: null,
        httpStatus: null,
        error: null,
        lastCheck: null,
        lastOk: null,
        onlineSince: null,
        latencyHistory: [],
        checkResults: [],
        intervalSec: interval,
        latencyThresholdMs: latency,
        missedHeartbeats: missed,
        uptimeThreshold: 95,
        escalationMinutes: 0,
        responseBudgetMs: 0,
        checkMethod: 'GET',
        checkHeaders: '',
        expectedStatus: 200,
        retryCount: 2,
        maintenanceStart: '',
        maintenanceEnd: ''
      });
      imported++;
    }
    if (imported) saveState();
    render();
    var parts = [];
    parts.push('Imported ' + imported + (imported === 1 ? ' bot' : ' bots') + '.');
    if (skipped.length) {
      parts.push('Skipped ' + skipped.length + (skipped.length === 1 ? ' row' : ' rows') + ': ' + skipped.join(', ') + '.');
    }
    showCsvFeedback(parts.join(' '), imported ? 'ok' : 'error');
  }

  function exportBotsCsvFile() {
    if (!state.bots.length) {
      showCsvFeedback('No bots to export.', 'error');
      return;
    }
    var rows = [['name', 'endpoint', 'environment', 'owner', 'interval', 'latency', 'missed']];
    state.bots.forEach(function (bot) {
      rows.push([
        bot.name || '',
        bot.simulated ? '' : buildCheckUrl(bot),
        bot.environment || '',
        bot.owner || '',
        bot.intervalSec || 30,
        bot.latencyThresholdMs || 300,
        bot.missedHeartbeats || 2
      ]);
    });
    var csv = '\uFEFF' + rows.map(function (row) {
      return row.map(csvEscape).join(',');
    }).join('\r\n') + '\r\n';
    try {
      var blob = new Blob([csv], { type: 'text/csv;charset=utf-8' });
      var url = URL.createObjectURL(blob);
      var d = new Date();
      var stamp = d.getFullYear() + '-' +
        String(d.getMonth() + 1).padStart(2, '0') + '-' +
        String(d.getDate()).padStart(2, '0');
      var filename = 'bots-' + stamp + '.csv';
      var a = document.createElement('a');
      a.href = url;
      a.download = filename;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      setTimeout(function () { URL.revokeObjectURL(url); }, 1000);
      var count = state.bots.length;
      showCsvFeedback('Exported ' + count + (count === 1 ? ' bot' : ' bots') + ' to ' + filename + '.', 'ok');
    } catch (e) {
      showCsvFeedback('Could not export bots.', 'error');
    }
  }

  function handleCsvImportFile(file) {
    if (!file) return;
    var reader = new FileReader();
    reader.onload = function () {
      importBotsCsv(reader.result);
    };
    reader.onerror = function () {
      showCsvFeedback('Import failed: the file could not be read.', 'error');
    };
    reader.readAsText(file);
  }

  /* README status badge generator */
  var badgeView = { botId: null, markdown: '', link: '' };

  function buildBadgeSvg(bot) {
    var label = String(bot.name || 'bot').slice(0, 20);
    var statusText = bot.status === 'online' ? 'online' : (bot.status === 'offline' ? 'offline' : 'unknown');
    var color = bot.status === 'online' ? '#16a34a' : (bot.status === 'offline' ? '#dc2626' : '#64748b');
    var leftW = Math.max(40, label.length * 7 + 14);
    var rightW = Math.max(48, statusText.length * 7 + 14);
    var totalW = leftW + rightW;
    var safeLabel = esc(label);
    return '<svg xmlns="http://www.w3.org/2000/svg" width="' + totalW + '" height="20" role="img" aria-label="' + safeLabel + ': ' + statusText + '">' +
      '<title>' + safeLabel + ': ' + statusText + '</title>' +
      '<linearGradient id="s" x2="0" y2="100%"><stop offset="0" stop-color="#bbb" stop-opacity=".1"/><stop offset="1" stop-opacity=".1"/></linearGradient>' +
      '<clipPath id="r"><rect width="' + totalW + '" height="20" rx="3" fill="#fff"/></clipPath>' +
      '<g clip-path="url(#r)">' +
        '<rect width="' + leftW + '" height="20" fill="#555555"/>' +
        '<rect x="' + leftW + '" width="' + rightW + '" height="20" fill="' + color + '"/>' +
        '<rect width="' + totalW + '" height="20" fill="url(#s)"/>' +
      '</g>' +
      '<g fill="#ffffff" text-anchor="middle" font-family="Verdana,Geneva,DejaVu Sans,sans-serif" font-size="11">' +
        '<text x="' + (leftW / 2).toFixed(1) + '" y="14">' + safeLabel + '</text>' +
        '<text x="' + (leftW + rightW / 2).toFixed(1) + '" y="14">' + statusText + '</text>' +
      '</g>' +
    '</svg>';
  }

  function showBadgeFeedback(message, kind) {
    if (!els.badgeFeedback) return;
    els.badgeFeedback.textContent = message;
    els.badgeFeedback.className = 'backup-feedback' + (kind ? ' ' + kind : '');
  }

  function renderBadge() {
    if (!els.badgeBot) return;
    if (!state.bots.length) {
      badgeView.botId = null;
      badgeView.markdown = '';
      badgeView.link = '';
      els.badgeBot.innerHTML = '<option value="">No bots</option>';
      els.badgeBot.disabled = true;
      els.badgePreview.innerHTML = '<div class="empty">Add a bot to generate its status badge.</div>';
      if (els.badgeMarkdown) els.badgeMarkdown.value = '';
      return;
    }
    els.badgeBot.disabled = false;
    if (!badgeView.botId || !findBot(badgeView.botId)) {
      badgeView.botId = state.bots[0].id;
    }
    els.badgeBot.innerHTML = state.bots.map(function (bot) {
      return '<option value="' + esc(bot.id) + '">' + esc(bot.name) + '</option>';
    }).join('');
    els.badgeBot.value = badgeView.botId;

    var bot = findBot(badgeView.botId);
    if (!bot) return;
    var svg = buildBadgeSvg(bot);
    var dataUri = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
    var alt = String(bot.name || 'bot').replace(/[\[\]]/g, '') + ' status';
    badgeView.link = dataUri;
    badgeView.markdown = '![' + alt + '](' + dataUri + ')';
    els.badgePreview.innerHTML = '<img src="' + esc(dataUri) + '" alt="' + esc(alt) + '">';
    if (els.badgeMarkdown) els.badgeMarkdown.value = badgeView.markdown;
  }

  function fallbackCopyText(text, okMessage) {
    try {
      var ta = document.createElement('textarea');
      ta.value = text;
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.focus();
      ta.select();
      var ok = document.execCommand('copy');
      document.body.removeChild(ta);
      showBadgeFeedback(ok ? okMessage : 'Copy failed — select the text and copy it manually.', ok ? 'ok' : 'error');
    } catch (e) {
      showBadgeFeedback('Copy failed — select the text and copy it manually.', 'error');
    }
  }

  function copyBadgeText(text, okMessage) {
    if (!text) return;
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(function () {
        showBadgeFeedback(okMessage, 'ok');
      }).catch(function () {
        fallbackCopyText(text, okMessage);
      });
    } else {
      fallbackCopyText(text, okMessage);
    }
  }

  /* Theme */
  function resolvedTheme() {
    if (state.theme === 'light' || state.theme === 'dark') return state.theme;
    if (window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches) return 'dark';
    return 'light';
  }

  function applyTheme() {
    document.documentElement.setAttribute('data-theme', resolvedTheme());
  }

  /* Data retention controls */
  var RETENTION_SECTIONS = [
    { key: 'events', label: 'Status events' },
    { key: 'tests', label: 'Tests' },
    { key: 'incidents', label: 'Incidents' },
    { key: 'webhookEvents', label: 'Webhook events' },
    { key: 'alertHistory', label: 'Alert entries' }
  ];
  var RETENTION_DEFAULTS = { events: 100, tests: 50, incidents: 100, webhookEvents: 100, alertHistory: 100 };

  function retentionLimit(key) {
    var ret = state.retention || {};
    var value = ret[key];
    if (typeof value !== 'number' || value < 1 || value > 1000) {
      return RETENTION_DEFAULTS[key] || 100;
    }
    return Math.floor(value);
  }

  function applyRetention() {
    RETENTION_SECTIONS.forEach(function (section) {
      var key = section.key;
      if (!Array.isArray(state[key])) {
        state[key] = [];
        return;
      }
      var limit = retentionLimit(key);
      if (state[key].length > limit) state[key].length = limit;
    });
  }

  function renderRetentionCounts() {
    if (!els.retentionRows) return;
    RETENTION_SECTIONS.forEach(function (section) {
      var el = els.retentionRows.querySelector('[data-count="' + section.key + '"]');
      if (el) {
        var count = Array.isArray(state[section.key]) ? state[section.key].length : 0;
        el.textContent = count + (count === 1 ? ' stored' : ' stored');
      }
    });
  }

  function syncRetentionInputs() {
    if (!els.retentionRows) return;
    RETENTION_SECTIONS.forEach(function (section) {
      var input = els.retentionRows.querySelector('input[data-retention="' + section.key + '"]');
      if (input) input.value = retentionLimit(section.key);
    });
  }

  function showRetentionFeedback(message, kind) {
    if (!els.retentionFeedback) return;
    els.retentionFeedback.textContent = message;
    els.retentionFeedback.className = 'backup-feedback' + (kind ? ' ' + kind : '');
  }

  /* Passcode lock */
  var sessionUnlocked = false;
  var lockPin = '';
  var lockError = '';

  function hashPin(pin) {
    var s = 'botdiag:' + String(pin || '');
    var h = 5381;
    for (var i = 0; i < s.length; i++) {
      h = ((h << 5) + h + s.charCodeAt(i)) >>> 0;
    }
    return h.toString(16);
  }

  function isLocked() {
    return !!(state.passcodeHash) && !sessionUnlocked;
  }

  function renderLock() {
    if (!els.lockRoot) return;
    if (!isLocked()) {
      els.lockRoot.innerHTML = '';
      document.body.classList.remove('lock-open');
      return;
    }
    var dots = '';
    for (var i = 0; i < 4; i++) {
      dots += '<span class="lock-dot' + (i < lockPin.length ? ' filled' : '') + '"></span>';
    }
    var keypad = ['1', '2', '3', '4', '5', '6', '7', '8', '9'].map(function (key) {
      return '<button type="button" class="lock-key" data-lock-key="' + key + '">' + key + '</button>';
    }).join('');
    keypad += '<span class="lock-key-spacer"></span>' +
      '<button type="button" class="lock-key" data-lock-key="0">0</button>' +
      '<button type="button" class="lock-key lock-key-back" data-lock-key="back" aria-label="Delete">⌫</button>';
    els.lockRoot.innerHTML =
      '<div class="lock-screen">' +
        '<div class="lock-card">' +
          '<div class="lock-icon">' +
            '<svg viewBox="0 0 24 24" width="30" height="30" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><rect x="4" y="11" width="16" height="10" rx="2.5"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/><circle cx="12" cy="16" r="1.4" fill="currentColor" stroke="none"/></svg>' +
          '</div>' +
          '<h1 class="lock-title">Dashboard locked</h1>' +
          '<p class="lock-sub">Enter your 4-digit passcode</p>' +
          '<div class="lock-dots">' + dots + '</div>' +
          '<div class="lock-error" role="alert">' + (lockError ? esc(lockError) : '') + '</div>' +
          '<div class="lock-keypad">' + keypad + '</div>' +
          '<p class="lock-hint">This lock is stored locally on this device.</p>' +
        '</div>' +
      '</div>';
    document.body.classList.add('lock-open');
  }

  function handleLockKey(key) {
    if (!isLocked()) return;
    if (key === 'back') {
      lockPin = lockPin.slice(0, -1);
      lockError = '';
      renderLock();
      return;
    }
    if (!/^\d$/.test(key)) return;
    if (lockPin.length >= 4) return;
    lockPin += key;
    lockError = '';
    if (lockPin.length === 4) {
      if (hashPin(lockPin) === state.passcodeHash) {
        sessionUnlocked = true;
        lockPin = '';
        lockError = '';
        renderLock();
        render();
      } else {
        lockPin = '';
        lockError = 'Incorrect passcode. Try again.';
        renderLock();
      }
      return;
    }
    renderLock();
  }

  function showPasscodeFeedback(message, kind) {
    if (!els.passcodeFeedback) return;
    els.passcodeFeedback.textContent = message;
    els.passcodeFeedback.className = 'backup-feedback' + (kind ? ' ' + kind : '');
  }

  function renderPasscodeSettings() {
    if (!els.passcodeSettings) return;
    var locked = !!state.passcodeHash;
    if (!locked) {
      els.passcodeSettings.innerHTML =
        '<div class="field">' +
          '<label for="f-passcode-new">New 4-digit PIN</label>' +
          '<input id="f-passcode-new" type="password" inputmode="numeric" maxlength="4" autocomplete="off" placeholder="••••">' +
        '</div>' +
        '<div class="backup-actions">' +
          '<button class="primary" id="passcode-enable" type="button">Turn on lock</button>' +
        '</div>';
      var enableBtn = document.getElementById('passcode-enable');
      if (enableBtn) {
        enableBtn.addEventListener('click', function () {
          var input = document.getElementById('f-passcode-new');
          var pin = (input ? input.value : '').trim();
          if (!/^\d{4}$/.test(pin)) {
            showPasscodeFeedback('Enter exactly 4 digits.', 'error');
            return;
          }
          state.passcodeHash = hashPin(pin);
          sessionUnlocked = true;
          lockPin = '';
          lockError = '';
          saveState();
          renderPasscodeSettings();
          showPasscodeFeedback('Lock is on. You will need this PIN next time you open the dashboard.', 'ok');
        });
      }
    } else {
      els.passcodeSettings.innerHTML =
        '<div class="field">' +
          '<label for="f-passcode-current">Current PIN</label>' +
          '<input id="f-passcode-current" type="password" inputmode="numeric" maxlength="4" autocomplete="off" placeholder="••••">' +
        '</div>' +
        '<div class="field">' +
          '<label for="f-passcode-new">New 4-digit PIN</label>' +
          '<input id="f-passcode-new" type="password" inputmode="numeric" maxlength="4" autocomplete="off" placeholder="••••">' +
        '</div>' +
        '<div class="backup-actions">' +
          '<button class="primary" id="passcode-change" type="button">Change PIN</button>' +
          '<button class="secondary" id="passcode-remove" type="button">Remove lock</button>' +
        '</div>';
      var changeBtn = document.getElementById('passcode-change');
      var removeBtn = document.getElementById('passcode-remove');
      if (changeBtn) {
        changeBtn.addEventListener('click', function () {
          var curEl = document.getElementById('f-passcode-current');
          var newEl = document.getElementById('f-passcode-new');
          var cur = (curEl ? curEl.value : '').trim();
          var next = (newEl ? newEl.value : '').trim();
          if (hashPin(cur) !== state.passcodeHash) {
            showPasscodeFeedback('Current PIN is incorrect.', 'error');
            return;
          }
          if (!/^\d{4}$/.test(next)) {
            showPasscodeFeedback('New PIN must be exactly 4 digits.', 'error');
            return;
          }
          state.passcodeHash = hashPin(next);
          saveState();
          renderPasscodeSettings();
          showPasscodeFeedback('Passcode changed.', 'ok');
        });
      }
      if (removeBtn) {
        removeBtn.addEventListener('click', function () {
          var curEl = document.getElementById('f-passcode-current');
          var cur = (curEl ? curEl.value : '').trim();
          if (hashPin(cur) !== state.passcodeHash) {
            showPasscodeFeedback('Current PIN is incorrect.', 'error');
            return;
          }
          state.passcodeHash = '';
          sessionUnlocked = true;
          saveState();
          renderPasscodeSettings();
          showPasscodeFeedback('Lock removed. The dashboard opens without a passcode.', 'ok');
        });
      }
    }
  }

  /* Global search */
  var searchView = { open: false, query: '' };

  function highlightText(text, query) {
    var str = String(text === null || text === undefined ? '' : text);
    if (!query) return esc(str);
    var lower = str.toLowerCase();
    var q = query.toLowerCase();
    var out = '';
    var i = 0;
    while (i < str.length) {
      var idx = lower.indexOf(q, i);
      if (idx === -1) {
        out += esc(str.slice(i));
        break;
      }
      out += esc(str.slice(i, idx));
      out += '<mark>' + esc(str.slice(idx, idx + q.length)) + '</mark>';
      i = idx + q.length;
    }
    return out;
  }

  function buildSearchScreen() {
    if (!els.searchRoot) return;
    els.searchRoot.innerHTML =
      '<div class="search-screen">' +
        '<header class="search-header">' +
          '<button class="detail-back" data-action="close-search" aria-label="Back">' +
            '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M15 18 9 12l6-6"/></svg>' +
          '</button>' +
          '<input id="global-search-input" class="search-input" type="search" placeholder="Search bots, events, tests, incidents, webhooks" autocomplete="off">' +
        '</header>' +
        '<div class="search-body" id="search-results"></div>' +
      '</div>';
    document.body.classList.add('search-open');
  }

  function openSearch() {
    searchView.open = true;
    searchView.query = '';
    buildSearchScreen();
    renderGlobalSearch();
    var input = document.getElementById('global-search-input');
    if (input) input.focus();
  }

  function closeSearch() {
    searchView.open = false;
    searchView.query = '';
    if (els.searchRoot) els.searchRoot.innerHTML = '';
    document.body.classList.remove('search-open');
  }

  function renderGlobalSearch() {
    if (!searchView.open) return;
    if (!document.getElementById('search-results')) buildSearchScreen();
    var container = document.getElementById('search-results');
    if (!container) return;
    var query = searchView.query.trim();
    if (!query) {
      container.innerHTML = '<div class="empty">Type to search across bots, status events, tests, incidents, and webhook events.</div>';
      return;
    }
    var q = query.toLowerCase();
    function has(value) {
      return String(value === null || value === undefined ? '' : value).toLowerCase().indexOf(q) !== -1;
    }
    function section(title, items, renderItem) {
      if (!items.length) return '';
      return '<div class="search-group">' +
        '<div class="search-group-title"><span>' + esc(title) + '</span><span>' + items.length + '</span></div>' +
        items.slice(0, 10).map(renderItem).join('') +
      '</div>';
    }

    var botResults = state.bots.filter(function (bot) {
      return has(bot.name) || has(bot.environment) || has(bot.owner) || has(bot.simulated ? 'simulated' : buildCheckUrl(bot));
    });
    var statusEvents = state.events.filter(function (ev) {
      return has(ev.botName) || has(ev.status);
    });
    var testResults = state.tests.filter(function (t) {
      return has(t.botName) || has(t.text) || has(t.response) || has(t.error) || has(t.ok ? 'passed' : 'failed');
    });
    var incidentResults = state.incidents.filter(function (inc) {
      return has(inc.botName) || has(inc.note) || has(inc.resolution) || has(incidentSeverity(inc));
    });
    var webhookResults = state.webhookEvents.filter(function (ev) {
      return has(ev.botName) || has(ev.url) || has(ev.method) || has(ev.body) || has(ev.status);
    });

    var html = '';
    html += section('Bots', botResults, function (bot) {
      var metaParts = [bot.status];
      if (bot.environment) metaParts.push(bot.environment);
      if (bot.owner) metaParts.push('owner: ' + bot.owner);
      return (
        '<button type="button" class="search-result" data-action="search-result" data-bot="' + esc(bot.id) + '">' +
          '<div class="search-result-title">' + highlightText(bot.name, query) + '</div>' +
          '<div class="search-result-meta">' + esc(metaParts.join(' · ')) + '</div>' +
        '</button>'
      );
    });
    html += section('Status events', statusEvents, function (ev) {
      return (
        '<button type="button" class="search-result" data-action="search-result" data-bot="' + esc(ev.botId || '') + '">' +
          '<div class="search-result-title">' + highlightText(ev.botName, query) + ' went ' + esc(ev.status) + '</div>' +
          '<div class="search-result-meta">' + formatClock(ev.time) + ' · ' + timeAgo(ev.time) + '</div>' +
        '</button>'
      );
    });
    html += section('Tests', testResults, function (t) {
      var detail = t.ok ? (t.response || '(empty response)') : (t.error || 'Request failed');
      return (
        '<button type="button" class="search-result" data-action="search-result" data-bot="' + esc(t.botId || '') + '" data-tab="tests">' +
          '<div class="search-result-title">' + highlightText(t.text, query) + '</div>' +
          '<div class="search-result-meta">' + (t.ok ? 'Passed' : 'Failed') + ' · ' + esc(t.botName) + ' · ' + t.duration + ' ms' + (detail ? ' · ' + esc(detail.slice(0, 80)) : '') + '</div>' +
        '</button>'
      );
    });
    html += section('Incidents', incidentResults, function (inc) {
      var ongoing = inc.endedAt === null;
      var note = inc.resolution || inc.note || '';
      return (
        '<button type="button" class="search-result" data-action="search-result" data-bot="' + esc(inc.botId || '') + '">' +
          '<div class="search-result-title">' + highlightText(inc.botName, query) + (ongoing ? ' is down' : ' recovered') + '</div>' +
          '<div class="search-result-meta">' + esc(incidentSeverity(inc)) + ' severity · ' + formatClock(inc.startedAt) +
            (note ? ' · ' + highlightText(note, query) : '') + '</div>' +
        '</button>'
      );
    });
    html += section('Webhook events', webhookResults, function (ev) {
      return (
        '<button type="button" class="search-result" data-action="search-result" data-bot="' + esc(ev.botId || '') + '" data-tab="events">' +
          '<div class="search-result-title">' + esc(ev.method) + ' ' + highlightText(ev.url, query) + '</div>' +
          '<div class="search-result-meta">' + esc(ev.status) + ' · ' + formatClock(ev.time) + ' · ' + esc(ev.botName || '') + '</div>' +
        '</button>'
      );
    });

    if (!html) {
      container.innerHTML = '<div class="empty">No results for "' + esc(query) + '".</div>';
      return;
    }
    container.innerHTML = html;
  }

  function initSearch() {
    if (els.btnSearch) els.btnSearch.addEventListener('click', openSearch);
    if (els.searchRoot) {
      els.searchRoot.addEventListener('input', function (e) {
        if (e.target && e.target.id === 'global-search-input') {
          searchView.query = e.target.value;
          renderGlobalSearch();
        }
      });
      els.searchRoot.addEventListener('click', function (e) {
        var target = e.target.closest('[data-action]');
        if (!target) return;
        var action = target.getAttribute('data-action');
        if (action === 'close-search') {
          closeSearch();
          return;
        }
        if (action === 'search-result') {
          var botId = target.getAttribute('data-bot');
          var tab = target.getAttribute('data-tab') || 'logs';
          closeSearch();
          if (botId && findBot(botId)) {
            openDetail(botId, tab);
          }
        }
      });
    }
  }

  /* Keyboard shortcuts */
  function openShortcutsHelp() {
    var shortcuts = [
      ['/', 'Open global search'],
      ['Esc', 'Close the topmost screen, modal, or search'],
      ['1  /  2  /  3', 'Switch Logs / Tests / Events in the bot detail screen'],
      ['?', 'Show this shortcut list']
    ];
    els.modalRoot.innerHTML =
      '<div class="modal-backdrop" data-action="close-modal">' +
        '<div class="modal" role="dialog" aria-label="Keyboard shortcuts">' +
          '<h3>Keyboard shortcuts</h3>' +
          '<ul class="shortcut-list">' +
            shortcuts.map(function (s) {
              return '<li><span class="shortcut-key">' + esc(s[0]) + '</span><span>' + esc(s[1]) + '</span></li>';
            }).join('') +
          '</ul>' +
          '<div class="modal-actions">' +
            '<button type="button" class="primary" data-action="close-modal">Close</button>' +
          '</div>' +
        '</div>' +
      '</div>';
  }

  function isTypingTarget(el) {
    if (!el) return false;
    var tag = (el.tagName || '').toLowerCase();
    if (tag === 'input' || tag === 'textarea' || tag === 'select') return true;
    return !!el.isContentEditable;
  }

  function closeTopmostOverlay() {
    while (els.modalRoot && els.modalRoot.innerHTML) {
      closeModal();
    }
    if (searchView.open) {
      closeSearch();
      return true;
    }
    if (detailView.botId) {
      detailView.botId = null;
      renderDetail();
      return true;
    }
    if (alertLogView.open) {
      closeAlertLog();
      return true;
    }
    if (wallView.open) {
      closeWall();
      return true;
    }
    if (reportView.open) {
      closeReport();
      return true;
    }
    if (shareView.open) {
      closeShareScreen();
      return true;
    }
    if (deliveryLogView.open) {
      closeDeliveryLog();
      return true;
    }
    return false;
  }

  function initKeyboardShortcuts() {
    if (els.btnShortcuts) {
      els.btnShortcuts.addEventListener('click', openShortcutsHelp);
    }
    document.addEventListener('keydown', function (e) {
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      var key = e.key;
      if (key === 'Escape') {
        if (closeTopmostOverlay()) {
          e.preventDefault();
        }
        return;
      }
      if (isLocked()) return;
      var typing = isTypingTarget(e.target);
    function initUndoDelay() {
        if (searchView.open) return;
        e.preventDefault();
        openSearch();
        return;
      }
      if (key === '?' && !typing) {
        e.preventDefault();
        openShortcutsHelp();
        return;
      }
      if (!typing && detailView.botId && (key === '1' || key === '2' || key === '3')) {
        var tabs = { '1': 'logs', '2': 'tests', '3': 'events' };
        var next = tabs[key];
        if (next && next !== detailView.tab) {
          detailView.tab = next;
          renderDetail();
        }
        e.preventDefault();
      }
    });
  }

  function initPasscode() {
    if (els.lockRoot) {
      els.lockRoot.addEventListener('click', function (e) {
        var keyEl = e.target.closest('[data-lock-key]');
        if (!keyEl) return;
        handleLockKey(keyEl.getAttribute('data-lock-key'));
      });
    }
    renderPasscodeSettings();
    renderLock();
  }

  function initRetention() {
    if (!els.retentionRows) return;
    els.retentionRows.innerHTML = RETENTION_SECTIONS.map(function (section) {
      return (
        '<div class="retention-row">' +
          '<div class="retention-info">' +
            '<div class="retention-label">' + section.label + '</div>' +
            '<div class="retention-count" data-count="' + section.key + '"></div>' +
          '</div>' +
          '<input class="retention-input" type="number" min="1" max="1000" data-retention="' + section.key + '" aria-label="' + section.label + ' limit">' +
          '<button class="text-btn danger retention-clear" type="button" data-clear="' + section.key + '">Clear</button>' +
        '</div>'
      );
    }).join('');
    syncRetentionInputs();
    renderRetentionCounts();
    els.retentionRows.addEventListener('change', function (e) {
      var input = e.target.closest('input[data-retention]');
      if (!input) return;
      var key = input.getAttribute('data-retention');
      var value = parseInt(input.value, 10);
      if (isNaN(value) || value < 1) value = 1;
      if (value > 1000) value = 1000;
      if (!state.retention) state.retention = {};
      state.retention[key] = value;
      input.value = value;
      applyRetention();
      saveState();
      render();
      renderRetentionCounts();
      var section = null;
      RETENTION_SECTIONS.forEach(function (s) { if (s.key === key) section = s; });
      showRetentionFeedback('Keeping at most ' + value + ' for ' + (section ? section.label.toLowerCase() : key) + '.', 'ok');
    });
    els.retentionRows.addEventListener('click', function (e) {
      var btn = e.target.closest('[data-clear]');
      if (!btn) return;
      var key = btn.getAttribute('data-clear');
      var section = null;
      RETENTION_SECTIONS.forEach(function (s) { if (s.key === key) section = s; });
      if (!section) return;
      state[key] = [];
      saveState();
      render();
      renderRetentionCounts();
      showRetentionFeedback('Cleared ' + section.label.toLowerCase() + '.', 'ok');
    });
  }

  function initTheme() {
    if (!els.themeSelect) return;
    els.themeSelect.value = state.theme === 'light' || state.theme === 'dark' ? state.theme : 'system';
    els.themeSelect.addEventListener('change', function () {
      var value = els.themeSelect.value;
      state.theme = value === 'light' || value === 'dark' ? value : 'system';
      saveState();
      applyTheme();
    });
    if (window.matchMedia) {
      var mq = window.matchMedia('(prefers-color-scheme: dark)');
      var onSystemChange = function () {
        if (state.theme === 'system') applyTheme();
      };
      if (mq.addEventListener) mq.addEventListener('change', onSystemChange);
      else if (mq.addListener) mq.addListener(onSystemChange);
    }
  }

  function initBadge() {
    if (!els.badgeBot) return;
    els.badgeBot.addEventListener('change', function () {
      badgeView.botId = els.badgeBot.value || null;
      renderBadge();
    });
    if (els.badgeCopyMd) {
      els.badgeCopyMd.addEventListener('click', function () {
        copyBadgeText(badgeView.markdown, 'Markdown copied to clipboard.');
      });
    }
    if (els.badgeCopyLink) {
      els.badgeCopyLink.addEventListener('click', function () {
        copyBadgeText(badgeView.link, 'Image link copied to clipboard.');
      });
    }
    renderBadge();
  }

  function initUndoDelay() {
    if (!els.undoDelaySelect) return;
    var current = typeof state.undoDelaySec === 'number' ? state.undoDelaySec : 8;
    els.undoDelaySelect.value = String(current);
    if (els.undoDelaySelect.value !== String(current)) els.undoDelaySelect.value = '8';
    els.undoDelaySelect.addEventListener('change', function () {
      var value = parseInt(els.undoDelaySelect.value, 10);
      if (isNaN(value) || value < 1) value = 8;
      state.undoDelaySec = value;
      saveState();
    });
  }

  function initAlertSound() {
    if (!els.alertSoundToggle && !els.alertSoundVolume) return;
    function syncSoundControls() {
      if (els.alertSoundToggle) els.alertSoundToggle.checked = !!state.alertSound;
      var pct = Math.round((typeof state.alertSoundVolume === 'number' ? state.alertSoundVolume : 0.6) * 100);
      if (els.alertSoundVolume) {
        els.alertSoundVolume.value = String(pct);
        els.alertSoundVolume.disabled = !state.alertSound;
      }
      if (els.alertSoundVolumeLabel) els.alertSoundVolumeLabel.textContent = pct + '%';
    }
    syncSoundControls();
    if (els.alertSoundToggle) {
      els.alertSoundToggle.addEventListener('change', function () {
        state.alertSound = els.alertSoundToggle.checked;
        saveState();
        syncSoundControls();
      });
    }
    if (els.alertSoundVolume) {
      els.alertSoundVolume.addEventListener('input', function () {
        var pct = parseInt(els.alertSoundVolume.value, 10);
        if (isNaN(pct)) pct = 60;
        if (pct < 0) pct = 0;
        if (pct > 100) pct = 100;
        state.alertSoundVolume = pct / 100;
        saveState();
        syncSoundControls();
      });
    }
  }

  function initBotSearch() {
    if (!els.botSearch) return;
    els.botSearch.addEventListener('input', function () {
      botSearchQuery = els.botSearch.value;
      if (els.botSearchClear) els.botSearchClear.hidden = !botSearchQuery.trim();
      renderBots();
    });
    if (els.botSearchClear) {
      els.botSearchClear.addEventListener('click', function () {
        els.botSearch.value = '';
        botSearchQuery = '';
        els.botSearchClear.hidden = true;
        renderBots();
      });
    }
    if (els.csvImport) {
      els.csvImport.addEventListener('change', function () {
        var file = els.csvImport.files && els.csvImport.files[0];
        handleCsvImportFile(file);
        els.csvImport.value = '';
      });
    }
    if (els.btnImportJson) {
      els.btnImportJson.addEventListener('click', openImportJsonModal);
    }
    if (els.exportBotsCsv) {
      els.exportBotsCsv.addEventListener('click', exportBotsCsvFile);
    }
  }

  if (!renderSharedPage()) {
    render();
    initLogs();
    initCommandTester();
  initWebhook();
  initDetail();
  initNotifications();
  initForward();
  initDigest();
  initBackup();
  initReport();
  initOverview();
  initIncidentFilter();
  initBulkActions();
  initBotSearch();
  initAlertLog();
  initDeliveryLog();
  initWall();
  initShareScreen();
  initBadge();
  initTheme();
  initAlertSound();
  initRetention();
  initPasscode();
  initSearch();
  initKeyboardShortcuts();
  initPrettyJson();
  initCollapsiblePanels();
  initHistoryFilters();
  initUndoDelay();
  applyRetention();
  renderCmdBotOptions();
  renderCmd();
  renderWebhookBotOptions();
  renderWebhookList();
  renderDetail();
  setupAutoCheck();
  checkAll();
  setInterval(render, 10000);
  setInterval(escalationTick, 15000);
  setInterval(heartbeatTick, 5000);
  if ('serviceWorker' in navigator) {
    try {
      navigator.serviceWorker.register('sw.js').catch(function () {});
    } catch (e) {
      // Service workers may be unavailable; the app still runs online.
    }
  }
}
})();
