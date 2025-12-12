
/* Basic navigation and tabs for single-file site */

document.getElementById('yearFoot').textContent = new Date().getFullYear();

/* Navigate to section id (smooth) */
function navigateTo(section){
  const el = document.getElementById(section);
  if(!el){
    // some named shortcuts
    if(section === 'portfolioAll') { window.scrollTo({top: document.getElementById('graphic').offsetTop - 80, behavior:'smooth'}); return; }
    return;
  }
  window.scrollTo({top: el.offsetTop - 72, behavior:'smooth'});
}

/* Tabs: switchTab(tab element parent = 'graphic' or 'video') */
function switchTab(btnOrElem, parent){
  // btnOrElem can be the clicked element or event target
  let targetName = btnOrElem.dataset ? btnOrElem.dataset.target : btnOrElem;
  // find tabs in same parent section
  const section = document.getElementById(parent);
  const tabs = section.querySelectorAll('.tab');
  tabs.forEach(t=>t.classList.remove('active'));
  // mark clicked
  if(typeof btnOrElem === 'object') btnOrElem.classList.add('active');

  // hide all panes inside parent
  const panes = section.querySelectorAll('.tab-pane');
  panes.forEach(p=>p.classList.add('hidden'));

  // show the targeted pane
  const paneId = parent + '-' + targetName;
  const pane = document.getElementById(paneId);
  if(pane) pane.classList.remove('hidden');
}

/* openTab helper (direct from hero quick filters) */
function openTab(parent, target){
  const section = document.getElementById(parent);
  if(!section) return;
  const tabs = section.querySelectorAll('.tab');
  tabs.forEach(t=> t.classList.remove('active'));
  tabs.forEach(t=> { if(t.dataset.target===target) t.classList.add('active')});
  // hide/show panes
  const panes = section.querySelectorAll('.tab-pane');
  panes.forEach(p=>p.classList.add('hidden'));
  const pane = document.getElementById(parent + '-' + target);
  if(pane) pane.classList.remove('hidden');
  // scroll to parent section
  navigateTo(parent);
}

/* Contact form example (local only) */
function handleContact(e){
  e.preventDefault();
  const f = e.target;
  const name = f.name.value.trim();
  const email = f.email.value.trim();
  const subj = f.subject.value.trim();
  const msg = f.message.value.trim();
  if(!name || !email || !msg){ alert('Please complete all fields'); return; }
  // Example: show a success message. Replace with actual fetch to your backend or Formspree
  alert('Message sent! I will contact you soon. (Demo)');
  f.reset();
}

/* copy email utility */
function copyEmail(){
  const el = document.getElementById('emailText');
  navigator.clipboard && navigator.clipboard.writeText(el.textContent).then(()=> alert('Email copied'));
}

/* open whatsapp helper (replace number) */
function openWhatsApp(){
  const number = '+201274413563'; // WhatsApp number (international format)
  window.open('https://wa.me/' + number.replace(/\+| /g,''), '_blank');
}

/* Lightbox JS: open image -> play video in overlay */
function openLightbox(src, caption){
  const lb = document.getElementById('lightbox');
  const inner = lb.querySelector('.lb-inner');
  const cap = lb.querySelector('.lb-caption');
  inner.innerHTML = '';
  cap.textContent = caption || '';
  const isVideo = /\.(mp4|webm|ogg)(\?|$)/i.test(src);
  if(isVideo){
    const v = document.createElement('video');
    v.src = src;
    v.controls = true;
    v.autoplay = true;
    v.playsInline = true;
    inner.appendChild(v);
  } else {
    const img = document.createElement('img');
    img.src = src;
    img.alt = caption || '';
    img.style.width = '100%';
    img.style.display = 'block';
    inner.appendChild(img);
  }
  lb.classList.add('pre-active');
  lb.setAttribute('aria-hidden','false');
  requestAnimationFrame(()=>{ lb.classList.add('active'); lb.classList.remove('pre-active'); });
  // blur disabled — no-op
}

function closeLightbox(){
  const lb = document.getElementById('lightbox');
  const inner = lb.querySelector('.lb-inner');
  const video = inner.querySelector('video');
  if(video){ video.pause(); video.src = ''; }
  inner.innerHTML = '';
  lb.classList.remove('active');
  setTimeout(()=>{ lb.setAttribute('aria-hidden','true'); /* blur disabled */ }, 300);
}

document.addEventListener('click', (e)=>{
  const t = e.target.closest && e.target.closest('.lightbox-trigger');
  if(t){
    const src = t.dataset.video || t.src || t.getAttribute('src');
    const caption = t.alt || t.closest('.card')?.querySelector('.meta h4')?.textContent || '';
    if(src){ e.preventDefault(); openLightbox(src, caption); }
  }
  if(e.target.closest && e.target.closest('.lb-close')){ closeLightbox(); }
});

document.getElementById('lightbox')?.addEventListener('click', function(e){ if(e.target === this) closeLightbox(); });
document.addEventListener('keydown', (e)=>{ if(e.key === 'Escape') closeLightbox(); });

