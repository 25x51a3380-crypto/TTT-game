/* =============================================
   PREMIUM TIC TAC TOE — game.js  (v3  Player vs AI)
   ============================================= */
'use strict';

// ───────────────────────────────────────────
// STATE
// ───────────────────────────────────────────
const G = {
  players: [
    { name: 'Player', photo: null, symbol: 'X', score: 0, isAI: false },
    { name: 'AI',     photo: null, symbol: 'O', score: 0, isAI: true  },
  ],
  board:       Array(9).fill(null),
  current:     0,       // 0 = human, 1 = AI
  moveHistory: [],
  draws:       0,
  gameOver:    false,
  aiThinking:  false,
  difficulty:  'medium',  // easy | medium | hard
};

const WIN_COMBOS = [
  [0,1,2],[3,4,5],[6,7,8],
  [0,3,6],[1,4,7],[2,5,8],
  [0,4,8],[2,4,6],
];

const LINE_COORDS = {
  '012':{ x1:.5,y1:.5,  x2:2.5,y2:.5  },
  '345':{ x1:.5,y1:1.5, x2:2.5,y2:1.5 },
  '678':{ x1:.5,y1:2.5, x2:2.5,y2:2.5 },
  '036':{ x1:.5,y1:.5,  x2:.5, y2:2.5 },
  '147':{ x1:1.5,y1:.5, x2:1.5,y2:2.5 },
  '258':{ x1:2.5,y1:.5, x2:2.5,y2:2.5 },
  '048':{ x1:.5,y1:.5,  x2:2.5,y2:2.5 },
  '246':{ x1:2.5,y1:.5, x2:.5, y2:2.5 },
};

const DIFF_DEPTH = { easy: 1, medium: 3, hard: 9 };

// Appreciation messages
const WIN_MSGS  = [
  '🌟 Outstanding! You outsmarted the AI!',
  '🔥 Unstoppable genius — the AI never stood a chance!',
  '👑 Human wins! Royalty-class strategy!',
  '💫 Flawless victory! The crowd goes wild!',
  '🎯 Perfect play — the AI was no match for you!',
  '🚀 You played out of this world!',
  '✨ Legendary! Simply the best!',
  '💎 Diamond-class performance!',
  '⚡ Electric energy! You dominated!',
  '🏅 Champion mindset — you crushed it!',
];
const AI_WIN_MSGS = [
  '🤖 The AI wins this round! Try again!',
  '🧠 Machine beats human — but can you bounce back?',
  '⚙️ AI calculated every move perfectly!',
  '🤖 Better luck next round, human!',
  '🧬 The algorithm prevails — for now!',
];
const DRAW_MSGS = [
  '🤝 Human and AI — perfectly matched!',
  '⚖️ Skill meets algorithm — a tie!',
  '🌊 Even the greatest rivals share the glory!',
  '🎭 A masterpiece of strategy from both sides!',
];

// ───────────────────────────────────────────
// DOM
// ───────────────────────────────────────────
const $ = id => document.getElementById(id);

const dom = {
  setupScreen:    $('setupScreen'),
  gameScreen:     $('gameScreen'),
  winScreen:      $('winScreen'),

  p1Name:         $('p1Name'),
  p1Photo:        $('p1Photo'),
  p1Preview:      $('p1Preview'),
  btnStart:       $('btnStart'),

  board:          $('board'),

  score1Name:     $('score1Name'),
  score2Name:     $('score2Name'),
  score1Val:      $('score1Val'),
  score2Val:      $('score2Val'),
  scoreDrawVal:   $('scoreDrawVal'),
  score1Img:      $('score1Img'),

  panel1:         $('panel1'),
  panel2:         $('panel2'),
  panelImg1:      $('panelImg1'),
  panelName1:     $('panelName1'),
  panelName2:     $('panelName2'),
  panelScore1:    $('panelScore1'),
  panelScore2:    $('panelScore2'),
  ppCrown1:       $('ppCrown1'),
  ppCrown2:       $('ppCrown2'),
  ppTurn1:        $('ppTurn1'),
  ppTurn2:        $('ppTurn2'),
  ppDiffBadge:    $('ppDiffBadge'),
  panelAIFace:    $('panelAIFace'),

  dot1:           $('dot1'),
  dot2:           $('dot2'),
  turnBar:        $('turnBar'),
  turnAvatar:     $('turnAvatar'),
  turnText:       $('turnText'),
  turnSymbol:     $('turnSymbol'),

  winSvg:         $('winSvg'),
  winLine:        $('winLine'),
  crackSvg:       $('crackSvg'),
  breakCanvas:    $('breakCanvas'),

  btnBack:        $('btnBack'),
  btnRestartTop:  $('btnRestartTop'),
  btnUndo:        $('btnUndo'),
  btnNew:         $('btnNew'),

  winCard:        document.querySelector('.win-card'),
  crownWrap:      $('crownWrap'),
  photoCrown:     $('photoCrown'),
  winnerAvatarWrap:$('winnerAvatarWrap'),
  winnerPhoto:    $('winnerPhoto'),
  congratsLabel:  $('congratsLabel'),
  winnerName:     $('winnerName'),
  winnerSubtitle: $('winnerSubtitle'),
  trophyRow:      $('trophyRow'),
  flowersRow:     $('flowersRow'),
  flowersFallWrap:$('flowersFallWrap'),
  appreciationRow:$('appreciationRow'),
  apprMsg:        $('apprMsg'),
  wsFinal1:       $('wsFinal1'),
  wsFinal2:       $('wsFinal2'),
  wsFinalD:       $('wsFinalD'),
  wsName1:        $('wsName1'),
  btnPlayAgain:   $('btnPlayAgain'),
  btnRestartFull: $('btnRestartFull'),
  fireworksWrap:  $('fireworksWrap'),
  confettiWrap:   $('confettiWrap'),
  flowersFallWrap:$('flowersFallWrap'),
  paperCanvas:    $('paperCanvas'),
};

