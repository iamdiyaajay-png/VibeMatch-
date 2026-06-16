/* ═══════════════════════════════════════════════════════════
   VIBECHECK v2.1 — app.js
   Stack: Vanilla JS | WebGL Shader | Three.js | Scoring Engine
   ═══════════════════════════════════════════════════════════ */

'use strict';

// ─────────────────────────────────────────────────────────────
// STATE
// ─────────────────────────────────────────────────────────────
let currentQuestion = 0;
let scores = { chaos: 0, main: 0, npc: 0, ghost: 0, redflag: 0, glue: 0 };
let timerInterval = null;
let timerSeconds = 0;
let isAnswering = false;   // Prevents double-clicks during advance delay
let shaderRafId = null;
let threeRafId  = null;

// ─────────────────────────────────────────────────────────────
// QUIZ DATA — 10 QUESTIONS
// ─────────────────────────────────────────────────────────────
const questions = [
  {
    text: `Your group chat just <span class="q-accent">exploded</span> with weekend plans. You:`,
    options: [
      { label: 'DROP A 47-MESSAGE HOT TAKE THAT DERAILS EVERYTHING.',        score: 'chaos'   },
      { label: 'WRITE A 3-PARAGRAPH ESSAY ON WHY YOUR IDEA IS SUPERIOR.',    score: 'main'    },
      { label: 'REACT WITH 👍 AND WAIT FOR THE MAJORITY DECISION.',          score: 'npc'     },
      { label: 'TYPE A FULL REPLY, DELETE IT, THEN GO TO SLEEP.',            score: 'ghost'   },
    ]
  },
  {
    text: `Someone actually texts you first. Your <span class="q-accent">response time</span> is:`,
    options: [
      { label: 'INSTANTLY. YOU WERE WAITING FOR THIS.',                       score: 'main'    },
      { label: 'LEAVE ON READ FOR 3 DAYS TO ESTABLISH DOMINANCE.',           score: 'ghost'   },
      { label: 'REPLY IMMEDIATELY BUT MAKE THEM FEEL GUILTY FOR TEXTING.',   score: 'redflag' },
      { label: 'WITHIN 24 HRS — THOUGHTFUL, CALM, SUPPORTIVE.',              score: 'glue'    },
    ]
  },
  {
    text: `At a party, your <span class="q-accent">natural habitat</span> is:`,
    options: [
      { label: 'CENTER OF THE ROOM STARTING A DEBATE NO ONE ASKED FOR.',     score: 'chaos'   },
      { label: 'ARRIVING 2 HOURS LATE. DRAMATICALLY.',                        score: 'main'    },
      { label: 'THE CORNER, PHONE OUT, WAITING FOR SOMEONE TO TALK TO YOU.', score: 'npc'     },
      { label: 'RUNNING AROUND MAKING SURE EVERYONE IS OK.',                  score: 'glue'    },
    ]
  },
  {
    text: `Someone cancels plans last minute. Your <span class="q-accent">immediate move</span>:`,
    options: [
      { label: 'POST A VAGUE TWEET ABOUT "PEOPLE WHO FLAKE" AND WAIT.',      score: 'redflag' },
      { label: 'ACT UNBOTHERED AND SECRETLY START A REVENGE ARC.',           score: 'main'    },
      { label: 'SAY "NO WORRIES!" AND COMPLETELY FORGET IT HAPPENED.',       score: 'npc'     },
      { label: '"NO WORRIES! LMK WHEN FREE 💀" — THEN NEVER TEXT AGAIN.',   score: 'ghost'   },
    ]
  },
  {
    text: `Your texting style can be best described as <span class="q-accent">pure</span>:`,
    options: [
      { label: 'NO PUNCTUATION. CHAOS. SOMETIMES JUST EMOJIS.',              score: 'chaos'   },
      { label: 'OVERLY FORMAL. FULL SENTENCES. READ RECEIPTS ON.',           score: 'redflag' },
      { label: 'ONE WORD. EVERY TIME. LITERALLY JUST "K."',                  score: 'ghost'   },
      { label: 'FULL PARAGRAPHS YOU REGRET SENDING AT 2AM.',                 score: 'glue'    },
    ]
  },
  {
    text: `Group project. Deadline is tomorrow. You are <span class="q-accent">currently</span>:`,
    options: [
      { label: 'TAKING OVER BECAUSE NOBODY ELSE WILL DO IT RIGHT.',         score: 'main'    },
      { label: 'DOING YOUR PART AND ONLY YOUR PART. NOT ONE PIXEL MORE.',    score: 'npc'     },
      { label: 'DOING EVERYONE\'S PART BECAUSE YOU "CARE TOO MUCH."',        score: 'glue'    },
      { label: 'CREATING CHAOS AND SOMEHOW STILL GETTING THE CREDIT.',       score: 'chaos'   },
    ]
  },
  {
    text: `If we\'re being honest, your <span class="q-accent">actual red flag</span> is:`,
    options: [
      { label: 'YOU MAKE EVERYTHING A COMPETITION AND YOU\'RE ALWAYS RIGHT.', score: 'redflag' },
      { label: 'YOU VANISH FOR WEEKS AND RETURN LIKE NOTHING HAPPENED.',      score: 'ghost'   },
      { label: 'YOU TURN EVERY MINOR EVENT INTO A FULL PERSONAL NARRATIVE.',  score: 'main'    },
      { label: 'YOU HAVE NO BOUNDARIES AND ABSORB EVERYONE\'S PROBLEMS.',     score: 'glue'    },
    ]
  },
  {
    text: `Your social media <span class="q-accent">posting frequency</span> is:`,
    options: [
      { label: 'CHRONICALLY ONLINE. MULTIPLE STORIES/DAY. ALWAYS A TAKE.',   score: 'chaos'   },
      { label: 'CURATED POSTS ONLY. ONE EVERY 3 WEEKS. ALWAYS FIRE.',        score: 'main'    },
      { label: 'NEVER POSTS. WATCHES EVERYONE\'S STORIES. RESPONDS TO NONE.', score: 'ghost'   },
      { label: 'RESHARES OTHERS\' CONTENT WITH SUPPORTIVE CAPTIONS.',         score: 'glue'    },
    ]
  },
  {
    text: `A conflict breaks out in the group chat. You <span class="q-accent">immediately</span>:`,
    options: [
      { label: 'AIR IT OUT AND MAKE IT LITERALLY EVERYONE\'S PROBLEM.',       score: 'chaos'   },
      { label: 'SILENT TREATMENT UNTIL THEY PUBLICLY APOLOGIZE.',             score: 'redflag' },
      { label: 'PRETEND EVERYTHING IS FINE. CRY ALONE LATER.',               score: 'npc'     },
      { label: 'SEND A 500-WORD VOICE NOTE AT 11PM TO "ADDRESS THINGS."',    score: 'main'    },
    ]
  },
  {
    text: `In the group photo, you\'re <span class="q-accent">notoriously</span>:`,
    options: [
      { label: 'RESHOOTING UNTIL YOU LOOK GOOD. EVERYONE ELSE CAN WAIT.',    score: 'main'    },
      { label: 'THE ONE TAKING THE PHOTO. YOU\'RE THE DIRECTOR.',             score: 'chaos'   },
      { label: 'ALWAYS HALF-CUT-OFF ON THE EDGE. EVERY. SINGLE. TIME.',      score: 'npc'     },
      { label: 'HYPING EVERYONE ELSE\'S PHOTOS AND POSTING THEIRS FIRST.',    score: 'glue'    },
    ]
  },
];

