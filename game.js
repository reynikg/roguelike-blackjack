// ===========================================================================
// Prestige Blackjack - game logic
// A light roguelike take on blackjack: climb prestige tables, chase a high
// score, and try not to go bankrupt. Progress persists via localStorage.
// ===========================================================================

// --- Persistent state -------------------------------------------------------
let balance = localStorage.getItem('blackjackBalance') ? parseInt(localStorage.getItem('blackjackBalance')) : 200;
let prestigeLevel = localStorage.getItem('blackjackPrestige') ? parseInt(localStorage.getItem('blackjackPrestige')) : 0;
let highScore = localStorage.getItem('blackjackHighScore') ? parseInt(localStorage.getItem('blackjackHighScore')) : 200;

// --- Round state ------------------------------------------------------------
let startingBalance = balance;
let deck = [];
let playerHands = []; // Array of hand arrays for splitting
let handBets = [];    // Array of bets corresponding to each hand
let activeHandIndex = 0;
let dealerHand = [];
let gameOver = true;

const suits = ["Hearts", "Diamonds", "Clubs", "Spades"];
const values = ["2", "3", "4", "5", "6", "7", "8", "9", "10", "J", "Q", "K", "A"];

const prestigeConfig = [
    { level: 0, minBet: 10, bets: [10, 25, 50], goal: 1000, name: "Base Table" },
    { level: 1, minBet: 100, bets: [100, 250, 500], goal: 10000, name: "High Stakes Room" },
    { level: 2, minBet: 1000, bets: [1000, 2500, 5000], goal: 25000, name: "VIP Lounge" },
    { level: 3, minBet: 5000, bets: [5000, 10000, 25000], goal: Infinity, name: "The Big Boi Table" }
];

// --- Table setup ------------------------------------------------------------
function initTable() {
    const tier = prestigeConfig[prestigeLevel];
    document.getElementById('table-name').innerText = tier.name;

    const btnContainer = document.getElementById('fixed-bets');
    btnContainer.innerHTML = '';
    tier.bets.forEach(amount => {
        const btn = document.createElement('button');
        btn.innerText = `€${amount}`;
        btn.onclick = () => placeBet(amount);
        btnContainer.appendChild(btn);
    });

    const customInput = document.getElementById('custom-bet-input');
    customInput.placeholder = `Custom (Min €${tier.minBet})`;

    checkPrestigeAvailability();
}

function checkPrestigeAvailability() {
    const tier = prestigeConfig[prestigeLevel];
    const btn = document.getElementById('prestige-btn');
    if (prestigeLevel < 3 && balance >= tier.goal && gameOver) {
        btn.style.display = 'block';
        btn.innerText = `Unlock ${prestigeConfig[prestigeLevel + 1].name}!`;
    } else {
        btn.style.display = 'none';
    }
}

function upgradeTable() {
    if (prestigeLevel < 3) {
        prestigeLevel++;
        localStorage.setItem('blackjackPrestige', prestigeLevel);
        initTable();
        showMessage("Table upgraded. Good luck.", "default");
        updateUI();
    }
}

// --- Deck & scoring ---------------------------------------------------------
function buildDeck() {
    deck = [];
    for (let suit of suits) {
        for (let value of values) {
            deck.push({ value: value, suit: suit });
        }
    }
    for (let i = deck.length - 1; i > 0; i--) {
        let j = Math.floor(Math.random() * (i + 1));
        [deck[i], deck[j]] = [deck[j], deck[i]];
    }
}

function getCardValue(card) {
    if (["J", "Q", "K"].includes(card.value)) return 10;
    if (card.value === "A") return 11;
    return parseInt(card.value);
}

function calculateScore(hand) {
    let score = 0; let aces = 0;
    for (let card of hand) {
        score += getCardValue(card);
        if (card.value === "A") aces += 1;
    }
    while (score > 21 && aces > 0) { score -= 10; aces -= 1; }
    return score;
}

