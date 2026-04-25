/* ══════════════════════════════════════════
   FinishAI — Main JavaScript
   Version 2.0 | Arabic + English
══════════════════════════════════════════ */

/* ─────────────────────────────────────────
   SPLASH SCREEN
───────────────────────────────────────── */
(function initSplash() {
  const splash    = document.getElementById('splash');
  const bar       = document.getElementById('splashBar');
  const counter   = document.getElementById('splashCounter');
  const navEl     = document.querySelector('nav');

  if (!splash) return;

  const DURATION  = 2600;   // total loading ms
  const INTERVAL  = 30;     // tick every 30ms
  const STEPS     = DURATION / INTERVAL;
  let   current   = 0;

  const loadingTexts = [
    'Initializing AI Engine...',
    'Loading Design Modules...',
    'Preparing Style Library...',
    'Almost ready...',
  ];

  const label = document.getElementById('splashLabel');
  let   txtIdx = 0;
  const txtInterval = setInterval(() => {
    txtIdx = (txtIdx + 1) % loadingTexts.length;
    if (label) label.textContent = loadingTexts[txtIdx];
  }, DURATION / loadingTexts.length);

  const tick = setInterval(() => {
    current++;
    const pct = Math.min(100, Math.round((current / STEPS) * 100));
    if (bar)     bar.style.width = pct + '%';
    if (counter) counter.textContent = pct + '%';

    if (pct >= 100) {
      clearInterval(tick);
      clearInterval(txtInterval);

      // short pause then exit
      setTimeout(() => {
        splash.classList.add('exit');
        splash.addEventListener('animationend', () => {
          splash.style.display = 'none';
          // slide nav in
          if (navEl) navEl.classList.add('visible');
        }, { once: true });
      }, 300);
    }
  }, INTERVAL);
})();


/* ─────────────────────────────────────────
   SCROLL ANIMATIONS (Intersection Observer)
───────────────────────────────────────── */
const scrollObserver = new IntersectionObserver(
  entries => entries.forEach(e => { if (e.isIntersecting) e.target.classList.add('vis'); }),
  { threshold: 0.12 }
);
document.querySelectorAll('.step-card').forEach(el => scrollObserver.observe(el));


/* ─────────────────────────────────────────
   STYLES DATA
───────────────────────────────────────── */
const STYLES = [
  { id:'modern',  ar:'مودرن',   en:'Modern',    colors:['#F5F5F5','#2C2C2C','#B0BEC5'], ov:'rgba(30,30,50,0.22)'   },
  { id:'classic', ar:'كلاسيك',  en:'Classic',   colors:['#F5E6D0','#8B6914','#FFF'],    ov:'rgba(180,140,60,0.18)' },
  { id:'minimal', ar:'مينيمال', en:'Minimal',   colors:['#FFFFFF','#E0E0E0','#9E9E9E'], ov:'rgba(250,250,250,0.15)'},
  { id:'nordic',  ar:'نورديك',  en:'Nordic',    colors:['#F0EDE8','#9CA3AF','#D1D5DB'], ov:'rgba(200,210,220,0.2)' },
  { id:'luxury',  ar:'لاكشري',  en:'Luxury',    colors:['#111','#C9A84C','#222'],        ov:'rgba(10,10,20,0.3)'    },
  { id:'earthy',  ar:'تراثي',   en:'Earthy',    colors:['#C4956A','#8B4513','#DEB887'], ov:'rgba(180,120,60,0.22)' },
  { id:'navy',    ar:'نيفي',    en:'Navy Blue', colors:['#050E2B','#1B3FE4','#4D6FFF'], ov:'rgba(10,30,100,0.25)'  },
  { id:'boho',    ar:'بوهيمي',  en:'Boho',      colors:['#E07B54','#F2C46D','#A0785A'], ov:'rgba(200,100,60,0.2)'  },
];

/* Build style cards */
const stylesGrid = document.getElementById('stylesGrid');
STYLES.forEach(s => {
  const card = document.createElement('div');
  card.className   = 'style-card';
  card.dataset.id  = s.id;
  card.innerHTML   = `
    <div class="sc-dots">
      ${s.colors.map(c => `<div class="sc-dot" style="background:${c}"></div>`).join('')}
    </div>
    <h4>${s.ar}</h4>
    <div class="sc-en">${s.en}</div>
  `;
  card.addEventListener('click', () => selectStyle(card, s));
  stylesGrid.appendChild(card);
});


/* ─────────────────────────────────────────
   STATE
───────────────────────────────────────── */
let selStyle = null;
let imgData  = null;


/* ─────────────────────────────────────────
   STYLE SELECTION
───────────────────────────────────────── */
function selectStyle(card, style) {
  document.querySelectorAll('.style-card').forEach(c => c.classList.remove('sel'));
  card.classList.add('sel');
  selStyle = style;

  // Live preview tint
  const overlay = document.getElementById('previewOverlay');
  if (overlay) {
    overlay.style.cssText = `background:${style.ov}; mix-blend-mode:multiply;`;
  }

  show('genWrap');
}


