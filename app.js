/* =============================================
   MISSION CONTROL DASHBOARD — APP LOGIC
   ============================================= */

// ── DATA ─────────────────────────────────────

const PROJECTS = [
  {
    id: 'BOT-001',
    name: 'TweetBot',
    desc: 'Twitter idea generation & posting',
    status: 'running',
    tasksComplete: 84,
    tasksTotal: 100,
    runtime: '3h 12m',
    color: '#3b82f6',
  },
  {
    id: 'BOT-002',
    name: 'SEO Analyzer',
    desc: 'Website SEO audit automation',
    status: 'running',
    tasksComplete: 52,
    tasksTotal: 80,
    runtime: '1h 45m',
    color: '#22c55e',
  },
  {
    id: 'BOT-003',
    name: 'PDF Reader',
    desc: 'Rapid document ingestion (50 pp/s)',
    status: 'running',
    tasksComplete: 210,
    tasksTotal: 250,
    runtime: '0h 22m',
    color: '#a855f7',
  },
  {
    id: 'BOT-004',
    name: 'Deploy Bot',
    desc: 'CI/CD project deployment',
    status: 'idle',
    tasksComplete: 12,
    tasksTotal: 15,
    runtime: '—',
    color: '#f59e0b',
  },
  {
    id: 'BOT-005',
    name: 'Analytics Bot',
    desc: 'Data pipeline & reporting',
    status: 'running',
    tasksComplete: 38,
    tasksTotal: 50,
    runtime: '2h 05m',
    color: '#06b6d4',
  },
  {
    id: 'BOT-006',
    name: 'Outreach Bot',
    desc: 'Automated email outreach',
    status: 'error',
    tasksComplete: 5,
    tasksTotal: 30,
    runtime: 'Failed',
    color: '#ef4444',
  },
];

let TASKS = [
  { id: 'TSK-001', desc: 'Generate 20 tweet thread drafts',     bot: 'TweetBot',      priority: 'high', status: 'running', progress: 65 },
  { id: 'TSK-002', desc: 'Audit homepage for SEO issues',       bot: 'SEO Analyzer',  priority: 'high', status: 'running', progress: 40 },
  { id: 'TSK-003', desc: 'Parse Q4 investor report PDF',        bot: 'PDF Reader',    priority: 'med',  status: 'running', progress: 88 },
  { id: 'TSK-004', desc: 'Deploy v2.3 to production',           bot: 'Deploy Bot',    priority: 'high', status: 'queued',  progress: 0  },
  { id: 'TSK-005', desc: 'Weekly analytics summary email',      bot: 'Analytics Bot', priority: 'med',  status: 'running', progress: 20 },
  { id: 'TSK-006', desc: 'Cold outreach batch #12',             bot: 'Outreach Bot',  priority: 'low',  status: 'error',   progress: 17 },
  { id: 'TSK-007', desc: 'Scrape competitor pricing pages',     bot: 'SEO Analyzer',  priority: 'med',  status: 'queued',  progress: 0  },
  { id: 'TSK-008', desc: 'Ingest onboarding guide PDF library', bot: 'PDF Reader',    priority: 'low',  status: 'done',    progress: 100 },
];

const API_COSTS = [
  { model: 'GPT-4o',    amount: 5.20,  color: '#3b82f6', pct: 42 },
  { model: 'GPT-3.5',   amount: 2.10,  color: '#22c55e', pct: 17 },
  { model: 'Claude 3',  amount: 3.80,  color: '#a855f7', pct: 31 },
  { model: 'Embeddings',amount: 1.30,  color: '#06b6d4', pct: 10 },
];

const SCHEDULES = [
  { name: 'Daily Analytics Report', cron: '0 8 * * *',    next: 'Tomorrow 08:00 AM' },
  { name: 'Twitter Thread Push',    cron: '30 10 * * 1-5', next: 'Mon 10:30 AM'      },
  { name: 'PDF Ingestion Sweep',    cron: '*/15 * * * *',  next: 'In 7 minutes'      },
  { name: 'SEO Weekly Audit',       cron: '0 6 * * 1',     next: 'Monday 06:00 AM'   },
];