// --- Betting ----------------------------------------------------------------
function placeCustomBet() {
    let inputVal = document.getElementById('custom-bet-input').value.trim();
    if (inputVal.toLowerCase() === "robert") {
        document.getElementById('god-mode-panel').style.display = 'flex';
        document.getElementById('custom-bet-input').value = '';
        showMessage("God Mode Unlocked.", "default");
        return;
    }

    let amount = parseInt(inputVal);
    let tier = prestigeConfig[prestigeLevel];

    if (isNaN(amount) || amount < tier.minBet) {
        showMessage(`Minimum bet for this table is €${tier.minBet}.`, "default");
        return;
    }
    if (amount > balance) {
        showMessage("Insufficient balance.", "default");
        return;
    }
    placeBet(amount);
    document.getElementById('custom-bet-input').value = '';
}

function placeBet(amount) {
    if (balance < amount) {
        showMessage("Insufficient balance.", "default");
        return;
    }
    startingBalance = balance;
    balance -= amount;

    document.getElementById('prestige-btn').style.display = 'none';
    startGame(amount);
}

function goAllIn() { placeBet(balance); }
function walkAway() { showEndScreen("You get to have a life after all.", "Start Fresh", false); }

// --- Dev tools / God mode ---------------------------------------------------
function debugModifyBalance(amount) {
    balance += amount;
    if (balance < 0) balance = 0;
    gameOver = true;
    localStorage.setItem('blackjackBalance', balance);
    const diffEl = document.getElementById('balance-diff');
    diffEl.className = 'balance-diff';
    initTable();
    updateUI();
    showMessage(`Debug: Balance modified by €${amount}.`, "default");
}

function closeGodMode() { document.getElementById('god-mode-panel').style.display = 'none'; }

function goIntoTherapy() {
    if (confirm("Therapy will erase all your progress and completely wipe your high score. Are you sure?")) {
        showEndScreen("You go into therapy. You forgot you were a gambling goblin.", "Re-enter Society (Restart)", true);
    }
}

// --- Game flow --------------------------------------------------------------
function startGame(initialBet) {
    buildDeck();
    playerHands = [[deck.pop(), deck.pop()]];
    handBets = [initialBet];
    activeHandIndex = 0;
    dealerHand = [deck.pop(), deck.pop()];
    gameOver = false;

    document.getElementById('betting-controls').style.display = 'none';
    document.getElementById('action-controls').style.display = 'block';

    const diffEl = document.getElementById('balance-diff');
    diffEl.className = 'balance-diff';

    showMessage("Hit, Stand, Double, or Split?", "default");

    // Instant Blackjack Check on initial hand
    if (calculateScore(playerHands[0]) === 21) {
        balance += handBets[0] + (handBets[0] * 1.5);
        endGame("Blackjack!", "win");
    } else {
        updateUI();
    }
}

function hit() {
    if (gameOver) return;
    let hand = playerHands[activeHandIndex];
    hand.push(deck.pop());
    let score = calculateScore(hand);

    if (score >= 21) {
        advanceHand();
    } else {
        updateUI();
    }
}

function doubleDown() {
    if (gameOver) return;
    let bet = handBets[activeHandIndex];
    if (balance < bet) return;

    balance -= bet;
    handBets[activeHandIndex] *= 2;

    let hand = playerHands[activeHandIndex];
    hand.push(deck.pop());
    advanceHand();
}

function splitHand() {
    if (gameOver) return;
    let hand = playerHands[activeHandIndex];
    let bet = handBets[activeHandIndex];

    if (balance < bet) return;

    balance -= bet;
    let splitCard = hand.pop(); // Remove 2nd card

    // Create second hand and duplicate the bet
    playerHands.push([splitCard, deck.pop()]);
    handBets.push(bet);

    // Deal replacement card for the first hand
    hand.push(deck.pop());

    updateUI();
}

function stand() {
    if (gameOver) return;
    advanceHand();
}

function advanceHand() {
    activeHandIndex++;
    if (activeHandIndex >= playerHands.length) {
        evaluateGame();
    } else {
        updateUI();
    }
}

