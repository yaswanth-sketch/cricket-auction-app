let socket;
try { socket = io(); } catch(e) { console.log("Server not running yet."); }

let auctionType = "IPL";
let isPaused = false;
let isHost = false; 
let roomID = "";
let myName = "";
let myTeam = "";

let teams = [
    { name: "RCB", budget: 10000, squad: [] },
    { name: "CSK", budget: 10000, squad: [] },
    { name: "MI", budget: 10000, squad: [] },
    { name: "KKR", budget: 10000, squad: [] },
    { name: "GT", budget: 10000, squad: [] },
    { name: "LSG", budget: 10000, squad: [] },
    { name: "PBKS", budget: 10000, squad: [] },
    { name: "SRH", budget: 10000, squad: [] },
    { name: "DC", budget: 10000, squad: [] },
    { name: "RR", budget: 10000, squad: [] },
    { name: "AUS", budget: 10000, squad: [] },
    { name: "ENG", budget: 10000, squad: [] },
    { name: "PAK", budget: 10000, squad: [] },
    { name: "SA", budget: 10000, squad: [] }
];

let roomPlayers = [];
let players = [];
let currentIndex = 0;
let currentPrice = 0;
let currentBidder = "STARTING BID";
let bidDuration = 15;

async function loadPlayerData() {
    try {
        const response = await fetch('players.json');
        const data = await response.json();
        players = data[auctionType] || data['IPL'];
    } catch (err) { console.error(err); }
}

function selectAuctionType(btn, type) {
    document.querySelectorAll('.type-btn').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    auctionType = type;
}

function createRoom() {
    roomID = Math.random().toString(36).substring(2, 8).toUpperCase();
    if (socket) {
        socket.emit('createRoom', { roomID, auctionType });
        isHost = true;
        showJoinForm();
    }
}

function showJoinForm() {
    document.getElementById('creation-flow').style.display = 'none';
    document.getElementById('joining-flow').style.display = 'block';
    if (roomID) {
        const link = `${window.location.origin}${window.location.pathname}?room=${roomID}`;
        document.getElementById('room-link').innerText = link;
    }
}

function joinRoom() {
    myName = document.getElementById('player-name').value;
    myTeam = document.getElementById('team-select').value;
    if (!myName) { alert("Please enter your name!"); return; }
    if (socket) socket.emit('joinRoom', { room: roomID, name: myName, team: myTeam });
    document.getElementById('lobby-screen').style.display = 'none';
    document.getElementById('settings-screen').style.display = 'flex';
    if (isHost) {
        document.getElementById('host-controls').style.display = 'block';
        document.getElementById('host-live-controls').style.display = 'flex';
    } else {
        document.getElementById('player-waiting-msg').style.display = 'block';
    }
}

function startAuctionGame() {
    bidDuration = parseInt(document.getElementById('input-timer').value);
    const purse = parseInt(document.getElementById('input-purse').value);
    if (socket) socket.emit('startAuction', { room: roomID, purse: purse, timer: bidDuration });
}

async function runAuctionUI(roomData) {
    auctionType = roomData.type;
    roomPlayers = roomData.players;
    bidDuration = roomData.config.timer;
    await loadPlayerData();
    
    document.getElementById('settings-screen').style.display = 'none';
    document.getElementById('app-container').style.display = 'grid';
    document.body.className = 'auction-bg';
    
    syncWithServer(roomData.currentAuction);
    updateStrategyDashboard();
}

function syncWithServer(data) {
    currentIndex = data.playerIndex;
    currentPrice = data.price || (players[currentIndex] ? players[currentIndex].base : 0);
    currentBidder = data.bidder;
    loadPlayer(currentIndex);
    
    document.getElementById('current-price').innerText = `₹ ${currentPrice}L`;
    document.getElementById('current-bidder').innerText = currentBidder === "STARTING BID" ? "STARTING BID" : `HIGH BID: ${currentBidder}`;
}

