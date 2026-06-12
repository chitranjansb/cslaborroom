/* ═══════════════════════════════════════════════════════════
   LABOR ROOM ASSISTANT — app.js
   All app logic: storage, calculators, timer, emergency
   ═══════════════════════════════════════════════════════════ */

// ─────────────────────────────────────────
// 1. APP STATE
// These variables track what's happening right now
// ─────────────────────────────────────────
let currentLang   = 'en';      // 'en' or 'hi'
let isDarkMode    = true;       // true = dark, false = light
let patients      = [];         // Array of patient objects
let contractions  = [];         // Contraction timing data
let timerRunning  = false;
let timerInterval = null;
let timerStart    = null;       // When current contraction started
let timerSeconds  = 0;         // Seconds elapsed
let deferredInstallPrompt = null; // For PWA install

// ─────────────────────────────────────────
// 2. INITIALISE APP (runs when page loads)
// ─────────────────────────────────────────
document.addEventListener('DOMContentLoaded', () => {
  loadFromStorage();    // Get saved patients
  renderPatientList();  // Show them on screen
  setDefaultDates();    // Fill today's date in forms
  registerServiceWorker(); // Enable PWA/offline
  applyLanguage();       // Apply saved language
  applyTheme();          // Apply saved theme
});

// ─────────────────────────────────────────
// 3. LOCAL STORAGE (saving data to browser)
// ─────────────────────────────────────────

// Save patients array to browser storage
function saveToStorage() {
  try {
    localStorage.setItem('lra_patients', JSON.stringify(patients));
  } catch (e) {
    alert('Storage full! Please delete some patient records.');
  }
}

// Load patients from browser storage on startup
function loadFromStorage() {
  const saved = localStorage.getItem('lra_patients');
  if (saved) {
    patients = JSON.parse(saved);
  }

  // Load preferences
  const lang = localStorage.getItem('lra_lang');
  if (lang) currentLang = lang;

  const theme = localStorage.getItem('lra_theme');
  if (theme) isDarkMode = (theme === 'dark');
}

// Clear everything (used in privacy tab)
function clearAllData() {
  const confirmed = confirm(
    currentLang === 'en'
      ? 'Are you sure? This will permanently delete ALL patient records.'
      : 'क्या आप निश्चित हैं? यह सभी मरीज़ रिकॉर्ड हमेशा के लिए हटा देगा।'
  );
  if (confirmed) {
    patients = [];
    localStorage.removeItem('lra_patients');
    renderPatientList();
    alert(currentLang === 'en' ? 'All data cleared.' : 'सारा डेटा हटा दिया गया।');
  }
}

// ─────────────────────────────────────────
// 4. NAVIGATION — switching between tabs
// ─────────────────────────────────────────
function showTab(tabName) {
  // Hide all tabs
  document.querySelectorAll('.tab').forEach(t => t.classList.remove('active'));
  // Remove active from all nav buttons
  document.querySelectorAll('.nav-btn').forEach(b => b.classList.remove('active'));

  // Show the selected tab
  document.getElementById('tab-' + tabName).classList.add('active');
  // Highlight the correct nav button
  document.getElementById('nav-' + tabName).classList.add('active');
}

// ─────────────────────────────────────────
// 5. DARK MODE TOGGLE
// ─────────────────────────────────────────
function toggleDarkMode() {
  isDarkMode = !isDarkMode;
  applyTheme();
  localStorage.setItem('lra_theme', isDarkMode ? 'dark' : 'light');
}

function applyTheme() {
  const body = document.body;
  const btn  = document.getElementById('themeBtn');
  if (isDarkMode) {
    body.classList.add('dark-mode');
    body.classList.remove('light-mode');
    btn.textContent = '🌙';
  } else {
    body.classList.add('light-mode');
    body.classList.remove('dark-mode');
    btn.textContent = '☀️';
  }
}

// ─────────────────────────────────────────
// 6. LANGUAGE TOGGLE (English ↔ Hindi)
// ─────────────────────────────────────────
function toggleLanguage() {
  currentLang = (currentLang === 'en') ? 'hi' : 'en';
  localStorage.setItem('lra_lang', currentLang);
  applyLanguage();
}

