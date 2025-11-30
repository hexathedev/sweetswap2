Telegram Match-3 Web Game - "Sweet Tiles"

Files:
- index.html : main HTML file
- style.css  : styles
- game.js    : JavaScript game logic

How to use:
1. Host these files on any HTTPS-capable static host (GitHub Pages, Netlify, your server).
2. In Telegram, create a Bot using @BotFather and set a Game URL (or use Telegram Web Apps feature) pointing to the hosted index.html.
   - For classic Telegram games, use Bot API methods to setGameScore / etc. For WebApp integration, use the Telegram Web App JS for interactions.
3. Open the URL inside Telegram (via your bot) to launch the game in the in-app browser.
Notes:
- This is a simple, original match-3 implementation (not a clone of any trademarked game's assets).
- The game is intentionally lightweight to make hosting & iteration fast.
- You can customize visuals inside style.css and game.js (TYPES, grid size, scoring).

If you want, I can:
- Add sound effects, improved animations, and particle effects.
- Add persistent high-score integration (with a back-end) or Telegram Bot API integration for leaderboard submissions.
- Convert to a Phaser or PixiJS project for richer visuals.