// Socket Listeners
if (socket) {
    socket.on('roomCreated', (id) => { roomID = id; });
    socket.on('playerUpdate', (data) => {
        roomPlayers = data.players;
        document.getElementById('waiting-players').innerText = `PLAYERS: ${roomPlayers.length}`;
        const listDiv = document.getElementById('players-list');
        listDiv.innerHTML = roomPlayers.map(p => `<div style="padding: 10px 20px; background: rgba(255,255,255,0.1); border-radius: 50px; font-size: 12px;">${p.isHost ? '👑' : '👤'} ${p.name} (${p.team})</div>`).join('');
        renderTeams();
    });
    socket.on('auctionStarted', (roomData) => { runAuctionUI(roomData); });
    socket.on('timerUpdate', (timeLeft) => {
        const bar = document.getElementById('timer');
        const percent = (timeLeft / bidDuration) * 100;
        bar.style.width = percent + "%";
        
        // Final Call Pressure
        if (timeLeft <= 5) {
            bar.classList.add('timer-pulse');
            document.getElementById('auction-card').classList.add('final-call');
        } else {
            bar.classList.remove('timer-pulse');
            document.getElementById('auction-card').classList.remove('final-call');
        }
        
        bar.style.background = percent <= 30 ? "var(--danger-red)" : "linear-gradient(to right, var(--primary-gold), var(--danger-red))";
    });
    socket.on('bidPlaced', (data) => {
        currentPrice = data.price;
        currentBidder = data.bidder;
        document.getElementById('current-price').innerText = `₹ ${currentPrice}L`;
        document.getElementById('current-bidder').innerText = `HIGH BID: ${currentBidder}`;
        logActivity(`BID: ₹${currentPrice}L - ${currentBidder}`);
        updateStrategyDashboard();
        playHammerSound(); // Added sound effect

        // Update Smart Increments
        const btns = document.querySelectorAll('.bid-btn');
        let inc1 = 20, inc2 = 50;
        if (currentPrice < 200) { inc1 = 10; inc2 = 20; }
        else if (currentPrice >= 500) { inc1 = 50; inc2 = 100; }

        btns[0].innerText = `+ ${inc1}L`;
        btns[0].setAttribute('onclick', `placeBid(${inc1})`);
        btns[1].innerText = `+ ${inc2}L`;
        btns[1].setAttribute('onclick', `placeBid(${inc2})`);
        
        // Disable buttons if I am the high bidder
        btns.forEach(b => {
            if (currentBidder === myName) {
                b.style.opacity = "0.3";
                b.style.pointerEvents = "none";
            } else {
                b.style.opacity = "1";
                b.style.pointerEvents = "auto";
            }
        });
    });
    socket.on('playerSold', (data) => {
        const p = players[currentIndex];
        showSoldModal(p.name, data.bidder, data.price);
        logActivity(`SOLD: ${p.name} → ${data.bidder} for ₹${data.price}L`);
        confetti({ particleCount: 150, spread: 70, origin: { y: 0.6 } });
        
        // Sync teams data from server
        Object.keys(data.teamsData).forEach(teamName => {
            const t = teams.find(tm => tm.name === teamName);
            if (t) {
                t.budget = data.teamsData[teamName].budget;
                t.squad = data.teamsData[teamName].squad.map(sq => ({ 
                    name: players[sq.index].name, 
                    price: sq.price,
                    role: players[sq.index].role
                }));
            }
        });
        renderTeams();
    });
    socket.on('playerUnsold', () => {
        const p = players[currentIndex];
        logActivity(`UNSOLD: ${p.name} — No bids received`);
        const modal = document.getElementById('sold-modal');
        document.getElementById('sold-title').innerText = 'UNSOLD';
        document.getElementById('sold-player-name').innerText = p.name;
        document.getElementById('sold-team-name').innerText = 'PASSED';
        document.getElementById('sold-price').innerText = '—';
        modal.style.display = 'flex';
        setTimeout(() => { modal.style.display = 'none'; document.getElementById('sold-title').innerText = 'SOLD!'; }, 2500);
    });
    socket.on('nextPlayer', (data) => {
        syncWithServer(data);
        const btns = document.querySelectorAll('.bid-btn');
        btns.forEach(b => {
            b.style.opacity = "1";
            b.style.pointerEvents = "auto";
        });
    });

    socket.on('chatMessage', (data) => {
        const chatBox = document.getElementById('chat-messages');
        const div = document.createElement('div');
        div.className = 'chat-msg';
        const isAI = data.user.includes('AI');
        div.innerHTML = `
            <span class="chat-user ${isAI ? 'ai-user' : ''}">${data.user}:</span>
            <span class="chat-text">${data.text}</span>
        `;
        chatBox.appendChild(div);
        chatBox.scrollTop = chatBox.scrollHeight;
    });
    socket.on('auctionPaused', (paused) => {
        isPaused = paused;
        document.getElementById('btn-pause').innerText = isPaused ? "▶ RESUME" : "⏸ PAUSE";
        logActivity(isPaused ? "AUCTION PAUSED BY HOST" : "AUCTION RESUMED BY HOST");
    });
    socket.on('auctionStopped', () => { showResults(); });
}