// ───────────────────────────────────────────
// AUDIO
// ───────────────────────────────────────────
let _actx = null;
function ac() { if (!_actx) _actx = new (window.AudioContext||window.webkitAudioContext)(); return _actx; }
function beep(freq, dur, type='sine', vol=0.22) {
  try {
    const ctx=ac(), o=ctx.createOscillator(), g=ctx.createGain();
    o.connect(g); g.connect(ctx.destination);
    o.type=type; o.frequency.value=freq;
    g.gain.setValueAtTime(vol, ctx.currentTime);
    g.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime+dur);
    o.start(); o.stop(ctx.currentTime+dur);
  } catch {}
}
const SFX = {
  place: ()=>{ beep(440,.08,'sine',.2); beep(660,.1,'triangle',.15); },
  win:   ()=>[523,659,784,1047,1319].forEach((f,i)=>setTimeout(()=>beep(f,.4,'triangle',.35),i*90)),
  aiWin: ()=>[300,250,200].forEach((f,i)=>setTimeout(()=>beep(f,.3,'sawtooth',.2),i*120)),
  crack: ()=>{ beep(180,.3,'sawtooth',.3); beep(90,.4,'square',.2); },
  draw:  ()=>beep(300,.5,'sawtooth',.15),
  click: ()=>beep(600,.07,'square',.1),
  undo:  ()=>beep(330,.15,'square',.15),
};

// ───────────────────────────────────────────
// MINIMAX AI
// ───────────────────────────────────────────
function checkWinnerBoard(board) {
  for (const [a,b,c] of WIN_COMBOS) {
    if (board[a] && board[a]===board[b] && board[b]===board[c]) return board[a];
  }
  return board.every(c=>c) ? 'D' : null;
}

function minimax(board, depth, isMax, alpha, beta, maxDepth) {
  const result = checkWinnerBoard(board);
  if (result === 'O') return  10 - depth;
  if (result === 'X') return  depth - 10;
  if (result === 'D' || depth >= maxDepth) return 0;

  const moves = board.reduce((a,v,i)=>{ if(!v) a.push(i); return a; }, []);
  if (isMax) {
    let best = -Infinity;
    for (const m of moves) {
      board[m] = 'O';
      best = Math.max(best, minimax(board, depth+1, false, alpha, beta, maxDepth));
      board[m] = null;
      alpha = Math.max(alpha, best);
      if (beta <= alpha) break;
    }
    return best;
  } else {
    let best = Infinity;
    for (const m of moves) {
      board[m] = 'X';
      best = Math.min(best, minimax(board, depth+1, true, alpha, beta, maxDepth));
      board[m] = null;
      beta = Math.min(beta, best);
      if (beta <= alpha) break;
    }
    return best;
  }
}

function getAIMove(board, difficulty) {
  const moves = board.reduce((a,v,i)=>{ if(!v) a.push(i); return a; }, []);
  if (!moves.length) return -1;

  // Easy: 65% random
  if (difficulty === 'easy' && Math.random() < 0.65) {
    return moves[Math.floor(Math.random()*moves.length)];
  }

  const maxDepth = DIFF_DEPTH[difficulty];
  let bestScore = -Infinity, bestMove = moves[0];
  // Shuffle for variety at equal scores
  const shuffled = [...moves].sort(()=>Math.random()-.5);
  for (const m of shuffled) {
    board[m] = 'O';
    const score = minimax(board, 0, false, -Infinity, Infinity, maxDepth);
    board[m] = null;
    if (score > bestScore) { bestScore = score; bestMove = m; }
  }
  return bestMove;
}