// ─────────────────────────────────────────────────────────────
// ARCHETYPE PAYLOADS
// ─────────────────────────────────────────────────────────────
const archetypePayload = {
  chaos: {
    key: 'chaos',
    title: 'The Chaos Catalyst',
    badge: 'RESULT ARCHETYPE',
    memeUrl: 'images/meme_chaos_catalyst.png',
    memeQuote: '"I\'M NOT TOXIC, I\'M JUST A HIGH-RESOLUTION TRUTH."',
    roastHTML: `<p>You are the reason why Group Chats have <span class="roast-accent">'Silence Notifications'</span> enabled. Your digital footprint is a series of <span class="roast-accent">arsonist-level hot takes</span> and memes that probably shouldn't be legal in several jurisdictions. You don't enter conversations — you breach them like a SWAT team made of irony and caffeine.</p><p style="margin-top:12px;opacity:0.7;font-style:italic">Summary: You're a walking disruption algorithm that we've somehow mistaken for charisma.</p>`,
    bestFriendTitle: 'The Accomplice',
    bestFriendDesc: `You'll help them hide the body, but you'll probably <span class="roast-accent">live-tweet the disposal</span> process for the engagement.`,
    partnerTitle: 'Total Eclipse',
    partnerDesc: `Intense, brief, and leaves everyone else in the dark. You are the <span class="roast-accent">main character</span> of their therapy sessions.`,
    socialProof: '14 OTHERS JUST GOT COOKED',
    socialCount: 14,
  },
  main: {
    key: 'main',
    title: 'The Main Character',
    badge: 'RESULT ARCHETYPE',
    memeUrl: 'images/meme_main_character.png',
    memeQuote: '"MY VILLAIN ERA IS ACTUALLY JUST MY PERSONALITY."',
    roastHTML: `<p>Congratulations. The world is your cinematic universe, and everyone else is <span class="roast-accent">background extras</span>. You have a full internal monologue running at all times, a signature walk, and a personal soundtrack. The bad news? You're also the reason people now have <span class="roast-accent">designated 'venting hours'</span> in their Google Calendar.</p><p style="margin-top:12px;opacity:0.7;font-style:italic">Summary: You're not self-absorbed, you're just the protagonist in a show no one else is watching.</p>`,
    bestFriendTitle: 'The Hype Person',
    bestFriendDesc: `Genuinely loves your energy but secretly keeps a <span class="roast-accent">highlight reel</span> of every time you were wrong.`,
    partnerTitle: 'The Reluctant Therapist',
    partnerDesc: `Someone who signed up for romance and got a <span class="roast-accent">one-person show</span> with no intermission.`,
    socialProof: '9 OTHERS JUST SELF-INSERTED',
    socialCount: 9,
  },
  npc: {
    key: 'npc',
    title: 'The Background NPC',
    badge: 'RESULT ARCHETYPE',
    memeUrl: 'images/meme_background_npc.png',
    memeQuote: '"DIALOGUE: [NONE AVAILABLE]"',
    roastHTML: `<p>You're there. You're always there. But nobody quite remembers how you got there or why you're still there. Your most defining trait is <span class="roast-accent">strategic ambiguity</span> — you could be anyone's best friend or a complete stranger, and honestly neither party would notice the difference.</p><p style="margin-top:12px;opacity:0.7;font-style:italic">Summary: The human equivalent of a 'seen ✓' on a message you genuinely intended to reply to.</p>`,
    bestFriendTitle: 'The Planner',
    bestFriendDesc: `Loves you because you never <span class="roast-accent">disagree</span> with the plans they already made.`,
    partnerTitle: 'The Chaos Agent',
    partnerDesc: `Someone who <span class="roast-accent">mistook your silence</span> for depth and is currently discovering the void.`,
    socialProof: '21 OTHERS WERE ALSO THERE',
    socialCount: 21,
  },
  ghost: {
    key: 'ghost',
    title: 'Ghost Protocol',
    badge: 'RESULT ARCHETYPE',
    memeUrl: 'images/meme_ghost_protocol.png',
    memeQuote: '"SEEN 3 DAYS AGO ✓✓ — AND YET."',
    roastHTML: `<p>You are both everywhere and nowhere. Your <span class="roast-accent">delivery receipts</span> are a crime scene and your absence is load-bearing — the entire social structure collapses the moment someone expects a timely reply. People have filed missing persons reports with fewer clues than you leave behind.</p><p style="margin-top:12px;opacity:0.7;font-style:italic">Summary: You've elevated 'not texting back' into an art form the Louvre would refuse to display.</p>`,
    bestFriendTitle: 'The Interpreter',
    bestFriendDesc: `Spends <span class="roast-accent">entire evenings</span> explaining your silence to other people. Unpaid. Again.`,
    partnerTitle: 'The Persistent One',
    partnerDesc: `Still checking if you're <span class="roast-accent">online</span>. Has been for three weeks. Is fine. (Is not fine.)`,
    socialProof: '7 OTHERS ARE MID-DISAPPEARANCE',
    socialCount: 7,
  },
  redflag: {
    key: 'redflag',
    title: '🚩 Red Flag Emoji',
    badge: 'RESULT ARCHETYPE',
    memeUrl: 'images/meme_red_flag.png',
    memeQuote: '"I\'M NOT THE PROBLEM. I AM THE NARRATIVE."',
    roastHTML: `<p>You are the protagonist of <span class="roast-accent">other people's recovery arcs</span>. Your love language is passive aggression and your conflict resolution strategy is to make the problem everyone else's until they apologize for something they didn't do. You've been described as "a lot" by someone who was being <span class="roast-accent">generous</span>.</p><p style="margin-top:12px;opacity:0.7;font-style:italic">Summary: You're not toxic. You're just thriving in an environment that you personally set on fire.</p>`,
    bestFriendTitle: 'The Enabler',
    bestFriendDesc: `Has told you <span class="roast-accent">"you're not wrong"</span> so many times they've forgotten what right looks like.`,
    partnerTitle: 'The Therapist (Involuntary)',
    partnerDesc: `Signed up for a relationship. Is now <span class="roast-accent">a full-time crisis management service.</span>`,
    socialProof: '5 OTHERS JUST SELF-IDENTIFIED',
    socialCount: 5,
  },
  glue: {
    key: 'glue',
    title: 'The Glue',
    badge: 'RESULT ARCHETYPE',
    memeUrl: 'images/meme_the_glue.png',
    memeQuote: '"I\'M FINE. TOTALLY FINE. [I AM NOT FINE.]"',
    roastHTML: `<p>You are the <span class="roast-accent">structural integrity</span> of every friend group you've ever touched. Without you, minimum three group chats collapse, two weddings get cancelled, and one person "finally snaps." The bad news? You've given so much of yourself away that you now have <span class="roast-accent">negative boundaries</span> and a Google Calendar that belongs to everyone else.</p><p style="margin-top:12px;opacity:0.7;font-style:italic">Summary: The most indispensable person in the room who somehow never gets asked how THEY'RE doing.</p>`,
    bestFriendTitle: 'Everyone, Sadly',
    bestFriendDesc: `You are a <span class="roast-accent">public service</span>. Nobody owns you but everyone relies on you.`,
    partnerTitle: 'The One Who Takes You For Granted',
    partnerDesc: `Knows you'll be there. <span class="roast-accent">Always</span>. And has built their entire life around that certainty.`,
    socialProof: '18 OTHERS ARE ALSO HOLDING IT TOGETHER',
    socialCount: 18,
  },
};