/* ─────────────────────────────────────────
   FILE UPLOAD
───────────────────────────────────────── */
const uploadZone = document.getElementById('uploadZone');
const fileInput  = document.getElementById('fileInput');

uploadZone.addEventListener('dragover',  e => { e.preventDefault(); uploadZone.classList.add('drag'); });
uploadZone.addEventListener('dragleave', ()  => uploadZone.classList.remove('drag'));
uploadZone.addEventListener('drop', e => {
  e.preventDefault();
  uploadZone.classList.remove('drag');
  handleFile(e.dataTransfer.files[0]);
});
fileInput.addEventListener('change', e => handleFile(e.target.files[0]));

function handleFile(file) {
  if (!file || !file.type.startsWith('image/')) return;

  const reader = new FileReader();
  reader.onload = e => {
    imgData = e.target.result;

    document.getElementById('previewImg').src  = imgData;
    document.getElementById('beforeImg').src   = imgData;

    uploadZone.style.display = 'none';
    document.getElementById('previewWrap').style.display = 'block';

    // Reveal styles panel with fade
    const sw = document.getElementById('stylesWrap');
    sw.classList.add('show');
    requestAnimationFrame(() => setTimeout(() => sw.classList.add('vis'), 50));

    // Reset downstream
    hide('genWrap');
    hide('resultWrap');
    hideAiBox();
    selStyle = null;
    document.querySelectorAll('.style-card').forEach(c => c.classList.remove('sel'));
  };
  reader.readAsDataURL(file);
}


/* ─────────────────────────────────────────
   RESET
───────────────────────────────────────── */
function resetAll() {
  uploadZone.style.display = '';
  document.getElementById('previewWrap').style.display = 'none';

  const sw = document.getElementById('stylesWrap');
  sw.classList.remove('show', 'vis');

  hide('genWrap');
  hide('resultWrap');
  hideAiBox();

  const overlay = document.getElementById('previewOverlay');
  if (overlay) overlay.style.cssText = '';

  fileInput.value = '';
  imgData  = null;
  selStyle = null;
}

function tryAgain() {
  hide('resultWrap');
  hideAiBox();
  show('genWrap');
  document.querySelectorAll('.style-card').forEach(c => c.classList.remove('sel'));
  selStyle = null;
  document.getElementById('tool').scrollIntoView({ behavior:'smooth' });
}


/* ─────────────────────────────────────────
   GENERATE
───────────────────────────────────────── */
async function generate() {
  if (!selStyle || !imgData) return;

  hide('genWrap');
  show('loadWrap');
  hide('resultWrap');
  hideAiBox();

  // Animate loading steps
  const stepIds = ['ls1','ls2','ls3','ls4'];
  stepIds.forEach((id, i) => {
    setTimeout(() => {
      const el = document.getElementById(id);
      if (el) el.classList.add('act');
      if (i > 0) {
        const prev = document.getElementById(stepIds[i - 1]);
        if (prev) { prev.classList.remove('act'); prev.classList.add('done'); }
      }
    }, i * 1400);
  });

  // Process image & fetch AI description in parallel
  const [, desc] = await Promise.all([
    applyCanvas(selStyle),
    getDesc(selStyle),
  ]);

  setTimeout(() => {
    hide('loadWrap');

    // Reset step states
    stepIds.forEach(id => {
      const el = document.getElementById(id);
      if (el) el.classList.remove('act', 'done');
    });

    // Show AI description
    const aiText = document.getElementById('aiText');
    const aiBox  = document.getElementById('aiBox');
    if (aiText) aiText.textContent = desc;
    if (aiBox)  { aiBox.classList.add('show'); }

    // Show result
    show('resultWrap');

    document.getElementById('resultWrap').scrollIntoView({ behavior:'smooth', block:'start' });
  }, 6200);
}