// ───────────────────────────────────────────
// STARS
// ───────────────────────────────────────────
function buildStars() {
  const wrap = $('stars');
  for (let i=0;i<90;i++) {
    const s = document.createElement('div');
    s.className = 'star';
    const sz = Math.random()*2.5+.5;
    s.style.cssText = `left:${Math.random()*100}%;top:${Math.random()*100}%;width:${sz}px;height:${sz}px;--d:${(Math.random()*3+2).toFixed(1)}s;--delay:${(Math.random()*4).toFixed(1)}s;`;
    wrap.appendChild(s);
  }
}

// ───────────────────────────────────────────
// SCREENS
// ───────────────────────────────────────────
function showScreen(id) {
  document.querySelectorAll('.screen').forEach(s=>s.classList.remove('active'));
  $(id).classList.add('active');
}

// ───────────────────────────────────────────
// PHOTO UPLOAD
// ───────────────────────────────────────────
function setupPhotoUpload() {
  dom.p1Photo.addEventListener('change', e => {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = ev => {
      const url = ev.target.result;
      dom.p1Preview.src = url;
      G.players[0].photo = url;
      dom.p1Preview.style.animation = 'markPop .4s cubic-bezier(.34,1.56,.64,1)';
      setTimeout(()=>{ dom.p1Preview.style.animation=''; }, 500);
    };
    reader.readAsDataURL(file);
  });
}

// ───────────────────────────────────────────
// BOARD RENDER — photos in cells
// ───────────────────────────────────────────
function renderBoard() {
  dom.board.querySelectorAll('.cell').forEach((cell, i) => {
    cell.className = 'cell';
    cell.innerHTML = '';
    const val = G.board[i];
    if (!val) return;

    const pIdx = val==='X' ? 0 : 1;
    const p    = G.players[pIdx];
    cell.classList.add(val==='X'?'cell-x':'cell-o','taken');

    if (p.photo) {
      const img = document.createElement('img');
      img.src = p.photo; img.className='mark-photo'; img.draggable=false;
      cell.appendChild(img);
      const badge = document.createElement('div');
      badge.className='cell-symbol-badge'; badge.textContent=val;
      cell.appendChild(badge);
    } else if (p.isAI) {
      // AI cells show robot emoji
      const mark = document.createElement('span');
      mark.className='mark ai-cell-mark'; mark.textContent='🤖';
      cell.appendChild(mark);
    } else {
      const mark = document.createElement('span');
      mark.className='mark'; mark.textContent=val;
      cell.appendChild(mark);
    }
  });
}

// ───────────────────────────────────────────
// PANELS
// ───────────────────────────────────────────
function updatePanels() {
  const c = G.current;
  const thinking = G.aiThinking;

  dom.panel1.classList.toggle('panel-active-x', c===0 && !thinking);
  dom.panel1.classList.remove('panel-active-o');
  dom.panel2.classList.toggle('panel-active-o', c===1 && !thinking);
  dom.panel2.classList.remove('panel-active-x');
  dom.panel2.classList.toggle('ai-thinking', thinking);
  dom.panelAIFace.textContent = thinking ? '🤔' : '🤖';
}

function bumpPanelScore(idx) {
  const el = idx===0 ? dom.panelScore1 : dom.panelScore2;
  el.classList.remove('score-bump');
  void el.offsetWidth;
  el.classList.add('score-bump');
}

function syncPanelData() {
  dom.panelImg1.src       = G.players[0].photo || 'assets/default-avatar.svg';
  dom.panelName1.textContent = G.players[0].name;
  dom.panelName2.textContent = `AI (${G.difficulty.charAt(0).toUpperCase()+G.difficulty.slice(1)})`;
  dom.ppDiffBadge.textContent = G.difficulty.charAt(0).toUpperCase()+G.difficulty.slice(1);
}

// ───────────────────────────────────────────
// TURN UI
// ───────────────────────────────────────────
function updateTurnUI() {
  const p   = G.players[G.current];
  const sym = p.symbol.toLowerCase();

  dom.turnBar.className = `turn-bar turn-${sym}`;
  dom.turnText.textContent  = G.aiThinking ? '🤔 AI is thinking…' : (G.current===0 ? `${p.name}'s Turn` : 'AI Turn');
  dom.turnSymbol.textContent = p.symbol;
  dom.turnAvatar.src = p.photo || (p.isAI ? 'assets/ai-avatar.svg' : 'assets/default-avatar.svg');
  dom.turnAvatar.style.border = `2px solid ${G.current===0?'var(--x-color)':'var(--o-color)'}`;
  dom.turnAvatar.style.fontSize = p.isAI ? '1.6rem' : '';

  dom.dot1.classList.toggle('active', G.current===0 && !G.aiThinking);
  dom.dot2.classList.toggle('active', G.current===1 && !G.aiThinking);

  updatePanels();
}