function applyLanguage() {
  const btn = document.getElementById('langBtn');
  btn.textContent = (currentLang === 'en') ? 'हि' : 'En';

  // Update all elements that have data-en and data-hi attributes
  document.querySelectorAll('[data-en]').forEach(el => {
    el.textContent = el.getAttribute('data-' + currentLang);
  });

  // Update placeholders if any have data-en-placeholder
  document.querySelectorAll('[data-en-placeholder]').forEach(el => {
    el.placeholder = el.getAttribute('data-' + currentLang + '-placeholder');
  });
}

// ─────────────────────────────────────────
// 7. PATIENT FORM — Add/Hide/Save
// ─────────────────────────────────────────
function showAddPatient() {
  document.getElementById('patientForm').classList.remove('hidden');
  // Scroll to form
  document.getElementById('patientForm').scrollIntoView({ behavior: 'smooth' });
}

function hideAddPatient() {
  document.getElementById('patientForm').classList.add('hidden');
  clearPatientForm();
}

function clearPatientForm() {
  ['pName','pAge','pGravida','pLMP','pAdmDate','pAdmTime',
   'pComplaint','pBP','pPulse','pCervix','pFHR','pNotes']
    .forEach(id => {
      const el = document.getElementById(id);
      if (el) el.value = '';
    });
  setDefaultDates(); // Reset dates to today
}

function setDefaultDates() {
  const today = new Date().toISOString().split('T')[0]; // "YYYY-MM-DD"
  const now   = new Date().toTimeString().slice(0,5);   // "HH:MM"
  const admDate = document.getElementById('pAdmDate');
  const admTime = document.getElementById('pAdmTime');
  if (admDate && !admDate.value) admDate.value = today;
  if (admTime && !admTime.value) admTime.value = now;
}

function savePatient() {
  const name = document.getElementById('pName').value.trim();
  if (!name) {
    alert(currentLang === 'en' ? 'Please enter patient name or ID.' : 'कृपया मरीज़ का नाम या ID दर्ज करें।');
    document.getElementById('pName').focus();
    return;
  }

  // Create patient object
  const patient = {
    id:        Date.now(), // Unique ID based on timestamp
    name:      name,
    age:       document.getElementById('pAge').value || '',
    gravida:   document.getElementById('pGravida').value || '',
    lmp:       document.getElementById('pLMP').value || '',
    admDate:   document.getElementById('pAdmDate').value || '',
    admTime:   document.getElementById('pAdmTime').value || '',
    complaint: document.getElementById('pComplaint').value || '',
    bp:        document.getElementById('pBP').value || '',
    pulse:     document.getElementById('pPulse').value || '',
    cervix:    document.getElementById('pCervix').value || '',
    fhr:       document.getElementById('pFHR').value || '',
    notes:     document.getElementById('pNotes').value || '',
    savedAt:   new Date().toISOString(),
  };

  // Add to list and save
  patients.unshift(patient); // unshift = add to beginning (newest first)
  saveToStorage();
  renderPatientList();
  hideAddPatient();

  // Success feedback
  const msg = currentLang === 'en' ? '✅ Patient saved!' : '✅ मरीज़ सेव हो गया!';
  showToast(msg);
}

// ─────────────────────────────────────────
// 8. PATIENT LIST RENDERING
// ─────────────────────────────────────────
function renderPatientList() {
  const listEl   = document.getElementById('patientList');
  const emptyEl  = document.getElementById('emptyState');

  if (patients.length === 0) {
    emptyEl.style.display = 'block';
    // Remove any patient cards
    document.querySelectorAll('.patient-card').forEach(c => c.remove());
    return;
  }

  emptyEl.style.display = 'none';

  // Remove old cards first
  document.querySelectorAll('.patient-card').forEach(c => c.remove());

  // Create a card for each patient
  patients.forEach((p, index) => {
    const card = document.createElement('div');
    card.className = 'patient-card';
    card.innerHTML = `
      <div class="patient-card-header">
        <div class="patient-name">${escapeHtml(p.name)}</div>
        <div class="patient-time">${formatTime(p.admDate, p.admTime)}</div>
      </div>
      <div class="patient-meta">
        ${p.age    ? `<span class="patient-tag">🎂 ${p.age}y</span>` : ''}
        ${p.gravida ? `<span class="patient-tag">${escapeHtml(p.gravida)}</span>` : ''}
        ${p.cervix  ? `<span class="patient-tag">🔍 ${p.cervix}cm</span>` : ''}
        ${p.bp      ? `<span class="patient-tag">💉 ${escapeHtml(p.bp)}</span>` : ''}
        ${p.fhr     ? `<span class="patient-tag">💓 FHR:${p.fhr}</span>` : ''}
      </div>
      <div class="patient-actions">
        <button class="btn-small btn-view" onclick="viewPatient(${index})">
          ${currentLang === 'en' ? 'View' : 'देखें'}
        </button>
        <button class="btn-small btn-delete" onclick="deletePatient(${index})">
          ${currentLang === 'en' ? 'Delete' : 'हटाएं'}
        </button>
      </div>
    `;
    listEl.appendChild(card);
  });
}