// ─────────────────────────────────────────────────────────────
// VIEW STATE MACHINE
// ─────────────────────────────────────────────────────────────
function showView(viewId) {
  const views = ['landing-view', 'quiz-view', 'results-view'];
  views.forEach(id => {
    const el = document.getElementById(id);
    if (!el) return;
    el.classList.remove('active');
    el.style.display = 'none';
  });

  const target = document.getElementById(viewId);
  if (!target) return;
  target.style.display = 'block';

  // Force reflow then fade in
  requestAnimationFrame(() => {
    requestAnimationFrame(() => {
      target.classList.add('active');
    });
  });

  window.scrollTo({ top: 0 });

  // Landing-specific actions: restart shader + three.js intro every time
  if (viewId === 'landing-view') {
    initShader();
    playThreeJsIntro();
    initScrollProgress();
    initBentoDimming();
  }

  // Stop quiz timer if leaving quiz view
  if (viewId !== 'quiz-view') stopTimer();
}

function startQuiz() {
  // Reset state
  currentQuestion = 0;
  scores = { chaos: 0, main: 0, npc: 0, ghost: 0, redflag: 0, glue: 0 };
  isAnswering = false;

  showView('quiz-view');

  // Small delay so view transition settles
  setTimeout(() => {
    renderQuestion(0);
    initCardTilt();
    initScrollProgress();
  }, 100);
}

