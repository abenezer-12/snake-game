// Get canvas and its context
const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');

// Game variables
const gridSize = 20; // Size of each snake segment/food item
let snake = [
    { x: 10 * gridSize, y: 10 * gridSize } // Initial snake position (center)
];
let food = {};
let dx = gridSize; // Initial direction x (moving right)
let dy = 0;        // Initial direction y
let score = 0;
let gameInterval;
let gameSpeed = 150; // Milliseconds per frame (lower is faster)
let changingDirection = false;
let gameStarted = false;

// Get DOM elements for score and start button
const scoreDisplay = document.getElementById('score');
const startButton = document.getElementById('startButton');

// --- Game Functions ---

// Generate random food position
function generateFood() {
    food = {
        x: Math.floor(Math.random() * (canvas.width / gridSize)) * gridSize,
        y: Math.floor(Math.random() * (canvas.height / gridSize)) * gridSize
    };

    // Make sure food doesn't spawn on the snake
    for (let i = 0; i < snake.length; i++) {
        if (food.x === snake[i].x && food.y === snake[i].y) {
            generateFood(); // Regenerate if it spawns on snake
            break;
        }
    }
}

// Draw a single segment (snake or food)
function drawSegment(x, y, color) {
    ctx.fillStyle = color;
    ctx.strokeStyle = '#2c3e50'; // Border color
    ctx.fillRect(x, y, gridSize, gridSize);
    ctx.strokeRect(x, y, gridSize, gridSize);
}

// Draw the entire snake
function drawSnake() {
    snake.forEach((segment, index) => {
        // Head is a different color
        drawSegment(segment.x, segment.y, index === 0 ? '#3498db' : '#2980b9'); // Blue head, darker blue body
    });
}

// Draw the food
function drawFood() {
    drawSegment(food.x, food.y, '#e74c3c'); // Red food
}

// Clear the canvas
function clearCanvas() {
    ctx.fillStyle = '#95a5a6'; // Canvas background
    ctx.strokeStyle = '#7f8c8d'; // Canvas border
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.strokeRect(0, 0, canvas.width, canvas.height);
}

// Move the snake
function moveSnake() {
    // Create new head based on current direction
    const head = { x: snake[0].x + dx, y: snake[0].y + dy };
    snake.unshift(head); // Add new head to the beginning of the snake array

    const didEatFood = head.x === food.x && head.y === food.y;
    if (didEatFood) {
        score += 10;
        scoreDisplay.textContent = score;
        generateFood(); // Generate new food
        // Increase speed slightly after eating
        gameSpeed = Math.max(50, gameSpeed - 5); // Don't go below 50ms
        clearInterval(gameInterval); // Clear old interval
        gameInterval = setInterval(gameLoop, gameSpeed); // Start new faster interval
    } else {
        snake.pop(); // Remove tail if no food eaten
    }
}

// Check for collisions
function didGameEnd() {
    for (let i = 4; i < snake.length; i++) { // Check if snake head collides with its body (start from 4th segment)
        if (snake[i].x === snake[0].x && snake[i].y === snake[0].y) return true;
    }

    // Check if snake hits walls
    const hitLeftWall = snake[0].x < 0;
    const hitRightWall = snake[0].x >= canvas.width;
    const hitTopWall = snake[0].y < 0;
    const hitBottomWall = snake[0].y >= canvas.height;

    return hitLeftWall || hitRightWall || hitTopWall || hitBottomWall;
}

// --- Main Game Loop ---
function gameLoop() {
    if (didGameEnd()) {
        clearInterval(gameInterval);
        alert(`Game Over! Your score: ${score}`);
        resetGame();
        return;
    }

    changingDirection = false; // Allow direction change after movement
    clearCanvas();
    drawFood();
    moveSnake();
    drawSnake();
}

// --- Event Listeners ---

// Handle keyboard input for direction
document.addEventListener('keydown', e => {
    const keyPressed = e.keyCode; // Key codes for arrow keys
    const LEFT_KEY = 37;
    const UP_KEY = 38;
    const RIGHT_KEY = 39;
    const DOWN_KEY = 40;

    // Prevent snake from reversing immediately (e.g., going left then immediately right)
    const goingUp = dy === -gridSize;
    const goingDown = dy === gridSize;
    const goingRight = dx === gridSize;
    const goingLeft = dx === -gridSize;

    if (changingDirection) return; // Ignore multiple key presses per frame
    changingDirection = true;

    if (keyPressed === LEFT_KEY && !goingRight) {
        dx = -gridSize;
        dy = 0;
    }
    if (keyPressed === UP_KEY && !goingDown) {
        dx = 0;
        dy = -gridSize;
    }
    if (keyPressed === RIGHT_KEY && !goingLeft) {
        dx = gridSize;
        dy = 0;
    }
    if (keyPressed === DOWN_KEY && !goingUp) {
        dx = 0;
        dy = gridSize;
    }
});

// Start button functionality
startButton.addEventListener('click', () => {
    if (!gameStarted) {
        startGame();
    }
});

// --- Game State Management ---
function startGame() {
    if (gameStarted) return; // Prevent multiple starts

    gameStarted = true;
    startButton.textContent = "Restart Game";
    score = 0;
    scoreDisplay.textContent = score;
    snake = [
        { x: 10 * gridSize, y: 10 * gridSize }
    ];
    dx = gridSize; // Reset direction to right
    dy = 0;
    gameSpeed = 150; // Reset speed

    generateFood();
    clearInterval(gameInterval); // Clear any existing interval
    gameInterval = setInterval(gameLoop, gameSpeed);
}

function resetGame() {
    gameStarted = false;
    startButton.textContent = "Start Game";
    // Optionally clear canvas or show a "Game Over" message
    clearCanvas();
}

// Initial draw when page loads
clearCanvas();
generateFood(); // Generate food even before start, so it's visible.
drawFood();
drawSnake();