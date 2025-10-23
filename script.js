const startScreen = document.getElementById("startScreen");
const gameContainer = document.getElementById("gameContainer");
const difficultyContainer = document.getElementById("difficultyContainer");
const difficultyBtns = document.querySelectorAll(".difficultyBtn");

const cells = document.querySelectorAll(".cell");
const statusText = document.getElementById("status");
const resetBtn = document.getElementById("resetBtn");
const homeBtn = document.getElementById("homeBtn");

let board = Array(9).fill("");
let currentPlayer = "X";
let running = false;
let mode = "";
let difficulty = "easy";

const winPatterns = [
  [0,1,2],[3,4,5],[6,7,8],
  [0,3,6],[1,4,7],[2,5,8],
  [0,4,8],[2,4,6]
];

// MODE SELECT
document.getElementById("playerMode").addEventListener("click", () => startGame("pvp"));
document.getElementById("aiMode").addEventListener("click", () => {
  mode = "ai";
  difficultyContainer.classList.remove("hidden");
});

// DIFFICULTY SELECT
difficultyBtns.forEach(btn => {
  btn.addEventListener("click", () => {
    difficulty = btn.dataset.level;
    startGame("ai");
  });
});

// START GAME
function startGame(selectedMode){
  if(selectedMode) mode = selectedMode;
  startScreen.style.display = "none";
  gameContainer.classList.remove("hidden");
  document.body.style.background = "linear-gradient(135deg, #0f0c29, #302b63, #24243e)";

  board.fill("");
  currentPlayer = "X";
  running = true;
  statusText.textContent = "Player X's Turn";
  cells.forEach(cell => {
    cell.textContent = "";
    cell.classList.remove("taken","winning");
    cell.addEventListener("click", handleClick);
  });
}

// HANDLE CELL CLICK
function handleClick(){
  const idx = this.dataset.index;
  if(board[idx] !== "" || !running) return;

  board[idx] = currentPlayer;
  this.textContent = currentPlayer;
  this.classList.add("taken");

  if(checkWinner(currentPlayer)){
    endGame(currentPlayer + " Wins 🎉");
    return;
  }
  if(board.every(c => c !== "")){
    endGame("It's a Draw!");
    return;
  }

  if(mode === "pvp"){
    currentPlayer = currentPlayer === "X" ? "O" : "X";
    statusText.textContent = `Player ${currentPlayer}'s Turn`;
  } else if(mode === "ai" && currentPlayer==="X"){
    running = false;
    statusText.textContent = "AI's Turn...";
    setTimeout(aiMove, 500);
  }
}

// AI MOVE
function aiMove(){
  let move;
  if(difficulty==="easy") move = randomMove();
  else if(difficulty==="medium") move = mediumMove();
  else move = hardMove();

  board[move] = "O";
  const cell = document.querySelector(`.cell[data-index='${move}']`);
  cell.textContent = "O";
  cell.classList.add("taken");

  if(checkWinner("O")){
    endGame("AI Wins 🤖");
    return;
  }
  if(board.every(c=>c!=="")){
    endGame("It's a Draw!");
    return;
  }

  running = true;
  currentPlayer="X";
  statusText.textContent = "Your Turn (X)";
}

// EASY: RANDOM MOVE
function randomMove(){
  const empty = board.map((v,i)=>v===""?i:null).filter(v=>v!==null);
  return empty[Math.floor(Math.random()*empty.length)];
}

// MEDIUM: BLOCK OR WIN
function mediumMove(){
  for(let [a,b,c] of winPatterns){
    if(board[a]==="O"&&board[b]==="O"&&board[c]==="") return c;
    if(board[a]==="O"&&board[c]==="O"&&board[b]==="") return b;
    if(board[b]==="O"&&board[c]==="O"&&board[a]==="") return a;
  }
  for(let [a,b,c] of winPatterns){
    if(board[a]==="X"&&board[b]==="X"&&board[c]==="") return c;
    if(board[a]==="X"&&board[c]==="X"&&board[b]==="") return b;
    if(board[b]==="X"&&board[c]==="X"&&board[a]==="") return a;
  }
  return randomMove();
}

// HARD: MINIMAX
function hardMove(){
  return minimax(board,"O").index;
}

function minimax(newBoard, player){
  const emptyCells = newBoard.map((v,i)=>v===""?i:null).filter(v=>v!==null);
  if(checkWinnerOnBoard(newBoard,"X")) return {score:-10};
  if(checkWinnerOnBoard(newBoard,"O")) return {score:10};
  if(emptyCells.length===0) return {score:0};

  let moves=[];
  for(let i of emptyCells){
    const move = {};
    move.index=i;
    newBoard[i]=player;
    const result=minimax(newBoard, player==="O"?"X":"O");
    move.score=result.score;
    newBoard[i]="";
    moves.push(move);
  }

  let bestMove;
  if(player==="O"){
    let bestScore=-Infinity;
    for(let m of moves) if(m.score>bestScore) (bestScore=m.score, bestMove=m);
  } else{
    let bestScore=Infinity;
    for(let m of moves) if(m.score<bestScore) (bestScore=m.score, bestMove=m);
  }
  return bestMove;
}

function checkWinner(player){
  for(let pattern of winPatterns){
    const [a,b,c]=pattern;
    if(board[a]===player&&board[b]===player&&board[c]===player){
      pattern.forEach(i=>document.querySelector(`.cell[data-index='${i}']`).classList.add("winning"));
      return true;
    }
  }
  return false;
}

function checkWinnerOnBoard(b,player){
  return winPatterns.some(([a,b1,c])=>b[a]===player&&b[b1]===player&&b[c]===player);
}

function endGame(msg){
  running=false;
  statusText.textContent=msg;
}

// RESET GAME
resetBtn.addEventListener("click",()=>{
  board.fill("");
  currentPlayer="X";
  running=true;
  statusText.textContent = mode==="pvp"? "Player X's Turn":"Your Turn (X)";
  cells.forEach(c=>{
    c.textContent="";
    c.classList.remove("taken","winning");
  });
});

// HOME BUTTON
homeBtn.addEventListener("click",()=>{
  board.fill("");
  startScreen.style.display="flex";
  difficultyContainer.classList.add("hidden");
  gameContainer.classList.add("hidden");
  document.body.style.background = "linear-gradient(135deg, #ff0080, #7928ca)";
});