function restartQuiz() {
  startQuiz();
}

// ─────────────────────────────────────────────────────────────
// QUIZ — RENDER & ANSWER LOGIC
// ─────────────────────────────────────────────────────────────
function renderQuestion(index) {
  const q = questions[index];
  if (!q) return;

  isAnswering = false;

  // Counter
  const counter = document.getElementById('quiz-counter');
  if (counter) counter.textContent = `QUESTION ${String(index + 1).padStart(2, '0')} / 10`;

  // Question text
  const qEl = document.getElementById('quiz-question');
  if (qEl) {
    qEl.innerHTML = `"${q.text}"`;
    qEl.classList.remove('animate-slide-in');
    void qEl.offsetWidth; // reflow
    qEl.classList.add('animate-slide-in');
  }

  // Answer grid
  const grid = document.getElementById('answer-grid');
  if (grid) {
    grid.innerHTML = '';
    q.options.forEach((opt, i) => {
      const btn = document.createElement('button');
      btn.className = 'answer-btn';
      btn.setAttribute('data-index', i);
      btn.setAttribute('aria-label', `Option ${i + 1}: ${opt.label}`);
      btn.innerHTML = `
        <span class="answer-num">OPTION_0${i + 1}</span>
        <span class="answer-text">${opt.label}</span>
        <span class="material-symbols-outlined answer-check" aria-hidden="true">add_circle</span>
      `;
      btn.addEventListener('click', () => selectAnswer(i));
      grid.appendChild(btn);
    });
  }

  // Progress bar
  updateProgressBar(index);

  // Block progress
  renderBlockProgress(index);

  // Timer
  startTimer();
}

function selectAnswer(answerIndex) {
  if (isAnswering) return;
  isAnswering = true;

  stopTimer();

  // Record score
  const q = questions[currentQuestion];
  const category = q.options[answerIndex].score;
  scores[category] = (scores[category] || 0) + 1;

  // Visual feedback — mark selected
  const allBtns = document.querySelectorAll('#answer-grid .answer-btn');
  allBtns.forEach(btn => btn.classList.remove('selected'));
  const selectedBtn = document.querySelector(`#answer-grid .answer-btn[data-index="${answerIndex}"]`);
  if (selectedBtn) {
    selectedBtn.classList.add('selected');
    const checkIcon = selectedBtn.querySelector('.answer-check');
    if (checkIcon) checkIcon.textContent = 'verified';
  }

  // Disable all buttons during transition
  allBtns.forEach(btn => { btn.style.pointerEvents = 'none'; });

  // Advance after 650ms
  setTimeout(() => {
    currentQuestion++;
    if (currentQuestion < questions.length) {
      renderQuestion(currentQuestion);
    } else {
      showResults();
    }
  }, 650);
}

// ─────────────────────────────────────────────────────────────
// QUIZ — PROGRESS BAR & BLOCK PROGRESS
// ─────────────────────────────────────────────────────────────
function updateProgressBar(questionIndex) {
  const pct = (questionIndex / questions.length) * 100;
  const fill = document.getElementById('quiz-progress-fill');
  if (fill) fill.style.width = pct + '%';
}

