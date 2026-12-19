/**
 * KiAi Web - Coach de movimiento con IA local
 * Versión PWA - 100% offline tras primera carga
 */

import { CoachIA } from './coach-ia.mjs';

// ─── Configuración ─────────────────────────────────────────────────────────
const $ = id => document.getElementById(id);
const VERSION = '0.1.0';
const VENDOR = '/vendor/';
const EDGES = [[11,12],[11,13],[13,15],[12,14],[14,16],[11,23],[12,24],[23,24],[23,25],[25,27],[27,31],[24,26],[26,28],[28,32]];

// Elementos DOM
const video = $('video');
const canvas = $('canvas');
const ctx = canvas.getContext('2d');

let detector = null;
let stream = null;
let active = false;
let busy = false;
let generation = 0;
let raf = 0;
let epoch = 0;
let lastFrame = -1;
let sourceKind = null;
let lastResult = 0;
let lastSpeak = 0;
let session = null;
let current = {};
let stable = null;
let calibration = null;
let calStart = 0;
let loading = null;
let pose = null;
let frameGeneration = -1;
let frameEpoch = 0;

// ─── Utilidades ────────────────────────────────────────────────────────────
function read(key, fallback) { try { return JSON.parse(localStorage.getItem(key)) ?? fallback } catch { return fallback } }
function write(key, val) { try { localStorage.setItem(key, JSON.stringify(val)); return true } catch { $('status').textContent = 'No se pudo persistir en el navegador'; return false } }

const say = t => {
  if ($('voice').checked && window.speechSynthesis && performance.now() - lastSpeak > 3500) {
    lastSpeak = performance.now();
    const u = new SpeechSynthesisUtterance(t);
    u.lang = 'es-AR';
    speechSynthesis.cancel();
    speechSynthesis.speak(u);
  }
};

const mirror = () => {
  const vp = document.querySelector('.viewport');
  if (vp) vp.classList.toggle('mirror', sourceKind === 'webcam' && $('mirror').checked);
};

async function devices() {
  try {
    if (!navigator.mediaDevices?.enumerateDevices) throw Error('Cámara no disponible');
    const old = $('device').value;
    const list = await navigator.mediaDevices.enumerateDevices();
    $('device').replaceChildren(new Option('Cámara predeterminada', ''));
    for (const d of list.filter(d => d.kind === 'videoinput' && d.deviceId)) {
      $('device').append(new Option(d.label || 'Cámara ' + ($('device').length), d.deviceId));
    }
    if ([...$('device').options].some(o => o.value === old)) $('device').value = old;
  } catch (e) { $('status').textContent = e.message }
}

function cancelCalibration(message = '') {
  calibration = null;
  $('calStatus').textContent = message;
}

// ─── MediaPipe Model ───────────────────────────────────────────────────────
async function model() {
  if (pose) return pose;
  if (loading) return loading;

  loading = (async () => {
    if (!window.Pose) {
      await new Promise((resolve, reject) => {
        const s = document.createElement('script');
        s.src = VENDOR + 'pose.js';
        let timer = setTimeout(() => { s.remove(); reject(new Error('Tiempo de carga agotado')); }, 25000);
        s.onload = () => { clearTimeout(timer); resolve(); };
        s.onerror = () => { clearTimeout(timer); s.remove(); reject(new Error('No se pudo cargar MediaPipe')); };
        document.head.append(s);
      });
    }
    const p = new Pose({ locateFile: f => VENDOR + f });
    p.setOptions({ modelComplexity: 1, smoothLandmarks: true, enableSegmentation: false, minDetectionConfidence: 0.65, minTrackingConfidence: 0.65 });
    p.onResults(r => { if (pose === p) results(r); });
    await Promise.race([p.initialize(), new Promise((_, reject) => setTimeout(() => reject(new Error('El motor no terminó de inicializarse')), 25000))]);
    pose = p;
    return p;
  })();
  try { return await loading; } finally { loading = null; }
}

// ─── Drawing ──────────────────────────────────────────────────────────────
function draw(points) {
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  if (!points) return;
  ctx.strokeStyle = '#e4bd6b';
  ctx.fillStyle = '#fff3d7';
  ctx.lineWidth = 3;
  const ok = i => points[i] && points[i].visibility >= 0.65;
  for (const [a, b] of EDGES) {
    if (!ok(a) || !ok(b)) continue;
    ctx.beginPath();
    ctx.moveTo(points[a].x * canvas.width, points[a].y * canvas.height);
    ctx.lineTo(points[b].x * canvas.width, points[b].y * canvas.height);
    ctx.stroke();
  }
  for (let i = 0; i < points.length; i++) {
    if (!ok(i)) continue;
    ctx.beginPath();
    ctx.arc(points[i].x * canvas.width, points[i].y * canvas.height, 4, 0, Math.PI * 2);
    ctx.fill();
  }
}

// ─── Heartbeat / Process Watcher ─────────────────────────────────────────────
// Detecta si el backend (binario Go que sirve la app) muere y libera la cámara
let heartbeatTimer = null;
let heartbeatFailures = 0;
const HEARTBEAT_INTERVAL = 5000; // 5 segundos
const HEARTBEAT_MAX_FAILURES = 3; // 3 fallos = 15s sin backend