const ACTIVITY_TEMPLATES = [
  { type: 'success', text: (p) => `<strong>${p.bot}</strong> completed task <strong>${p.id}</strong>` },
  { type: 'info',    text: (p) => `<strong>${p.bot}</strong> started processing ${p.file}` },
  { type: 'warning', text: (p) => `API usage at <strong>${p.pct}%</strong> of daily limit for <strong>${p.model}</strong>` },
  { type: 'error',   text: (p) => `<strong>${p.bot}</strong> encountered an error: ${p.err}` },
  { type: 'success', text: (p) => `Cron job <strong>${p.name}</strong> executed successfully` },
  { type: 'info',    text: (p) => `New task queued: <strong>${p.task}</strong>` },
];

const BOT_NAMES  = ['TweetBot', 'SEO Analyzer', 'PDF Reader', 'Analytics Bot'];
const MODEL_NAMES = ['GPT-4o', 'GPT-3.5', 'Claude 3'];
const ERR_MSGS    = ['rate limit hit', 'timeout after 30s', 'invalid response'];
const FILE_NAMES  = ['report-q4.pdf', 'competitor-analysis.pdf', 'onboarding-v2.pdf'];
const TASK_NAMES  = ['Scrape pricing', 'Draft email sequence', 'Generate blog outline'];

// ── CLOCK ────────────────────────────────────