function renderBlockProgress(questionIndex) {
  const container = document.getElementById('quiz-block-progress');
  if (!container) return;
  container.innerHTML = '';
  for (let i = 0; i < questions.length; i++) {
    const block = document.createElement('div');
    block.className = 'progress-block' + (i < questionIndex ? ' filled' : '');
    block.setAttribute('aria-hidden', 'true');
    container.appendChild(block);
  }
}

// ─────────────────────────────────────────────────────────────
// QUIZ — TIMER
// ─────────────────────────────────────────────────────────────
function startTimer() {
  stopTimer();
  timerSeconds = 0;
  updateTimerDisplay(0);
  timerInterval = setInterval(() => {
    timerSeconds++;
    updateTimerDisplay(timerSeconds);
  }, 1000);
}

function stopTimer() {
  if (timerInterval) {
    clearInterval(timerInterval);
    timerInterval = null;
  }
}

function updateTimerDisplay(secs) {
  const el = document.getElementById('timer-display');
  if (!el) return;
  const m = String(Math.floor(secs / 60)).padStart(2, '0');
  const s = String(secs % 60).padStart(2, '0');
  el.textContent = `${m}:${s}`;
}

// ─────────────────────────────────────────────────────────────
// KEYBOARD SHORTCUTS (1–4 for answers)
// ─────────────────────────────────────────────────────────────
document.addEventListener('keydown', (e) => {
  const quizView = document.getElementById('quiz-view');
  if (!quizView || !quizView.classList.contains('active')) return;

  const keyMap = { '1': 0, '2': 1, '3': 2, '4': 3 };
  if (keyMap[e.key] !== undefined) {
    e.preventDefault();
    selectAnswer(keyMap[e.key]);
  }
});

// ─────────────────────────────────────────────────────────────
// SCORING ENGINE
// ─────────────────────────────────────────────────────────────
function calculateResult() {
  return Object.keys(scores).reduce((a, b) => scores[a] >= scores[b] ? a : b);
}

// ─────────────────────────────────────────────────────────────
// RESULTS — RENDER
// ─────────────────────────────────────────────────────────────
function showResults() {
  const archetypeKey = calculateResult();
  showView('results-view');
  setTimeout(() => renderResults(archetypeKey), 200);
}

function renderResults(archetypeKey) {
  const payload = archetypePayload[archetypeKey];
  if (!payload) return;

  // Archetype badge + title
  const badge = document.getElementById('archetype-badge');
  if (badge) badge.textContent = payload.badge;

  const title = document.getElementById('archetype-title');
  if (title) {
    title.textContent = payload.title;
    title.classList.remove('animate-slide-in');
    void title.offsetWidth;
    title.classList.add('animate-slide-in');
  }

  // Roast text
  const roastEl = document.getElementById('roast-text');
  if (roastEl) roastEl.innerHTML = payload.roastHTML;

  // Vibe cards
  const bfTitle = document.getElementById('best-friend-title');
  const bfDesc  = document.getElementById('best-friend-desc');
  const ptTitle = document.getElementById('partner-title');
  const ptDesc  = document.getElementById('partner-desc');
  if (bfTitle) bfTitle.textContent = payload.bestFriendTitle;
  if (bfDesc)  bfDesc.innerHTML   = payload.bestFriendDesc;
  if (ptTitle) ptTitle.textContent = payload.partnerTitle;
  if (ptDesc)  ptDesc.innerHTML   = payload.partnerDesc;

  // Meme injection — PRD spec
  const memeContainer = document.getElementById('roast-meme');
  const memeImg       = document.getElementById('meme-img');
  const memeQuote     = document.getElementById('meme-quote');

  if (memeImg) {
    memeImg.src = payload.memeUrl;
    memeImg.alt = `${payload.title} archetype meme`;
    memeImg.style.display = 'block';
  }
  if (memeContainer) memeContainer.style.display = '';
  if (memeQuote) memeQuote.textContent = payload.memeQuote;

  // Social proof
  const proofEl = document.getElementById('social-proof-text');
  if (proofEl) proofEl.textContent = payload.socialProof;

  // 3D tilt on meme frame
  if (memeContainer) initMemeTilt(memeContainer);
}

// ─────────────────────────────────────────────────────────────
// SHARE — CLIPBOARD API + TOAST
// ─────────────────────────────────────────────────────────────
async function shareResults() {
  const archetypeKey = calculateResult();
  const payload = archetypePayload[archetypeKey];
  const shareText = `I just got roasted by VIBECHECK 💀 I'm "${payload.title}" — ${window.location.href}`;

  try {
    await navigator.clipboard.writeText(shareText);
    showToast('Link copied to clipboard! Paste it into your group chat.');
  } catch {
    // Fallback for browsers without Clipboard API
    const dummy = document.createElement('textarea');
    dummy.value = shareText;
    dummy.style.position = 'fixed';
    dummy.style.opacity = '0';
    document.body.appendChild(dummy);
    dummy.select();
    document.execCommand('copy');
    document.body.removeChild(dummy);
    showToast('Link copied to clipboard! Paste it into your group chat.');
  }
}