function updateScoreUI() {
  dom.score1Val.textContent    = G.players[0].score;
  dom.score2Val.textContent    = G.players[1].score;
  dom.scoreDrawVal.textContent = G.draws;
  dom.panelScore1.textContent  = G.players[0].score;
  dom.panelScore2.textContent  = G.players[1].score;
}

// ───────────────────────────────────────────
// WIN LINE
// ───────────────────────────────────────────
function drawWinLine(combo) {
  const coords = LINE_COORDS[combo.join('')];
  if (!coords) return;
  const { x1,y1,x2,y2 } = coords;
  const len = Math.hypot(x2-x1, y2-y1);
  dom.winLine.setAttribute('x1',x1); dom.winLine.setAttribute('y1',y1);
  dom.winLine.setAttribute('x2',x2); dom.winLine.setAttribute('y2',y2);
  dom.winLine.setAttribute('stroke-dasharray',len);
  dom.winLine.setAttribute('stroke-dashoffset',len);
  dom.winLine.classList.remove('draw-line');
  void dom.winLine.offsetWidth;
  dom.winLine.classList.add('draw-line');
}

// ───────────────────────────────────────────
// CRACKS
// ───────────────────────────────────────────
function drawCracks() {
  const svg = dom.crackSvg;
  svg.innerHTML = '';
  const W = dom.board.clientWidth||360, H = dom.board.clientHeight||360;
  svg.setAttribute('viewBox',`0 0 ${W} ${H}`);
  const cx=W/2, cy=H/2, paths=[];

  for (let i=0;i<9;i++) {
    const baseAngle = (i/9)*Math.PI*2 + (Math.random()-.5)*.4;
    let x=cx+(Math.random()-.5)*30, y=cy+(Math.random()-.5)*30, angle=baseAngle;
    let d=`M ${x} ${y}`;
    const steps=4+Math.floor(Math.random()*4);
    const sLen=(Math.min(W,H)*.55)/steps;
    for (let s=0;s<steps;s++) {
      angle+=(Math.random()-.5)*.5;
      x+=Math.cos(angle)*sLen*(.6+Math.random()*.8);
      y+=Math.sin(angle)*sLen*(.6+Math.random()*.8);
      d+=` L ${x.toFixed(1)} ${y.toFixed(1)}`;
      if (Math.random()>.6 && s<steps-1) {
        const ba=angle+(Math.random()>.5?1:-1)*(.4+Math.random()*.5);
        const bl=sLen*(.3+Math.random()*.4);
        paths.push(`M ${x.toFixed(1)} ${y.toFixed(1)} L ${(x+Math.cos(ba)*bl).toFixed(1)} ${(y+Math.sin(ba)*bl).toFixed(1)}`);
      }
    }
    paths.push(d);
  }
  paths.forEach((d,i)=>{
    const path=document.createElementNS('http://www.w3.org/2000/svg','path');
    path.setAttribute('d',d); path.style.animationDelay=`${i*30}ms`;
    svg.appendChild(path);
  });
  svg.classList.remove('cracking'); void svg.offsetWidth; svg.classList.add('cracking');
  setTimeout(()=>{ svg.classList.remove('cracking'); svg.innerHTML=''; }, 1200);
}

// ───────────────────────────────────────────
// GLASS BREAK
// ───────────────────────────────────────────
function glassBreak() {
  const canvas=dom.breakCanvas, board=dom.board;
  const W=board.clientWidth||360, H=board.clientHeight||360;
  canvas.width=W; canvas.height=H; canvas.style.opacity='1';
  const ctx=canvas.getContext('2d'), cx=W/2, cy=H/2;
  const pieces=[];
  for (let i=0;i<36;i++) {
    const angle=(i/36)*Math.PI*2;
    const numV=5+Math.floor(Math.random()*3), verts=[];
    for (let v=0;v<numV;v++) {
      const a=angle+(v/numV)*(Math.PI/1.5)-Math.PI/3;
      const dist=25+Math.random()*60;
      verts.push([Math.cos(a)*dist+(Math.random()-.5)*20, Math.sin(a)*dist+(Math.random()-.5)*20]);
    }
    pieces.push({
      x: cx+Math.cos(angle)*(20+Math.random()*60),
      y: cy+Math.sin(angle)*(20+Math.random()*60),
      vx: Math.cos(angle)*(4+Math.random()*7),
      vy: Math.sin(angle)*(4+Math.random()*7)-Math.random()*3,
      vr:(Math.random()-.5)*.18, rot:Math.random()*Math.PI*2,
      alpha:1, verts, hue:200+Math.random()*60, sat:60+Math.random()*30,
    });
  }
  let frame=0;
  (function loop(){
    ctx.clearRect(0,0,W,H); let alive=false;
    for (const p of pieces) {
      if (p.alpha<=.01) continue; alive=true;
      ctx.save(); ctx.translate(p.x,p.y); ctx.rotate(p.rot); ctx.globalAlpha=p.alpha;
      ctx.beginPath();
      p.verts.forEach(([vx,vy],vi)=>vi===0?ctx.moveTo(vx,vy):ctx.lineTo(vx,vy));
      ctx.closePath();
      const g=ctx.createLinearGradient(-40,-40,40,40);
      g.addColorStop(0,`hsla(${p.hue},${p.sat}%,90%,.35)`);
      g.addColorStop(.5,`hsla(${p.hue},${p.sat}%,70%,.15)`);
      g.addColorStop(1,`hsla(${p.hue},${p.sat}%,95%,.4)`);
      ctx.fillStyle=g; ctx.fill();
      ctx.strokeStyle=`hsla(${p.hue},90%,95%,${p.alpha*.9})`; ctx.lineWidth=1.5; ctx.stroke();
      ctx.restore();
      p.x+=p.vx; p.y+=p.vy+frame*.1; p.rot+=p.vr; p.vx*=.96; p.vy*=.96; p.alpha-=.018;
    }
    frame++;
    if (alive&&frame<100) requestAnimationFrame(loop);
    else { ctx.clearRect(0,0,W,H); canvas.style.opacity='0'; }
  })();
}