function updateStrategyDashboard() {
    // Safety check: Find my team from the room roster if not set
    if (!myTeam && myName) {
        const p = roomPlayers.find(pl => pl.name === myName);
        if (p) myTeam = p.team;
    }
    
    if (!myTeam) return;
    const myTeamData = teams.find(t => t.name.toUpperCase() === myTeam.toUpperCase());
    if (!myTeamData) return;

    // Update Power Meters
    let totalBatScore = 0, totalBowlScore = 0;
    myTeamData.squad.forEach(p => {
        const role = p.role ? p.role.toLowerCase() : "";
        if (role.includes('bat') || role.includes('all') || role.includes('keeper')) {
            totalBatScore += 20; // Base contribution
        }
        if (role.includes('bowl') || role.includes('all')) {
            totalBowlScore += 20;
        }
    });

    const batPower = Math.min(100, totalBatScore);
    const bowlPower = Math.min(100, totalBowlScore);

    document.getElementById('bat-power').innerText = `${batPower}%`;
    document.getElementById('bar-bat-power').style.width = `${batPower}%`;
    document.getElementById('bowl-power').innerText = `${bowlPower}%`;
    document.getElementById('bar-bowl-power').style.width = `${bowlPower}%`;

    // Update basic stats
    document.getElementById('strat-budget').innerText = `₹ ${myTeamData.budget}L`;
    document.getElementById('strat-count').innerText = myTeamData.squad.length;

    // Generate AI Advice
    let advice = "Your squad looks balanced. Keep watching for value buys!";
    if (myTeamData.budget < 2000 && myTeamData.squad.length < 5) {
        advice = "⚠️ WARNING: Low budget! You need to buy cheaper players to complete your squad.";
    } else if (counts.bat < 2) {
        advice = "💡 STRATEGY: You need at least 2 top-order batsmen. Focus on the next batting round!";
    } else if (counts.bowl < 2) {
        advice = "💡 STRATEGY: Your bowling is weak. Target a death bowler in the next round.";
    } else if (counts.wk === 0) {
        advice = "💡 STRATEGY: You don't have a Wicketkeeper yet! Don't miss out on the WK round.";
    } else if (myTeamData.squad.length > 7) {
        advice = "✅ SQUAD COMPLETE: You have a strong core. Only bid if a superstar appears!";
    }

    document.getElementById('ai-advice').innerText = advice;
}