function showToast(msg) {
  const toast = document.getElementById('share-toast');
  if (!toast) return;
  toast.textContent = msg;
  toast.classList.add('visible');
  setTimeout(() => toast.classList.remove('visible'), 2500); // PRD: exactly 2.5s
}

// ─────────────────────────────────────────────────────────────
// 3D TILT — QUIZ CARD
// ─────────────────────────────────────────────────────────────
function initCardTilt() {
  const card = document.getElementById('quiz-card');
  if (!card) return;

  card.addEventListener('mousemove', (e) => {
    const { left, top, width, height } = card.getBoundingClientRect();
    const x = (e.clientX - left) / width  - 0.5;
    const y = (e.clientY - top)  / height - 0.5;
    card.style.transform =
      `perspective(1200px) rotateY(${x * 8}deg) rotateX(${-y * 8}deg) rotate(-1.5deg)`;
  });

  card.addEventListener('mouseleave', () => {
    card.style.transform = 'rotate(-1deg)';
  });
}

// ─────────────────────────────────────────────────────────────
// 3D TILT — MEME FRAME
// ─────────────────────────────────────────────────────────────
function initMemeTilt(frame) {
  frame.addEventListener('mousemove', (e) => {
    const { left, top, width, height } = frame.getBoundingClientRect();
    const x = (e.clientX - left) / width  - 0.5;
    const y = (e.clientY - top)  / height - 0.5;
    frame.style.transform =
      `perspective(1000px) rotateY(${x * 10}deg) rotateX(${-y * 10}deg) scale(1.02)`;
  });

  frame.addEventListener('mouseleave', () => {
    frame.style.transform = 'rotate(-1deg)';
  });
}

// ─────────────────────────────────────────────────────────────
// PAGE SCROLL PROGRESS (landing)
// ─────────────────────────────────────────────────────────────
function initScrollProgress() {
  window.removeEventListener('scroll', handleScroll);
  window.addEventListener('scroll', handleScroll, { passive: true });
}

function handleScroll() {
  const h  = document.documentElement;
  const b  = document.body;
  const st = h.scrollTop  || b.scrollTop;
  const sh = h.scrollHeight || b.scrollHeight;
  const pct = (st / (sh - h.clientHeight)) * 100;
  const fill = document.getElementById('page-progress-fill');
  if (fill) fill.style.width = Math.min(pct, 100) + '%';
}

// ─────────────────────────────────────────────────────────────
// BENTO HOVER DIMMING (landing)
// ─────────────────────────────────────────────────────────────
function initBentoDimming() {
  const bentoCards = document.querySelectorAll('.bento-card');
  bentoCards.forEach(card => {
    card.addEventListener('mouseenter', () => {
      bentoCards.forEach(other => {
        if (other !== card) other.style.opacity = '0.4';
      });
    });
    card.addEventListener('mouseleave', () => {
      bentoCards.forEach(other => { other.style.opacity = '1'; });
    });
  });
}