// ───────────────────────────────────────────
// COLOUR PAPER CANNON BURST 🎊
// (Launches from both left & right edges of screen)
// ───────────────────────────────────────────
function launchPaperCannon() {
  const canvas = dom.paperCanvas;
  canvas.width  = window.innerWidth;
  canvas.height = window.innerHeight;
  canvas.style.opacity = '1';
  const ctx = canvas.getContext('2d');

  const COLORS = [
    '#ff4fa3','#4fc3f7','#ffd700','#a78bfa',
    '#34d399','#f97316','#ec4899','#ffffff',
    '#ff6b6b','#80ffdb','#fbbf24','#c084fc',
  ];

  // Paper shapes: rectangle, circle, triangle
  const papers = [];

  function spawnCannon(x, y, dirX, count) {
    for (let i=0;i<count;i++) {
      const angle = dirX > 0
        ? -(Math.PI/5) + Math.random()*(Math.PI*.6)   // left cannon: rightward fan
        : -(Math.PI*.8) + Math.random()*(Math.PI*.6); // right cannon: leftward fan
      const speed = 10 + Math.random()*18;
      const shape = Math.random() < .4 ? 'circle' : (Math.random()<.5 ? 'rect' : 'tri');
      papers.push({
        x, y,
        vx: Math.cos(angle)*speed * (dirX>0 ? 1 : -1),
        vy: Math.sin(angle)*speed - Math.random()*6,
        vr: (Math.random()-.5)*.3,
        rot: Math.random()*Math.PI*2,
        w:  6 + Math.random()*10,
        h:  4 + Math.random()*8,
        color: COLORS[Math.floor(Math.random()*COLORS.length)],
        alpha: 1,
        shape,
        delay: Math.floor(Math.random()*8), // stagger in frames
      });
    }
  }

  // Fire from bottom-left and bottom-right
  spawnCannon(0,              canvas.height*.7, +1, 90);
  spawnCannon(canvas.width,   canvas.height*.7, -1, 90);
  // Extra burst from top corners
  spawnCannon(0,              canvas.height*.1, +1, 40);
  spawnCannon(canvas.width,   canvas.height*.1, -1, 40);

  let frame = 0;
  let running = true;

  (function loop(){
    if (!running) return;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    let alive = false;

    for (const p of papers) {
      if (p.delay > 0) { p.delay--; continue; }
      if (p.alpha <= 0.01) continue;
      alive = true;

      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rot);
      ctx.globalAlpha = p.alpha;
      ctx.fillStyle = p.color;
      ctx.shadowBlur = 6;
      ctx.shadowColor = p.color;

      if (p.shape === 'circle') {
        ctx.beginPath();
        ctx.arc(0, 0, p.w/2, 0, Math.PI*2);
        ctx.fill();
      } else if (p.shape === 'rect') {
        ctx.fillRect(-p.w/2, -p.h/2, p.w, p.h);
      } else {
        // triangle
        ctx.beginPath();
        ctx.moveTo(0, -p.h);
        ctx.lineTo(p.w/2, p.h/2);
        ctx.lineTo(-p.w/2, p.h/2);
        ctx.closePath();
        ctx.fill();
      }
      ctx.restore();

      // Physics
      p.vy += 0.35;        // gravity
      p.vx *= 0.98;
      p.vy *= 0.98;
      p.x  += p.vx;
      p.y  += p.vy;
      p.rot += p.vr;
      p.alpha -= 0.008;
    }

    frame++;
    if (alive && frame < 200) requestAnimationFrame(loop);
    else {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      canvas.style.opacity = '0';
      running = false;
    }
  })();
}

