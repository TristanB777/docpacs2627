const express = require("express");
const { createServer } = require("node:http");
const { builtinModules } = require("node:module");
const path = require('path');
const { Server } = require('socket.io');


const app = express();
const server = createServer(app);
const io = new Server(server);

app.use(express.json())
app.use(express.urlencoded({extended: true}))
app.use(express.static('public'));
app.set('views', path.join(__dirname, 'views'))
app.set('view engine', 'ejs')

app.get('/', (req, res) => {
    res.render("game", {
        title: "the game"
    });
});

const gameState = {
    players: {},
    walls: []
}

function isCollide(rect1, rect2) {
  return (
    rect1.x < rect2.x + rect2.width &&
    rect1.x + rect1.width > rect2.x &&
    rect1.y < rect2.y + rect2.height &&
    rect1.y + rect1.height > rect2.y
  );
}

//wall building
let bulidTheWalls = 0
while (bulidTheWalls < 5) {
    gameState.walls.push({
      x: Math.floor(Math.random() * 770),
      y: Math.floor(Math.random() * 570),
      width: Math.floor(Math.random() * (80 - 10 + 1)) + 10,
      height: Math.floor(Math.random() * (40 - 10 + 1)) + 10,
      r: 50,
      g: 50,
      b: 50,
  })
  bulidTheWalls += 1
}


io.on('connection', (socket) => {
    //tell a connect
    console.log(`a user connected (${socket.id})`);
    io.emit('userCount', io.engine.clientsCount);

    //tell a disconnect
    socket.on('disconnect', () => {
      console.log('user disconnected');
      delete gameState.players[socket.id]
      io.emit('userCount', io.engine.clientsCount);
    });


    //player socket emit
    socket.on('newPlayer', () => {
        gameState.players[socket.id] = {
            x: Math.floor(Math.random() * 770),
            y: Math.floor(Math.random() * 570),
            width: 25,
            height: 25,
            r: Math.floor(Math.random() * 256),
            g: Math.floor(Math.random() * 256),
            b: Math.floor(Math.random() * 256),
            peopleTouched: 0,
            touchCd: 0,
        };
    });

    // movement
    socket.on('playerMovement', (playerMovement) => {
        const players = gameState.players
        const player = gameState.players[socket.id]
        const canvasWidth = 800
        const canvasHeight = 600
        
        let oldX = player.x;
        let oldY = player.y;

        let nextX = player.x;
        let nextY = player.y;

        const proposedBox = {
          x: nextX,
          y: nextY,
          width: player.width,
          height: player.height
        }
        let collisionDetected = false;
        for (const otherId in players) {
          if (socket.id === otherId) continue;

          if (isCollide(proposedBox,players[otherId])) {
            if (player.touchCd == 0) {
              player.peopleTouched += 1;
              console.log(player.peopleTouched);
            };
            break;
          }
        }
        if (playerMovement.left && player.x > 0) {
          nextX = player.x -= 2
        }
        if (playerMovement.right && player.x < canvasWidth - player.width) {
          player.x += 2
      }
      
      for (const wall of gameState.walls) {
        if (isCollide(player, wall)) {
          player.x = oldX;
          break;
        }
      }

        if (playerMovement.up && player.y > 0) {
          player.y -= 2
        }
        if (playerMovement.down && player.y < canvasHeight - player.height) {
          player.y += 2
        }
        for (const wall of gameState.walls) {
          if (isCollide(player, wall)) {
            player.y = oldY;
            break;
          }
        }
        
      });

});

// updates players states
setInterval(() => {
    io.sockets.emit('state', gameState);
}, 1000 / 60);

server.listen(300, () => {
    console.log("server running at http://localhost:300");
});