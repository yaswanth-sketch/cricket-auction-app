const fs = require('fs');

// Master mapping for 100% accuracy of major players
const realPlayerData = {
    "Virat Kohli": { role: "Batsman", country: "IND", base: 200 },
    "MS Dhoni": { role: "Wicketkeeper", country: "IND", base: 200 },
    "Rohit Sharma": { role: "Batsman", country: "IND", base: 200 },
    "Rishabh Pant": { role: "Wicketkeeper", country: "IND", base: 200 },
    "Jasprit Bumrah": { role: "Bowler", country: "IND", base: 200 },
    "Hardik Pandya": { role: "All-Rounder", country: "IND", base: 200 },
    "KL Rahul": { role: "Batsman", country: "IND", base: 150 },
    "Devdutt Padikkal": { role: "Batsman", country: "IND", base: 100 },
    "Shubman Gill": { role: "Batsman", country: "IND", base: 150 },
    "Ravindra Jadeja": { role: "All-Rounder", country: "IND", base: 150 },
    "Rashid Khan": { role: "Bowler", country: "AFG", base: 150 },
    "Jos Buttler": { role: "Wicketkeeper", country: "ENG", base: 150 },
    "David Warner": { role: "Batsman", country: "AUS", base: 150 },
    "Quinton de Kock": { role: "Wicketkeeper", country: "SA", base: 100 },
    "Babar Azam": { role: "Batsman", country: "PAK", base: 150 },
    "Shaheen Afridi": { role: "Bowler", country: "PAK", base: 150 },
    "Pat Cummins": { role: "Bowler", country: "AUS", base: 150 },
    "Mitchell Starc": { role: "Bowler", country: "AUS", base: 150 },
    "Kane Williamson": { role: "Batsman", country: "NZ", base: 150 },
    "Trent Boult": { role: "Bowler", country: "NZ", base: 150 },
    "Shakib Al Hasan": { role: "All-Rounder", country: "BAN", base: 100 },
    "Ishan Kishan": { role: "Wicketkeeper", country: "IND", base: 150 },
    "Sanju Samson": { role: "Wicketkeeper", country: "IND", base: 150 },
    "Shreyas Iyer": { role: "Batsman", country: "IND", base: 100 },
    "Yuzvendra Chahal": { role: "Bowler", country: "IND", base: 100 },
    "Mohammed Shami": { role: "Bowler", country: "IND", base: 100 },
    "Bhuvneshwar Kumar": { role: "Bowler", country: "IND", base: 100 },
    "Rinku Singh": { role: "Batsman", country: "IND", base: 50 },
    "Yashasvi Jaiswal": { role: "Batsman", country: "IND", base: 100 }
};

const countries = ["IND", "AUS", "ENG", "SA", "PAK", "NZ", "WI", "SL", "AFG", "BAN"];

function cleanup() {
    const rawData = JSON.parse(fs.readFileSync('players.json', 'utf8'));
    const cleanData = {};

    for (const category in rawData) {
        const uniquePlayers = [];
        const seenNames = new Set();

        rawData[category].forEach(p => {
            // Remove suffixes like "(28)" or extra ID strings
            let cleanName = p.name.split(' (')[0].split(' ')[0] + (p.name.split(' ').length > 1 ? ' ' + p.name.split(' ')[1] : '');
            // Special handling for two-part names like "Virat Kohli"
            const parts = p.name.split(' ');
            if (parts.length >= 2 && !parts[1].includes('(')) {
                cleanName = parts[0] + ' ' + parts[1];
            } else {
                cleanName = parts[0];
            }

            if (!seenNames.has(cleanName)) {
                seenNames.add(cleanName);
                
                // Apply corrections
                if (realPlayerData[cleanName]) {
                    p.name = cleanName;
                    p.role = realPlayerData[cleanName].role;
                    p.country = realPlayerData[cleanName].country;
                    p.base = realPlayerData[cleanName].base;
                    // Ensure stats role consistency
                    if (p.role === "Batsman" || p.role === "Wicketkeeper") {
                        p.stats.wkts = 0;
                        p.stats.econ = "0.0";
                    }
                } else {
                    p.name = cleanName;
                    // Fix some random assignments
                    if (cleanName === "Devdutt Padikkal") { p.country = "IND"; p.role = "Batsman"; }
                }

                uniquePlayers.push(p);
            }
        });

        // Re-sort to ensure Bowlers -> Batsmen -> All-Rounders -> Wicketkeepers
        const roleOrder = { "Bowler": 1, "Batsman": 2, "All-Rounder": 3, "Wicketkeeper": 4 };
        uniquePlayers.sort((a, b) => (roleOrder[a.role] || 99) - (roleOrder[b.role] || 99));
        
        cleanData[category] = uniquePlayers;
    }

    fs.writeFileSync('players.json', JSON.stringify(cleanData, null, 2));
    console.log("Database Cleaned! Duplicates removed and countries corrected.");
}

cleanup();