// ───────────────────────────────────────────
// CONFETTI
// ───────────────────────────────────────────
function launchConfetti() {
  const wrap = dom.confettiWrap;
  wrap.innerHTML = '';
  const colors = ['#ff4fa3','#4fc3f7','#ffd700','#a78bfa','#34d399','#f97316','#ec4899'];
  for (let i=0;i<120;i++) {
    const el=document.createElement('div');
    const size=7+Math.random()*10, color=colors[Math.floor(Math.random()*colors.length)];
    el.style.cssText=`position:absolute;width:${size}px;height:${size}px;background:${color};left:${Math.random()*100}vw;top:-20px;border-radius:${Math.random()>.4?'50%':'2px'};transform:rotate(${Math.random()*360}deg);animation:confettiFall ${2+Math.random()*2}s ${Math.random()*1.4}s linear forwards;box-shadow:0 0 6px ${color};`;
    wrap.appendChild(el);
  }
  if (!document.getElementById('confettiStyle')) {
    const s=document.createElement('style'); s.id='confettiStyle';
    s.textContent='@keyframes confettiFall{to{transform:translateY(110vh) rotate(960deg);opacity:0}}';
    document.head.appendChild(s);
  }
  setTimeout(()=>{ wrap.innerHTML=''; }, 5500);
}

// ───────────────────────────────────────────
// FALLING FLOWERS
// ───────────────────────────────────────────
const FLOWERS = ['🌸','🌺','🌻','🌹','🌼','🌷','💐','🌸','🌺','🌼'];
function launchFallingFlowers() {
  const wrap = dom.flowersFallWrap;
  wrap.innerHTML = '';
  for (let i=0;i<50;i++) {
    const el=document.createElement('div');
    el.className='fall-flower';
    el.textContent=FLOWERS[Math.floor(Math.random()*FLOWERS.length)];
    el.style.cssText=`left:${Math.random()*100}vw;top:-60px;font-size:${1.2+Math.random()*1.2}rem;animation:flowerFall ${2.5+Math.random()*2.5}s ${Math.random()*2.5}s linear forwards;filter:drop-shadow(0 0 6px rgba(255,100,180,.6));`;
    wrap.appendChild(el);
  }
  setTimeout(()=>{ wrap.innerHTML=''; }, 7000);
}

// ───────────────────────────────────────────
// FIREWORKS
// ───────────────────────────────────────────
function launchFireworks() {
  const wrap=dom.fireworksWrap; wrap.innerHTML='';
  const canvas=document.createElement('canvas');
  canvas.style.cssText='position:absolute;inset:0;width:100%;height:100%;';
  canvas.width=window.innerWidth; canvas.height=window.innerHeight;
  wrap.appendChild(canvas);
  const ctx=canvas.getContext('2d');
  const FW=['#ff4fa3','#4fc3f7','#ffd700','#a78bfa','#34d399','#f97316','#ffffff'];
  const pts=[]; let running=true;

  class P {
    constructor(x,y,exp){
      this.x=x;this.y=y;this.exp=exp;
      this.color=FW[Math.floor(Math.random()*FW.length)];
      if(!exp){this.vx=(Math.random()-.5)*3;this.vy=-(8+Math.random()*7);this.life=1;this.decay=.018;this.size=3;}
      else{const a=Math.random()*Math.PI*2,s=2+Math.random()*6;this.vx=Math.cos(a)*s;this.vy=Math.sin(a)*s;this.life=1;this.decay=.014+Math.random()*.02;this.size=2+Math.random()*3;this.trail=[];}
      this.targetY=.1*canvas.height+Math.random()*.45*canvas.height;
    }
    upd(){if(this.exp&&this.trail){this.trail.push({x:this.x,y:this.y,life:this.life});if(this.trail.length>5)this.trail.shift();}this.x+=this.vx;this.y+=this.vy;this.vy+=.12;this.vx*=.98;this.life-=this.decay;}
    drw(){
      if(this.exp&&this.trail){this.trail.forEach((t,i)=>{ctx.globalAlpha=t.life*(i/this.trail.length)*.5;ctx.fillStyle=this.color;ctx.beginPath();ctx.arc(t.x,t.y,this.size*.5,0,Math.PI*2);ctx.fill();});}
      ctx.globalAlpha=Math.max(0,this.life);ctx.fillStyle=this.color;ctx.shadowBlur=12;ctx.shadowColor=this.color;
      ctx.beginPath();ctx.arc(this.x,this.y,this.size,0,Math.PI*2);ctx.fill();ctx.shadowBlur=0;ctx.globalAlpha=1;
    }
  }
  let lc=0;
  const iv=setInterval(()=>{if(!running||lc>=10){clearInterval(iv);return;}lc++;pts.push(new P(.15*canvas.width+Math.random()*.7*canvas.width,canvas.height,false));},380);
  (function loop(){
    if(!running)return;
    ctx.fillStyle='rgba(0,0,0,.14)';ctx.fillRect(0,0,canvas.width,canvas.height);
    for(let i=pts.length-1;i>=0;i--){
      const p=pts[i];p.upd();p.drw();
      if(!p.exp&&p.y<=(p.targetY||canvas.height*.3)){for(let j=0;j<90;j++)pts.push(new P(p.x,p.y,true));pts.splice(i,1);continue;}
      if(p.life<=0)pts.splice(i,1);
    }
    requestAnimationFrame(loop);
  })();
  setTimeout(()=>{running=false;clearInterval(iv);wrap.innerHTML='';},6000);
}

