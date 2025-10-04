document.addEventListener('DOMContentLoaded', () => {
    const gameBoard = document.querySelector('.memory-game');
    const movesCounter = document.getElementById('moves-counter');
    const timerDisplay = document.getElementById('timer');
    const bestTimeDisplay = document.getElementById('best-time');
    const restartBtn = document.getElementById('restart-btn');
    const winModal = document.getElementById('win-modal');
    const playAgainBtn = document.getElementById('play-again-btn');

    const cardImages = [
        'all in one place.png', 'arab american university.png', 'cash for free.png',
        'easy and safe.png', 'no internet .png', 'pay fast.png',
        'pay with qr.png', 'stay safe.png'
    ];

    let cards = [];
    let hasFlippedCard = false;
    let lockBoard = true;
    let firstCard, secondCard;
    let moves = 0;
    let timerInterval = null;
    let seconds = 0;
    let matchedPairs = 0;

    function shuffle(array) {
        array.sort(() => Math.random() - 0.5);
    }

    function generateCards() {
        gameBoard.innerHTML = '';
        const cardSet = [...cardImages, ...cardImages];
        shuffle(cardSet);

        cardSet.forEach(imageName => {
            const card = document.createElement('div');
            card.classList.add('memory-card');
            card.dataset.name = imageName;
            card.innerHTML = `
                <div class="back-face"><img src="images/THE BACK.png" alt="Card Back"></div>
                <div class="front-face"><img src="images/${imageName}" alt="${imageName}"></div>
            `;
            gameBoard.appendChild(card);
        });
        cards = document.querySelectorAll('.memory-card');
        cards.forEach(card => card.addEventListener('click', flipCard));
    }

    function flipCard() {
        if (lockBoard || this === firstCard || this.classList.contains('matched')) {
            return;
        }

        this.classList.add('flip');

        if (!hasFlippedCard) {
            hasFlippedCard = true;
            firstCard = this;
            return;
        }

        secondCard = this;
        incrementMoves();
        checkForMatch();
    }

    function checkForMatch() {
        const isMatch = firstCard.dataset.name === secondCard.dataset.name;
        isMatch ? disableCards() : unflipCards();
    }

    function disableCards() {
        firstCard.classList.add('matched');
        secondCard.classList.add('matched');

        matchedPairs++;
        if (matchedPairs === cardImages.length) {
            endGame();
        }
        resetBoardState();
    }

    function unflipCards() {
        lockBoard = true;
        setTimeout(() => {
            firstCard.classList.remove('flip');
            secondCard.classList.remove('flip');
            resetBoardState();
        }, 1000);
    }

    function resetBoardState() {
        [hasFlippedCard, lockBoard] = [false, false];
        [firstCard, secondCard] = [null, null];
    }

    function incrementMoves() {
        moves++;
        movesCounter.textContent = moves;
    }

    function startTimer() {
        clearInterval(timerInterval);
        seconds = 0;
        timerDisplay.textContent = `${seconds}s`;
        timerInterval = setInterval(() => {
            seconds++;
            timerDisplay.textContent = `${seconds}s`;
        }, 1000);
    }

    function stopTimer() {
        clearInterval(timerInterval);
    }

    function startGame() {
        winModal.style.display = 'none';
        stopTimer();
        moves = 0;
        matchedPairs = 0;
        movesCounter.textContent = moves;
        timerDisplay.textContent = `0s`;
        resetBoardState();

        generateCards();

        lockBoard = true;
        cards.forEach(card => card.classList.add('flip'));

        setTimeout(() => {
            cards.forEach(card => card.classList.remove('flip'));
            lockBoard = false;
            startTimer();
        }, 2000);
        loadBestTime();
    }

    function initialSetup() {
        winModal.style.display = 'none';
        movesCounter.textContent = '0';
        timerDisplay.textContent = `0s`;
        generateCards();
        loadBestTime();
    }

    function endGame() {
        stopTimer();
        setTimeout(() => {
            document.getElementById('final-moves').textContent = moves;
            document.getElementById('final-time').textContent = seconds;
            winModal.style.display = 'flex';
            saveBestTime();
        }, 500);
    }

    function saveBestTime() {
        const bestTime = localStorage.getItem('palpayBestTime');
        if (!bestTime || seconds < parseInt(bestTime)) {
            localStorage.setItem('palpayBestTime', seconds);
            bestTimeDisplay.textContent = `${seconds}s`;
        }
    }

    function loadBestTime() {
        const bestTime = localStorage.getItem('palpayBestTime');
        bestTimeDisplay.textContent = bestTime ? `${bestTime}s` : '--';
    }

    restartBtn.addEventListener('click', startGame);
    playAgainBtn.addEventListener('click', startGame);

    initialSetup();
});