function evaluateGame() {
    let allBusted = playerHands.every(hand => calculateScore(hand) > 21);
    let dealerScore = calculateScore(dealerHand);

    if (!allBusted) {
        while (dealerScore < 17) {
            dealerHand.push(deck.pop());
            dealerScore = calculateScore(dealerHand);
        }
    }

    let totalPayout = 0;
    let results = [];

    playerHands.forEach((hand, i) => {
        let score = calculateScore(hand);
        let bet = handBets[i];
        let msg = "";

        if (score > 21) {
            msg = "Bust";
        } else if (dealerScore > 21 || score > dealerScore) {
            msg = "Win";
            totalPayout += bet * 2;
        } else if (score < dealerScore) {
            msg = "Lose";
        } else {
            msg = "Push";
            totalPayout += bet;
        }

        if (playerHands.length > 1) {
            results.push(`Hand ${i+1}: ${msg}`);
        } else {
            results.push(msg === "Bust" ? "Bust." : msg === "Win" ? (dealerScore > 21 ? "Dealer busts. You win." : "You win.") : msg === "Lose" ? "Dealer wins." : "Push. Bet returned.");
        }
    });

    balance += totalPayout;

    let finalMsg = results.join(" | ");
    let totalBet = handBets.reduce((a,b) => a + b, 0);

    let rType = "default";
    if (totalPayout > totalBet) rType = "win";
    else if (totalPayout === totalBet) rType = "push";
    else rType = "lose";

    endGame(finalMsg, rType);
}

function endGame(msg, resultType) {
    gameOver = true;
    showMessage(msg, resultType);
    document.getElementById('betting-controls').style.display = 'block';
    document.getElementById('action-controls').style.display = 'none';

    updateUI();
    triggerBalanceAnimation();
    checkBankrupt();
}

function checkBankrupt() {
    if (balance <= 0 && gameOver) {
        setTimeout(() => {
            showEndScreen("You have issues buddy...", "Seek Help (Restart)", false);
        }, 1500);
    }
}

// --- End screen & reset -----------------------------------------------------
function showEndScreen(text, btnText, isHardReset) {
    document.getElementById('end-screen-text').innerText = text;
    const btn = document.getElementById('end-screen-btn');
    btn.innerText = btnText;
    btn.classList.remove('visible');
    btn.onclick = () => resetBankroll(true, isHardReset);
    document.getElementById('end-screen').classList.add('active');

    setTimeout(() => { btn.classList.add('visible'); }, 3000);
}

function resetBankroll(fromEndScreen = false, isHardReset = false) {
    const confirmMsg = fromEndScreen ? "Start a new game?" : "Are you sure you want to reset your bankroll and table level?";

    if(fromEndScreen || confirm(confirmMsg)) {
        balance = 200;
        prestigeLevel = 0;

        if (isHardReset) {
            highScore = 200;
            localStorage.setItem('blackjackHighScore', highScore);
        }

        localStorage.setItem('blackjackBalance', balance);
        localStorage.setItem('blackjackPrestige', prestigeLevel);

        document.getElementById('end-screen').classList.remove('active');
        document.getElementById('end-screen-btn').classList.remove('visible');

        const diffEl = document.getElementById('balance-diff');
        diffEl.className = 'balance-diff';
        showMessage(isHardReset ? "A completely blank slate." : "A fresh start.", "default");

        initTable();
        updateUI();
    }
}

// --- Rendering --------------------------------------------------------------
function triggerBalanceAnimation() {
    const diff = balance - startingBalance;
    const diffEl = document.getElementById('balance-diff');

    diffEl.className = 'balance-diff';
    void diffEl.offsetWidth;

    if (diff > 0) {
        diffEl.innerText = `+€${diff}`; diffEl.classList.add('diff-up');
    } else if (diff < 0) {
        diffEl.innerText = `-€${Math.abs(diff)}`; diffEl.classList.add('diff-down');
    } else {
        diffEl.innerText = `€0`; diffEl.classList.add('diff-neutral');
    }
}