function viewPatient(index) {
  const p = patients[index];
  document.getElementById('patientModalTitle').textContent = p.name;

  // Calculate shock index if we have the data
  let shockHtml = '';
  if (p.pulse && p.bp) {
    const systolic = parseInt(p.bp.split('/')[0]);
    const si = (parseInt(p.pulse) / systolic).toFixed(2);
    const risk = si < 0.9 ? '🟢 Normal' : si < 1.0 ? '🟡 Borderline' : '🔴 HIGH RISK';
    shockHtml = `
      <div class="shock-alert" style="background:${si >= 1.0 ? 'var(--danger)' : si >= 0.9 ? 'var(--warning)' : 'var(--success)'}">
        Shock Index: ${si} — ${risk}
      </div>`;
  }

  // Calculate GA if LMP is present
  let gaHtml = '';
  if (p.lmp) {
    const ga = getGA(p.lmp);
    gaHtml = `<div class="detail-row">
      <span class="detail-label">Gestational Age</span>
      <span class="detail-value">${ga}</span>
    </div>`;
  }

  document.getElementById('patientModalBody').innerHTML = `
    <div class="detail-row">
      <span class="detail-label">Age</span>
      <span class="detail-value">${p.age || '—'}</span>
    </div>
    <div class="detail-row">
      <span class="detail-label">Gravida/Para</span>
      <span class="detail-value">${p.gravida || '—'}</span>
    </div>
    <div class="detail-row">
      <span class="detail-label">LMP</span>
      <span class="detail-value">${p.lmp || '—'}</span>
    </div>
    ${gaHtml}
    <div class="detail-row">
      <span class="detail-label">Admitted</span>
      <span class="detail-value">${p.admDate || '—'} ${p.admTime || ''}</span>
    </div>
    <div class="detail-row">
      <span class="detail-label">Complaint</span>
      <span class="detail-value">${escapeHtml(p.complaint) || '—'}</span>
    </div>
    <div class="detail-row">
      <span class="detail-label">BP</span>
      <span class="detail-value">${p.bp || '—'}</span>
    </div>
    <div class="detail-row">
      <span class="detail-label">Pulse</span>
      <span class="detail-value">${p.pulse ? p.pulse + ' bpm' : '—'}</span>
    </div>
    <div class="detail-row">
      <span class="detail-label">Cervical Dilation</span>
      <span class="detail-value">${p.cervix ? p.cervix + ' cm' : '—'}</span>
    </div>
    <div class="detail-row">
      <span class="detail-label">FHR</span>
      <span class="detail-value">${p.fhr ? p.fhr + ' bpm' : '—'}</span>
    </div>
    <div class="detail-row">
      <span class="detail-label">Notes</span>
      <span class="detail-value">${escapeHtml(p.notes) || '—'}</span>
    </div>
    ${shockHtml}
  `;

  document.getElementById('patientModal').classList.remove('hidden');
}

function closePatientModal() {
  document.getElementById('patientModal').classList.add('hidden');
}

function deletePatient(index) {
  const name = patients[index].name;
  const msg  = currentLang === 'en'
    ? `Delete patient "${name}"? This cannot be undone.`
    : `"${name}" को हटाएं? यह वापस नहीं होगा।`;

  if (confirm(msg)) {
    patients.splice(index, 1); // Remove 1 item at 'index'
    saveToStorage();
    renderPatientList();
    showToast(currentLang === 'en' ? '🗑️ Patient deleted.' : '🗑️ मरीज़ हटाया गया।');
  }
}

// ─────────────────────────────────────────
// 9. CALCULATORS
// ─────────────────────────────────────────

// Switch between calculator panels
function showCalc(name) {
  document.querySelectorAll('.calc-panel').forEach(p => p.classList.remove('active'));
  document.querySelectorAll('.calc-tab').forEach(b => b.classList.remove('active'));
  document.getElementById('calc-' + name).classList.add('active');

  // Find and highlight the button
  document.querySelectorAll('.calc-tab').forEach(b => {
    if (b.textContent.toLowerCase().includes(name.toLowerCase()) ||
        b.getAttribute('onclick').includes("'" + name + "'")) {
      b.classList.add('active');
    }
  });
}

