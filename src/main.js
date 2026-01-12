import Phaser from 'phaser';
import GameScene from './game/Scene.js';

// Get viewport dimensions for full screen
function getGameSize() {
    return {
        width: window.innerWidth,
        height: window.innerHeight
    };
}

// Game configuration - NO PHYSICS ENGINE, FULL SCREEN & RESPONSIVE
const size = getGameSize();
const config = {
    type: Phaser.AUTO,
    width: size.width,
    height: size.height,
    parent: 'game-container',
    backgroundColor: 'transparent',
    transparent: true,
    // No physics engine - manual physics only
    scene: GameScene,
    scale: {
        mode: Phaser.Scale.RESIZE,
        autoCenter: Phaser.Scale.CENTER_BOTH,
        width: '100%',
        height: '100%',
        min: {
            width: 320,
            height: 240
        },
        max: {
            width: window.innerWidth,
            height: window.innerHeight
        }
    }
};

// Initialize game
let game;

// UI elements
const startScreen = document.getElementById('start-screen');
const levelSelection = document.getElementById('level-selection');
const gameHud = document.getElementById('game-hud');
const gameOver = document.getElementById('game-over');
const startBtn = document.getElementById('start-btn');
const backBtn = document.getElementById('back-btn');
const restartBtn = document.getElementById('restart-btn');
const backToLevelsBtn = document.getElementById('back-to-levels-btn');
const hamburgerBtn = document.getElementById('hamburger-btn');
const hamburgerMenu = document.getElementById('hamburger-menu');
const pauseResumeBtn = document.getElementById('pause-resume-btn');
const exitBtn = document.getElementById('exit-btn');
const scoreDisplay = document.getElementById('score');
const finalScoreDisplay = document.getElementById('final-score');
const levelBoxes = document.querySelectorAll('.level-box');

// Game state
let isPaused = false;

// Show level selection screen
function showLevelSelection() {
    startScreen.classList.add('hidden');
    levelSelection.classList.remove('hidden');
    gameHud.classList.add('hidden');
    gameOver.classList.add('hidden');
}

// Go back to start screen
function goBackToStart() {
    levelSelection.classList.add('hidden');
    startScreen.classList.remove('hidden');
    gameHud.classList.add('hidden');
    gameOver.classList.add('hidden');
}

// Start specific level
function startLevel(levelNumber) {
    levelSelection.classList.add('hidden');
    startScreen.classList.add('hidden');
    gameHud.classList.remove('hidden');
    gameOver.classList.add('hidden');
    
    // Reset pause state
    isPaused = false;
    pauseResumeBtn.textContent = 'Pause';
    pauseResumeBtn.classList.remove('text-yellow-300');
    pauseResumeBtn.classList.add('text-cyan-300');
    pauseResumeBtn.style.textShadow = '0 0 10px rgba(0, 255, 255, 0.8)';
    hamburgerMenu.classList.add('hidden');
    
    // Store current level
    window.currentLevel = levelNumber;
    
    if (!game) {
        game = new Phaser.Game(config);
    } else {
        // Resize game to current window size
        game.scale.resize(window.innerWidth, window.innerHeight);
        game.scene.start('GameScene');
    }
}

// Start game function (legacy - now shows level selection)
function startGame() {
    showLevelSelection();
}

// Restart game function - completely reset
function restartGame() {
    // Hide game over screen
    gameOver.classList.add('hidden');
    gameHud.classList.remove('hidden');
    
    // Reset pause state
    isPaused = false;
    
    if (game) {
        // Destroy and recreate game for complete reset
        game.destroy(true);
        game = null;
    }
    
    // Restart current level
    const currentLevel = window.currentLevel || 1;
    startLevel(currentLevel);
}

// Handle window resize for responsive
window.addEventListener('resize', () => {
    if (game) {
        game.scale.resize(window.innerWidth, window.innerHeight);
    }
});

// Toggle hamburger menu
function toggleHamburgerMenu() {
    hamburgerMenu.classList.toggle('hidden');
}

// Pause/Resume game function
function togglePause() {
    if (!game || !game.scene.scenes.length) return;
    
    isPaused = !isPaused;
    
    if (isPaused) {
        // Pause the game
        game.scene.pause('GameScene');
        pauseResumeBtn.textContent = 'Resume';
        pauseResumeBtn.classList.remove('text-cyan-300');
        pauseResumeBtn.classList.add('text-yellow-300');
        pauseResumeBtn.style.textShadow = '0 0 10px rgba(255, 255, 0, 0.8)';
    } else {
        // Resume the game
        game.scene.resume('GameScene');
        pauseResumeBtn.textContent = 'Pause';
        pauseResumeBtn.classList.remove('text-yellow-300');
        pauseResumeBtn.classList.add('text-cyan-300');
        pauseResumeBtn.style.textShadow = '0 0 10px rgba(0, 255, 255, 0.8)';
    }
    
    // Close menu after action
    hamburgerMenu.classList.add('hidden');
}

// Exit to level selection
function exitToLevelSelection() {
    // Pause game if running
    if (game && !game.scene.isPaused('GameScene')) {
        game.scene.pause('GameScene');
    }
    
    // Reset pause state
    isPaused = false;
    pauseResumeBtn.textContent = 'Pause';
    pauseResumeBtn.classList.remove('text-yellow-300');
    pauseResumeBtn.classList.add('text-cyan-300');
    pauseResumeBtn.style.textShadow = '0 0 10px rgba(0, 255, 255, 0.8)';
    
    // Hide menu
    hamburgerMenu.classList.add('hidden');
    
    // Destroy game if exists
    if (game) {
        game.destroy(true);
        game = null;
    }
    
    // Show level selection
    showLevelSelection();
}

// Event listeners
startBtn.addEventListener('click', showLevelSelection);
backBtn.addEventListener('click', goBackToStart);
restartBtn.addEventListener('click', restartGame);
backToLevelsBtn.addEventListener('click', () => {
    // Destroy game if exists
    if (game) {
        game.destroy(true);
        game = null;
    }
    showLevelSelection();
});
hamburgerBtn.addEventListener('click', toggleHamburgerMenu);
pauseResumeBtn.addEventListener('click', togglePause);
exitBtn.addEventListener('click', exitToLevelSelection);

// Close hamburger menu when clicking outside
document.addEventListener('click', (e) => {
    if (!hamburgerBtn.contains(e.target) && !hamburgerMenu.contains(e.target)) {
        hamburgerMenu.classList.add('hidden');
    }
});

// Level selection event listeners
levelBoxes.forEach(box => {
    box.addEventListener('click', () => {
        const levelNumber = parseInt(box.getAttribute('data-level'));
        startLevel(levelNumber);
    });
});

// Export functions for game scene to update UI
window.updateScore = (score) => {
    scoreDisplay.textContent = score;
};

window.showGameOver = (score) => {
    finalScoreDisplay.textContent = score;
    gameHud.classList.add('hidden');
    gameOver.classList.remove('hidden');
    
    // Reset pause state
    isPaused = false;
    pauseResumeBtn.textContent = 'Pause';
    pauseResumeBtn.classList.remove('text-yellow-300');
    pauseResumeBtn.classList.add('text-cyan-300');
    pauseResumeBtn.style.textShadow = '0 0 10px rgba(0, 255, 255, 0.8)';
    hamburgerMenu.classList.add('hidden');
    
    if (game && game.scene.isPaused('GameScene')) {
        game.scene.resume('GameScene');
    }
};