// ───────────────────────────────────────────
// GAME LOGIC
// ───────────────────────────────────────────
function checkWinner() {
  for (const [a,b,c] of WIN_COMBOS) {
    if (G.board[a]&&G.board[a]===G.board[b]&&G.board[b]===G.board[c])
      return { winner: G.board[a], combo:[a,b,c] };
  }
  if (G.board.every(c=>c)) return { winner:'D', combo:null };
  return null;
}

function onCellClick(e) {
  const idx = parseInt(e.currentTarget.dataset.i);
  if (G.gameOver || G.aiThinking || G.board[idx] || G.current===1) return;
  placeMove(idx);
}

function placeMove(idx) {
  G.board[idx] = G.players[G.current].symbol;
  G.moveHistory.push({ index:idx, player:G.current });
  renderBoard();
  SFX.place();

  const result = checkWinner();
  if (result) { endRound(result); return; }

  G.current = G.current===0 ? 1 : 0;
  updateTurnUI();

  if (G.current===1) doAITurn();
}

function doAITurn() {
  G.aiThinking = true;
  updateTurnUI();

  const delay = { easy:400, medium:600, hard:900 }[G.difficulty] + Math.random()*200;

  setTimeout(()=>{
    if (G.gameOver) return;
    const move = getAIMove([...G.board], G.difficulty);
    G.aiThinking = false;
    if (move !== -1) placeMove(move);
  }, delay);
}

function endRound(result) {
  G.gameOver = true;

  if (result.winner==='D') {
    G.draws++; updateScoreUI(); SFX.draw();
    setTimeout(()=>showWinScreen('D', null), 600);
    return;
  }

  // Highlight winning cells
  dom.board.querySelectorAll('.cell').forEach((c,i)=>{
    if (result.combo.includes(i)) c.classList.add('win-cell');
  });

  setTimeout(()=>drawWinLine(result.combo), 120);
  setTimeout(()=>{ SFX.crack(); drawCracks(); }, 420);
  setTimeout(()=>glassBreak(), 820);

  const winnerIdx = result.winner==='X' ? 0 : 1;
  G.players[winnerIdx].score++;
  updateScoreUI();
  bumpPanelScore(winnerIdx);
  winnerIdx===0 ? SFX.win() : SFX.aiWin();

  setTimeout(()=>showWinScreen(result.winner, winnerIdx), 1600);
}

// ───────────────────────────────────────────
// WIN SCREEN
// ───────────────────────────────────────────
function showWinScreen(winner, winnerIdx) {
  const card = dom.winCard;

  if (winner==='D') {
    card.className='win-card glass draw-state';
    dom.crownWrap.innerHTML='🤝';
    dom.winnerPhoto.src='assets/default-avatar.svg';
    dom.congratsLabel.textContent="IT'S A DRAW!";
    dom.winnerName.textContent='Well Played!';
    dom.winnerSubtitle.textContent='Human and AI — perfectly matched 🎭';
    dom.winnerAvatarWrap.style.display='none';
    dom.flowersRow.style.display='none';
    dom.photoCrown.classList.add('hidden');
    dom.trophyRow.innerHTML='<span class="tie-emoji">🤝</span>';
    dom.apprMsg.textContent = DRAW_MSGS[Math.floor(Math.random()*DRAW_MSGS.length)];
  } else {
    const isHuman = winnerIdx===0;
    card.className='win-card glass';
    dom.crownWrap.innerHTML='👑';
    const p = G.players[winnerIdx];

    // Show photo or robot emoji for winner
    if (isHuman && p.photo) {
      dom.winnerPhoto.src = p.photo;
      dom.winnerPhoto.style.display = '';
    } else if (!isHuman) {
      dom.winnerPhoto.src = 'assets/default-avatar.svg';
      dom.winnerPhoto.style.display = '';
    } else {
      dom.winnerPhoto.src = 'assets/default-avatar.svg';
    }

    dom.congratsLabel.textContent = isHuman ? 'CONGRATULATIONS!' : 'AI WINS!';
    dom.winnerName.textContent    = p.name;
    dom.winnerSubtitle.textContent = isHuman ? 'You defeated the AI! 🎉' : 'The machine wins this round! 🤖';
    dom.winnerAvatarWrap.style.display='';
    dom.flowersRow.style.display = isHuman ? '' : 'none';

    // Crown on photo
    dom.photoCrown.classList.toggle('hidden', false);

    dom.trophyRow.innerHTML=`
      <span class="trophy-emoji" style="animation-delay:0s">🏆</span>
      <span class="trophy-emoji big" style="animation-delay:.15s">🏆</span>
      <span class="trophy-emoji" style="animation-delay:.3s">🏆</span>
    `;

    const pool = isHuman ? WIN_MSGS : AI_WIN_MSGS;
    dom.apprMsg.textContent = pool[Math.floor(Math.random()*pool.length)];
  }

  dom.wsFinal1.textContent = G.players[0].score;
  dom.wsFinal2.textContent = G.players[1].score;
  dom.wsFinalD.textContent = G.draws;
  dom.wsName1.textContent  = G.players[0].name;

  showScreen('winScreen');

  if (winner!=='D') {
    launchPaperCannon();   // 🎊 coloured paper burst from both sides
    launchConfetti();
    launchFireworks();
    if (winnerIdx===0) launchFallingFlowers();
  }
}