// ── EDD Calculator ──────────────────────
function calcEDD() {
  const lmpVal = document.getElementById('eddLMP').value;
  if (!lmpVal) return;

  const lmp = new Date(lmpVal);
  // Naegele's Rule: LMP + 280 days (or +1 year, -3 months, +7 days)
  const edd = new Date(lmp);
  edd.setDate(edd.getDate() + 280);

  const eddStr   = edd.toDateString();
  const daysLeft = Math.round((edd - new Date()) / (1000 * 60 * 60 * 24));
  const weeksLeft = Math.round(daysLeft / 7);

  let countdown = '';
  if (daysLeft > 0) {
    countdown = `${daysLeft} days (${weeksLeft} weeks) remaining`;
  } else if (daysLeft < 0) {
    countdown = `${Math.abs(daysLeft)} days past EDD`;
  } else {
    countdown = '🎉 EDD is today!';
  }

  const resultEl = document.getElementById('eddResult');
  resultEl.classList.remove('hidden');
  resultEl.innerHTML = `
    <div class="result-value">📅 ${eddStr}</div>
    <div class="result-sub">${countdown}</div>
  `;
}

// ── Gestational Age ──────────────────────
function calcGA() {
  const lmpVal = document.getElementById('gaLMP').value;
  if (!lmpVal) return;

  const ga = getGA(lmpVal);
  const resultEl = document.getElementById('gaResult');
  resultEl.classList.remove('hidden');

  const weeks = parseInt(ga);
  let badge = '';
  if (weeks < 28)      badge = '<span class="result-badge badge-red">Preterm &lt;28w</span>';
  else if (weeks < 37) badge = '<span class="result-badge badge-yellow">Preterm 28–36w</span>';
  else if (weeks <= 41)badge = '<span class="result-badge badge-green">Term ✓</span>';
  else                 badge = '<span class="result-badge badge-red">Post-term &gt;41w</span>';

  resultEl.innerHTML = `
    <div class="result-value">🤰 ${ga}</div>
    <div class="result-sub">Weeks of pregnancy</div>
    ${badge}
  `;
}

// Helper: returns "X weeks Y days" string
function getGA(lmpVal) {
  const lmp     = new Date(lmpVal);
  const today   = new Date();
  const diffMs  = today - lmp;
  const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));
  const weeks   = Math.floor(diffDays / 7);
  const days    = diffDays % 7;
  return `${weeks}w ${days}d`;
}

// ── Bishop Score ──────────────────────────
function calcBishop() {
  const d  = parseInt(document.getElementById('bDilation').value);
  const e  = parseInt(document.getElementById('bEffacement').value);
  const s  = parseInt(document.getElementById('bStation').value);
  const c  = parseInt(document.getElementById('bConsistency').value);
  const p  = parseInt(document.getElementById('bPosition').value);

  const total = d + e + s + c + p;

  let interpretation = '';
  let badgeClass = '';

  if (total <= 5) {
    interpretation = 'Unfavourable — Cervical ripening advised before induction';
    badgeClass = 'badge-red';
  } else if (total <= 8) {
    interpretation = 'Intermediate — May need ripening; proceed with caution';
    badgeClass = 'badge-yellow';
  } else {
    interpretation = 'Favourable — Cervix ready for induction';
    badgeClass = 'badge-green';
  }

  const resultEl = document.getElementById('bishopResult');
  resultEl.classList.remove('hidden');
  resultEl.innerHTML = `
    <div class="result-value">Bishop Score: ${total}/13</div>
    <div class="result-sub">${interpretation}</div>
    <span class="result-badge ${badgeClass}">${total <= 5 ? 'Unfavourable' : total <= 8 ? 'Intermediate' : 'Favourable'}</span>
  `;
}