async function heartbeatCheck() {
  // Defensive: no hacer nada si el documento está oculto (previene comportamiento inesperado en Firefox)
  if (document.hidden) return;
  
  try {
    // Intentar alcanzar un endpoint simple del backend (service worker o health check)
    // Usamos fetch con cache: 'no-store' para forzar petición de red
    const res = await fetch('/sw.js', { method: 'HEAD', cache: 'no-store' });
    if (res.ok) {
      heartbeatFailures = 0;
      return;
    }
    throw new Error(`HTTP ${res.status}`);
  } catch (e) {
    heartbeatFailures++;
    if (heartbeatFailures >= HEARTBEAT_MAX_FAILURES && active) {
      console.warn('[Heartbeat] Backend no responde tras', HEARTBEAT_MAX_FAILURES, 'intentos — liberando cámara');
      stop();
      $('status').textContent = 'Backend desconectado. Cámara liberada. Usá "Detener" para apagar correctamente.';
      // Mostrar aviso persistente
      if (!$('backend-dead-warning')) {
        const warn = document.createElement('div');
        warn.id = 'backend-dead-warning';
        warn.style.cssText = 'position:fixed;top:10px;right:10px;background:#c0392b;color:#fff;padding:12px 16px;border-radius:8px;z-index:9999;font-weight:600;box-shadow:0 4px 12px rgba(0,0,0,0.3);max-width:300px;';
        warn.innerHTML = '⚠️ Backend desconectado.<br>La cámara fue liberada automáticamente.<br><small>Usá el botón "Detener" para cerrar correctamente la próxima vez.</small>';
        document.body.appendChild(warn);
        setTimeout(() => warn.remove(), 15000);
      }
    }
  }
}

function startHeartbeat() {
  if (heartbeatTimer) return;
  heartbeatFailures = 0;
  heartbeatTimer = setInterval(heartbeatCheck, HEARTBEAT_INTERVAL);
  // Primera comprobación inmediata
  heartbeatCheck();
}

function stopHeartbeat() {
  if (heartbeatTimer) {
    clearInterval(heartbeatTimer);
    heartbeatTimer = null;
  }
  heartbeatFailures = 0;
}

// ─── State ─────────────────────────────────────────────────────────────────
let refs = read('kiai.refs.v1', {}), history = read('kiai.history.v1', []);
if (!window.KiAi?.validBackup({ schema: 1, references: refs, history: [] })) refs = {};
if (!window.KiAi?.validBackup({ schema: 1, references: {}, history })) history = [];

let poseData = null;
let lastSpeakTime = 0;

// ─── Coach IA Integration ──────────────────────────────────────────────────

// Inicializar Coach IA
CoachIA.inicializar({ modo: 'local' });

// Elementos UI Coach IA
const coachIAStatus = $('coach-ia-status');
const coachIAStatusText = $('coach-ia-status-text');
const coachIAAnalyzeBtn = $('coach-ia-analyze');
const coachIAClearBtn = $('coach-ia-clear');
const coachIAAnalysisDiv = $('coach-ia-analysis');
const coachIAAnalysisTime = $('analysis-time');
const coachIAAnalysisCount = $('analysis-feedback-count');

// Inicializar UI
function actualizarUIModoCoachIA() {
  coachIAStatus.className = 'coach-ia-status local';
  coachIAStatusText.textContent = 'Modo Local (Offline, $0) — Listo';
}
actualizarUIModoCoachIA();

// Event listeners Coach IA
$('coach-ia-analyze').onclick = (async function() {
  const btn = $('coach-ia-analyze');
  btn.disabled = true;
  btn.innerHTML = '<span class="coach-ia-spinner"></span> Analizando...';
  
  try {
    const resultado = await CoachIA.analizar();
    renderizarAnalisisCoachIA(resultado);
    $('status').textContent = 'Análisis local completado en ' + resultado.tiempoMs + 'ms';
  } catch (e) {
    console.error('[CoachIA] Error:', e);
    $('status').textContent = 'Error en análisis: ' + e.message;
  } finally {
    btn.disabled = false;
    btn.innerHTML = 'Analizar y Priorizar';
  }
});

$('coach-ia-clear').onclick = function() {
  CoachIA.limpiarHistorial();
  renderizarListaFeedbackCoachIA();
  $('coach-ia-analysis').style.display = 'none';
  $('status').textContent = 'Historial de Coach IA limpiado';
};

// ─── Render Coach IA ───────────────────────────────────────────────────────
function renderizarListaFeedbackCoachIA() {
  const historial = CoachIA.getHistorial();
  const lista = $('coach-ia-feedback-list');

  if (historial.length === 0) {
    lista.innerHTML = `
      <div class="coach-ia-empty">
        <div class="coach-ia-empty-icon">📝</div>
        <p class="coach-ia-empty-text">No hay diferencias sostenidas registradas todavía.</p>
      </div>
    `;
    return;
  }

  lista.innerHTML = historial.slice(-10).reverse().map(fb => `
    <div class="coach-ia-feedback-item">
      <div class="feedback-meta">
        <span>${fb.tecnica}</span>
        <span>${fb.modo}</span>
        <span>${new Date(fb.timestamp).toLocaleTimeString()}</span>
      </div>
      <div class="feedback-text">${fb.feedback}</div>
    </div>
  `).join('');
}

function renderizarAnalisisCoachIA(resultado) {
  if (!resultado) return;

  const analysisDiv = $('coach-ia-analysis');
  analysisDiv.style.display = 'block';

  $('analysis-time').textContent = `Tiempo: ${resultado.tiempoMs}ms`;
  $('analysis-feedback-count').textContent = `Feedback: ${resultado.totalFeedback || 0}`;

  const temasDiv = $('coach-ia-temas');
  const resumenDiv = $('coach-ia-resumen');

  if (resultado.temas && resultado.temas.length > 0) {
    temasDiv.innerHTML = resultado.temas.map((tema, idx) => `
      <div class="coach-ia-tema prioridad-${tema.prioridad || idx + 1}">
        <div class="coach-ia-tema-header">
          <div class="coach-ia-tema-nombre">
            <span class="coach-ia-tema-label">${tema.tema}</span>
            <div class="coach-ia-tema-badges">
              <span class="coach-ia-badge frecuencia">${tema.frecuencia} menciones</span>
              <span class="coach-ia-badge severidad-${tema.severidad}">${tema.severidad}</span>
            </div>
          </div>
          <span class="coach-ia-tema-prioridad">Prioridad #${tema.prioridad}</span>
        </div>
        <ul class="coach-ia-tema-correcciones">
          ${(tema.correcciones || []).map(c => `<li>${c}</li>`).join('')}
        </ul>
      </div>
    `).join('');
  } else {
    temasDiv.innerHTML = '<p style="color:#888; text-align:center; padding:20px;">No se detectaron temas con feedback suficiente</p>';
  }

  if (resultado.resumen) {
    $('coach-ia-resumen').innerHTML = `<strong>Resumen:</strong> ${resultado.resumen}`;
    $('coach-ia-resumen').style.display = 'block';
  } else {
    $('coach-ia-resumen').style.display = 'none';
  }
}