// ───────────────────────────────────────────
// NEW ROUND / RESTART
// ───────────────────────────────────────────
function newRound() {
  G.board=[...Array(9).fill(null)];
  G.current=0; G.gameOver=false; G.aiThinking=false; G.moveHistory=[];

  dom.winLine.classList.remove('draw-line');
  ['x1','y1','x2','y2'].forEach(a=>dom.winLine.setAttribute(a,0));
  dom.crackSvg.classList.remove('cracking'); dom.crackSvg.innerHTML='';
  const bctx=dom.breakCanvas.getContext('2d');
  bctx.clearRect(0,0,dom.breakCanvas.width,dom.breakCanvas.height);
  dom.breakCanvas.style.opacity='0';

  renderBoard(); updateTurnUI(); updateScoreUI();
}

function fullRestart() {
  G.players[0].score=0; G.players[1].score=0; G.draws=0;
  newRound();
}

function undoMove() {
  if (!G.moveHistory.length||G.gameOver||G.aiThinking) return;
  // If last move was AI, undo both AI + human
  const last=G.moveHistory[G.moveHistory.length-1];
  if (last.player===1) {
    G.board[G.moveHistory.pop().index]=null;
    if (G.moveHistory.length) G.board[G.moveHistory.pop().index]=null;
  } else {
    G.board[G.moveHistory.pop().index]=null;
  }
  G.current=0; renderBoard(); updateTurnUI(); SFX.undo();
}

// ───────────────────────────────────────────
// SETUP → GAME
// ───────────────────────────────────────────
function startGame() {
  G.players[0].name = dom.p1Name.value.trim() || 'Player';

  dom.score1Name.textContent = G.players[0].name;
  dom.score2Name.textContent = `AI`;
  dom.score1Img.src = G.players[0].photo || 'assets/default-avatar.svg';

  syncPanelData();
  fullRestart();
  showScreen('gameScreen');
  SFX.click();
}

// ───────────────────────────────────────────
// DIFFICULTY BUTTONS
// ───────────────────────────────────────────
function setupDiffButtons() {
  document.querySelectorAll('.diff-btn').forEach(btn=>{
    btn.addEventListener('click', ()=>{
      document.querySelectorAll('.diff-btn').forEach(b=>b.classList.remove('active'));
      btn.classList.add('active');
      G.difficulty = btn.dataset.diff;
      SFX.click();
    });
  });
}

// ───────────────────────────────────────────
// INIT
// ───────────────────────────────────────────
function init() {
  buildStars();
  setupPhotoUpload();
  setupDiffButtons();

  dom.board.querySelectorAll('.cell').forEach(cell=>{
    cell.addEventListener('click', onCellClick);
  });

  dom.btnStart.addEventListener('click', startGame);
  dom.p1Name.addEventListener('keydown', e=>{ if(e.key==='Enter') startGame(); });

  dom.btnBack.addEventListener('click',       ()=>{ SFX.click(); showScreen('setupScreen'); });
  dom.btnRestartTop.addEventListener('click', ()=>{ SFX.click(); fullRestart(); });
  dom.btnUndo.addEventListener('click',       undoMove);
  dom.btnNew.addEventListener('click',        ()=>{ SFX.click(); newRound(); });

  dom.btnPlayAgain.addEventListener('click',  ()=>{ SFX.click(); newRound(); showScreen('gameScreen'); });
  dom.btnRestartFull.addEventListener('click',()=>{ SFX.click(); fullRestart(); showScreen('gameScreen'); });

  document.querySelectorAll('.glass-input').forEach(el=>el.addEventListener('focus',()=>SFX.click()));

  showScreen('setupScreen');
}

document.addEventListener('DOMContentLoaded', init);