// ── Shock Index ──────────────────────────
function calcShock() {
  const pulse = parseFloat(document.getElementById('siPulse').value);
  const sbp   = parseFloat(document.getElementById('siSBP').value);

  if (!pulse || !sbp || sbp === 0) return;

  const si = (pulse / sbp).toFixed(2);
  const resultEl = document.getElementById('shockResult');
  resultEl.classList.remove('hidden');

  let interp = '', badge = '';
  if (si < 0.9) {
    interp = 'Normal haemodynamic state';
    badge  = '<span class="result-badge badge-green">✓ Stable</span>';
  } else if (si < 1.0) {
    interp = 'Borderline — monitor closely';
    badge  = '<span class="result-badge badge-yellow">⚠ Borderline</span>';
  } else if (si < 1.4) {
    interp = 'Mild shock — begin resuscitation';
    badge  = '<span class="result-badge badge-red">🔴 Shock</span>';
  } else {
    interp = 'Severe haemodynamic compromise — EMERGENCY';
    badge  = '<span class="result-badge badge-red">🚨 SEVERE SHOCK</span>';
  }

  resultEl.innerHTML = `
    <div class="result-value">SI = ${si}</div>
    <div class="result-sub">${interp}</div>
    ${badge}
  `;
}

// ─────────────────────────────────────────
// 10. CONTRACTION TIMER
// ─────────────────────────────────────────
function startContraction() {
  if (timerRunning) return;

  timerRunning = true;
  timerStart   = Date.now();
  timerSeconds = 0;

  document.getElementById('startBtn').classList.add('hidden');
  document.getElementById('stopBtn').classList.remove('hidden');
  document.getElementById('timerStatus').setAttribute('data-en', 'Contraction in progress...');
  document.getElementById('timerStatus').textContent = 
    currentLang === 'en' ? 'Contraction in progress...' : 'संकुचन जारी है...';

  // Update display every 100ms for smooth counting
  timerInterval = setInterval(() => {
    timerSeconds = Math.floor((Date.now() - timerStart) / 1000);
    document.getElementById('timerDisplay').textContent = formatSeconds(timerSeconds);
  }, 100);
}

function stopContraction() {
  if (!timerRunning) return;

  clearInterval(timerInterval);
  timerRunning = false;

  const duration = Math.floor((Date.now() - timerStart) / 1000);
  const now      = new Date();

  // Calculate interval since last contraction
  let interval = null;
  if (contractions.length > 0) {
    const last = contractions[contractions.length - 1];
    interval = Math.floor((timerStart - last.startTime) / 1000); // seconds
  }

  contractions.push({
    startTime: timerStart,
    duration:  duration,
    interval:  interval,
    time:      now.toTimeString().slice(0,5),
  });

  document.getElementById('startBtn').classList.remove('hidden');
  document.getElementById('stopBtn').classList.add('hidden');
  document.getElementById('timerDisplay').textContent = '00:00';
  document.getElementById('timerStatus').textContent =
    currentLang === 'en' ? 'Press START when next contraction begins' : 'अगले संकुचन पर START दबाएं';

  updateContractionStats();
  renderContractionLog();
}

function resetTimer() {
  clearInterval(timerInterval);
  timerRunning = false;
  timerSeconds = 0;
  contractions = [];

  document.getElementById('timerDisplay').textContent = '00:00';
  document.getElementById('startBtn').classList.remove('hidden');
  document.getElementById('stopBtn').classList.add('hidden');

  updateContractionStats();
  renderContractionLog();
}

function updateContractionStats() {
  const count = contractions.length;
  document.getElementById('statCount').textContent = count;

  if (count === 0) {
    document.getElementById('statAvgDuration').textContent = '--';
    document.getElementById('statAvgInterval').textContent = '--';
    document.getElementById('statFrequency').textContent   = '--';
    return;
  }

  const avgDur = Math.round(contractions.reduce((s,c) => s + c.duration, 0) / count);
  document.getElementById('statAvgDuration').textContent = formatSeconds(avgDur);

  const withInterval = contractions.filter(c => c.interval !== null);
  if (withInterval.length > 0) {
    const avgInt = Math.round(withInterval.reduce((s,c) => s + c.interval, 0) / withInterval.length);
    document.getElementById('statAvgInterval').textContent = formatSeconds(avgInt);

    // Frequency: how many per 10 minutes
    const freq = (600 / avgInt).toFixed(1);
    document.getElementById('statFrequency').textContent = freq;
  }
}