// ─────────────────────────────────────────────────────────────
// WEBGL SHADER BACKGROUND (landing)
// Red Radial Blast + Animated Shards + Scanlines
// Extracted from Stitch Shader screen
// ─────────────────────────────────────────────────────────────
function initShader() {
  // Cancel any previous shader loop
  if (shaderRafId) cancelAnimationFrame(shaderRafId);

  const canvas = document.getElementById('shader-canvas');
  if (!canvas) return;

  // Sync canvas size
  function syncSize() {
    const w = window.innerWidth;
    const h = window.innerHeight;
    if (canvas.width !== w || canvas.height !== h) {
      canvas.width  = w;
      canvas.height = h;
    }
  }
  syncSize();

  const gl = canvas.getContext('webgl') || canvas.getContext('experimental-webgl');
  if (!gl) {
    // Fallback: CSS gradient
    canvas.style.background = 'radial-gradient(ellipse at center, rgba(255,0,51,0.15) 0%, #0e0e0e 70%)';
    return;
  }

  const vs = `
    attribute vec2 a_position;
    varying   vec2 v_uv;
    void main() {
      v_uv        = a_position * 0.5 + 0.5;
      gl_Position = vec4(a_position, 0.0, 1.0);
    }
  `;

  const fs = `
    precision highp float;
    varying vec2  v_uv;
    uniform float u_time;
    uniform vec2  u_resolution;
    uniform vec2  u_mouse;

    float noise(vec2 p) {
      return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453);
    }

    void main() {
      vec2 uv = (v_uv - 0.5) * 2.0;
      uv.x *= u_resolution.x / u_resolution.y;

      float dist  = length(uv);
      float angle = atan(uv.y, uv.x);

      // Animated blast pulse
      float zoom  = mod(u_time * 0.9, 2.8);
      float burst = smoothstep(zoom, zoom - 0.5, dist)
                  * smoothstep(zoom - 1.1, zoom - 0.5, dist);

      // Sharp ray shards
      float rays = sin(angle * 10.0 + u_time * 2.5) * 0.5 + 0.5;
      rays *= sin(angle *  6.0 - u_time * 1.8) * 0.5 + 0.5;
      rays  = pow(rays, 3.5);

      // Mouse-reactive warmth
      vec2  mNorm = (u_mouse / u_resolution - 0.5) * 2.0;
      float mDist = length(uv - mNorm * vec2(u_resolution.x/u_resolution.y, 1.0));
      float mGlow = smoothstep(0.6, 0.0, mDist) * 0.18;

      // Red palette
      vec3 colorRed  = vec3(1.0, 0.18, 0.20);
      vec3 colorDark = vec3(0.04, 0.0,  0.01);

      float mask      = rays * burst * (1.4 / max(dist, 0.3));
      vec3  finalColor = mix(colorDark, colorRed, clamp(mask + mGlow, 0.0, 1.0));

      // Scanlines
      float scanline   = sin(v_uv.y * 350.0 + u_time * 8.0) * 0.025;
      finalColor      += scanline * colorRed;

      // Noise grain
      float grain      = noise(v_uv * 400.0 + u_time) * 0.03;
      finalColor      += grain;

      // Vignette
      finalColor *= 1.0 - smoothstep(0.35, 1.1, dist);

      gl_FragColor = vec4(clamp(finalColor, 0.0, 1.0), 1.0);
    }
  `;

  function compileShader(type, src) {
    const s = gl.createShader(type);
    gl.shaderSource(s, src);
    gl.compileShader(s);
    return s;
  }

  const prog = gl.createProgram();
  gl.attachShader(prog, compileShader(gl.VERTEX_SHADER,   vs));
  gl.attachShader(prog, compileShader(gl.FRAGMENT_SHADER, fs));
  gl.linkProgram(prog);
  gl.useProgram(prog);

  const buf = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, buf);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1,-1, 1,-1, -1,1, 1,1]), gl.STATIC_DRAW);

  const aPosLoc = gl.getAttribLocation(prog, 'a_position');
  gl.enableVertexAttribArray(aPosLoc);
  gl.vertexAttribPointer(aPosLoc, 2, gl.FLOAT, false, 0, 0);

  const uTimeLoc  = gl.getUniformLocation(prog, 'u_time');
  const uResLoc   = gl.getUniformLocation(prog, 'u_resolution');
  const uMouseLoc = gl.getUniformLocation(prog, 'u_mouse');

  let mouse = { x: canvas.width / 2, y: canvas.height / 2 };
  window.addEventListener('mousemove', (e) => {
    mouse.x = e.clientX;
    mouse.y = canvas.height - e.clientY; // flip Y for WebGL convention
  }, { passive: true });

  window.addEventListener('resize', () => {
    syncSize();
  }, { passive: true });

  function render(t) {
    syncSize();
    gl.viewport(0, 0, canvas.width, canvas.height);
    gl.uniform1f(uTimeLoc,  t * 0.001);
    gl.uniform2f(uResLoc,   canvas.width, canvas.height);
    gl.uniform2f(uMouseLoc, mouse.x, mouse.y);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    shaderRafId = requestAnimationFrame(render);
  }

  shaderRafId = requestAnimationFrame(render);
}

