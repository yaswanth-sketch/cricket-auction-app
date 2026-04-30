const express = require('express');
const fs = require('fs');
const app = express();
const http = require('http').Server(app);
const io = require('socket.io')(http);
const path = require('path');

app.use(express.static(__dirname));

let rooms = {};
let allPlayers = {};

// Load player data for server-side logic
try {
    const playersPath = path.join(__dirname, 'players.json');
    const rawPlayers = JSON.parse(fs.readFileSync(playersPath, 'utf8'));
    allPlayers = rawPlayers;
} catch (e) {
    console.log("Error loading players.json on server:", e.message);
}

io.on('connection', (socket) => {
    socket.on('createRoom', (data) => {
        const { roomID, auctionType } = data;
        rooms[roomID] = {
            id: roomID,
            type: auctionType,
            players: [],
            state: 'lobby',
            host: socket.id,
            config: { purse: 10000, timer: 15 },
            currentAuction: {
                playerIndex: 0,
                price: 0,
                bidder: "STARTING BID",
                bidderTeam: "",
                timeLeft: 15,
                isPaused: false
            },
            teamsData: {} 
        };
        socket.emit('roomCreated', roomID);
    });

    socket.on('joinRoom', (data) => {
        const { room, name, team } = data;
        if (!rooms[room]) return socket.emit('error', 'Room not found!');
        
        socket.join(room);
        rooms[room].players = rooms[room].players.filter(p => p.id !== socket.id);
        rooms[room].players.push({ id: socket.id, name, team, isHost: rooms[room].host === socket.id });
        
        // Initialize team data if new
        if (!rooms[room].teamsData[team]) {
            rooms[room].teamsData[team] = { budget: rooms[room].config.purse, squad: [] };
        }

        io.to(room).emit('playerUpdate', { players: rooms[room].players, type: rooms[room].type });
        
        // If auction is already active, sync the new player
        if (rooms[room].state === 'active') {
            socket.emit('auctionStarted', rooms[room]);
        }
    });

    socket.on('startAuction', (data) => {
        const { room, purse, timer } = data;
        if (rooms[room]) {
            const pList = allPlayers[rooms[room].type] || allPlayers['IPL'];
            rooms[room].state = 'active';
            rooms[room].config.purse = purse;
            rooms[room].config.timer = timer;
            rooms[room].currentAuction.timeLeft = timer;
            rooms[room].currentAuction.price = pList[0] ? pList[0].base : 0;
            
            rooms[room].players.forEach(p => {
                rooms[room].teamsData[p.team] = { budget: purse, squad: [] };
            });

            io.to(room).emit('auctionStarted', rooms[room]);
            startServerTimer(room);
        }
    });

    socket.on('placeBid', (data) => {
        const { room, increment, bidderName, bidderTeam } = data;
        if (rooms[room] && !rooms[room].currentAuction.isPaused) {
            const auction = rooms[room].currentAuction;
            
            // If it's the first bid, the price is base + increment
            // Actually, usually in auctions, the first bid is JUST the base or base + increment.
            // We'll do current_price + increment.
            auction.price += increment;
            auction.bidder = bidderName;
            auction.bidderTeam = bidderTeam;
            auction.timeLeft = rooms[room].config.timer; 
            
            io.to(room).emit('bidPlaced', auction);

            // AI Commentary logic
            const comments = [
                `${bidderName} is showing some real intent!`,
                `The price for this player is skyrocketing!`,
                `${bidderName} is not backing down.`,
                `Huge bid from ${bidderName}!`,
                `Is anyone going to challenge ${bidderName}?`
            ];
            if (Math.random() > 0.6) {
                io.to(room).emit('chatMessage', { user: '🎙️ AI COMMENTATOR', text: comments[Math.floor(Math.random() * comments.length)] });
            }
        }
    });

    socket.on('chatMessage', (data) => {
        io.to(data.room).emit('chatMessage', { user: data.user, text: data.text });
    });

    socket.on('pauseAuction', (room) => {
        if (rooms[room]) {
            rooms[room].currentAuction.isPaused = !rooms[room].currentAuction.isPaused;
            io.to(room).emit('auctionPaused', rooms[room].currentAuction.isPaused);
        }
    });

    socket.on('stopAuction', (room) => {
        if (rooms[room]) io.to(room).emit('auctionStopped');
    });

    socket.on('manualProceed', (room) => {
        if (rooms[room]) proceedToNext(room);
    });

    socket.on('disconnect', () => {
        for (const roomID in rooms) {
            const playerIndex = rooms[roomID].players.findIndex(p => p.id === socket.id);
            if (playerIndex !== -1) {
                rooms[roomID].players.splice(playerIndex, 1);
                io.to(roomID).emit('playerUpdate', { players: rooms[roomID].players, type: rooms[roomID].type });
                break;
            }
        }
    });
});

function startServerTimer(roomID) {
    if (rooms[roomID].timerInterval) clearInterval(rooms[roomID].timerInterval);
    
    rooms[roomID].timerInterval = setInterval(() => {
        const room = rooms[roomID];
        if (!room || room.state !== 'active') return clearInterval(rooms[roomID].timerInterval);
        if (room.currentAuction.isPaused) return;

        room.currentAuction.timeLeft -= 1;
        io.to(roomID).emit('timerUpdate', room.currentAuction.timeLeft);

        if (room.currentAuction.timeLeft <= 0) {
            handleSoldUnsold(roomID);
        }
    }, 1000);
}

function handleSoldUnsold(roomID) {
    const room = rooms[roomID];
    const auction = room.currentAuction;
    
    // Stop the timer immediately to prevent multiple sales
    if (room.timerInterval) clearInterval(room.timerInterval);
    
    if (auction.bidder !== "STARTING BID") {
        const winningTeam = auction.bidderTeam;
        if (room.teamsData[winningTeam]) {
            room.teamsData[winningTeam].budget -= auction.price;
            room.teamsData[winningTeam].squad.push({ index: auction.playerIndex, price: auction.price });
        }
        io.to(roomID).emit('playerSold', { 
            bidder: auction.bidder, 
            team: winningTeam, 
            price: auction.price, 
            teamsData: room.teamsData 
        });
    } else {
        io.to(roomID).emit('playerUnsold');
    }

    setTimeout(() => {
        if (rooms[roomID]) proceedToNext(roomID);
    }, 4000);
}

function proceedToNext(roomID) {
    const room = rooms[roomID];
    const pList = allPlayers[room.type] || allPlayers['IPL'];
    
    room.currentAuction.playerIndex += 1;
    const nextPlayer = pList[room.currentAuction.playerIndex];
    
    room.currentAuction.price = nextPlayer ? nextPlayer.base : 0;
    room.currentAuction.bidder = "STARTING BID";
    room.currentAuction.bidderTeam = "";
    room.currentAuction.timeLeft = room.config.timer;
    
    io.to(roomID).emit('nextPlayer', room.currentAuction);
    startServerTimer(roomID);
}

const PORT = process.env.PORT || 3000;
http.listen(PORT, () => console.log(`Server running on port ${PORT}`));
