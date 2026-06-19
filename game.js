// Arrow Escape: Master Challenge - simple web implementation
// Directions: 0 = up, 1 = right, 2 = down, 3 = left
const gridEl = document.getElementById('grid');
const messageEl = document.getElementById('message');
const levelNumEl = document.getElementById('levelNum');
const timeEl = document.getElementById('time');
const livesEl = document.getElementById('lives');
const restartBtn = document.getElementById('restartBtn');
const nextBtn = document.getElementById('nextBtn');

let state = {
  levelIndex: 0,
  timer: null,
  timeLeft: 0,
  lives: 3,
  nextExpectedIndex: 0
};

// Example levels. Each level:
// rows, cols, cells: array of {dir:0..3, locked:boolean}, correctOrder: array of cell indices to remove in order, time, lives
const levels = [
  {
    rows:3, cols:4,
    cells: [
      {dir:1},{dir:2},{dir:2,locked:true},{dir:0},
      {dir:0},{dir:1},{dir:3},{dir:2},
      {dir:1},{dir:0},{dir:1},{dir:3}
    ],
    correctOrder: [0,4,8,9,5,1,2,6,10,11,7,3],
    time:45, lives:3
  },
  {
    rows:4, cols:4,
    cells: [
      {dir:0},{dir:1,locked:true},{dir:2},{dir:3},
      {dir:1},{dir:0},{dir:3,locked:true},{dir:2},
      {dir:2},{dir:1},{dir:0},{dir:3},
      {dir:1},{dir:0},{dir:3},{dir:2}
    ],
    correctOrder: [5,1,0,4,8,9,10,2,3,7,11,15,14,13,12,6],
    time:60, lives:3
  },
  {
    rows:3, cols:3,
    cells: [
      {dir:0,locked:true},{dir:2},{dir:0},
      {dir:1},{dir:3},{dir:1,locked:true},
      {dir:2},{dir:0},{dir:2}
    ],
    correctOrder:[4,7,1,0,2,5,8,6,3],
    time:40, lives:2
  }
];

function dirToArrow(d){
  // Use simple arrow characters; rotate with CSS transform for consistency.
  switch(d){
    case 0: return '↑';
    case 1: return '→';
    case 2: return '↓';
    case 3: return '←';
    default: return '↑';
  }
}

function startLevel(index){
  clearInterval(state.timer);
  state.levelIndex = index;
  const lvl = levels[index];
  state.timeLeft = lvl.time;
  state.lives = lvl.lives;
  state.nextExpectedIndex = 0;
  renderLevel(lvl);
  updateHUD();
  message('অপসারণের সঠিক ক্রম অনুসরণ করুন', 'info');
  state.timer = setInterval(() => {
    state.timeLeft--;
    updateHUD();
    if(state.timeLeft <= 0){
      clearInterval(state.timer);
      loseLife('সময় শেষ — একটি জীবন হারালেন');
    }
  }, 1000);
}

function updateHUD(){
  levelNumEl.textContent = state.levelIndex + 1;
  timeEl.textContent = state.timeLeft;
  livesEl.textContent = state.lives;
}

function renderLevel(lvl){
  gridEl.innerHTML = '';
  gridEl.style.gridTemplateColumns = `repeat(${lvl.cols}, 1fr)`;
  gridEl.style.gridTemplateRows = `repeat(${lvl.rows}, auto)`;
  lvl.cells.forEach((cell, idx) => {
    const cellEl = document.createElement('div');
    cellEl.className = 'cell' + (cell.locked ? ' locked' : '');
    cellEl.dataset.index = idx;
    const badge = document.createElement('div');
    badge.className = 'indexBadge';
    badge.textContent = idx;
    cellEl.appendChild(badge);
    const arrow = document.createElement('div');
    arrow.className = 'arrow';
    arrow.textContent = dirToArrow(cell.dir);
    // rotate to emphasize direction (optional)
    arrow.style.transform = `rotate(${cell.dir * 90}deg)`;
    cellEl.appendChild(arrow);
    cellEl.addEventListener('click', onCellClick);
    gridEl.appendChild(cellEl);
  });
}