function renderContractionLog() {
  const logEl = document.getElementById('contractionEntries');

  if (contractions.length === 0) {
    logEl.innerHTML = `<p class="muted-text">${currentLang === 'en' ? 'No contractions recorded yet.' : 'अभी कोई संकुचन नहीं।'}</p>`;
    return;
  }

  logEl.innerHTML = '';
  // Show newest first
  [...contractions].reverse().forEach((c, i) => {
    const num = contractions.length - i;
    const div = document.createElement('div');
    div.className = 'contraction-entry';
    div.innerHTML = `
      <span class="entry-num">#${num}</span>
      <span class="entry-duration">⏱ ${formatSeconds(c.duration)}</span>
      <span class="entry-interval">${c.interval ? '↔ ' + formatSeconds(c.interval) : '—'}</span>
      <span class="entry-time">${c.time}</span>
    `;
    logEl.appendChild(div);
  });
}

// ─────────────────────────────────────────
// 11. EMERGENCY PROTOCOLS
// ─────────────────────────────────────────

const emergencyData = {
  pph: {
    title: '🩸 PPH Protocol',
    body: `
      <p style="color:var(--danger);font-weight:700;margin-bottom:14px">
        CALL FOR HELP IMMEDIATELY — Senior doctor + Anaesthesia + Blood bank
      </p>

      <div class="protocol-step">
        <div class="step-num">1</div>
        <div class="step-text">
          <strong>Rub the uterus</strong>
          Bimanual compression if atony. Call team.
        </div>
      </div>

      <div class="protocol-step">
        <div class="step-num">2</div>
        <div class="step-text">
          <strong>IV Access + Bloods</strong>
          2 large-bore IVs. FBC, coag, crossmatch. Begin fluids.
        </div>
      </div>

      <div class="protocol-step">
        <div class="step-num">3</div>
        <div class="step-text">
          <strong>Oxytocin</strong>
        </div>
      </div>
      <div class="drug-box">
        <div class="drug-name">Oxytocin</div>
        <div class="drug-dose">20 units in 500mL NS — run fast, then 40 units/hour</div>
      </div>

      <div class="protocol-step">
        <div class="step-num">4</div>
        <div class="step-text">
          <strong>Second-line uterotonic</strong>
        </div>
      </div>
      <div class="drug-box">
        <div class="drug-name">Ergometrine</div>
        <div class="drug-dose">0.5mg IM/IV (NOT in hypertension)</div>
      </div>
      <div class="drug-box">
        <div class="drug-name">Carboprost (PGF2α)</div>
        <div class="drug-dose">250mcg IM every 15 min, max 8 doses (NOT in asthma)</div>
      </div>
      <div class="drug-box">
        <div class="drug-name">Misoprostol</div>
        <div class="drug-dose">800mcg sublingual/rectal</div>
      </div>

      <div class="protocol-step">
        <div class="step-num">5</div>
        <div class="step-text">
          <strong>Tranexamic Acid</strong>
        </div>
      </div>
      <div class="drug-box">
        <div class="drug-name">TXA</div>
        <div class="drug-dose">1g IV over 10 min — give within 3 hours of delivery</div>
      </div>

      <div class="protocol-step">
        <div class="step-num">6</div>
        <div class="step-text">
          <strong>Surgical escalation</strong>
          Balloon tamponade → B-Lynch suture → Hysterectomy if needed
        </div>
      </div>

      <p style="font-size:12px;color:var(--text-secondary);margin-top:16px">
        ⚠️ Reference only. Follow your institutional protocol.
      </p>
    `
  },

  eclampsia: {
    title: '⚡ Eclampsia Protocol',
    body: `
      <p style="color:var(--em-eclampsia);font-weight:700;margin-bottom:14px">
        CALL FOR HELP — Protect airway — Left lateral position
      </p>

      <div class="protocol-step">
        <div class="step-num">1</div>
        <div class="step-text">
          <strong>Airway & Safety</strong>
          Left lateral tilt. Protect from injury. O₂ by mask. Don't restrain.
        </div>
      </div>

      <div class="protocol-step">
        <div class="step-num">2</div>
        <div class="step-text">
          <strong>Magnesium Sulphate — Loading Dose</strong>
        </div>
      </div>
      <div class="drug-box">
        <div class="drug-name">MgSO₄ 4g IV loading</div>
        <div class="drug-dose">4g in 20mL (20% solution) IV over 5–10 min</div>
      </div>
      <div class="drug-box">
        <div class="drug-name">MgSO₄ 10g IM simultaneously</div>
        <div class="drug-dose">5g in each buttock (50% solution + 1mL lignocaine)</div>
      </div>

      <div class="protocol-step">
        <div class="step-num">3</div>
        <div class="step-text">
          <strong>Maintenance</strong>
        </div>
      </div>
      <div class="drug-box">
        <div class="drug-name">MgSO₄ maintenance</div>
        <div class="drug-dose">5g IM every 4 hours OR 1–2g/hour IV for 24 hours post-delivery</div>
      </div>

      <div class="protocol-step">
        <div class="step-num">4</div>
        <div class="step-text">
          <strong>Antihypertensives (if BP ≥160/110)</strong>
        </div>
      </div>
      <div class="drug-box">
        <div class="drug-name">Labetalol IV</div>
        <div class="drug-dose">20mg IV, repeat 40mg then 80mg every 10 min (max 300mg)</div>
      </div>
      <div class="drug-box">
        <div class="drug-name">Hydralazine IV</div>
        <div class="drug-dose">5mg IV every 15–20 min (max 20mg)</div>
      </div>
      <div class="drug-box">
        <div class="drug-name">Nifedipine oral</div>
        <div class="drug-dose">10mg oral, repeat after 30 min if needed</div>
      </div>

      <div class="protocol-step">
        <div class="step-num">5</div>
        <div class="step-text">
          <strong>Toxicity watch (MgSO₄)</strong>
          Check: RR &gt;12, urine &gt;25mL/hr, knee jerk present
        </div>
      </div>
      <div class="drug-box">
        <div class="drug-name">Antidote: Calcium Gluconate</div>
        <div class="drug-dose">10mL of 10% solution IV over 3 min</div>
      </div>

      <div class="protocol-step">
        <div class="step-num">6</div>
        <div class="step-text">
          <strong>Delivery</strong>
          Plan delivery after stabilisation — mode depends on obstetric factors
        </div>
      </div>

      <p style="font-size:12px;color:var(--text-secondary);margin-top:16px">
        ⚠️ Reference only. Follow your institutional protocol.
      </p>
    `
  },

  nrp: {
    title: '👶 NRP — Neonatal Resuscitation',
    body: `
      <p style="color:var(--em-nrp);font-weight:700;margin-bottom:14px">
        GOLDEN MINUTE — Act fast, call paediatrician
      </p>

      <div class="protocol-step">
        <div class="step-num">1</div>
        <div class="step-text">
          <strong>Initial steps (first 30 sec)</strong>
          Warm → Dry → Stimulate → Position → Clear airway
        </div>
      </div>

      <div class="protocol-step">
        <div class="step-num">2</div>
        <div class="step-text">
          <strong>Assess at 30 seconds</strong>
          • Breathing/crying? • HR &gt;100? • Good tone?
        </div>
      </div>

      <div class="protocol-step">
        <div class="step-num">3</div>
        <div class="step-text">
          <strong>PPV if HR &lt;100 or apnoea</strong>
          Positive Pressure Ventilation — 40–60 breaths/min with BVM
        </div>
      </div>

      <div class="protocol-step">
        <div class="step-num">4</div>
        <div class="step-text">
          <strong>Chest compressions if HR &lt;60</strong>
          3:1 ratio (3 compressions : 1 breath) — 90 compressions/min
        </div>
      </div>

      <div class="protocol-step">
        <div class="step-num">5</div>
        <div class="step-text">
          <strong>Epinephrine if HR &lt;60 after CPR</strong>
        </div>
      </div>
      <div class="drug-box">
        <div class="drug-name">Epinephrine (Adrenaline)</div>
        <div class="drug-dose">0.1–0.3mL/kg of 1:10,000 solution IV or ETT</div>
      </div>

      <p style="font-size:12px;color:var(--text-secondary);margin-top:16px">
        ⚠️ Reference only. Follow NRP 8th edition guidelines.
      </p>
    `
  },

  cord: {
    title: '🚨 Cord Prolapse',
    body: `
      <p style="color:var(--em-cord);font-weight:700;margin-bottom:14px">
        OBSTETRIC EMERGENCY — Every minute counts for fetal survival
      </p>

      <div class="protocol-step">
        <div class="step-num">1</div>
        <div class="step-text">
          <strong>CALL EMERGENCY NOW</strong>
          Shout for help. Activate emergency response. Call theatre.
        </div>
      </div>

      <div class="protocol-step">
        <div class="step-num">2</div>
        <div class="step-text">
          <strong>Relieve cord compression immediately</strong>
          Push presenting part UP with examining hand. Do NOT remove hand.
        </div>
      </div>

      <div class="protocol-step">
        <div class="step-num">3</div>
        <div class="step-text">
          <strong>Position patient</strong>
          Knee-chest position OR steep Trendelenburg (head down, hips up)
        </div>
      </div>

      <div class="protocol-step">
        <div class="step-num">4</div>
        <div class="step-text">
          <strong>Keep cord warm and moist</strong>
          Wrap in warm saline soaked gauze. Do NOT handle cord unnecessarily.
        </div>
      </div>

      <div class="protocol-step">
        <div class="step-num">5</div>
        <div class="step-text">
          <strong>O₂ and IV access</strong>
          High-flow O₂ by mask. IV access. Inform neonatologist.
        </div>
      </div>

      <div class="protocol-step">
        <div class="step-num">6</div>
        <div class="step-text">
          <strong>Emergency CS or assisted delivery</strong>
          Decision by senior obstetrician. If fully dilated → forceps/ventouse.
          Otherwise → immediate Caesarean section.
        </div>
      </div>

      <p style="font-size:12px;color:var(--text-secondary);margin-top:16px">
        ⚠️ Reference only. Follow your institutional protocol.
      </p>
    `
  }
};

