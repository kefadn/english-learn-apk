/* ============================================================
 * 计算机英语学习舱 - 主逻辑
 * 功能：音标学习 / 单词学习 / 跟读打分 / 每日计划
 * 纯前端，状态存 localStorage
 * ============================================================ */

/* ---------------- 通用：发音 (Web Speech API) ---------------- */
let voiceEn = null;
function loadVoices() {
  if (!('speechSynthesis' in window)) return;
  const vs = speechSynthesis.getVoices();
  voiceEn = vs.find(v => /en[-_]US/i.test(v.lang))
         || vs.find(v => /^en/i.test(v.lang)) || null;
}
if ('speechSynthesis' in window) {
  speechSynthesis.onvoiceschanged = loadVoices;
  loadVoices();
}
/* 原生语音桥：Capacitor 打包的安卓 App 里用安卓原生 TTS/识别 */
const CapSpeech = (window.Capacitor && window.Capacitor.Plugins && window.Capacitor.Plugins.SpeechBridge)
  ? window.Capacitor.Plugins.SpeechBridge : null;

function speak(text, rate = 0.85) {
  if (CapSpeech) { CapSpeech.speak({ text }); return; }
  if (!('speechSynthesis' in window)) return;
  speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(text);
  u.lang = 'en-US'; u.rate = rate;
  if (voiceEn) u.voice = voiceEn;
  speechSynthesis.speak(u);
}

/* 音素音频：播放 44 个音标各自的真实音素录音（离线、不依赖 TTS） */
const phonAudioEl = new Audio();
function playPhoneme(sym) {
  const path = (typeof PHON_AUDIO !== 'undefined') ? PHON_AUDIO[sym] : null;
  if (!path) { speak(sym); return; }
  phonAudioEl.src = path;
  const pr = phonAudioEl.play();
  if (pr && pr.catch) pr.catch(() => {});
}
/* 在示例词 IPA 中高亮当前音标符号 */
function highlightPhon(exPh, sym) {
  if (!exPh) return exPh;
  const i = exPh.indexOf(sym);
  if (i < 0) return exPh;
  return exPh.slice(0, i) + '<span class="hl">' + sym + '</span>' + exPh.slice(i + sym.length);
}

/* ---------------- 存储 ---------------- */
const SK = {
  learned: 'cel_learned',
  start:   'cel_plan_start',
  checkins:'cel_checkins',
};
function load(key, def) {
  try { const v = localStorage.getItem(key); return v ? JSON.parse(v) : def; }
  catch { return def; }
}
function save(key, val) { localStorage.setItem(key, JSON.stringify(val)); }

let learned = new Set(load(SK.learned, []));
let checkins = new Set(load(SK.checkins, []));

function todayStr(d = new Date()) {
  const y = d.getFullYear(), m = String(d.getMonth() + 1).padStart(2, '0'), day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}
function dateAdd(dateStr, days) {
  const d = new Date(dateStr + 'T00:00:00');
  d.setDate(d.getDate() + days);
  return todayStr(d);
}

/* ---------------- Tab 切换 ---------------- */
const tabs = document.querySelectorAll('.tab');
tabs.forEach(t => t.addEventListener('click', () => {
  tabs.forEach(x => x.classList.remove('active'));
  document.querySelectorAll('.view').forEach(v => v.classList.remove('active'));
  t.classList.add('active');
  document.getElementById('view-' + t.dataset.view).classList.add('active');
  if (t.dataset.view === 'plan') renderPlan();
}));

/* ============================================================
 * 1) 音标
 * ============================================================ */
let phFilter = 'all';
let phTestMode = false;

function renderPhCats() {
  const box = document.getElementById('phCats');
  const cats = [{ id: 'all', name: '全部' }, ...PHON_CATS];
  box.innerHTML = cats.map(c =>
    `<div class="chip ${c.id === phFilter ? 'active' : ''}" data-cat="${c.id}">${c.name}</div>`
  ).join('');
  box.querySelectorAll('.chip').forEach(ch => ch.addEventListener('click', () => {
    phFilter = ch.dataset.cat; renderPhCats(); renderPhGrid();
  }));
}