function renderTeams() {
    const list = document.getElementById('team-standings');
    const activeTeams = teams.filter(t => roomPlayers.some(p => p.team === t.name));
    list.innerHTML = activeTeams.map(t => {
        const player = roomPlayers.find(p => p.team === t.name);
        return `<div class="team-item"><div class="team-header"><div><span class="team-name-small">${t.name}</span><div style="font-size: 10px; color: var(--primary-gold); opacity: 0.8;">${player.name.toUpperCase()}</div></div><span class="team-budget">₹ ${t.budget}L</span></div><div style="font-size: 10px; margin-top: 5px; opacity: 0.5;">SQUAD: ${t.squad.length} PLAYERS</div></div>`;
    }).join('');
}

function loadPlayer(index) {
    if (index >= players.length) return;
    const p = players[index];
    const roleTitles = { "batsman": "BATSMEN", "bowler": "BOWLERS", "all-rounder": "ALL-ROUNDERS", "wicketkeeper": "WICKETKEEPERS" };
    document.getElementById('auction-round').innerText = `ROUND: ${roleTitles[p.role.toLowerCase()] || p.role.toUpperCase()}`;
    document.getElementById('p-name').innerText = p.name;
    document.getElementById('p-role-badge').innerText = p.role.toUpperCase();
    document.getElementById('p-base').innerText = `BASE: ₹${p.base}L`;
    document.getElementById('stat-mat').innerText = p.stats.mat;
    document.getElementById('stat-runs').innerText = p.stats.runs;
    document.getElementById('stat-avg').innerText = p.stats.avg;
    document.getElementById('stat-sr').innerText = p.stats.sr;
    document.getElementById('stat-wkts').innerText = p.stats.wkts;
    document.getElementById('stat-econ').innerText = p.stats.econ;
    document.getElementById('stat-exp').innerText = `EXP: ${p.stats.exp}`;
}

function placeBid(increment) {
    if (currentBidder === myName) return; 
    if (socket) socket.emit('placeBid', { room: roomID, increment, bidderName: myName, bidderTeam: myTeam });
}

function sendChat() {
    const input = document.getElementById('chat-input');
    const text = input.value.trim();
    if (text && socket) {
        socket.emit('chatMessage', { room: roomID, user: myName, text });
        input.value = '';
    }
}

function toggleStadium() {
    const audio = document.getElementById('sound-stadium');
    const btn = document.getElementById('btn-sound');
    if (audio.paused) {
        audio.play();
        btn.innerHTML = '🔊';
    } else {
        audio.pause();
        btn.innerHTML = '🔈';
    }
}

function playHammerSound() {
    const audio = document.getElementById('sound-hammer');
    audio.currentTime = 0;
    audio.play();
}