// ─── Feedback automático desde sesiones ────────────────────────────────────
function agregarFeedbackDesdeSesion(tech, feedback, correcciones, score) {
  if (!feedback || !feedback.trim()) return;

  CoachIA.agregarFeedback({
    tecnica: tech,
    modo: 'local',
    feedback: feedback,
    correcciones: Array.isArray(correcciones) ? correcciones : [correcciones].filter(Boolean),
    score: score,
    fuente: 'sesion'
  });

  const lista = $('coach-ia-feedback-list');
  if (lista) renderizarListaFeedbackCoachIA();
}

// ─── E.compare Integration ─────────────────────────────────────────────────
// Capturar issues reales de E.compare
const originalResults = results;
results = function(r) {
  originalResults.call(this, r);

  if (active && r && r.issues && r.issues.length > 0) {
    const tech = $('tech').value;
    const score = typeof r.score === 'number' ? r.score : null;

    r.issues.forEach(issue => {
      const feedback = `${tech}: ${E.LABELS[issue.key]} diferencia de ${Math.round(Math.abs(issue.delta))}°`;
      const correccion = `Revisá ${E.LABELS[issue.key]}: diferencia de ${Math.round(Math.abs(issue.delta))}°`;
      agregarFeedbackDesdeSesion(tech, feedback, [correccion], score);
    });
  }

  // Actualizar barra de progreso con score REAL de E.compare
  if (active && typeof r.score === 'number') {
    const tech = $('tech').value;
    updateTechniqueProgress(tech, r.score);
  }
};

// ─── Streak / Racha diaria ─────────────────────────────────────────────────
function loadStreak() {
  const today = new Date().toISOString().split('T')[0];
  const data = read('kiai.streak.v1', { lastDate: null, count: 0 });
  if (data.lastDate === today) return data.count;
  const yesterday = new Date(Date.now() - 86400000).toISOString().split('T')[0];
  if (data.lastDate === yesterday) return data.count;
  return 0;
}

function saveStreak(count) {
  const today = new Date().toISOString().split('T')[0];
  write('kiai.streak.v1', { lastDate: today, count });
  updateStreakUI(count);
}

function updateStreakUI(count) {
  const badge = $('streakBadge');
  const countEl = $('streakCount');
  if (count > 0) {
    badge.classList.remove('hidden');
    countEl.textContent = count;
  } else {
    badge.classList.add('hidden');
  }
}

function incrementStreak() {
  const today = new Date().toISOString().split('T')[0];
  const data = read('kiai.streak.v1', { lastDate: null, count: 0 });
  const yesterday = new Date(Date.now() - 86400000).toISOString().split('T')[0];
  let newCount = 1;
  if (data.lastDate === today) newCount = data.count;
  else if (data.lastDate === yesterday) newCount = data.count + 1;
  saveStreak(newCount);
}

// Inicializar streak
updateStreakUI(loadStreak());

// ─── Technique Progress Bar ────────────────────────────────────────────────
function updateTechniqueProgress(tech, percent) {
  const bar = $('techniqueProgressBar');
  const container = $('techniqueProgress');
  if (bar && container) {
    const valid = Number.isFinite(percent);
    const value = valid ? Math.max(0, Math.min(100, percent)) : 0;
    bar.style.width = value + '%';
    if (valid) container.setAttribute('aria-valuenow', Math.round(value));
    else container.removeAttribute('aria-valuenow');
  }
}

// ─── Session Management ────────────────────────────────────────────────────
function refresh() {
  if (window.speechSynthesis) speechSynthesis.cancel();
  $('tracking').textContent = 'Sin medición actual';
  epoch++;
  if (window.KiAiMotionUI) window.KiAiMotionUI.reset();
  const ref = refs[$('tech').value];
  $('refStatus').textContent = ref ? 'Referencia guardada: ' + new Date(ref.date).toLocaleString() : 'Sin referencia. Usá una postura aprobada por un instructor.';
  current = {}; $('angles').replaceChildren(); cancelCalibration();
  $('deleteRef').disabled = !ref; $('capture').disabled = true;
  if (window.KiAi?.Stability) stable = new window.KiAi.Stability();
  else stable = { update: () => null, reset: () => {} };
  $('score').textContent = '—'; $('feedback').textContent = 'Esperando una postura visible.';
}

function showHistory() {
  $('history').replaceChildren();
  if (!history.length) { $('history').textContent = 'Sin sesiones todavía.'; return; }
  for (const s of history.slice(0, 12)) {
    const d = document.createElement('div'); d.className = 'historyline';
    d.textContent = `${new Date(s.date).toLocaleString()} · ${s.tech} · ${s.frames} muestras · similitud media ${s.score ?? '—'} · ${s.source}`;
    $('history').append(d);
  }
}

function finish() {
  if (!session) return;
  if (!session.frames) { session = null; return; }
  history.unshift({ date: session.date, tech: session.tech, frames: session.frames, score: session.frames ? Math.round(session.sum / session.frames) : null, source: session.source });
  history = history.slice(0, 100);
  if (!write('kiai.history.v1', history)) $('historyNotice').textContent = 'No se guardó en disco. Exportá el historial antes de cerrar.';
  session = null; showHistory();
}

