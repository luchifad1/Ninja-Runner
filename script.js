let player = document.getElementById("player");
let game = document.getElementById("game");
let scoreEl = document.getElementById("score");
let finalScore = document.getElementById("finalScore");
let leaderboardEl = document.getElementById("leaderboard");
let nameDisplay = document.getElementById("nameDisplay");

let startBtn = document.getElementById("startBtn");
let jumpBtn = document.getElementById("jumpBtn");
let crouchBtn = document.getElementById("crouchBtn");
let nameInput = document.getElementById("playerName");

let score = 0;
let speed = 6;
let jumpPower = 200;
let gravity = 6;
let isJumping = false;
let isCrouching = false;
let gameOver = false;
let playerName = "";

/* بدء اللعبة */
startBtn.onclick = function(){
  if(nameInput.value.trim()==="") return;

  playerName = nameInput.value;
  nameDisplay.textContent = playerName;

  document.getElementById("startScreen").classList.add("hidden");
  document.getElementById("gameContainer").classList.remove("hidden");

  startGame();
};

/* قفز */
function jump(){
  if(isJumping || gameOver) return;

  isJumping = true;
  let pos = 0;

  let up = setInterval(function(){
    pos += 15;
    player.style.bottom = pos + "px";

    if(pos >= jumpPower){
      clearInterval(up);
      let down = setInterval(function(){
        pos -= gravity;
        player.style.bottom = pos + "px";

        if(pos <= 0){
          clearInterval(down);
          player.style.bottom = "0px";
          isJumping = false;
        }
      },20);
    }
  },20);
}

/* انحناء */
function crouch(){
  if(isCrouching || gameOver) return;

  isCrouching = true;
  player.classList.add("crouch");

  setTimeout(function(){
    player.classList.remove("crouch");
    isCrouching = false;
  },600);
}

jumpBtn.onclick = jump;
crouchBtn.onclick = crouch;

document.addEventListener("keydown",function(e){
  if(e.code === "Space") jump();
  if(e.code === "ArrowDown") crouch();
});

/* عقبات أرضية */
function createObstacle(){
  if(gameOver) return;

  let obs = document.createElement("div");
  obs.className = "obstacle";
  obs.style.height = (30 + Math.random()*20) + "px";
  obs.style.left = "100%";
  game.appendChild(obs);

  let move = setInterval(function(){
    obs.style.left = (obs.offsetLeft - speed) + "px";

    if(obs.offsetLeft < -50){
      clearInterval(move);
      obs.remove();
    }

    if(checkCollision(player,obs)) endGame();
  },20);
}

/* طيور */
function createBird(){
  if(gameOver) return;

  let bird = document.createElement("div");
  bird.className = "bird";
  bird.style.left = "100%";
  game.appendChild(bird);

  let move = setInterval(function(){
    bird.style.left = (bird.offsetLeft - speed - 1) + "px";

    if(bird.offsetLeft < -50){
      clearInterval(move);
      bird.remove();
    }

    if(checkCollision(player,bird)) endGame();
  },20);
}

/* كوين */
function createCoin(){
  if(gameOver) return;

  let coin = document.createElement("div");
  coin.className = "coin";
  coin.style.left = "100%";
  coin.style.bottom = "120px";
  game.appendChild(coin);

  let move = setInterval(function(){
    coin.style.left = (coin.offsetLeft - speed) + "px";

    if(coin.offsetLeft < -30){
      clearInterval(move);
      coin.remove();
    }

    if(checkCollision(player,coin)){
      score += 5;
      scoreEl.textContent = score;
      clearInterval(move);
      coin.remove();
    }
  },20);
}

/* تصادم */
function checkCollision(a,b){
  let ar = a.getBoundingClientRect();
  let br = b.getBoundingClientRect();

  return !(
    ar.right < br.left ||
    ar.left > br.right ||
    ar.bottom < br.top ||
    ar.top > br.bottom
  );
}

/* تشغيل */
function startGame(){
  setInterval(function(){
    score++;
    scoreEl.textContent = score;
  },800);

  setInterval(createObstacle,2200);
  setInterval(createBird,3500);
  setInterval(createCoin,2000);
}

/* نهاية */
function endGame(){
  if(gameOver) return;
  gameOver = true;

  document.getElementById("gameContainer").classList.add("hidden");
  document.getElementById("endScreen").classList.remove("hidden");

  finalScore.textContent = score;
  saveScore();
  showLeaderboard();
}

/* Leaderboard */
function saveScore(){
  let data = JSON.parse(localStorage.getItem("leaderboard") || "[]");

  data = data.filter(p => p.name !== playerName);
  data.push({name:playerName,score:score});
  data.sort((a,b)=>b.score-a.score);
  data = data.slice(0,5);

  localStorage.setItem("leaderboard",JSON.stringify(data));
}

function showLeaderboard(){
  leaderboardEl.innerHTML = "";
  let data = JSON.parse(localStorage.getItem("leaderboard") || "[]");

  data.forEach(function(p){
    let li = document.createElement("li");
    li.textContent = p.name + " - " + p.score;
    leaderboardEl.appendChild(li);
  });
}