// ─────────────────────────────────────────────────────────────
// THREE.JS CINEMATIC INTRO
// Plays every time user enters the landing view
// ─────────────────────────────────────────────────────────────
function playThreeJsIntro() {
  // Remove any previous overlay
  const old = document.getElementById('threejs-intro-overlay');
  if (old) old.remove();
  if (threeRafId) { cancelAnimationFrame(threeRafId); threeRafId = null; }

  // Create overlay
  const overlay = document.createElement('div');
  overlay.id = 'threejs-intro-overlay';
  Object.assign(overlay.style, {
    position:        'fixed',
    inset:           '0',
    zIndex:          '500',
    background:      '#0a0002',
    display:         'flex',
    alignItems:      'center',
    justifyContent:  'center',
    pointerEvents:   'none',
    transition:      'opacity 0.7s ease',
  });
  document.body.appendChild(overlay);

  // "READY TO ROAST" CSS-animated headline
  const headline = document.createElement('div');
  headline.setAttribute('aria-hidden', 'true');
  Object.assign(headline.style, {
    position:       'absolute',
    inset:          '0',
    display:        'flex',
    alignItems:     'center',
    justifyContent: 'center',
    fontFamily:     "'Inter', sans-serif",
    fontSize:       'clamp(3.5rem, 10vw, 8rem)',
    fontWeight:     '900',
    fontStyle:      'italic',
    letterSpacing:  '-0.04em',
    textAlign:      'center',
    lineHeight:     '0.95',
    color:          '#ff0033',
    textTransform:  'uppercase',
    textShadow:     '0 0 40px rgba(255,0,51,0.6)',
    animation:      'giantZoom 2.8s cubic-bezier(0.19,1,0.22,1) forwards',
    zIndex:         '2',
  });
  headline.innerHTML = 'READY<br>TO<br>ROAST';
  overlay.appendChild(headline);

  // Status label
  const label = document.createElement('div');
  Object.assign(label.style, {
    position:       'absolute',
    bottom:         '80px',
    left:           '50%',
    transform:      'translateX(-50%)',
    fontFamily:     "'JetBrains Mono', monospace",
    fontSize:       '12px',
    fontWeight:     '600',
    letterSpacing:  '0.3em',
    color:          'rgba(255,83,87,0.7)',
    animation:      'uiFadeIn 0.6s ease 1.5s both',
    whiteSpace:     'nowrap',
    textTransform:  'uppercase',
    zIndex:         '2',
  });
  label.innerHTML = '💀 &nbsp; MAIN CHARACTER STATUS: ACTIVE &nbsp; 💀';
  overlay.appendChild(label);

  // Three.js 3D scene — loaded dynamically
  loadThreeJs(() => {
    if (!window.THREE) return;
    const THREE = window.THREE;

    const container = document.createElement('div');
    Object.assign(container.style, {
      position:   'absolute',
      inset:      '0',
      opacity:    '0.35',
      zIndex:     '1',
    });
    overlay.appendChild(container);

    const w = window.innerWidth;
    const h = window.innerHeight;

    const scene    = new THREE.Scene();
    const camera   = new THREE.PerspectiveCamera(75, w / h, 0.1, 1000);
    const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
    renderer.setSize(w, h);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    container.appendChild(renderer.domElement);

    // Red material
    const mat = new THREE.MeshPhongMaterial({
      color:     0xff0033,
      emissive:  0x330000,
      shininess: 120,
    });

    // 3D text blocks (READY / ROAST)
    const group = new THREE.Group();
    const blockA = new THREE.Mesh(new THREE.BoxGeometry(5, 1.2, 0.6), mat);
    const blockB = new THREE.Mesh(new THREE.BoxGeometry(5, 1.2, 0.6), mat);
    blockA.position.y =  0.8;
    blockB.position.y = -0.8;
    group.add(blockA, blockB);
    group.scale.set(0, 0, 0);
    scene.add(group);

    const ptLight = new THREE.PointLight(0xff0033, 3, 60);
    ptLight.position.set(0, 0, 10);
    scene.add(ptLight);
    scene.add(new THREE.AmbientLight(0xffffff, 0.3));

    camera.position.z = 12;
    const startTime = Date.now();

    function animateScene() {
      threeRafId = requestAnimationFrame(animateScene);
      const elapsed = (Date.now() - startTime) / 1000;

      if (elapsed < 0.8) {
        const pop = Math.pow(elapsed / 0.8, 0.3);
        group.scale.setScalar(pop * 2.6);
        group.position.z = (1 - pop) * 10;
      } else if (elapsed < 2.0) {
        group.scale.setScalar(2.6);
        group.position.x = Math.sin(elapsed * 50) * 0.06;
        group.position.y = Math.cos(elapsed * 50) * 0.06;
      } else {
        const t     = elapsed - 2.0;
        const scale = Math.max(2.6 - t * 4, 0.5);
        group.scale.setScalar(scale);
        group.position.z = Math.max(-t * 15, -20);
        group.rotation.y += 0.015;
      }

      renderer.render(scene, camera);
    }
    animateScene();
  });

  // Fade out overlay after 3s
  setTimeout(() => {
    overlay.style.opacity = '0';
    setTimeout(() => {
      if (overlay.parentNode) overlay.remove();
      if (threeRafId) { cancelAnimationFrame(threeRafId); threeRafId = null; }
    }, 700);
  }, 3000);
}

// Dynamically load Three.js from CDN
function loadThreeJs(callback) {
  if (typeof THREE !== 'undefined') { callback(); return; }
  if (document.getElementById('threejs-cdn')) {
    // Script already loading — wait for it
    const check = setInterval(() => {
      if (typeof THREE !== 'undefined') { clearInterval(check); callback(); }
    }, 50);
    return;
  }
  const script = document.createElement('script');
  script.id  = 'threejs-cdn';
  script.src = 'https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.min.js';
  script.onload = callback;
  document.head.appendChild(script);
}

// ─────────────────────────────────────────────────────────────
// INIT — DOMContentLoaded
// ─────────────────────────────────────────────────────────────
document.addEventListener('DOMContentLoaded', () => {
  // Show landing view on load (triggers shader + Three.js intro)
  showView('landing-view');

  // Wire up start button (redundant safety)
  const startBtn = document.getElementById('start-roast-btn');
  if (startBtn) startBtn.addEventListener('click', startQuiz);
});