function renderPhGrid() {
  const grid = document.getElementById('phGrid');
  const list = phFilter === 'all' ? PHONETICS : PHONETICS.filter(p => p.cat === phFilter);
  document.getElementById('phCount').textContent = PHONETICS.length;
  grid.innerHTML = list.map((p) => {
    const exPh = highlightPhon(p.exPh, p.sym);
    return `
    <div class="ph-card" data-sym="${p.sym}" data-ex="${p.ex}">
      <button class="ph-sound" title="播放音素">🔊</button>
      <div class="ph-sym">${phTestMode ? '❓' : p.sym}</div>
      <div class="ph-ex">${p.ex}</div>
      <div class="ph-exph">${exPh}</div>
      <div class="ph-tip">${p.tip}</div>
      <button class="btn btn-mini" data-act="word">🔊 单词 ${p.ex}</button>
    </div>`;
  }).join('');
  grid.querySelectorAll('.ph-card').forEach(card => {
    const sym = card.dataset.sym;
    const ex = card.dataset.ex;
    card.querySelector('.ph-sound').addEventListener('click', e => {
      e.stopPropagation();
      if (phTestMode) card.querySelector('.ph-sym').textContent = sym;
      playPhoneme(sym);
    });
    card.querySelector('[data-act="word"]').addEventListener('click', e => {
      e.stopPropagation(); speak(ex);
    });
    card.addEventListener('click', () => {
      if (phTestMode) card.querySelector('.ph-sym').textContent = sym;
      else playPhoneme(sym);
    });
  });
}

/* ---------------- 工具按钮（自测 / 听辨训练） ---------------- */
const phTestBtn = document.getElementById('phTestBtn');
phTestBtn.addEventListener('click', () => {
  phTestMode = !phTestMode;
  phTestBtn.textContent = phTestMode ? '🎲 自测：开（点卡片看答案）' : '🎲 自测：关';
  renderPhGrid();
});
const phTrainBtn = document.getElementById('phTrainBtn');
phTrainBtn.addEventListener('click', () => {
  const trainer = document.getElementById('phTrainer');
  if (trainer.style.display === 'none') {
    document.getElementById('phGrid').style.display = 'none';
    document.getElementById('phCats').style.display = 'none';
    trainer.style.display = 'block';
    phTrainBtn.textContent = '✕ 退出训练';
    nextTrain();
  } else {
    document.getElementById('phGrid').style.display = '';
    document.getElementById('phCats').style.display = '';
    trainer.style.display = 'none';
    phTrainBtn.textContent = '🎯 听辨训练';
  }
});
document.getElementById('trPlay').addEventListener('click', () => { if (trState) playPhoneme(trState.played); });
document.getElementById('trNext').addEventListener('click', nextTrain);

/* ---------------- 最小对立对听辨训练 ---------------- */
const PHON_PAIRS = [
  ['iː','ɪ'],['e','æ'],['ɑː','ʌ'],['ɒ','ɔː'],['ʊ','uː'],
  ['θ','s'],['ð','z'],['v','w'],['ʃ','s'],['n','ŋ'],
  ['l','r'],['ɪə','eə'],['eɪ','aɪ'],['aʊ','əʊ'],['f','θ'],['z','ʒ']
];
let trState = null;
let trScore = { ok: 0, tot: 0 };
function exOf(sym) { const p = PHONETICS.find(x => x.sym === sym); return p ? p.ex : ''; }

function nextTrain() {
  const pair = PHON_PAIRS[Math.floor(Math.random() * PHON_PAIRS.length)];
  const flip = Math.random() < 0.5;
  const a = flip ? pair[1] : pair[0];
  const b = flip ? pair[0] : pair[1];
  const played = Math.random() < 0.5 ? a : b;
  trState = { a, b, played, answered: false };
  const box = document.getElementById('trChoices');
  box.innerHTML = [a, b].map(s =>
    `<button class="tr-choice" data-sym="${s}">${s}<small>${exOf(s)}</small></button>`).join('');
  box.querySelectorAll('.tr-choice').forEach(btn => {
    btn.addEventListener('click', () => answerTrain(btn.dataset.sym));
  });
  document.getElementById('trFb').innerHTML = '';
  document.getElementById('trPlay').disabled = false;
}
function answerTrain(sym) {
  if (!trState || trState.answered) return;
  trState.answered = true;
  trScore.tot++;
  const correct = sym === trState.played;
  if (correct) trScore.ok++;
  document.getElementById('trFb').innerHTML =
    (correct ? '✅ 答对！' : '❌ 正确答案：') +
    ` <b>${trState.played}</b> <small>(${exOf(trState.played)})</small>　你选了 ${sym} <small>(${exOf(sym)})</small>`;
  document.getElementById('trScore').textContent = `得分 ${trScore.ok} / ${trScore.tot}`;
  document.querySelectorAll('#trChoices .tr-choice').forEach(btn => {
    if (btn.dataset.sym === trState.played) btn.classList.add('correct');
    else if (btn.dataset.sym === sym) btn.classList.add('wrong');
  });
}