function showEmergency(type) {
  const data = emergencyData[type];
  if (!data) return;

  document.getElementById('modalTitle').textContent = data.title;
  document.getElementById('modalBody').innerHTML    = data.body;
  document.getElementById('emergencyModal').classList.remove('hidden');
}

function closeModal() {
  document.getElementById('emergencyModal').classList.add('hidden');
}

// ─────────────────────────────────────────
// 12. PWA — Progressive Web App
// ─────────────────────────────────────────
function registerServiceWorker() {
  if ('serviceWorker' in navigator) {
    navigator.serviceWorker.register('sw.js')
      .then(() => console.log('✅ Service Worker registered'))
      .catch(err => console.log('Service Worker error:', err));
  }
}

// Capture install prompt for Android Chrome
window.addEventListener('beforeinstallprompt', (e) => {
  e.preventDefault();
  deferredInstallPrompt = e;
  // Show install card
  document.getElementById('installCard').style.display = 'block';
});

function installApp() {
  if (deferredInstallPrompt) {
    deferredInstallPrompt.prompt();
    deferredInstallPrompt.userChoice.then((choice) => {
      if (choice.outcome === 'accepted') {
        showToast('✅ App installed!');
      }
      deferredInstallPrompt = null;
    });
  } else {
    // iOS instructions
    alert(currentLang === 'en'
      ? 'On iPhone/iPad: tap the Share button (rectangle with arrow), then tap "Add to Home Screen"'
      : 'iPhone/iPad पर: Share बटन दबाएं, फिर "Add to Home Screen" दबाएं'
    );
  }
}