/* Setup: default visible panes (graphic -> logos, video -> long) */
document.addEventListener('DOMContentLoaded', () => {
  openTab('graphic','logos');
  openTab('video','long');

  // make all portfolio card images open in lightbox (same behavior as graphic)
  document.querySelectorAll('.card img').forEach(img=>{
    if(!img.classList.contains('lightbox-trigger')){
      img.classList.add('lightbox-trigger');
    }
  });

  /* Mini game: quiz "اختر ذوقك" */
  const qEl = document.getElementById('gQuestion');
  const optsEl = document.getElementById('gOptions');
  const progressEl = document.getElementById('gProgress');
  const resultEl = document.getElementById('gResult');
  const stepEl = document.getElementById('gStep');
  const timeEl = document.getElementById('gTime');
  const moodEl = document.getElementById('gMood');
  const startBtn = document.getElementById('gStart');
  const resetBtn = document.getElementById('gReset');
  // puzzle refs
  const pBoard = document.getElementById('pBoard');
  const pMovesEl = document.getElementById('pMoves');
  const pTimeEl = document.getElementById('pTime');
  const pBestEl = document.getElementById('pBest');
  const pShuffleBtn = document.getElementById('pShuffle');
  const pResetBtn = document.getElementById('pReset');

  const questions = [
    { q: 'اختر لون يعجبك أكتر', options: [
      {label:'ذهبي', value:'lux'},
      {label:'أسود', value:'lux'},
      {label:'أزرق', value:'modern'},
      {label:'برتقالي', value:'fun'}
    ]},
    { q: 'اختر ستايل التصميم اللي يمثلك', options: [
      {label:'مودرن', value:'modern'},
      {label:'كلاسيك', value:'classic'},
      {label:'كرتوني', value:'fun'},
      {label:'فخم Luxury', value:'lux'}
    ]},
    { q: 'اختر لوجو عاجبك', options: [
      {label:'شكل بسيط ومسطح', value:'modern'},
      {label:'حروف متشابكة', value:'lux'},
      {label:'شخصية/أيقونة كرتونية', value:'fun'},
      {label:'شعار بخط تقليدي', value:'classic'}
    ]},
    { q: 'اختر شكل العميل اللي يشبهك 😂', options: [
      {label:'عميل سريع', value:'fast'},
      {label:'عميل متردد', value:'picky'},
      {label:'عميل "كبر الصورة شوية"', value:'loud'},
      {label:'عميل دقيق وبيحب التفاصيل', value:'precise'}
    ]},
    { q: 'اختر “جملة عميل” تقربلك', options: [
      {label:'مش عاجبني ومش عارف ليه', value:'picky'},
      {label:'كبر اللوجو', value:'loud'},
      {label:'جرب لون غير ده', value:'picky'},
      {label:'إحنا مستعجلين', value:'fast'}
    ]}
  ];

  const moods = {
    lux: 'أنت من نوع العميل الفخم اللي بيحب الشغل الأنيق، بس ممكن يغيّر رأيه 3 مرات قبل ما يقول أوك 😂 مناسب ليك تصميمات مودرن أو فخمة ألوانها داكنة.',
    modern: 'أنت عميل عملي تحب البساطة والسرعة. تحب تشوف نسخ مرتبة وألوان هادية، ومستعد توافق بسرعة لما تشوف حاجة نظيفة.',
    fun: 'أنت تحب الحِتة الكرتونية والبهجة. عايز شغل مرح وألوان حية، وجمل كوميدية في المحتوى. إحنا جاهزين نلعب معاك 🎨.',
    classic: 'أنت تقليدي أنيق، تحب اللمسة الكلاسيك والخطوط الواضحة. تحب ثبات الهوية وكره المفاجآت الكبيرة.',
    fast: 'أنت عميل سريع وبتحب تشوف شغل كتير في وقت قليل، فهنديك اختيارات جاهزة بسرعة 😉',
    loud: 'أنت عميل بيحب الحضور: كبر اللوجو، خليه يلمع! نضبطها لك بس هنحافظ على التوازن عشان الشغل يفضل شيك.',
    picky: 'أنت عندك ذوق عالي بس بتحب تجرب كل حاجة قبل ما تستقر. مش مشكلة… إحنا متعودين 😎',
    precise: 'أنت دقيق وبتحب التفاصيل، تراجع كل بكسل. ده بيدينا دقة أعلى بس بياخد وقت أطول شوية.'
  };

  let answers = [];
  let step = 0;
  let timerId = null;
  let startTime = null;
  // puzzle state
  let pTiles = [];
  let pMoves = 0;
  let pTimerId = null;
  let pStartTime = null;

  function renderQuestion(){
    if(step >= questions.length){
      showResult();
      return;
    }
    const q = questions[step];
    qEl.textContent = q.q;
    optsEl.innerHTML = '';
    q.options.forEach((op, idx)=>{
      const btn = document.createElement('button');
      btn.className = 'quiz-option';
      btn.textContent = op.label;
      btn.addEventListener('click', ()=> selectOption(op.value, idx));
      optsEl.appendChild(btn);
    });
    stepEl.textContent = step+1;
    progressEl.style.width = Math.round(((step)/questions.length)*100) + '%';
    resultEl.classList.add('hidden');
    moodEl.textContent = '—';
  }

  function selectOption(val, idx){
    answers[step] = val;
    Array.from(optsEl.children).forEach((c,i)=> c.classList.toggle('active', i===idx));
    setTimeout(()=>{
      step += 1;
      renderQuestion();
    }, 200);
  }

  function calcResult(){
    const counts = {};
    answers.forEach(v=>{ counts[v]=(counts[v]||0)+1; });
    let bestMood = null, bestCount = -1;
    Object.entries(counts).forEach(([k,v])=>{
      if(v>bestCount){ bestCount=v; bestMood=k; }
    });
    return bestMood || 'modern';
  }

  function showResult(){
    const mood = calcResult();
    const text = moods[mood] || moods.modern;
    qEl.textContent = 'نتيجتك:';
    optsEl.innerHTML = '';
    resultEl.textContent = text;
    resultEl.classList.remove('hidden');
    stepEl.textContent = questions.length;
    progressEl.style.width = '100%';
    moodEl.textContent = mood;
  }

  function startGame(){
    answers = [];
    step = 0;
    startTime = Date.now();
    if(timerId) clearInterval(timerId);
    timerId = setInterval(()=>{
      timeEl.textContent = Math.floor((Date.now()-startTime)/1000);
    },500);
    renderQuestion();
  }

  function resetGame(){
    answers = [];
    step = 0;
    qEl.textContent = 'Ready?';
    optsEl.innerHTML = '';
    progressEl.style.width = '0%';
    resultEl.classList.add('hidden');
    resultEl.textContent = '';
    stepEl.textContent = 0;
    timeEl.textContent = 0;
    moodEl.textContent = '—';
    if(timerId) clearInterval(timerId);
    timerId = null;
  }

  startBtn?.addEventListener('click', startGame);
  resetBtn?.addEventListener('click', resetGame);
  resetGame();

  /* Sliding puzzle logic */
  function pNeighbors(idx){
    const row = Math.floor(idx/3), col = idx%3;
    const res = [];
    if(row>0) res.push(idx-3);
    if(row<2) res.push(idx+3);
    if(col>0) res.push(idx-1);
    if(col<2) res.push(idx+1);
    return res;
  }

  function pLayout(){
    if(!pBoard) return;
    pBoard.innerHTML = '';
    pTiles.forEach((v,i)=>{
      const t = document.createElement('div');
      t.className = 'tile' + (v===0?' empty':'');
      t.textContent = v===0?'':v;
      t.addEventListener('click', ()=> pHandle(i));
      pBoard.appendChild(t);
    });
  }

  function pIsSolved(){
    for(let i=0;i<8;i++){ if(pTiles[i]!==i+1) return false; }
    return pTiles[8]===0;
  }

  function pShuffle(){
    pTiles = [1,2,3,4,5,6,7,8,0];
    let empty = 8;
    for(let i=0;i<200;i++){
      const opts = pNeighbors(empty);
      const pick = opts[Math.floor(Math.random()*opts.length)];
      [pTiles[empty], pTiles[pick]] = [pTiles[pick], pTiles[empty]];
      empty = pick;
    }
    if(pIsSolved()) pShuffle();
    pMoves = 0; pMovesEl.textContent = pMoves;
    pStartTime = Date.now();
    if(pTimerId) clearInterval(pTimerId);
    pTimerId = setInterval(()=>{ pTimeEl.textContent = Math.floor((Date.now()-pStartTime)/1000); },500);
    pLayout();
  }

  function pReset(){
    pTiles = [1,2,3,4,5,6,7,8,0];
    pMoves = 0; pMovesEl.textContent = pMoves;
    pTimeEl.textContent = 0;
    if(pTimerId) clearInterval(pTimerId);
    pTimerId = null;
    pLayout();
  }

  function pHandle(idx){
    const empty = pTiles.indexOf(0);
    if(!pNeighbors(idx).includes(empty)) return;
    [pTiles[empty], pTiles[idx]] = [pTiles[idx], pTiles[empty]];
    pMoves += 1;
    pMovesEl.textContent = pMoves;
    pLayout();
    if(pIsSolved()){
      if(pTimerId) clearInterval(pTimerId);
      pTimerId = null;
      const best = Number(localStorage.getItem('pBestMoves')||0);
      if(best===0 || pMoves<best){ localStorage.setItem('pBestMoves', pMoves); }
      pBestEl.textContent = localStorage.getItem('pBestMoves') || '—';
      alert('مبروك! خلّصت البازل في ' + pMoves + ' حركة و ' + pTimeEl.textContent + ' ثانية.');
    }
  }

  pShuffleBtn?.addEventListener('click', pShuffle);
  pResetBtn?.addEventListener('click', pReset);
  pBestEl.textContent = localStorage.getItem('pBestMoves') || '—';
  pReset();
});