/* ============================================================
 * 2) 单词
 * ============================================================ */
let wordFilter = 'all';
let wordSearch = '';

function renderWordCats() {
  const box = document.getElementById('wordCats');
  const cats = [{ id: 'all', name: '全部', icon: '📚' }, ...WORD_CATS];
  box.innerHTML = cats.map(c =>
    `<div class="chip ${c.id === wordFilter ? 'active' : ''}" data-cat="${c.id}">${c.icon || ''} ${c.name}</div>`
  ).join('');
  box.querySelectorAll('.chip').forEach(ch => ch.addEventListener('click', () => {
    wordFilter = ch.dataset.cat; renderWordCats(); renderWords();
  }));
}

function renderWords() {
  const grid = document.getElementById('wordGrid');
  let list = WORDS;
  if (wordFilter !== 'all') list = list.filter(w => w.cat === wordFilter);
  if (wordSearch) {
    const q = wordSearch.toLowerCase();
    list = list.filter(w => w.word.toLowerCase().includes(q) || w.cn.includes(wordSearch));
  }
  document.getElementById('wordCount').textContent = WORDS.length;
  if (!list.length) { grid.innerHTML = '<div class="empty">没有匹配的单词</div>'; return; }
  grid.innerHTML = list.map(w => {
    const isL = learned.has(w.word);
    return `
    <div class="word-card ${isL ? 'learned' : ''}" data-word="${w.word}">
      ${isL ? '<div class="learned-flag">✓ 已掌握</div>' : ''}
      <div class="word-main"><span class="word-w">${w.word}</span><span class="word-ph">${w.ph}</span></div>
      <div class="word-cn">${w.cn}</div>
      <div class="word-code">${escapeHtml(w.code || '')}</div>
      <div class="word-actions">
        <button class="btn btn-snd" data-act="listen">🔊 发音</button>
        <button class="btn btn-ghost" data-act="mark">${isL ? '↩ 取消掌握' : '✓ 标记掌握'}</button>
      </div>
    </div>`;
  }).join('');
  grid.querySelectorAll('.word-card').forEach(card => {
    const w = card.dataset.word;
    card.querySelector('[data-act="listen"]').addEventListener('click', e => { e.stopPropagation(); speak(w); });
    card.querySelector('[data-act="mark"]').addEventListener('click', e => {
      e.stopPropagation();
      if (learned.has(w)) learned.delete(w); else learned.add(w);
      save(SK.learned, [...learned]);
      renderWords();
    });
  });
}

document.getElementById('wordSearch').addEventListener('input', e => {
  wordSearch = e.target.value.trim(); renderWords();
});

