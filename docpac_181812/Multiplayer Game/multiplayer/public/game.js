const socket = io();

socket.emit('newPlayer')

const canvas = document.getElementById('canvas');
const ctx = canvas.getContext('2d');
const countDiv = document.getElementById('playerCount');

const drawThings = (thing) => {
    ctx.beginPath();
    ctx.rect(thing.x, thing.y, thing.width, thing.height);
    ctx.fillStyle = `rgb(${thing.r}, ${thing.g}, ${thing.b}`;
    ctx.fill()
    ctx.closePath();
};

socket.on("userCount", (count) => {
  countDiv.textContent = `Player count: ${count}`
});
socket.on("touchCount", (score) => {
  countDiv.textContent = `Your touches: ${score}`
});

socket.on('state', (gameState) => {
  ctx.clearRect(0, 0, 800, 600)
  for (let wall in gameState.walls) {
    drawThings(gameState.walls[wall]);
  };
  for (let player in gameState.players) {
      drawThings(gameState.players[player])
  };
});

const playerMovement = {
    up: false,
    down: false,
    left: false,
    right: false
};

const keyDownHandler = (e) => {
    if (e.keyCode == 39) {
     playerMovement.right = true;
    } else if (e.keyCode == 37) {
      playerMovement.left = true;
    } else if (e.keyCode == 38) {
      playerMovement.up = true;
    } else if (e.keyCode == 40) {
      playerMovement.down = true;
    }
};
const keyUpHandler = (e) => {
    if (e.keyCode == 39) {
      playerMovement.right = false;
    } else if (e.keyCode == 37) {
      playerMovement.left = false;
    } else if (e.keyCode == 38) {
      playerMovement.up = false;
    } else if (e.keyCode == 40) {
      playerMovement.down = false;
    }
};

setInterval(() => {
  socket.emit('playerMovement', playerMovement);
}, 1000 / 60);

document.addEventListener('keydown', keyDownHandler, false);
document.addEventListener('keyup', keyUpHandler, false);