function updateClock() {
  const now  = new Date();
  const hh   = String(now.getHours()).padStart(2, '0');
  const mm   = String(now.getMinutes()).padStart(2, '0');
  const ss   = String(now.getSeconds()).padStart(2, '0');
  document.getElementById('clock').textContent = `${hh}:${mm}:${ss}`;

  const opts = { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' };
  document.getElementById('date').textContent = now.toLocaleDateString('en-US', opts).toUpperCase();
}
setInterval(updateClock, 1000);
updateClock();

// ── PROJECTS ─────────────────────────────────

function renderProjects() {
  const grid = document.getElementById('projects-grid');
  grid.innerHTML = PROJECTS.map(p => {
    const pct = Math.round((p.tasksComplete / p.tasksTotal) * 100);
    return `
      <div class="project-card" title="${p.id}">
        <div class="project-header">
          <div>
            <div class="project-name">${p.name}</div>
            <div class="project-desc">${p.desc}</div>
          </div>
          <div class="status-dot ${p.status}"></div>
        </div>
        <div class="project-progress">
          <div class="progress-bar">
            <div class="progress-fill" style="width:${pct}%;background:${p.color}"></div>
          </div>
        </div>
        <div class="project-footer">
          <span>${p.tasksComplete}/${p.tasksTotal} tasks</span>
          <span>${pct}%</span>
          <span>⏱ ${p.runtime}</span>
        </div>
      </div>`;
  }).join('');
}

function addProject() {
  const names  = ['Scraper Bot', 'Summary Bot', 'Research Bot', 'Classifier Bot'];
  const descs  = ['Web scraping automation', 'Content summarization', 'Deep research tasks', 'ML classification jobs'];
  const colors = ['#3b82f6', '#22c55e', '#a855f7', '#f59e0b', '#06b6d4'];
  const idx    = PROJECTS.length % names.length;
  PROJECTS.push({
    id: `BOT-00${PROJECTS.length + 1}`,
    name: names[idx],
    desc: descs[idx],
    status: 'idle',
    tasksComplete: 0,
    tasksTotal: 50,
    runtime: '—',
    color: colors[idx % colors.length],
  });
  renderProjects();
  updateStats();
}

// ── TASKS ─────────────────────────────────────

function renderTasks() {
  const statusColor = { running: '#22c55e', queued: '#3b82f6', done: '#8892a4', error: '#ef4444' };
  document.getElementById('task-tbody').innerHTML = TASKS.map((t, i) => `
    <tr>
      <td><span class="task-id">${t.id}</span></td>
      <td>${t.desc}</td>
      <td>${t.bot}</td>
      <td><span class="priority-badge ${t.priority}">${t.priority.toUpperCase()}</span></td>
      <td><span class="status-badge-sm ${t.status}">${t.status}</span></td>
      <td>
        <div class="mini-progress">
          <div class="mini-progress-fill" style="width:${t.progress}%;background:${statusColor[t.status]}"></div>
        </div>
        <div style="font-size:10px;color:var(--text-muted);margin-top:2px">${t.progress}%</div>
      </td>
      <td>
        ${t.status !== 'done'
          ? `<button class="task-action-btn" onclick="completeTask(${i})">✓ Done</button>`
          : `<button class="task-action-btn" onclick="removeTask(${i})">✕ Remove</button>`
        }
      </td>
    </tr>`).join('');
}

function completeTask(i) {
  TASKS[i].status   = 'done';
  TASKS[i].progress = 100;
  renderTasks();
  updateStats();
  addActivity('success', { bot: TASKS[i].bot, id: TASKS[i].id });
}

function removeTask(i) {
  TASKS.splice(i, 1);
  renderTasks();
}

function clearCompleted() {
  TASKS = TASKS.filter(t => t.status !== 'done');
  renderTasks();
}

function addTask() {
  document.getElementById('task-modal').style.display = 'flex';
}

function submitTask() {
  const desc     = document.getElementById('new-task-desc').value.trim();
  const bot      = document.getElementById('new-task-bot').value;
  const priority = document.getElementById('new-task-priority').value;
  if (!desc) return;
  const newId = `TSK-${String(TASKS.length + 1).padStart(3, '0')}`;
  TASKS.unshift({ id: newId, desc, bot, priority, status: 'queued', progress: 0 });
  renderTasks();
  closeModal('task-modal');
  document.getElementById('new-task-desc').value = '';
  addActivity('info', { task: desc });
}

function closeModal(id) {
  document.getElementById(id).style.display = 'none';
}

// ── COST BREAKDOWN ────────────────────────────

function renderCostBreakdown() {
  document.getElementById('cost-list').innerHTML = API_COSTS.map(c => `
    <div class="cost-item">
      <span class="cost-model">${c.model}</span>
      <div class="cost-bar-wrap">
        <div class="cost-bar">
          <div class="cost-bar-fill" style="width:${c.pct}%;background:${c.color}"></div>
        </div>
      </div>
      <span class="cost-amount">$${c.amount.toFixed(2)}</span>
    </div>`).join('');
}

// ── SCHEDULES ─────────────────────────────────

function renderSchedules() {
  document.getElementById('schedule-list').innerHTML = SCHEDULES.map(s => `
    <li class="schedule-item">
      <div class="schedule-name">${s.name}</div>
      <div class="schedule-cron">${s.cron}</div>
      <div class="schedule-next">Next: ${s.next}</div>
    </li>`).join('');
}

// ── ACTIVITY FEED ─────────────────────────────

let activityCount = 0;

function addActivity(type, params) {
  const list = document.getElementById('activity-list');
  const now  = new Date();
  const time = `${String(now.getHours()).padStart(2,'0')}:${String(now.getMinutes()).padStart(2,'0')}:${String(now.getSeconds()).padStart(2,'0')}`;

  const templates = {
    success: (p) => `<strong>${p.bot}</strong> completed task <strong>${p.id}</strong>`,
    info:    (p) => p.task
      ? `New task queued: <strong>${p.task}</strong>`
      : `<strong>${p.bot}</strong> started processing ${p.file || 'file'}`,
    warning: (p) => `API usage at <strong>${p.pct}%</strong> of daily limit for <strong>${p.model}</strong>`,
    error:   (p) => `<strong>${p.bot}</strong> encountered an error: ${p.err || 'unknown'}`,
  };

  const fn = templates[type] || templates.info;
  const li = document.createElement('li');
  li.className = `activity-item ${type}`;
  li.innerHTML = `
    <span class="activity-time">${time}</span>
    <span class="activity-text">${fn(params)}</span>`;

  list.prepend(li);
  activityCount++;

  // Keep max 25 items
  while (list.children.length > 25) list.removeChild(list.lastChild);
}

// Seed initial activity
function seedActivity() {
  const seeds = [
    { type: 'success', p: { bot: 'PDF Reader', id: 'TSK-008' } },
    { type: 'info',    p: { bot: 'TweetBot', file: 'ideas.json' } },
    { type: 'warning', p: { pct: 78, model: 'GPT-4o' } },
    { type: 'error',   p: { bot: 'Outreach Bot', err: 'rate limit hit' } },
    { type: 'success', p: { bot: 'SEO Analyzer', id: 'TSK-002' } },
  ];
  seeds.reverse().forEach(s => addActivity(s.type, s.p));
}

// Random live activity simulation
function simulateLiveActivity() {
  const r   = Math.random();
  const bot = BOT_NAMES[Math.floor(Math.random() * BOT_NAMES.length)];

  if (r < 0.4) {
    addActivity('success', { bot, id: `TSK-${String(Math.floor(Math.random()*999)+1).padStart(3,'0')}` });
    // Increment tasks counter
    const el = document.getElementById('stat-tasks');
    el.textContent = (Number(el.textContent.replace(/,/g, '')) + 1).toLocaleString();
  } else if (r < 0.6) {
    addActivity('info', { bot, file: FILE_NAMES[Math.floor(Math.random()*FILE_NAMES.length)] });
  } else if (r < 0.75) {
    addActivity('warning', { pct: Math.floor(Math.random()*20)+75, model: MODEL_NAMES[Math.floor(Math.random()*MODEL_NAMES.length)] });
  } else if (r < 0.85) {
    addActivity('error', { bot, err: ERR_MSGS[Math.floor(Math.random()*ERR_MSGS.length)] });
  } else {
    addActivity('info', { task: TASK_NAMES[Math.floor(Math.random()*TASK_NAMES.length)] });
  }
}

// ── STATS UPDATE ──────────────────────────────

function updateStats() {
  const activeBots = PROJECTS.filter(p => p.status === 'running').length;
  document.getElementById('stat-bots').textContent = activeBots;
}

// ── API CHART (Canvas) ────────────────────────

function renderApiChart() {
  const canvas = document.getElementById('apiChart');
  const ctx    = canvas.getContext('2d');
  const W      = canvas.offsetWidth;
  const H      = 200;
  canvas.width  = W;
  canvas.height = H;

  // Base hourly call data (last 24 hours)
  const base = [800,600,400,300,200,350,700,1100,1800,2200,2400,2600,
                2800,2900,3100,3000,2700,2500,2300,2100,1900,1600,1200,900];

  // Add slight randomness for realism
  const data = base.map(v => v + Math.floor(Math.random() * 200 - 100));

  const max    = Math.max(...data);
  const labels = Array.from({length: 24}, (_, i) => `${String(i).padStart(2,'0')}:00`);
  const padL   = 50;
  const padR   = 20;
  const padT   = 20;
  const padB   = 36;
  const gW     = W - padL - padR;
  const gH     = H - padT - padB;

  ctx.clearRect(0, 0, W, H);

  // Grid lines
  ctx.strokeStyle = '#1e2640';
  ctx.lineWidth   = 1;
  for (let i = 0; i <= 4; i++) {
    const y = padT + (gH / 4) * i;
    ctx.beginPath(); ctx.moveTo(padL, y); ctx.lineTo(W - padR, y); ctx.stroke();
    ctx.fillStyle  = '#4a5568';
    ctx.font       = '11px Inter';
    ctx.textAlign  = 'right';
    ctx.fillText(Math.round(max - (max / 4) * i).toLocaleString(), padL - 6, y + 4);
  }

  // Gradient fill
  const grad = ctx.createLinearGradient(0, padT, 0, H - padB);
  grad.addColorStop(0, '#3b82f640');
  grad.addColorStop(1, '#3b82f600');

  ctx.beginPath();
  data.forEach((v, i) => {
    const x = padL + (i / (data.length - 1)) * gW;
    const y = padT + gH - (v / max) * gH;
    i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
  });
  const lastX = padL + gW;
  const lastY = padT + gH;
  ctx.lineTo(lastX, lastY);
  ctx.lineTo(padL, lastY);
  ctx.closePath();
  ctx.fillStyle = grad;
  ctx.fill();

  // Line
  ctx.beginPath();
  ctx.strokeStyle = '#3b82f6';
  ctx.lineWidth   = 2;
  ctx.lineJoin    = 'round';
  data.forEach((v, i) => {
    const x = padL + (i / (data.length - 1)) * gW;
    const y = padT + gH - (v / max) * gH;
    i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
  });
  ctx.stroke();

  // X-axis labels (every 4 hours)
  ctx.fillStyle  = '#4a5568';
  ctx.font       = '10px Inter';
  ctx.textAlign  = 'center';
  [0, 4, 8, 12, 16, 20, 23].forEach(i => {
    const x = padL + (i / (data.length - 1)) * gW;
    ctx.fillText(labels[i], x, H - 8);
  });

  // Current hour highlight dot
  const nowH   = new Date().getHours();
  const dotX   = padL + (nowH / (data.length - 1)) * gW;
  const dotY   = padT + gH - (data[nowH] / max) * gH;
  ctx.beginPath();
  ctx.arc(dotX, dotY, 5, 0, Math.PI * 2);
  ctx.fillStyle   = '#3b82f6';
  ctx.fill();
  ctx.strokeStyle = '#fff';
  ctx.lineWidth   = 1.5;
  ctx.stroke();
}

// ── NOTIFICATIONS ─────────────────────────────

const NOTIFICATIONS = [
  { type: 'warn',  title: 'API Budget Warning',    body: 'GPT-4o at 78% of daily limit ($10)' },
  { type: 'error', title: 'Outreach Bot Error',    body: 'Rate limit hit — paused for 1 hour' },
  { type: 'info',  title: 'Cron Job Completed',    body: 'Daily analytics report sent at 08:00' },
];

function renderNotifications() {
  document.getElementById('notif-list').innerHTML = NOTIFICATIONS.map(n => `
    <li class="notif-item ${n.type}">
      <div class="notif-item-title">${n.title}</div>
      <div class="notif-item-body">${n.body}</div>
    </li>`).join('');
}

function toggleNotifications() {
  const panel = document.getElementById('notif-panel');
  panel.style.display = panel.style.display === 'none' ? 'block' : 'none';
}

// ── TASK PROGRESS SIMULATION ──────────────────

function simulateTaskProgress() {
  let changed = false;
  TASKS.forEach(t => {
    if (t.status === 'running' && t.progress < 100) {
      t.progress = Math.min(100, t.progress + Math.floor(Math.random() * 4));
      if (t.progress >= 100) {
        t.status = 'done';
        addActivity('success', { bot: t.bot, id: t.id });
      }
      changed = true;
    } else if (t.status === 'queued' && Math.random() < 0.1) {
      t.status = 'running';
      changed = true;
    }
  });
  if (changed) renderTasks();
}

// ── STAT COUNTERS SIMULATION ──────────────────

function simulateStats() {
  // Tasks completed counter
  const tasksEl = document.getElementById('stat-tasks');
  const current = parseInt(tasksEl.textContent.replace(/,/g, ''));
  const inc     = Math.floor(Math.random() * 3);
  if (inc > 0) tasksEl.textContent = (current + inc).toLocaleString();

  // API calls counter
  const apiEl  = document.getElementById('stat-api');
  const rawApi = apiEl.textContent.toUpperCase().endsWith('K')
    ? parseFloat(apiEl.textContent) * 1000
    : parseFloat(apiEl.textContent);
  const apiNum = isNaN(rawApi) ? 0 : rawApi;
  const apiInc = Math.floor(Math.random() * 15);
  const newApi = apiNum + apiInc;
  apiEl.textContent = newApi >= 1000 ? `${(newApi / 1000).toFixed(1)}K` : newApi.toString();
}

// ── INIT ──────────────────────────────────────

function init() {
  renderProjects();
  renderTasks();
  renderCostBreakdown();
  renderSchedules();
  renderNotifications();
  seedActivity();

  // Initial chart render after layout
  setTimeout(renderApiChart, 100);

  // Re-render chart on resize
  window.addEventListener('resize', () => renderApiChart());

  // Live simulations
  setInterval(simulateLiveActivity,  4000);
  setInterval(simulateTaskProgress,  3000);
  setInterval(simulateStats,         5000);
  setInterval(renderApiChart,        30000);
}

document.addEventListener('DOMContentLoaded', init);