// ─────────────────────────────────────────
// 13. UTILITY FUNCTIONS
// ─────────────────────────────────────────

// Format seconds as MM:SS
function formatSeconds(s) {
  const m = Math.floor(s / 60);
  const sec = s % 60;
  return `${String(m).padStart(2,'0')}:${String(sec).padStart(2,'0')}`;
}

// Format date and time for display
function formatTime(date, time) {
  if (!date) return '';
  const d = new Date(date + 'T00:00:00');
  const options = { day: 'numeric', month: 'short' };
  return d.toLocaleDateString('en-IN', options) + (time ? ' ' + time : '');
}

// Prevent XSS — convert special characters in user input
function escapeHtml(str) {
  if (!str) return '';
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

// Show a brief toast notification
function showToast(msg) {
  // Remove old toast if exists
  const old = document.getElementById('toast');
  if (old) old.remove();

  const toast = document.createElement('div');
  toast.id = 'toast';
  toast.textContent = msg;
  toast.style.cssText = `
    position: fixed;
    bottom: 90px;
    left: 50%;
    transform: translateX(-50%);
    background: var(--bg-secondary);
    color: var(--text-primary);
    border: 1px solid var(--bg-tertiary);
    padding: 12px 24px;
    border-radius: 50px;
    font-weight: 600;
    font-size: 14px;
    z-index: 999;
    box-shadow: 0 4px 20px rgba(0,0,0,0.4);
    white-space: nowrap;
    animation: fadeIn 0.2s ease;
  `;
  document.body.appendChild(toast);

  // Auto-remove after 2.5 seconds
  setTimeout(() => { if (toast) toast.remove(); }, 2500);
}

// Close modals when pressing Escape key
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') {
    closeModal();
    closePatientModal();
  }
});