/* ─────────────────────────────────────────
   CANVAS — Apply Style Filter
───────────────────────────────────────── */
function applyCanvas(style) {
  return new Promise(resolve => {
    const canvas = document.getElementById('afterCanvas');
    const ctx    = canvas.getContext('2d');
    const img    = new Image();

    img.onload = () => {
      canvas.width  = img.width;
      canvas.height = img.height;
      ctx.drawImage(img, 0, 0);

      const blendMap = {
        modern:  [['rgba(30,30,60,0.28)',  'multiply']],
        classic: [['rgba(180,140,60,0.22)','overlay' ]],
        minimal: [['rgba(240,240,240,0.18)','screen'  ]],
        nordic:  [['rgba(200,215,230,0.25)','screen'  ]],
        luxury:  [['rgba(5,14,43,0.35)',   'multiply'], ['rgba(201,168,76,0.12)','overlay']],
        earthy:  [['rgba(180,110,50,0.22)','overlay' ]],
        navy:    [['rgba(10,30,120,0.32)', 'multiply']],
        boho:    [['rgba(210,100,60,0.2)', 'overlay' ]],
      };

      (blendMap[style.id] || blendMap.modern).forEach(([color, blend]) => {
        ctx.globalCompositeOperation = blend;
        ctx.fillStyle = color;
        ctx.fillRect(0, 0, canvas.width, canvas.height);
      });

      // Vignette
      ctx.globalCompositeOperation = 'multiply';
      const vignette = ctx.createRadialGradient(
        canvas.width / 2, canvas.height / 2, canvas.width * 0.15,
        canvas.width / 2, canvas.height / 2, canvas.width * 0.85
      );
      vignette.addColorStop(0, 'rgba(255,255,255,0)');
      vignette.addColorStop(1, 'rgba(0,0,0,0.35)');
      ctx.fillStyle = vignette;
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      ctx.globalCompositeOperation = 'source-over';
      resolve();
    };

    img.src = imgData;
  });
}


/* ─────────────────────────────────────────
   AI DESCRIPTION (Claude API)
───────────────────────────────────────── */
async function getDesc(style) {
  try {
    const res = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        model: 'claude-sonnet-4-20250514',
        max_tokens: 350,
        messages: [{
          role: 'user',
          content: `أنت مصمم داخلي محترف. العميل اختار ستايل "${style.ar}" (${style.en}) لتشطيب مكانه.\n\nاكتب فقرة احترافية ومشوّقة (٣-٤ جمل) تصف: الألوان والخامات المقترحة، نوع الأثاث المناسب، والإحساس العام بعد التشطيب. باللغة العربية.`
        }]
      })
    });
    const data = await res.json();
    return data.content?.[0]?.text || getFallback(style);
  } catch {
    return getFallback(style);
  }
}

function getFallback(s) {
  const map = {
    modern:  'ستايل مودرن عصري يعتمد على الألوان المحايدة مع خطوط نظيفة وبسيطة. الدهانات الجيسو الناعم والسيراميك الكبير يعطيان إحساس الاتساع. أثاث بسيط الخطوط مع إضاءة حديثة يكمل الجماليات.',
    classic: 'كلاسيكي راقٍ بألوان الكريم والبيج مع لمسات ذهبية. رخام وقوالب جدارية تضيف الفخامة. الأثاث المنجد بخشب منحوت يكمل الأجواء الملكية.',
    minimal: 'مينيمال نقي يعتمد على الأبيض والرمادي الفاتح. مواد عالية الجودة بأقل التفاصيل. الفراغ جزء من التصميم — بساطة مقصودة.',
    nordic:  'نورديك هادئ بألوان فاتحة وخشب طبيعي. إضاءة دافئة ونباتات داخلية. الراحة والبساطة يلتقيان في تصميم عملي وجميل.',
    luxury:  'لاكشري فاخر بأسود عميق وذهبي حار. رخام داكن وإضاءة مخفية. كل تفصيلة تعكس الذوق الرفيع والتميز.',
    earthy:  'تراثي دافئ بألوان الأرض والخشب الداكن. نحاسيات وفخار يدوي وسجاد بزخارف أصيلة. مكان يحكي قصة وأصالة.',
    navy:    'نيفي جريء بأزرق داكن عميق ولمسات فضية وبيضاء. إحساس راقٍ وحاضر. يناسب من يبحث عن التميز والجرأة.',
    boho:    'بوهيمي حيوي بخردلي وطوبي وزيتي. نسيج ونباتات وإكسسوارات يدوية متنوعة. مكان شخصيته واضحة وأجواؤه دافئة.',
  };
  return map[s.id] || map.modern;
}


/* ─────────────────────────────────────────
   DOWNLOAD
───────────────────────────────────────── */
function dlResult() {
  const canvas = document.getElementById('afterCanvas');
  const link   = document.createElement('a');
  link.download = `FinishAI-${selStyle?.ar || 'result'}.png`;
  link.href     = canvas.toDataURL('image/png');
  link.click();
}


/* ─────────────────────────────────────────
   CONTACT
───────────────────────────────────────── */
function contactUs() {
  alert('سيتواصل معك فريقنا خلال ٢٤ ساعة!\nOur team will contact you within 24 hours!\n\n📞 01000000000');
}


/* ─────────────────────────────────────────
   HELPERS
───────────────────────────────────────── */
function show(id) {
  const el = document.getElementById(id);
  if (el) el.classList.add('show');
}
function hide(id) {
  const el = document.getElementById(id);
  if (el) el.classList.remove('show');
}
function hideAiBox() {
  const el = document.getElementById('aiBox');
  if (el) el.classList.remove('show');
}
