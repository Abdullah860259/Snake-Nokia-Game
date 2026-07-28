const board = document.querySelector('.board')
const startModal = document.querySelector('.start-modal')
const startBtn = document.querySelector('.start')
const scoreValue = document.querySelector('.score').querySelectorAll('span')[1]
const yourScore = document.querySelector('.your-score')
const highScore = document.querySelector('.high-score').querySelectorAll('span')[1]
const timeValue = document.querySelector('.time').querySelectorAll('span')[1]
const feedback = document.querySelector('.feedback')
const highScoreReset = document.querySelector('.high-score-reset');
const speedSetterRange = document.getElementById('speed-setter-range');
const speedSetterDisplay = document.getElementsByClassName('speed-setter-display')[0];


let speed = 700;

// styling of taostify 
const style = {
    padding: '12px 18px',
    borderRadius: '10px',

    fontFamily: '-apple-system, BlinkMacSystemFont, "SF Pro Text", "Segoe UI", sans-serif',
    fontSize: '13px',
    fontWeight: 500,
    letterSpacing: '0.2px',

    color: '#111',
    background: 'rgba(255, 255, 255, 0.85)',

    backdropFilter: 'blur(12px)',
    WebkitBackdropFilter: 'blur(12px)',

    boxShadow: `
    0 8px 20px rgba(0, 0, 0, 0.12),
    inset 0 0 0 0.5px rgba(0, 0, 0, 0.08)
  `,

    transition: 'all 0.25s ease'
};

// Email to which user will be redirected for feedback
const emailAddress = 'abdullah860259@gmail.com';

// Height and Width of each colm and row
const blockheight = 30;
const blockwidht = 30;

const cols = Math.floor(board.clientWidth / blockheight);
const rows = Math.floor(board.clientHeight / blockwidht);

const blocks = [];
let snake = null;

let seconds = null;
let isGameOver = null;
let direction = 'down';
let intervalId = null;
let food = { x: Math.floor(Math.random() * rows), y: Math.floor(Math.random() * cols) }



// Code for creating enough block elments in the board such that they fit perfectly accourding to the screen
for (let row = 0; row < rows; row++) {
    for (let col = 0; col < cols; col++) {
        const block = document.createElement('div');
        block.classList.add('block');
        board.appendChild(block);
        blocks[`${row}-${col}`] = block
    }
}


// main function to move the snake forward which is called every 300 ms when game is started
function render() {
    if (blocks[`${food.x}-${food.y}`].classList.contains('fill')) {
        food = { x: Math.floor(Math.random() * rows), y: Math.floor(Math.random() * cols) }
    } else {
        blocks[`${food.x}-${food.y}`].classList.add('food')
    }

    let head;
    if (direction == 'right') {
        head = { x: snake[0].x, y: snake[0].y + 1 }
    } else if (direction == 'left') {
        head = { x: snake[0].x, y: snake[0].y - 1 }
    } else if (direction == 'up') {
        head = { x: snake[0].x - 1, y: snake[0].y }
    } else if (direction == 'down') {
        head = { x: snake[0].x + 1, y: snake[0].y }
    }

    if (head.x < 0 || head.x >= rows || head.y < 0 || head.y >= cols) {
        console.log('game is going to over due to boundery clash');
        GameOver();
        return;
    }

    if (snake.slice(1).find(item => item.x === head.x && item.y === head.y)) {
        console.log('game is going to over due to head on collision');
        GameOver();
        return;
    }

    if (head.x == food.x && head.y == food.y) {
        blocks[`${food.x}-${food.y}`].classList.remove('food')
        food = { x: Math.floor(Math.random() * rows), y: Math.floor(Math.random() * cols) }
        snake.push(head)
        scoreValue.innerText = Number(scoreValue.innerText) + 1;
    }

    snake.forEach(segment => {
        blocks[`${segment.x}-${segment.y}`].classList.remove('fill')
    })

    snake.unshift(head);
    snake.pop();
}




// Code used to inspect the input of the user to set the direction of the snake
addEventListener('keydown', (event) => {
    if (event.key == 'ArrowUp' && direction != 'down') {
        let timeout = setTimeout(() => {
            direction = 'up'
            clearTimeout(timeout)
        }, 200);
    } else if (event.key == 'ArrowDown' && direction != 'up') {
        let timeout = setTimeout(() => {
            direction = 'down'
            clearTimeout(timeout)
        }, 200);
    } else if (event.key == 'ArrowLeft' && direction != 'right') {
        let timeout = setTimeout(() => {
            direction = 'left'
            clearTimeout(timeout)
        }, 200);
    } else if (event.key == 'ArrowRight' && direction != 'left') {
        let timeout = setTimeout(() => {
            direction = 'right'
            clearTimeout(timeout)
        }, 200);
    }

})