function clearFrame() {
  if (window.speechSynthesis) speechSynthesis.cancel();
  epoch++; if (window.KiAiMotionUI) window.KiAiMotionUI.reset('Medición interrumpida. Volvé a la posición inicial.');
  current = {}; lastResult = 0; cancelCalibration(); if (window.KiAi?.Stability) stable = new window.KiAi.Stability(); else stable = { reset: () => {} };
  $('capture').disabled = true; $('score').textContent = '—'; $('angles').replaceChildren(); $('feedback').textContent = 'Sin medición válida.'; $('tracking').textContent = 'Sin señal'; ctx.clearRect(0, 0, canvas.width, canvas.height);
}

function stop() {
  if (window.KiAiMotionUI) window.KiAiMotionUI.finish();
  generation++; active = false; sourceKind = null; mirror(); $('timeline').hidden = true; cancelAnimationFrame(raf);
  stopHeartbeat(); // Detener heartbeat
  stopAutoBrightness(); // Detener auto-brillo
  if (stream) stream.getTracks().forEach(t => t.stop()); stream = null;
  video.pause(); video.srcObject = null; video.removeAttribute('src'); video.load();
  video.style.filter = 'none'; // Reset brightness filter
  if (url) URL.revokeObjectURL(url); url = null;
  finish(); clearFrame();
  $('empty').hidden = false; 
  $('stop').disabled = true; 
  $('pause').disabled = true; 
  $('pause').textContent = 'Pausar'; 
  $('exit').disabled = true;
  $('.camera-controls')?.classList.add('hidden');
  $('status').textContent = 'Sesión detenida';
  if (window.speechSynthesis) speechSynthesis.cancel();
  // Limpiar warning de backend muerto si existe
  const warn = $('backend-dead-warning');
  if (warn) warn.remove();
  // Ocultar framing hint
  $('#framingHint')?.classList.add('hidden');
}

function deadline(task, ms, message) {
  let timer;
  return Promise.race([task, new Promise((_, reject) => { timer = setTimeout(() => reject(Error(message)), ms); })]).finally(() => clearTimeout(timer));
}

// ─── Main Loop ─────────────────────────────────────────────────────────────
function renderMeasurements(tech, ref = null) {
  const model = window.KiAi?.jointRows(current, ref, tech, Number($('tolerance').value));
  $('tracking').textContent = `${model.visible}/${model.total} ángulos requeridos visibles`;
  $('angles').replaceChildren();
  for (const row of model.rows) {
    const d = document.createElement('div'), name = document.createElement('span'), value = document.createElement('span');
    d.className = 'angle'; d.dataset.state = row.state;
    name.textContent = window.KiAi?.LABELS?.[row.key] || row.key;
    value.textContent = row.value === null ? 'No visible' : Math.round(row.value) + '°';
    if (row.delta !== null) { const n = Math.round(row.delta); value.textContent += ' / ref. ' + Math.round(row.target) + '° (' + (n > 0 ? '+' : '') + n + '°)'; }
    d.append(name, value); $('angles').append(d);
  }
}

function results(r) {
  if (!active || video.paused || video.seeking || (frameGeneration !== generation || frameEpoch !== epoch)) return;
  lastResult = performance.now();
  current = window.KiAi?.measure(r.poseWorldLandmarks, r.poseLandmarks);
  draw(r.poseLandmarks);
  
  // ─── Framing hint: detectar si el cuerpo no entra en frame ──────────────────
  const landmarks = r.poseLandmarks;
  if (landmarks && landmarks.length >= 33) {
    // Verificar puntos clave: hombros (11,12), caderas (23,24), rodillas (25,26), tobillos (27,28)
    const keyPoints = [11, 12, 23, 24, 25, 26, 27, 28];
    let minX = 1, maxX = 0, minY = 1, maxY = 0;
    let visibleCount = 0;
    for (const idx of keyPoints) {
      const lm = landmarks[idx];
      if (lm && lm.visibility > 0.5) {
        visibleCount++;
        minX = Math.min(minX, lm.x);
        maxX = Math.max(maxX, lm.x);
        minY = Math.min(minY, lm.y);
        maxY = Math.max(maxY, lm.y);
      }
    }
    const hintEl = $('framingHint');
    const margin = 0.08; // 8% de margen
    const width = maxX - minX;
    const height = maxY - minY;
    
    if (visibleCount >= 4) { // Al menos 4 puntos clave visibles
      if (minX < margin || maxX > 1 - margin || minY < margin || maxY > 1 - margin) {
        // Cuerpo tocando bordes - necesita reencuadre
        let hint = '';
        if (minX < margin && maxX > 1 - margin) {
          hint = '🔴 ALÉJATE — Cuerpo muy ancho para el encuadre';
        } else if (minY < margin && maxY > 1 - margin) {
          hint = '🔴 ALÉJATE — Cuerpo muy alto para el encuadre';
        } else if (width < 0.3 && height < 0.3) {
          hint = '🟢 ACERCATE — Cuerpo muy pequeño, acercate a la cámara';
        } else if (minX < margin) {
          hint = '🟡 MOVETE A LA DERECHA';
        } else if (maxX > 1 - margin) {
          hint = '🟡 MOVETE A LA IZQUIERDA';
        } else if (minY < margin) {
          hint = '🟡 BAJÁ LA CÁMARA O SUBI';
        } else if (maxY > 1 - margin) {
          hint = '🟡 SUBI LA CÁMARA O BAJÁ';
        }
        if (hint && hintEl) {
          hintEl.textContent = hint;
          hintEl.classList.remove('hidden');
        }
      } else if (hintEl) {
        // Cuerpo bien encuadrado
        hintEl.classList.add('hidden');
      }
    } else if (hintEl) {
      // Pocos puntos visibles - no se puede determinar encuadre
      hintEl.classList.add('hidden');
    }
  }
  
  const tech = $('tech').value, keys = window.KiAi?.TECH?.[tech];
  if (!window.KiAi?.complete(current, tech) && window.speechSynthesis) speechSynthesis.cancel();
  if ($('mode').value === 'motion') { renderMeasurements(tech); if (window.KiAiMotionUI) window.KiAiMotionUI.frame(current, frameTime, sourceKind, say); return }
  $('capture').disabled = !!calibration || !window.KiAi?.complete(current, tech);
  if (calibration) {
    if (performance.now() - calStart > 15000) { cancelCalibration('Calibración vencida: mantené una postura visible y estable.'); }
    else {
      let angles = calibration.add(current);
      $('calStatus').textContent = `Calibrando: ${calibration.frames.length}/12 muestras estables`;
      if (angles) {
        let next = { ...refs, [tech]: { angles, date: Date.now() } };
        if (write('kiai.refs.v1', next)) { refs = next; refresh(); $('calStatus').textContent = 'Referencia calibrada.'; return; }
        else cancelCalibration('No se pudo guardar la referencia.');
      }
    }
    renderMeasurements(tech, calibration ? null : refs[tech]?.angles);
    if (calibration) { $('score').textContent = '—'; $('feedback').textContent = 'Calibración en curso: todavía no se evalúa la similitud.'; if (stable) stable.reset(); return; }
  }
  let res = window.KiAi?.compare(current, refs[tech]?.angles, tech, Number($('tolerance').value));
  $('score').textContent = res?.score === null ? '—' : String(res?.score);
  let issue = stable?.update(res, performance.now());
  if (res?.state === 'reference') $('feedback').textContent = 'Guardá una referencia para comparar.';
  else if (res?.state === 'visibility') $('feedback').textContent = 'No se ven todos los puntos requeridos. Reencuadrá: ' + (window.KiAi?.jointRows(current, null, tech).rows.filter(r => r.state === 'missing').map(r => window.KiAi?.LABELS?.[r.key]).join(', ') || '') + '.';
  else {
    if (session && !calibration) { session.frames++; session.sum += (res?.score || 0); }
    $('feedback').textContent = issue ? `Revisá ${window.KiAi?.LABELS?.[issue.key]}: diferencia de ${Math.round(Math.abs(issue.delta))}°. Volvé a la postura de referencia.` : res?.issues?.length ? 'Detectando diferencias…' : 'Postura próxima a la referencia.';
    if (issue) say(window.KiAi?.LABELS?.[issue.key] + ': diferencia de ' + Math.round(Math.abs(issue.delta)) + ' grados respecto a tu referencia.');
  }
}

