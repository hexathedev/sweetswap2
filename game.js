/* Simple match-3 core */
const COLS = 8, ROWS = 8;
const TYPES = 8; // number of candy types

const boardEl = document.getElementById('board');
const scoreEl = document.getElementById('score');
const movesEl = document.getElementById('moves');
const messageEl = document.getElementById('message');
const restartBtn = document.getElementById('restart');
const resetScoreBtn = document.getElementById('resetScore');

let grid = []; // 2D array [r][c]
let selected = null;
let score = 0;
let moves = 0;
let busy = false;

function randType(){ return Math.floor(Math.random()*TYPES); }

function createGrid(){
  grid = Array.from({length:ROWS}, ()=>Array.from({length:COLS}, ()=>randType()));
  // remove any initial matches
  while(findMatches().length) {
    const mats = findMatches();
    for(const m of mats){
      for(const p of m){ grid[p.r][p.c] = randType(); }
    }
  }
}

function coordToIndex(r,c){ return r*COLS+c; }

function render(){
  boardEl.innerHTML='';
  for(let r=0;r<ROWS;r++){
    for(let c=0;c<COLS;c++){
      const tile = document.createElement('div');
      tile.className='tile';
      tile.dataset.r = r; tile.dataset.c = c;
      const inner = document.createElement('div');
      inner.className='tile inner';
      const candy = document.createElement('div');
      candy.className = 'candy c'+grid[r][c];
      inner.appendChild(candy);
      tile.appendChild(inner);
      tile.addEventListener('click', onTileClick);
      boardEl.appendChild(tile);
    }
  }
}

function onTileClick(e){
  if(busy) return;
  const r = +this.dataset.r, c = +this.dataset.c;
  if(!selected){
    selected = {r,c,el:this};
    this.style.transform = 'scale(1.06)';
  } else {
    const prev = selected;
    const dr = Math.abs(prev.r - r), dc = Math.abs(prev.c - c);
    // only adjacent swaps allowed
    if((dr ===1 && dc===0) || (dr===0 && dc===1)){
      swapCells(prev.r, prev.c, r, c);
      // check if move creates match
      const mats = findMatches();
      if(mats.length){
        moves++; updateHUD();
        processMatches(mats);
      } else {
        // revert swap
        setTimeout(()=>{ swapCells(prev.r, prev.c, r, c); }, 200);
        flashMessage('No match!');
      }
    }
    selected.el.style.transform='';
    selected=null;
  }
}

function swapCells(r1,c1,r2,c2){
  const tmp = grid[r1][c1]; grid[r1][c1] = grid[r2][c2]; grid[r2][c2] = tmp;
  render();
}

function findMatches(){
  const matches = [];
  // horizontal
  for(let r=0;r<ROWS;r++){
    let run=[{r,c:0}];
    for(let c=1;c<COLS;c++){
      if(grid[r][c] === grid[r][c-1]) run.push({r,c});
      else {
        if(run.length>=3) matches.push(run.slice());
        run=[{r,c}];
      }
    }
    if(run.length>=3) matches.push(run.slice());
  }
  // vertical
  for(let c=0;c<COLS;c++){
    let run=[{r:0,c}];
    for(let r=1;r<ROWS;r++){
      if(grid[r][c] === grid[r-1][c]) run.push({r,c});
      else {
        if(run.length>=3) matches.push(run.slice());
        run=[{r,c}];
      }
    }
    if(run.length>=3) matches.push(run.slice());
  }
  // remove duplicates (cells may appear in both horizontal and vertical)
  // We'll merge overlapping into groups of unique cells
  const cellKey = (p)=>`${p.r},${p.c}`;
  const groups = [];
  const seen = new Set();
  for(const m of matches){
    const g = [];
    for(const p of m){
      const k=cellKey(p);
      if(!seen.has(k)){ g.push(p); seen.add(k); }
    }
    if(g.length) groups.push(g);
  }
  // But above loses intersections; better compute full groups via flood fill of match cells
  const matchCells = new Set(matches.flat().map(cellKey));
  const visited = new Set();
  const groups2 = [];
  for(const key of matchCells){
    if(visited.has(key)) continue;
    const [sr,sc]=key.split(',').map(Number);
    // BFS
    const q=[{r:sr,c:sc}]; visited.add(key); const comp=[];
    while(q.length){
      const p=q.shift(); comp.push(p);
      const neigh=[{r:p.r+1,c:p.c},{r:p.r-1,c:p.c},{r:p.r,c:p.c+1},{r:p.r,c:p.c-1}];
      for(const n of neigh){
        const nk=cellKey(n);
        if(matchCells.has(nk) && !visited.has(nk)){
          visited.add(nk); q.push(n);
        }
      }
    }
    groups2.push(comp);
  }
  return groups2;
}

function processMatches(groups){
  busy = true;
  // mark removed visually
  for(const g of groups){
    for(const p of g){
      const ix = coordToIndex(p.r,p.c);
      const tile = boardEl.children[ix];
      tile.classList.add('removed');
    }
  }
  // update score
  let gained = 0;
  for(const g of groups){ gained += g.length * 10; }
  score += gained;
  updateHUD();
  setTimeout(()=>{
    // remove matched cells
    for(const g of groups){
      for(const p of g){ grid[p.r][p.c] = null; }
    }
    collapseAndFill().then(()=>{
      // after gravity, check for chain matches
      const next = findMatches();
      if(next.length){
        // chain bonus
        const chainBonus = Math.max(10, Math.floor(gained*0.25));
        score += chainBonus;
        updateHUD();
        setTimeout(()=> processMatches(next), 200);
      } else {
        busy = false;
      }
    });
  }, 250);
}

function collapseAndFill(){
  return new Promise(resolve=>{
    for(let c=0;c<COLS;c++){
      let write = ROWS-1;
      for(let r=ROWS-1;r>=0;r--){
        if(grid[r][c] !== null){
          grid[write][c] = grid[r][c];
          write--;
        }
      }
      // fill remaining with new candies
      for(let r=write;r>=0;r--){
        grid[r][c] = randType();
      }
    }
    render();
    setTimeout(resolve, 220); // allow animation-ish delay
  });
}

function updateHUD(){
  scoreEl.textContent = score;
  movesEl.textContent = moves;
}

function flashMessage(msg){
  messageEl.textContent = msg;
  setTimeout(()=>{ if(messageEl.textContent===msg) messageEl.textContent=''; },1000);
}

restartBtn.addEventListener('click', ()=>{ init(true); });
resetScoreBtn.addEventListener('click', ()=>{ score=0; updateHUD(); flashMessage('Score reset'); });

function init(skipRender=false){
  createGrid();
  selected=null;
  score=0; moves=0; busy=false;
  if(!skipRender) render();
  updateHUD();
  messageEl.textContent='Good luck!';
  setTimeout(()=>{ messageEl.textContent=''; },1000);
}

init();