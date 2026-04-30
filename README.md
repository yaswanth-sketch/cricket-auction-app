# Cricket Auction App

A real-time multiplayer cricket auction application built with **C datastructures backend** and **Node.js + Socket.io web frontend**. This project combines core datastructure implementations (hash tables, linked lists) with a live auction interface for team management and player bidding.

## 🚀 Features

- Live auction rooms with real-time updates
- Multiple auction categories: IPL, INTL T20, TEST, LEGENDS, MEGA
- Host controls for starting, pausing, and stopping auctions
- Player bidding with countdown timer and buyout logic
- Team budget tracking and squad assignment
- In-app chat and live commentary simulation
- C-based backend with optimized datastructures

## 💻 Tech stack

**Backend (Data Structures):**
- C language
- Hash tables (`hash_table.c`)
- Linked lists (`linked_list.c`)
- Custom data structures (`data_structures.h`)
- Auction logic and player management

**Frontend (Web):**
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
- `src/` — C source files (auction.c, player.c, team.c, hash_table.c, linked_list.c, etc.)
- `include/` — C header files with datastructure definitions
- `data/` — player data files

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
- The C backend provides optimized datastructure handling for player and team management.

## 🔍 Previewing the app

This project runs on a Node.js server, so it is not directly previewable through GitHub Pages. To view it locally:

1. Run `npm install`
2. Run `npm start`
3. Open `http://localhost:3000`

## 🤝 Contribution

If you want to improve the auction logic, datastructure implementation, or UI, feel free to fork the repository and submit a pull request.
