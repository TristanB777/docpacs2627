const express = require('express');
const http = require('http');
const SocketIO = require("socket.io");
const path = require('path');
const { disconnect } = require('node:cluster');

var userCount = 0
const app = express();
const server = http.createServer(app);
const io = SocketIO(server);
// ejs view
app.set('views', path.join(__dirname, 'views'))
app.set('view engine', 'ejs')
// paths
app.get('/', (req, res) => {
    res.render('index', {
        title: "index",
        navs: [{ 'href': '/', 'text': "home" }, { "href": '/form', "text": 'form' }]
    });
})

app.get('/chat', (req, res) => {
    res.render('chat', {
        title: "Chat room",
        navs: [{ 'href': '/', 'text': "home" }, { "href": '/form', "text": 'form' }]
    });
})

// basic total count
io.on("connection", (socket) => {
    console.log('a user connected')
    userCount += 1
    console.log("user count: " + userCount);

    socket.on('chat message', (msg) => {
        io.emit('chat message', msg);
    });

    socket.on('disconnect', () => {
        console.log('user disconnect')
        userCount -= 1
        console.log("user count: " + userCount);
    }); 
});
// server start message
server.listen(3000, () => {
    console.log('server running at http://localhost:3000');
    
})