function onCellClick(e){
  const idx = Number(e.currentTarget.dataset.index);
  const lvl = levels[state.levelIndex];
  const cell = lvl.cells[idx];
  if(!cell || cell.removed) return;
  if(cell.locked){
    shake(e.currentTarget);
    message('এই তীরটি লক করা আছে', 'error');
    return;
  }
  const expectedCellIdx = lvl.correctOrder[state.nextExpectedIndex];
  if(idx === expectedCellIdx){
    // correct click
    removeCell(idx);
    state.nextExpectedIndex++;
    message('সঠিক!', 'success');
    // unlock neighbors
    unlockNeighbors(idx, lvl);
    checkLevelComplete();
  } else {
    // incorrect
    loseLife('ভুল তীর — জীবন কমেছে');
    shake(e.currentTarget);
  }
}

function removeCell(idx){
  const lvl = levels[state.levelIndex];
  const cell = lvl.cells[idx];
  cell.removed = true;
  const el = gridEl.querySelector(`.cell[data-index="${idx}"]`);
  if(el) el.classList.add('removed');
}

function unlockNeighbors(idx, lvl){
  const cols = lvl.cols;
  const rows = lvl.rows;
  const r = Math.floor(idx / cols);
  const c = idx % cols;
  const neighbors = [
    [r-1,c],[r+1,c],[r,c-1],[r,c+1]
  ];
  neighbors.forEach(([nr,nc])=>{
    if(nr>=0 && nr<rows && nc>=0 && nc<cols){
      const nIdx = nr * cols + nc;
      const nCell = lvl.cells[nIdx];
      if(nCell && !nCell.removed && nCell.locked){
        nCell.locked = false;
        const el = gridEl.querySelector(`.cell[data-index="${nIdx}"]`);
        if(el) el.classList.remove('locked');
      }
    }
  });
}

function checkLevelComplete(){
  const lvl = levels[state.levelIndex];
  const allRemoved = lvl.cells.every(c => c.removed);
  if(allRemoved){
    clearInterval(state.timer);
    message('লেভেল ক্লিয়ার — বেরোনো হচ্ছে পরবর্তী লেভেলে!', 'success');
    nextBtn.hidden = false;
  }
}

function loseLife(reason){
  state.lives--;
  updateHUD();
  message(reason, 'error');
  if(state.lives <= 0){
    clearInterval(state.timer);
    message('Game Over — জীবন শেষ', 'error');
    // disable grid
    gridEl.querySelectorAll('.cell').forEach(c => c.removeEventListener('click', onCellClick));
  } else {
    // reset current level to start state
    setTimeout(()=> {
      resetLevelState();
      startLevel(state.levelIndex);
    }, 900);
  }
}

function resetLevelState(){
  const lvl = levels[state.levelIndex];
  // clear removed and restore locked statuses from original template
  // For simplicity we re-initialize from a shallow clone of the original cell objects
  // (if you plan to persist templates separately, adjust accordingly)
  // Here we reconstruct cells by copying properties except runtime flags.
  const template = levels[state.levelIndex];
  template.cells = template.cells.map(c => {
    // if object already has dir and locked in template keep them
    return {dir:c.dir, locked: !!c.locked};
  });
}

function message(text, type='info'){
  messageEl.textContent = text;
  messageEl.classList.remove('success','error');
  if(type==='success') messageEl.classList.add('success');
  if(type==='error') messageEl.classList.add('error');
}

function shake(el){
  el.classList.add('shake');
  setTimeout(()=>el.classList.remove('shake'),300);
}

// controls
restartBtn.addEventListener('click', ()=> {
  resetLevelState();
  startLevel(state.levelIndex);
  nextBtn.hidden = true;
});
nextBtn.addEventListener('click', ()=> {
  if(state.levelIndex + 1 < levels.length){
    startLevel(state.levelIndex + 1);
    nextBtn.hidden = true;
  } else {
    message('সব লেভেল শেষ — অভিনন্দন!', 'success');
    nextBtn.hidden = true;
  }
});

// small CSS for shake inserted dynamically
(function addShakeStyle(){
  const style = document.createElement('style');
  style.textContent = `
  .shake{animation:shake 0.28s ease}
  @keyframes shake{
    0%{transform:translateX(0)}
    20%{transform:translateX(-6px)}
    40%{transform:translateX(6px)}
    60%{transform:translateX(-4px)}
    80%{transform:translateX(4px)}
    100%{transform:translateX(0)}
  }`;
  document.head.appendChild(style);
})();

// init
startLevel(0);