function simulateTournament() {
    const winnerDisplay = document.getElementById('winner-display');
    winnerDisplay.innerHTML = '<h3 class="bebas-font" style="color: var(--primary-gold)">SIMULATING SEASON... 🏟️</h3>';
    
    setTimeout(() => {
        const results = teams.map(t => {
            let score = 0;
            t.squad.forEach(p => score += (p.price || 50));
            return { name: t.name, score: score + (Math.random() * 500) };
        });
        results.sort((a, b) => b.score - a.score);
        const champion = results[0];
        winnerDisplay.innerHTML = `
            <div style="animation: textPop 0.5s ease;">
                <h1 class="bebas-font" style="font-size: 60px; color: gold;">🏆 ${champion.name.toUpperCase()}</h1>
                <h2 class="bebas-font">ARE THE TOURNAMENT CHAMPIONS!</h2>
                <div style="margin-top: 20px; text-align: left; background: rgba(0,0,0,0.2); padding: 20px; border-radius: 20px;">
                    <h3 class="bebas-font" style="color: var(--success-green);">FINAL STANDINGS:</h3>
                    ${results.map((r, i) => `<div style="margin: 5px 0;">#${i+1} ${r.name} - Rating: ${Math.round(r.score)}</div>`).join('')}
                </div>
            </div>
        `;
        confetti({ particleCount: 150, spread: 70, origin: { y: 0.6 } });
        document.getElementById('sound-win').play();
    }, 2000);
}

function togglePause() { if (socket) socket.emit('pauseAuction', roomID); }
function announce(text) {
    const msg = new SpeechSynthesisUtterance(text);
    msg.rate = 1.0; 
    msg.pitch = 1.0;
    window.speechSynthesis.speak(msg);
}

function showSoldModal(p, t, pr) {
    const m = document.getElementById('sold-modal');
    const hammer = document.getElementById('sound-hammer');
    if (hammer) { hammer.currentTime = 0; hammer.play(); }

    if (t && t !== "NO BIDS RECEIVED") {
        document.getElementById('sold-title').innerText = "SOLD!";
        document.getElementById('sold-player-name').innerText = p;
        document.getElementById('sold-team-name').innerText = t;
        document.getElementById('sold-price').innerText = `₹ ${pr}L`;
        announce(`${p} sold to ${t} for ${pr} Lakhs`);
    } else {
        document.getElementById('sold-title').innerText = "UNSOLD";
        document.getElementById('sold-player-name').innerText = p;
        document.getElementById('sold-team-name').innerText = "NO BIDS RECEIVED";
        document.getElementById('sold-price').innerText = "";
        announce(`${p} remains Unsold`);
    }
    m.style.display = "flex";
    setTimeout(() => { m.style.display = "none"; }, 3500);
}

function logActivity(text) {
    const log = document.getElementById('activity-log');
    const item = document.createElement('div');
    item.className = "log-item";
    item.innerText = text;
    log.prepend(item);
}

function showResults() {
    document.body.className = 'results-bg';
    document.getElementById('app-container').style.display = 'none';
    document.getElementById('result-screen').style.display = 'flex';
    const ratings = teams.filter(t => t.squad.length > 0).map(t => {
        const score = t.squad.reduce((sum, p) => sum + (p.price * 0.1), 0);
        return { name: t.name, score: score.toFixed(0) };
    }).sort((a, b) => b.score - a.score);
    document.getElementById('winner-display').innerHTML = ratings.map((r, i) => `<div style="padding: 15px; background: rgba(255,255,255,0.05); border-radius: 15px; margin-bottom: 10px; display: flex; align-items: center; justify-content: space-between;"><div style="display: flex; align-items: center; gap: 15px;"><span style="font-size: 24px; font-weight: 800; color: ${i === 0 ? 'var(--primary-gold)' : 'white'}">#${i+1}</span><span style="font-weight: 700;">${r.name}</span></div><span style="font-size: 20px; font-weight: 800; color: var(--success-green);">${r.score} PTS</span></div>`).join('');
}

function showAllSquads() {
    const container = document.getElementById('all-squads-container');
    const activeTeams = teams.filter(t => roomPlayers.some(p => p.team === t.name));
    container.innerHTML = activeTeams.map(t => {
        const player = roomPlayers.find(p => p.team === t.name);
        return `<div class="squad-card"><h3 class="bebas-font">${t.name} <span style="font-size: 12px; opacity: 0.5;">(${player.name})</span></h3><p style="font-size: 10px; opacity: 0.5; margin-bottom: 10px;">PURSE: ₹${t.budget}L</p><div class="squad-items">${t.squad.length ? t.squad.map(p => `<div class="squad-player-item"><span>${p.name}</span><span style="color: var(--success-green);">₹${p.price}L</span></div>`).join('') : '<p style="font-size: 10px; opacity: 0.3;">NO PLAYERS BOUGHT</p>'}</div></div>`;
    }).join('');
    document.getElementById('squads-modal').style.display = 'flex';
}

function closeModal(id) { document.getElementById(id).style.display = 'none'; }

window.onload = () => {
    document.body.className = 'lobby-bg';
    const urlParams = new URLSearchParams(window.location.search);
    const roomParam = urlParams.get('room');
    if (roomParam) { roomID = roomParam; showJoinForm(); document.getElementById('join-room-title').innerText = `JOIN ROOM: ${roomID}`; }
};
