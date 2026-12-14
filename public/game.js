const playerName = document.querySelector("#playerName");
const startBtn = document.querySelector("#startBtn");
const timeElement = document.querySelector("#timeElement");
const scoreElement = document.querySelector("#scoreElement");
const gameBoard = document.querySelector("#gameBoard");
const target = document.querySelector("#target");
const leaderboard = document.querySelector("#leaderboard");

let score = 0;
let time = 30;
let isPlaying = false;
let timerId = null;
let currentPlayer = "";

function moveTarget() {
  const x = Math.random() * (600 - 50);
  const y = Math.random() * (400 - 50);

  target.style.left = x + "px";
  target.style.top = y + "px";
}

function endGame() {
  clearInterval(timerId);

  isPlaying = false;
  startBtn.disabled = false;
  target.style.display = "none";

  alert(`O'yin tugadi! Natijangiz: ${score}`);

  saveScore();

  playerName.value = "";
}

function startGame() {
  const name = playerName.value.trim();

  if (name.length === 0) {
    alert("Ism kiriting");
    return;
  }

  currentPlayer = name;
  score = 0;
  time = 30;

  scoreElement.textContent = score;
  timeElement.textContent = time;

  isPlaying = true;
  startBtn.disabled = true;
  target.style.display = "block";

  moveTarget();

  timerId = setInterval(() => {
    time--;

        timeElement.textContent = time;

    if (time === 0) {
      endGame();
    }


  }, 1000);
  
}

startBtn.addEventListener("click", startGame);

target.addEventListener("click", (event) => {
  if (isPlaying === false) {
    return;
  }
  event.stopPropagation();
  score++;
  scoreElement.textContent = score;
  moveTarget();
});

gameBoard.addEventListener("click", (event) => {
  if (isPlaying === false) {
    return;
  }

  if (event.target === gameBoard) {
    if (score > 0) {
      score--;
    }
  }
  scoreElement.textContent = score;
});


async function topLeaderBoard() {
  try {
    const response = await fetch("/api/scores");

    if (response.ok === false) {
      throw new Error("Yuklashda xatolik");
    }

    const scores = await response.json();

    leaderboard.innerHTML = "";

    for (const data of scores) {
      leaderboard.innerHTML += `
      <li>
        <span class="player-name">${data.name}</span>
        <span class="player-score">${data.score}</span>
      </li>
      `;
    }
  } catch (error) {
    console.error(error);
    alert("Yuklashda xatolik");
  }
}


async function saveScore() {
  try {
    const response = await fetch("/api/scores", {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        name: currentPlayer,
        score: score
      })
    });

    if (response.ok === false) {
      const data = await response.json();
      throw new Error("Saqlashda xatolik");
    }

    await topLeaderBoard();

  } catch (error) {
    console.error(error);
    alert(error.message);
  }
}

topLeaderBoard();