async function tick(g) {
  if (!active || g !== generation) return;
  if (lastResult && performance.now() - lastResult > 1000) clearFrame();
  if (!busy && video.readyState >= 2 && !video.paused && video.currentTime !== lastFrame) {
    lastFrame = video.currentTime; busy = true;
    frameGeneration = g; frameEpoch = epoch; frameTime = video.currentTime * 1000;
    const engine = pose;
    const stale = setTimeout(() => { if (active && g === generation && frameEpoch === epoch) clearFrame() }, 1000);
    try { await deadline(Promise.resolve().then(() => engine.send({ image: video })), 8000, 'Motor sin respuesta. Volvé a activar la cámara o el video.'); }
    catch (e) { if (pose === engine) { pose = null; if (active) { stop(); $('status').textContent = 'Error de inferencia: ' + e.message; } } }
    finally { clearTimeout(stale); busy = false; }
  }
  if (active && g === generation) raf = requestAnimationFrame(() => tick(g));
}

// ─── Start/Stop ────────────────────────────────────────────────────────────
async function start(source, file) {
  stop(); const g = generation;
  $('status').textContent = 'Preparando motor…'; $('stop').disabled = false;
  try {
    await model(); if (g !== generation) return;
    if (source === 'webcam') {
      if (!navigator.mediaDevices?.getUserMedia) throw Error('Cámara no disponible: abrí KiAi desde HTTPS o localhost.');
      const s = await navigator.mediaDevices.getUserMedia({ audio: false, video: { width: { ideal: 1280 }, height: { ideal: 720 }, ...($('device').value ? { deviceId: { exact: $('device').value } } : {}) } });
      if (g !== generation) { s.getTracks().forEach(t => t.stop()); return; }
      stream = s; video.srcObject = s;
      for (const t of s.getVideoTracks()) t.addEventListener('ended', () => { if (g === generation) { stop(); $('status').textContent = 'Cámara desconectada'; } });
      devices();
    } else {
      url = URL.createObjectURL(file); video.src = url;
    }
    await video.play(); if (g !== generation) return;
    canvas.width = video.videoWidth; canvas.height = video.videoHeight;
    $('empty').hidden = true; active = true; sourceKind = source; mirror();
    $('timeline').hidden = source !== 'video'; lastFrame = -1;
    session = { date: Date.now(), tech: $('tech').value, source, frames: 0, sum: 0 };
    $('status').textContent = 'Sesión activa'; 
    $('pause').disabled = false; $('stop').disabled = false; $('exit').disabled = false;
    $('.camera-controls')?.classList.remove('hidden');
    // Reset auto-brightness
    autoBrightness = true;
    brightnessValue = 0;
    applyBrightness(0);
    updateBrightnessUI();
    if (sourceKind === 'webcam') startAutoBrightness();
    startHeartbeat(); // Iniciar heartbeat para detectar muerte del backend
    tick(g);
  } catch (e) {
    if (g === generation) { stop(); $('status').textContent = 'No se pudo iniciar: ' + (e.name === 'NotAllowedError' ? 'Permiso de cámara denegado. Revisá permisos del navegador y de Windows.' : e.name === 'NotFoundError' ? 'No se encontró una cámara compatible.' : e.message); }
  }
}

