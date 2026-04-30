# Cricket Auction App

A real-time multiplayer cricket auction application built with Node.js, Express, and Socket.io. This project combines a live auction interface with team management, bidding logic, and custom player data to simulate a realistic auction experience.

## 🚀 Features

- Live auction rooms with real-time updates
- Multiple auction categories: IPL, INTL T20, TEST, LEGENDS, MEGA
- Host controls for starting, pausing, and stopping auctions
- Player bidding with countdown timer and buyout logic
- Team budget tracking and squad assignment
- In-app chat and live commentary simulation
- Static web UI served through Express

## 💻 Tech stack

- Node.js
- Express
- Socket.io
- Vanilla HTML/CSS/JavaScript
- JSON-based player data

## 📁 Project structure

- `server.js` — Express server and Socket.io backend
- `index.html` — main auction UI
- `index.css` — styling for the auction interface
- `players.json` — auction player data source
- `src/`, `include/`, `data/` — additional project files and C source code included in the repo

## ⚡ Run locally

1. Install dependencies:

```bash
npm install
```

2. Start the application:

```bash
npm start
```

3. Open your browser:

```text
http://localhost:3000
```

## 🧩 How to use

1. Create a new room from the lobby.
2. Choose your auction category.
3. Join the lobby as a player.
4. Use host controls to start the auction.
5. Bid on players, manage budget, and build your squad.

## 📌 Notes

- The app uses `players.json` to load auction player information.
- The web interface is served from the project root using Express.

## 🔍 Previewing the app

This project runs on a Node.js server, so it is not directly previewable through GitHub Pages. To view it locally:

1. Run `npm install`
2. Run `npm start`
3. Open `http://localhost:3000`

## 🤝 Contribution

If you want to improve the auction logic, player data, or UI, feel free to fork the repository and submit a pull request.