function escapeHtml(s) {
  return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

/* ============================================================
 * 3) 跟读
 * ============================================================ */
const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
let recog = null;
if (SR) {
  recog = new SR();
  recog.lang = 'en-US';
  recog.interimResults = false;
  recog.maxAlternatives = 1;
  recog.onresult = (e) => {
    const heard = e.results[0][0].transcript.trim();
    finishRecord(heard);
  };
  recog.onerror = () => { finishRecord(''); };
  recog.onend = () => { if (recording) finishRecord(''); };
}

let shadowFilter = 'all';
let shadowList = [];
let shadowIdx = 0;
let recording = false;
let mediaRec = null, mediaChunks = [];

function renderShadowCats() {
  const box = document.getElementById('shadowCats');
  const cats = [{ id: 'all', name: '全部', icon: '🎯' }, ...WORD_CATS];
  box.innerHTML = cats.map(c =>
    `<div class="chip ${c.id === shadowFilter ? 'active' : ''}" data-cat="${c.id}">${c.icon || ''} ${c.name}</div>`
  ).join('');
  box.querySelectorAll('.chip').forEach(ch => ch.addEventListener('click', () => {
    shadowFilter = ch.dataset.cat; buildShadowList(); renderShadow();
  }));
}

function buildShadowList() {
  shadowList = shadowFilter === 'all' ? [...WORDS] : WORDS.filter(w => w.cat === shadowFilter);
  // 把"交换机 switch"等网络词优先放前面，方便重点练
  if (shadowFilter === 'all') {
    const net = WORDS.filter(w => w.cat === 'network');
    shadowList = [...net, ...WORDS.filter(w => w.cat !== 'network')];
  }
  shadowIdx = 0;
}

function renderShadow() {
  const w = shadowList[shadowIdx];
  if (!w) return;
  document.getElementById('shWord').textContent = w.word;
  document.getElementById('shPh').textContent = w.ph;
  document.getElementById('shCn').textContent = w.cn;
  document.getElementById('shResult').innerHTML = '';
  document.getElementById('shStatus').textContent = '点击下方按钮，听一遍原音后跟读';
  const shAudio = document.getElementById('shAudio');
  shAudio.style.display = 'none'; shAudio.src = '';

  const q = document.getElementById('shQueue');
  q.innerHTML = shadowList.map((x, i) =>
    `<div class="qitem ${i === shadowIdx ? 'cur' : ''}" data-i="${i}">${x.word}</div>`
  ).join('');
  q.querySelectorAll('.qitem').forEach(el => el.addEventListener('click', () => {
    shadowIdx = +el.dataset.i; renderShadow();
  }));
}

document.getElementById('shListen').addEventListener('click', () => speak(shadowList[shadowIdx].word));
document.getElementById('shNext').addEventListener('click', () => { shadowIdx = (shadowIdx + 1) % shadowList.length; renderShadow(); });
document.getElementById('shPrev').addEventListener('click', () => { shadowIdx = (shadowIdx - 1 + shadowList.length) % shadowList.length; renderShadow(); });

document.getElementById('shRec').addEventListener('click', () => {
  if (recording) { stopAll(); return; }
  const w = shadowList[shadowIdx].word;
  const status = document.getElementById('shStatus');
  status.innerHTML = '🔊 正在播放原音…';

  const begin = () => {
    status.innerHTML = '<span class="rec-dot"></span>请跟读：' + w;
    recording = true;
    if (CapSpeech) {
      // 原生识别，结果由 finishRecord 处理（原生无法回放，可多练几次）
      CapSpeech.recognize()
        .then(r => finishRecord((r && r.heard) || ''))
        .catch(() => finishRecord(''));
    } else {
      startMediaRec();
      if (recog) { try { recog.start(); } catch (e) {} }
      else {
        setTimeout(() => {
          if (recording) { stopAll(); status.textContent = '🎙️ 已录音，点击下方播放按钮对比自查'; }
        }, 8000);
      }
    }
  };

  if (CapSpeech) {
    // 原生发音结束后（promise resolve）再开始识别
    CapSpeech.speak({ text: w }).then(begin).catch(begin);
  } else if ('speechSynthesis' in window) {
    const u = new SpeechSynthesisUtterance(w);
    u.lang = 'en-US'; u.rate = 0.85;
    if (voiceEn) u.voice = voiceEn;
    u.onend = begin;
    speechSynthesis.cancel();
    speechSynthesis.speak(u);
    setTimeout(() => { if (!recording) begin(); }, 1400);
  } else {
    begin();
  }
});

async function startMediaRec() {
  try {
    const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    mediaRec = new MediaRecorder(stream);
    mediaChunks = [];
    mediaRec.ondataavailable = e => { if (e.data.size) mediaChunks.push(e.data); };
    mediaRec.onstop = () => {
      const blob = new Blob(mediaChunks, { type: mediaRec.mimeType });
      const url = URL.createObjectURL(blob);
      const a = document.getElementById('shAudio');
      a.src = url; a.style.display = 'block';
      stream.getTracks().forEach(t => t.stop());
    };
    mediaRec.start();
  } catch (e) {
    document.getElementById('shStatus').textContent = '⚠️ 无法访问麦克风（需在 Chrome/Edge 中允许）';
  }
}

function stopAll() {
  recording = false;
  if (recog && recog.state !== 'inactive') { try { recog.stop(); } catch (e) {} }
  if (mediaRec && mediaRec.state !== 'inactive') { try { mediaRec.stop(); } catch (e) {} }
}

function finishRecord(heard) {
  recording = false;
  if (mediaRec && mediaRec.state !== 'inactive') { try { mediaRec.stop(); } catch (e) {} }
  const w = shadowList[shadowIdx].word;
  const status = document.getElementById('shStatus');
  const res = document.getElementById('shResult');
  if (!heard) {
    status.textContent = '未识别到语音，请再试一次（用 Chrome/Edge 并允许麦克风）';
    return;
  }
  status.textContent = '识别完成，看看结果 ↓';
  const g = grade(w, heard);
  res.innerHTML = `
    <div class="heard">你说：${escapeHtml(heard)}</div>
    <div class="verdict ${g.level}">${g.label}</div>`;
}

/* 相似度（Levenshtein 比值） */
function similarity(a, b) {
  a = a.toLowerCase().replace(/[^a-z]/g, '');
  b = b.toLowerCase().replace(/[^a-z]/g, '');
  if (!a || !b) return 0;
  const m = a.length, n = b.length;
  const dp = Array.from({ length: m + 1 }, (_, i) => i);
  for (let j = 1; j <= n; j++) {
    let prev = dp[0]; dp[0] = j;
    for (let i = 1; i <= m; i++) {
      const tmp = dp[i];
      dp[i] = Math.min(dp[i] + 1, dp[i - 1] + 1, prev + (a[i - 1] === b[j - 1] ? 0 : 1));
      prev = tmp;
    }
  }
  const dist = dp[m];
  return 1 - dist / Math.max(m, n);
}
function grade(target, heard) {
  const t = target.toLowerCase().replace(/[^a-z]/g, '');
  const h = heard.toLowerCase().replace(/[^a-z]/g, '');
  if (t === h) return { level: 'ok', label: '完美！发音准确 🎉' };
  const sim = similarity(t, h);
  if (sim >= 0.75) return { level: 'partial', label: `很接近（相似度 ${Math.round(sim * 100)}%），再练一次更稳` };
  return { level: 'no', label: `目标词："${target}" ｜ 你读成："${heard}"` };
}

/* 浏览器能力提示 */
(function shadowCap() {
  const note = document.getElementById('shadowNote');
  if (CapSpeech) {
    note.innerHTML = '✅ 已检测到安卓原生语音引擎：发音与跟读识别都由原生提供，直接点「开始跟读」即可（首次会请求麦克风权限）。';
  } else if (!SR) {
    note.innerHTML = '⚠️ 当前浏览器不支持语音识别（如 Firefox）。仍可 <b>录音并回放自查</b>，但无法自动打分。请用 <b>Chrome / Edge</b> 获得打分功能。';
  } else if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
    note.innerHTML = '⚠️ 当前环境无法访问麦克风，请在本机用 Chrome / Edge 打开本文件使用跟读打分。';
  } else {
    note.innerHTML = '💡 点「开始跟读」会先播放原音，再录音识别打分；识别后会显示录音可回放对比。建议用 <b>Chrome / Edge</b>。';
  }
})();