$('camera').onclick = () => start('webcam');
$('file').onchange = e => { const f = e.target.files[0]; if (f) start('video', f); e.target.value = '' };
$('stop').onclick = stop;
$('exit').onclick = exitApp;
$('pause').onclick = async () => {
  if (!active) return;
  if (video.paused) {
    try {
      await video.play();
      lastFrame = -1;
      $('pause').textContent = 'Pausar';
      // Reanudar track de cámara si estaba pausado
      if (stream) stream.getVideoTracks().forEach(t => t.enabled = true);
    } catch (e) { $('status').textContent = e.message }
  } else {
    video.pause();
    clearFrame();
    $('pause').textContent = 'Reanudar';
    if (stable) stable.reset();
    if (window.speechSynthesis) speechSynthesis.cancel();
    // Suspender track de cámara SIN cerrar sesión
    if (stream) stream.getVideoTracks().forEach(t => t.enabled = false);
  }
};

// ─── Exit App (termina proceso + libera cámara) ───────────────────────────────
function exitApp() {
  // Enviar señal al backend para que termine (si hay endpoint)
  if (navigator.sendBeacon) {
    navigator.sendBeacon('/api/exit', '');
  }
  stop();
  $('status').textContent = 'Proceso terminado. Cámara liberada.';
  // Deshabilitar controles de cámara
  $('camera').disabled = false;
  $('pause').disabled = true;
  $('stop').disabled = true;
  $('exit').disabled = true;
  $('.camera-controls')?.classList.add('hidden');
}

// ─── Auto-brightness (estilo Meet) ────────────────────────────────────────────
let autoBrightness = true;
let brightnessValue = 0;
let brightnessTimer = null;

function applyBrightness(value) {
  if (!video || video.readyState < 2) return;
  // Usar CSS filter para ajustar brillo
  // value: -100 a 100, donde 0 = normal
  const filter = `brightness(${1 + value / 100})`;
  video.style.filter = filter;
}

function updateBrightnessUI() {
  const autoCb = $('autoBrightness');
  const slider = $('brightness');
  const valueEl = $('brightnessValue');
  if (autoCb) autoCb.checked = autoBrightness;
  if (slider) {
    slider.disabled = autoBrightness;
    slider.value = brightnessValue;
  }
  if (valueEl) valueEl.textContent = brightnessValue >= 0 ? '+' + brightnessValue : brightnessValue;
}

function autoBrightnessLoop() {
  if (!autoBrightness || !active || video.paused || video.readyState < 2) return;
  
  // Calcular brillo promedio del frame actual
  const tempCanvas = document.createElement('canvas');
  tempCanvas.width = video.videoWidth;
  tempCanvas.height = video.videoHeight;
  const tempCtx = tempCanvas.getContext('2d');
  tempCtx.drawImage(video, 0, 0, tempCanvas.width, tempCanvas.height);
  const imageData = tempCtx.getImageData(0, 0, tempCanvas.width, tempCanvas.height);
  const data = imageData.data;
  let sum = 0;
  for (let i = 0; i < data.length; i += 4) {
    sum += (data[i] + data[i+1] + data[i+2]) / 3;
  }
  const avgBrightness = sum / (data.length / 4);
  
  // Target: ~120 (medio gris)
  const target = 120;
  const diff = target - avgBrightness;
  const adjustment = Math.round(diff * 0.3); // factor de suavizado
  
  brightnessValue = Math.max(-100, Math.min(100, brightnessValue + adjustment));
  applyBrightness(brightnessValue);
  updateBrightnessUI();
}

function startAutoBrightness() {
  if (brightnessTimer) return;
  brightnessTimer = setInterval(autoBrightnessLoop, 500);
}

function stopAutoBrightness() {
  if (brightnessTimer) {
    clearInterval(brightnessTimer);
    brightnessTimer = null;
  }
}

$('autoBrightness')?.addEventListener('change', (e) => {
  autoBrightness = e.target.checked;
  if (autoBrightness) {
    startAutoBrightness();
  } else {
    stopAutoBrightness();
  }
  updateBrightnessUI();
});