startBtn.addEventListener('click', () => {
    // Extracting high score value from the local storage and putting it on screen
    if (localStorage.getItem('highScore')) {
        highScore.innerText = localStorage.getItem('highScore')
    }

    feedback.style.display = 'flex';

    startingTimer();
    isGameOver = null;
    let head = null;
    scoreValue.innerText = 0;
    snake = [
        { x: 2, y: 2 },
        { x: 2, y: 3 },
        { x: 2, y: 4 }
    ]
    intervalId = setInterval(() => {
        render();
        if (isGameOver !== true) {
            snake.forEach(segment => {
                blocks[`${segment.x}-${segment.y}`].classList.add('fill')
            })
        }
    }, speed);
    startModal.style.display = 'none';
})

// event listener for resetting high score
highScoreReset.addEventListener('click', () => {
    if (localStorage.getItem('highScore')) {
        localStorage.removeItem('highScore');
        highScore.innerText = 0;
        Toastify({
            text: "High Score has been resetted.",
            duration: 3000,
            gravity: "top", // `top` or `bottom`
            position: "center",        // `left`, `center` or `right
            style: style,
        }).showToast();
    }
})

speedSetterRange.addEventListener('change', () => {
    speedSetterDisplay.innerText = speedSetterRange.value;
    speed = 1000 - (speedSetterRange.value * 100);
    speed = speed < 100 ? 100 : speed;
    speed = speed > 1000 ? 1000 : speed;
    speedSetterRange.blur();
    RestartGame();
})

function RestartGame() {
    stoppingTimer();
    resettingTimer();
    isGameOver = true;
    direction = 'down';
    clearInterval(intervalId);
    snake.forEach(segment => {
        blocks[`${segment.x}-${segment.y}`].classList.remove('fill')
    })
    if (localStorage.getItem('highScore')) {
        if (Number(localStorage.getItem('highScore')) < Number(scoreValue.innerText)) {
            localStorage.setItem('highScore', scoreValue.innerText)
            console.log('toastify is showing');
            Toastify({
                text: "You Made high score ",
                duration: 3000,
                gravity: "top", // `top` or `bottom`
                position: "center", // `left`, `center` or `right`
                style: style,
            }).showToast();
        }
    } else {
        localStorage.setItem('highScore', Number(scoreValue.innerText))
    }
    blocks[`${food.x}-${food.y}`].classList.remove('food')
    startBtn.click();
}

function GameOver() {
    Toastify({
        text: "Game Over! ",
        duration: 2000,
        gravity: "top", // `top` or `bottom`
        position: "center", // `left`, `center` or `right`
        style: style,
    }).showToast();
    stoppingTimer();
    resettingTimer();
    isGameOver = true;
    direction = 'down';
    startModal.style.display = 'flex';
    startBtn.innerText = 'Restart';
    clearInterval(intervalId);
    yourScore.style.display = 'flex';
    yourScore.innerText = `Your Score is ${scoreValue.innerText}`
    snake.forEach(segment => {
        blocks[`${segment.x}-${segment.y}`].classList.remove('fill')
    })
    if (localStorage.getItem('highScore')) {
        if (Number(localStorage.getItem('highScore')) < Number(scoreValue.innerText)) {
            localStorage.setItem('highScore', scoreValue.innerText)
            console.log('toastify is showing');
            Toastify({
                text: "You Made high score ",
                duration: 3000,
                gravity: "top", // `top` or `bottom`
                position: "center", // `left`, `center` or `right`
                style: style,
            }).showToast();
        }
    } else {
        localStorage.setItem('highScore', Number(scoreValue.innerText))
    }
}

// Below All the logic is about timer

let timerInterval = null;
// function to start the timer
function startingTimer() {
    timerInterval = setInterval(() => {
        seconds++;
        let minutes = Math.floor(seconds / 60)
        let secondsToDisplay = Math.floor(seconds % 60)
        timeValue.innerText = `${minutes} : ${secondsToDisplay}`
    }, 1000);
}

// function to stop the timer
function stoppingTimer() {
    clearInterval(timerInterval)
}

// function to reset the timer
function resettingTimer() {
    seconds = 0;
}

// Adding feedback logic
feedback.addEventListener('click', sendToEmailPage)

function sendToEmailPage() {
    Toastify({
        text: "You will be redirected soon",
        duration: 3000,
        gravity: "top", // `top` or `bottom`
        position: "center",        // `left`, `center` or `right
        style: style,
    }).showToast();
    const link = document.createElement('a');
    link.href = `mailto:${emailAddress}?subject=Inquiry&body=Hello there!`
    // logic to open the email in the new tab
    link.rel = 'noopener noreferrer';
    link.target = '_blank';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
}