/* ============================================================
 * 4) 每日计划
 * ============================================================ */
function getPlanStart() {
  let s = localStorage.getItem(SK.start);
  if (!s) { s = todayStr(); save(SK.start, s); }
  return s;
}
function dayIndex() {
  const start = getPlanStart();
  const a = new Date(start + 'T00:00:00');
  const b = new Date(todayStr() + 'T00:00:00');
  return Math.floor((b - a) / 86400000) + 1; // 第几天（从 1 开始）
}

// 生成日程：每天 PLAN_PER_DAY 个单词；前 7 天附音标打卡
function buildSchedule() {
  const days = [];
  for (let i = 0; i < WORDS.length; i += PLAN_PER_DAY) {
    days.push({ words: WORDS.slice(i, i + PLAN_PER_DAY) });
  }
  // 音标打卡：44 个分 7 天
  const perPhon = Math.ceil(PHONETICS.length / 7);
  for (let d = 0; d < 7 && d < days.length; d++) {
    days[d].phonics = PHONETICS.slice(d * perPhon, (d + 1) * perPhon);
  }
  return days;
}

function renderPlan() {
  const days = buildSchedule();
  const di = Math.min(Math.max(dayIndex(), 1), days.length);
  const today = days[di - 1];

  document.getElementById('stDay').textContent = di;
  document.getElementById('stTotal').textContent = WORDS.length;
  document.getElementById('stLearned').textContent = learned.size;

  // 连续打卡
  let streak = 0;
  let cursor = new Date(todayStr() + 'T00:00:00');
  if (checkins.has(todayStr(cursor))) {
    streak = 1;
    while (true) {
      cursor.setDate(cursor.getDate() - 1);
      const ds = todayStr(cursor);
      if (checkins.has(ds)) streak++; else break;
    }
  }
  document.getElementById('stStreak').textContent = streak;

  // 进度
  const pct = Math.round(learned.size / WORDS.length * 100);
  document.getElementById('planBar').style.width = pct + '%';
  document.getElementById('planPct').textContent = `总体进度 ${pct}%（已掌握 ${learned.size}/${WORDS.length}）`;

  // 今日任务
  const todayBox = document.getElementById('todayBox');
  let html = '';
  if (today.phonics) {
    html += `<div style="font-weight:600;margin:4px 0 6px">🔤 音标打卡（${today.phonics.length} 个，点到发音即可）</div>`;
    html += '<div class="shadow-queue" style="justify-content:flex-start">';
    today.phonics.forEach(p => { html += `<div class="qitem" data-phon="${p.ex}">${p.sym} · ${p.ex}</div>`; });
    html += '</div>';
  }
  html += `<div style="font-weight:600;margin:12px 0 6px">📚 单词任务（${today.words.length} 个）</div>`;
  html += '<ul class="today-list">';
  today.words.forEach(w => {
    const done = learned.has(w.word);
    html += `<li class="${done ? 'done' : ''}" data-word="${w.word}">
      <div class="ck"></div>
      <div><span class="wc">${w.word}</span> <span class="wp">${w.ph}</span> — ${w.cn}</div>
    </li>`;
  });
  html += '</ul>';
  todayBox.innerHTML = html;

  todayBox.querySelectorAll('.today-list li').forEach(li => {
    li.addEventListener('click', () => {
      const w = li.dataset.word;
      if (learned.has(w)) learned.delete(w); else learned.add(w);
      save(SK.learned, [...learned]);
      markCheckin();
      renderPlan();
    });
  });
  todayBox.querySelectorAll('[data-phon]').forEach(el => {
    el.addEventListener('click', () => { speak(el.dataset.phon); markCheckin(); });
  });

  // 日程表
  const tbl = document.getElementById('schedTable');
  let rows = '<tr><th>天数</th><th>日期</th><th>单词任务</th><th>音标打卡</th></tr>';
  days.forEach((d, i) => {
    const dn = i + 1;
    const date = dateAdd(getPlanStart(), i);
    const isToday = dn === di;
    const ws = d.words.map(w => w.word).join('、');
    const ps = d.phonics ? d.phonics.map(p => p.sym).join(' ') : '—';
    rows += `<tr class="${isToday ? 'today' : ''}">
      <td class="dayno">${dn}${isToday ? ' · 今日' : ''}</td>
      <td>${date}</td><td>${ws}</td><td>${ps}</td></tr>`;
  });
  tbl.innerHTML = rows;
}

function markCheckin() {
  const t = todayStr();
  if (!checkins.has(t)) { checkins.add(t); save(SK.checkins, [...checkins]); }
}

document.getElementById('resetPlan').addEventListener('click', () => {
  if (!confirm('确定重置学习计划？将从今天重新开始，已掌握标记保留。')) return;
  localStorage.removeItem(SK.start);
  getPlanStart();
  renderPlan();
});

/* ---------------- 初始化 ---------------- */
renderPhCats();
renderPhGrid();
renderWordCats();
renderWords();
renderShadowCats();
buildShadowList();
renderShadow();
getPlanStart();