$('brightness')?.addEventListener('input', (e) => {
  brightnessValue = parseInt(e.target.value, 10);
  applyBrightness(brightnessValue);
  updateBrightnessUI();
});
video.onended = () => { if (active) stop() };
$('tech').onchange = () => { if (window.KiAiMotionUI) window.KiAiMotionUI.finish(); if (session) { const src = session.source; finish(); session = { date: Date.now(), tech: $('tech').value, source: src, frames: 0, sum: 0 } } refresh() };
$('mode').onchange = () => { if (window.KiAiMotionUI) window.KiAiMotionUI.finish(); if (session) { const src = session.source; finish(); session = { date: Date.now(), tech: $('tech').value, source: src, frames: 0, sum: 0 } } refresh(); refresh() };
window.addEventListener('kiai-stop', stop);
$('capture').onclick = () => {
  const t = $('tech').value;
  if (!active || video.paused || performance.now() - lastResult > 1000 || !window.KiAi?.complete(current, t)) return;
  if (refs[t] && !confirm('¿Reemplazar la referencia guardada?')) return;
  if (session) { const src = session.source; finish(); session = { date: Date.now(), tech: t, source, frames: 0, sum: 0 } }
  if (window.speechSynthesis) speechSynthesis.cancel(); if (stable) stable.reset();
  if (window.KiAi && window.KiAi.Calibration) { calibration = new window.KiAi.Calibration(t); }
  calStart = performance.now(); $('capture').disabled = true; $('calStatus').textContent = 'Mantené la postura sin forzarla.';
};
$('deleteRef').onclick = () => { const t = $('tech').value; if (!refs[t] || !confirm('¿Quitar esta referencia?')) return; const next = { ...refs }; delete next[t]; if (write('kiai.refs.v1', next)) { refs = next; refresh() } };
$('devices').onclick = devices;
$('mirror').onchange = mirror;
$('tolerance').onchange = () => { if (session) { const src = session.source; finish(); session = { date: Date.now(), tech: $('tech').value, source: src, frames: 0, sum: 0 } } if (stable) stable.reset(); $('score').textContent = '—'; };
$('voice').onchange = () => { if (!$('voice').checked && window.speechSynthesis) speechSynthesis.cancel() };
$('seek').oninput = () => { if (sourceKind === 'video' && Number.isFinite(video.duration)) { clearFrame(); video.currentTime = video.duration * Number($('seek').value) / 1000 } };
video.ontimeupdate = () => { if (sourceKind === 'video' && Number.isFinite(video.duration) && video.duration > 0) { $('seek').value = Math.round(1000 * video.currentTime / video.duration); let s = Math.floor(video.currentTime); $('clock').textContent = Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0') } };
for (const [label, input] of [['fileLabel', 'file'], ['importLabel', 'import']]) $(label).onkeydown = e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); $(input).click() } };
$('import').onchange = async e => { const f = e.target.files[0]; e.target.value = ''; if (!f) return; try { if (f.size > 1000000) throw Error('Respaldo demasiado grande'); const data = JSON.parse(await f.text()); if (!window.KiAi?.validBackup(data)) throw Error('Formato de respaldo inválido'); if (!confirm('¿Reemplazar las referencias e historial locales? Exportá antes si querés conservarlos.')) return; stop(); const before = { refs, history }; if (!write('kiai.refs.v1', data.references) || !write('kiai.history.v1', data.history)) { write('kiai.refs.v1', before.refs); write('kiai.history.v1', before.history); throw Error('No se pudo restaurar el respaldo') } refs = data.references; history = data.history; refresh(); showHistory(); $('status').textContent = 'Respaldo importado' } catch (err) { $('status').textContent = err.message } };
$('export').onclick = () => { const u = URL.createObjectURL(new Blob([JSON.stringify({ schema: 2, history, references: refs }, null, 2)], { type: 'application/json' })); const a = document.createElement('a'); a.href = u; a.download = 'KiAi-historial.json'; a.click(); setTimeout(() => URL.revokeObjectURL(u), 1000) };
$('clearHistory').onclick = () => { if (!confirm('¿Borrar el historial de posturas, incluida la sesión actual? Las referencias se conservan. Exportá primero si querés una copia.')) return; stop(); if (write('kiai.history.v1', [])) { history = []; showHistory(); $('historyNotice').textContent = 'Historial de posturas borrado. Referencias conservadas.' } else $('historyNotice').textContent = 'No se pudo borrar el historial; se conserva la copia disponible.' };
window.addEventListener('pagehide', stop); showHistory(); refresh(); devices();

// ─── Coach IA Feedback from Session ────────────────────────────────────────
const originalFinish = finish;
finish = function() {
  if (session && session.frames > 0) {
    const tech = session.tech;
    const score = session.frames ? Math.round(session.sum / session.frames) : null;
    if (score !== null && score >= 70) incrementStreak();
    const feedback = `Sesión de ${tech} — Score promedio: ${score}`;
    agregarFeedbackDesdeSesion(tech, feedback, [], score);
  }
  return originalFinish.apply(this, arguments);
};

// Update progress bar based on E.compare score
const originalResults2 = results;
results = function(r) {
  originalResults2.call(this, r);
  if (active && typeof r.score === 'number') {
    const tech = $('tech').value;
    updateTechniqueProgress(tech, r.score);
  }
};

// ─── Micro-feedback visual en viewport ─────────────────────────────────────
const originalDraw = draw;
draw = function(points) {
  originalDraw.call(this, points);
  if (points && active) {
    const viewport = document.querySelector('.viewport');
    if (viewport && !viewport.classList.contains('keypoint-detected')) {
      viewport.classList.add('keypoint-detected');
      setTimeout(() => viewport.classList.remove('keypoint-detected'), 250);
    }
  }
};

// ─── Reference Video ───────────────────────────────────────────────────────
const referenceVideos = {
  guardia: '/vendor/reference/guardia.webm',
  jab: '/vendor/reference/jab.webm',
  cross: '/vendor/reference/cross.webm',
  patada: '/vendor/reference/patada.webm',
  bloqueo: '/vendor/reference/bloqueo.webm',
  postura: '/vendor/reference/postura.webm'
};

function loadReferenceVideo(tech) {
  const refVideo = $('referenceVideo');
  const refViewport = $('referenceViewport');
  const refEmpty = $('referenceEmpty');
  const src = referenceVideos[tech];
  if (!src) { refViewport.classList.add('hidden'); return; }
  refVideo.src = src; refVideo.load();
  refVideo.onloadeddata = () => { refEmpty.hidden = true; refViewport.classList.remove('hidden'); };
  refVideo.onerror = () => { refEmpty.hidden = false; refViewport.classList.add('hidden'); console.warn('[RefVideo] No se pudo cargar:', src); };
}

$('tech').addEventListener('change', () => { updateGuide(); loadReferenceVideo($('tech').value); });
$('mode').addEventListener('change', updateGuide);
updateGuide(); loadReferenceVideo($('tech').value);

