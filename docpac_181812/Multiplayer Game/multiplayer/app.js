const express = require("express");
const { createServer } = require("node:http");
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
    res.render("index", {
        title: "the index"
    });
});

app.get('/game', (req, res) => {
    res.render("game", {
        title: "the game"
    });
});

io.on('connection', (socket) => {
    //tell a connect
    console.log(`a user connected (${socket.id})`);
    //tell a disconnect
    socket.on('disconnect', () => {
      console.log('user disconnected');
      delete gameState.players[socket.id]
    });
    //player socket emit
    socket.on('newPlayer', () => {
        gameState.players[socket.id] = {
            x: 250,
            y: 250,
            width: 25,
            height: 25
        }
    })
    socket.on('state', (gameState) => {
        for (let player in gameState.players) {
            rawPlayer(gameState.players[player])
        }
    })
});

// updates players states
setInterval(() => {
    io.sockets.emit('state', gameState);
}, 1000 / 60);

// game players store
const gameState = {
    players: {}
}

server.listen(3000, () => {
    console.log("server running at http://localhost:3000");
});