# Prestige Blackjack

A light roguelike take on blackjack, built with plain HTML, CSS, and JavaScript. Climb a ladder of higher-stakes tables, chase your all-time high score, and try not to gamble your way to zero. All progress is saved locally in your browser, so you can close the tab and pick up where you left off.

## Gameplay

You start with €200 at the **Base Table**. Place a bet, play out the hand against the dealer, and your balance carries over from round to round. The roguelike twist is progression: hit a balance goal and you can prestige up to a higher-stakes table with bigger minimum bets and bigger goals. Lose everything and the run ends.

### Tables

| Tier | Name | Min Bet | Quick Bets | Goal to Unlock Next |
|------|------|---------|------------|---------------------|
| 0 | Base Table | €10 | 10 / 25 / 50 | €1,000 |
| 1 | High Stakes Room | €100 | 100 / 250 / 500 | €10,000 |
| 2 | VIP Lounge | €1,000 | 1,000 / 2,500 / 5,000 | €25,000 |
| 3 | The Big Boi Table | €5,000 | 5,000 / 10,000 / 25,000 | — (final table) |

When your balance climbs past a table's goal, a pulsing **prestige button** appears so you can move up.

### Rules and actions

Standard blackjack rules apply. Aces count as 11 or 1 (whichever keeps you under 21), face cards are 10, and the dealer hits until reaching 17. A natural blackjack pays 3:2.

Each round you can:

- **Hit** — draw another card.
- **Stand** — end your turn and let the dealer play.
- **Double Down** — double your bet, take exactly one more card, then stand.
- **Split** — if your two cards have equal value, split them into two separate hands (each with its own matching bet) and play them out one at a time.

### Going broke

If your balance drops below the table's minimum bet but is still above zero, you get two desperation options: **Go All In** with whatever you have left, or **Walk Away** and end the run gracefully. Hit exactly zero and the run is over.

## Features

- Persistent balance, prestige level, and high score via `localStorage`.
- Animated card dealing, balance change pop-ups, and result banners.
- Split hands and double down support.
- A high-score panel tracking the most money you've ever held, plus a "Go into therapy" button that wipes everything for a true fresh start.
- A hidden developer / "god mode" panel for adjusting your balance during testing.

## Running it

No build step or dependencies. Just open `roguelikeBlackjack.html` in any modern browser.

To serve it locally instead (handy for development):

```bash
# Python 3
python3 -m http.server 8000
# then visit http://localhost:8000/roguelikeBlackjack.html
```

## Project structure

```
roguelike-blackjack/
├── roguelikeBlackjack.html   # Markup and page structure
├── styles.css                # All styling and animations
├── game.js                   # Game logic, state, and rendering
├── LICENSE
└── README.md
```

The code was originally a single HTML file and has been split into separate markup, style, and script files for readability and maintainability.

## License

Released under the [MIT License](LICENSE).