function updateUI() {
    localStorage.setItem('blackjackBalance', balance);

    if (balance > highScore) {
        highScore = balance;
        localStorage.setItem('blackjackHighScore', highScore);
    }
    document.getElementById('high-score-val').innerText = highScore;
    document.getElementById('balance').innerText = balance;

    // Total bet visually updates summing all split hands
    let currentTotalBet = handBets.length ? handBets.reduce((a,b) => a + b, 0) : 0;
    document.getElementById('bet-amount').innerText = gameOver ? "0" : currentTotalBet;

    // Render Player Hands
    const playerContainer = document.getElementById('player-hand-wrapper');
    playerContainer.innerHTML = '';
    playerHands.forEach((hand, index) => {
        let wrapper = document.createElement('div');
        wrapper.className = 'hand-wrapper' + (index === activeHandIndex && !gameOver ? ' active' : '');

        let scoreDiv = document.createElement('div');
        scoreDiv.className = 'hand-score-label';
        scoreDiv.innerText = `Score: ${calculateScore(hand)}` + (playerHands.length > 1 ? ` (Bet: €${handBets[index]})` : '');
        wrapper.appendChild(scoreDiv);

        let handDiv = document.createElement('div');
        handDiv.className = 'hand';
        hand.forEach(card => handDiv.appendChild(createCardElement(card)));
        wrapper.appendChild(handDiv);

        playerContainer.appendChild(wrapper);
    });

    // Render Dealer Hand
    const dealerContainer = document.getElementById('dealer-hand');
    dealerContainer.innerHTML = '';
    dealerHand.forEach((card, index) => {
        if (!gameOver && index === 1) {
            let hiddenCard = document.createElement('div');
            hiddenCard.className = 'card';
            dealerContainer.appendChild(hiddenCard);
        } else {
            dealerContainer.appendChild(createCardElement(card));
        }
    });

    if (gameOver) {
        document.getElementById('dealer-score').innerText = calculateScore(dealerHand);
        checkPrestigeAvailability();

        let tier = prestigeConfig[prestigeLevel];
        if (balance > 0 && balance < tier.minBet) {
            document.getElementById('fixed-bets').style.display = 'none';
            document.getElementById('custom-bet-wrapper').style.display = 'none';
            document.getElementById('desperation-controls').style.display = 'block';
            showMessage(`You need at least €${tier.minBet} to play here.`, "default");
        } else {
            document.getElementById('fixed-bets').style.display = 'block';
            document.getElementById('custom-bet-wrapper').style.display = 'flex';
            document.getElementById('desperation-controls').style.display = 'none';
        }
    } else {
        let visibleScore = getCardValue(dealerHand[0]);
        if (dealerHand[0].value === "A") visibleScore = 11;
        document.getElementById('dealer-score').innerText = visibleScore;

        // Toggle Button States
        let hand = playerHands[activeHandIndex];
        let bet = handBets[activeHandIndex];

        let canDouble = hand.length === 2 && balance >= bet;
        let canSplit = hand.length === 2 && playerHands.length === 1 && balance >= bet && getCardValue(hand[0]) === getCardValue(hand[1]);

        document.getElementById('btn-double').disabled = !canDouble;
        document.getElementById('btn-split').disabled = !canSplit;
    }
}

function createCardElement(card) {
    const div = document.createElement('div');
    div.className = 'card';
    if (card.suit === "Hearts" || card.suit === "Diamonds") {
        div.classList.add('red');
    }
    div.innerText = `${card.value}${getSuitSymbol(card.suit)}`;
    return div;
}

function getSuitSymbol(suit) {
    switch(suit) {
        case "Hearts": return "♥"; case "Diamonds": return "♦";
        case "Clubs": return "♣"; case "Spades": return "♠";
    }
}

function showMessage(msg, type) {
    const msgEl = document.getElementById('message');
    msgEl.innerText = msg;
    msgEl.className = '';
    if (type !== "default") msgEl.classList.add('result-message', type);
}

// --- Boot -------------------------------------------------------------------
initTable();
updateUI();