// ─── Guide / Ejercicios ────────────────────────────────────────────────────
const exerciseGuide = Object.freeze({
  guardia: ['Guardia','Postura de preparación.','Ubicate de frente o de perfil según la referencia.','Mantené una posición cómoda, manos en guardia y rodillas sin bloquear.','Sostené la postura para calibrar.'],
  jab: ['Jab','Movimiento de brazo adelantado.','Comenzá desde la guardia acordada con tu instructor.','Representá el movimiento al aire, lentamente y sin bloquear el codo.','Volvé a la posición inicial y terminá la grabación.'],
  cross: ['Cross','Movimiento de brazo atrasado.','Usá la misma orientación y lado de tu referencia.','Practicá el gesto lentamente, sin impacto ni forzar el giro.','Regresá a la guardia inicial.'],
  patada: ['Patada','Secuencia de pierna supervisada.','Usá espacio despejado y una referencia de tu instructor.','Ensayá el gesto a una altura cómoda, sin impacto ni exigir equilibrio.','Regresá a la posición inicial; detenete si perdés estabilidad.'],
  bloqueo: ['Bloqueo','Gesto defensivo de brazos.','Elegí con tu instructor un único tipo de bloqueo.','Ensayá el recorrido acordado sin contacto.','Mantené la fase elegida o volvé al inicio si grabás una secuencia.'],
  postura: ['Postura libre','Ejercicio personalizado.','Elegí una postura cómoda aprobada por un instructor.','Mantené visible el cuerpo y la misma orientación.','Calibrá la postura o grabá un ciclo completo.']
});
function updateGuide() { const g = exerciseGuide[$('tech').value]; if (!g) return; $('guideTitle').textContent = g[0]; $('guideDescription').textContent = g[1]; $('guideSteps').replaceChildren(...g.slice(2).map(step => { const li = document.createElement('li'); li.textContent = step; return li })); $('guideMode').textContent = $('mode').value === 'motion' ? 'Grabá un ciclo completo de referencia; después repetilo.' : 'Grabá una postura estable de referencia; después compará la misma fase.'; }
$('tech').addEventListener('change', updateGuide); $('mode').addEventListener('change', updateGuide); updateGuide();

// Guide illustrations
const guideFrames = Object.freeze({
  guardia: [['Preparar',[[48,73],[59,68],[112,73],[101,68],[60,135],[100,135]]],['Mantener',[[48,73],[59,54],[112,73],[101,54],[60,135],[100,135]]],['Relajar',[[48,73],[59,68],[112,73],[101,68],[60,135],[100,135]]]],
  jab: [['Inicio',[[48,73],[59,54],[112,73],[101,54],[60,135],[100,135]]],['Gesto',[[42,58],[24,53],[112,73],[101,54],[60,135],[100,135]]],['Retorno',[[48,73],[59,54],[112,73],[101,54],[60,135],[100,135]]]],
  cross: [['Inicio',[[48,73],[59,54],[112,73],[101,54],[60,135],[100,135]]],['Gesto',[[48,73],[59,54],[118,58],[136,53],[60,135],[100,135]]],['Retorno',[[48,73],[59,54],[112,73],[101,54],[60,135],[100,135]]]],
  patada: [['Inicio',[[48,73],[59,54],[112,73],[101,54],[60,135],[100,135]]],['Elevar con control',[[48,73],[59,54],[112,73],[101,54],[49,105],[100,135]]],['Apoyar',[[48,73],[59,54],[112,73],[101,54],[60,135],[100,135]]]],
  bloqueo: [['Inicio',[[48,73],[59,54],[112,73],[101,54],[60,135],[100,135]]],['Gesto',[[46,50],[47,30],[112,73],[101,54],[60,135],[100,135]]],['Retorno',[[48,73],[59,54],[112,73],[101,54],[60,135],[100,135]]]],
  postura: [['Elegir referencia',[[48,73],[59,68],[112,73],[101,68],[60,135],[100,135]]],['Mantener visible',[[44,76],[42,93],[116,76],[118,93],[60,135],[100,135]]],['Finalizar',[[48,73],[59,68],[112,73],[101,68],[60,135],[100,135]]]]
});
let guidePhase = 0;
function drawGuide() {
  const frames = guideFrames[$('tech').value]; if (!frames) return;
  const [label, p] = frames[guidePhase]; const [le, lw, re, rw, lk, rk] = p;
  const ankleL = lk[1] < 130 ? [lk[0]+5, lk[1]+25] : [54, 166], ankleR = [106, 166];
  const points = { ls:[63,52], rs:[97,52], lh:[69,107], rh:[91,107], le, lw, re, rw, lk, rk, la: ankleL, ra: ankleR };
  const svg = $('guideFigure'), ns = 'http://www.w3.org/2000/svg';
  const make = (tag, attrs) => { const el = document.createElementNS(ns, tag); for (const [k,v] of Object.entries(attrs)) el.setAttribute(k, String(v)); return el };
  const lines = [['ls','rs'],['ls','lh'],['rs','rh'],['lh','rh'],['ls','le'],['le','lw'],['rs','re'],['re','rw'],['lh','lk'],['lk','la'],['rh','rk'],['rk','ra']];
  svg.replaceChildren(make('line',{x1:24,y1:170,x2:136,y2:170,class:'guideFloor'}), make('circle',{cx:80,cy:32,r:14,class:'guideHead'}));
  for (const [a,b] of lines) { const [x1,y1]=points[a],[x2,y2]=points[b]; svg.append(make('line',{x1,y1,x2,y2,class:'guideLimb'})) }
  for (const [cx,cy] of Object.values(points)) svg.append(make('circle',{cx,cy,r:3,class:'guideJoint'}));
  $('guidePhase').textContent = (guidePhase+1)+'/3 · '+label;
  svg.setAttribute('aria-label','Esquema orientativo: '+exerciseGuide[$('tech').value][0]+' — '+label);
  $('guidePrev').disabled = guidePhase === 0; $('guideNext').disabled = guidePhase === frames.length - 1;
}
$('guidePrev').onclick = () => { guidePhase = Math.max(0, guidePhase - 1); drawGuide() };
$('guideNext').onclick = () => { guidePhase = Math.min(2, guidePhase + 1); drawGuide() };
$('tech').addEventListener('change', () => { guidePhase = 0; drawGuide() });
drawGuide();

// Initialize
updateTechniqueProgress($('tech').value, null);

// ─── Service Worker Registration ──────────────────────────────────────────
if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('/sw.js').then(reg => {
      console.log('[SW] Registered:', reg.scope);
    }).catch(err => console.log('[SW] Registration failed:', err));
  });
}
