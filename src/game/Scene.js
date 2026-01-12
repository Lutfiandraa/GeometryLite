import Phaser from 'phaser';

export default class GameScene extends Phaser.Scene {
    constructor() {
        super({ key: 'GameScene' });
    }

    create() {
        // Get dynamic game dimensions (full screen responsive)
        this.gameWidth = this.scale.gameSize.width;
        this.gameHeight = this.scale.gameSize.height;
        
        // Set camera background to transparent
        this.cameras.main.setBackgroundColor('transparent');
        
        // Create galaxy background with stars
        this.createGalaxyBackground();
        
        // Create spark animation
        this.createSparks();
        
        // Ground with neon effect - manual collision detection (responsive)
        this.groundHeight = Math.max(40, this.gameHeight * 0.067); // ~6.7% of screen height, min 40px
        this.groundY = this.gameHeight - this.groundHeight / 2; // Ground center Y position
        this.groundTop = this.groundY - this.groundHeight / 2; // Top of ground
        
        this.ground = this.add.rectangle(this.gameWidth / 2, this.groundY, this.gameWidth, this.groundHeight, 0x1a1a2e);
        // Add glow effect to ground
        this.add.rectangle(this.gameWidth / 2, this.groundY, this.gameWidth, 2, 0x00ffff).setAlpha(0.8);
        
        // Player - Square/Kotak with neon cyan color (responsive size)
        const playerSize = Math.max(30, Math.min(40, this.gameWidth * 0.05)); // 5% of width, min 30, max 40
        const playerStartX = this.gameWidth * 0.125; // 12.5% from left
        const playerStartY = this.groundTop - playerSize / 2; // On top of ground
        
        // Add glow effect to player (behind)
        const glowSize = playerSize + 4;
        this.playerGlow = this.add.rectangle(playerStartX, playerStartY, glowSize, glowSize, 0x00ffff).setAlpha(0.4);
        this.playerGlow.setDepth(1);
        
        // Main player square
        this.player = this.add.rectangle(playerStartX, playerStartY, playerSize, playerSize, 0x00ffff);
        const borderWidth = Math.max(2, Math.floor(playerSize * 0.075)); // 7.5% of size
        this.player.setStrokeStyle(borderWidth, 0xffffff, 1);
        this.player.setAlpha(1);
        this.player.setDepth(10);
        
        // Manual physics properties (NO PHYSICS ENGINE)
        this.playerX = playerStartX;
        this.playerY = playerStartY;
        this.playerWidth = playerSize;
        this.playerHeight = playerSize;
        this.playerVelX = 0; // Character stays in place - obstacles move towards character
        this.playerVelY = 0; // Vertical velocity
        this.gravity = 1000; // Gravity per second
        this.jumpVelocity = -500; // Jump velocity (negative = up)
        this.isOnGround = true;
        this.isJumping = false;
        
        // Update player position
        this.player.x = this.playerX;
        this.player.y = this.playerY;
        
        // Obstacles array (manual collision) - rectangular platforms
        this.obstacles = [];
        
        // Reset game state flags
        this.isGameOver = false;
        this.gameEnded = false;
        
        // Prevent context menu (right click menu)
        this.input.mouse.disableContextMenu();
        
        // Unified jump handler - only right click and touch
        this.setupInputHandling();
        
        // Score based on obstacles passed
        this.score = 0;
        
        // Spawn obstacles with spacing (adjusted for faster speed while still allowing jump opportunities)
        this.obstacleSpawnTimer = this.time.addEvent({
            delay: 4800, // Adjusted delay - 4.8 seconds (slightly faster but still allows jumping)
            callback: () => {
                this.spawnObstacle();
            },
            loop: true
        });
        
        // Initial obstacles with spacing
        this.spawnObstacle();
        this.time.delayedCall(2800, () => this.spawnObstacle()); // Adjusted delay for initial spawn
        
        // Handle window resize
        this.scale.on('resize', this.handleResize, this);
    }
    
    createGalaxyBackground() {
        // Create gradient background (galaxy-like dark blue/purple)
        // Use multiple rectangles with different colors to simulate gradient
        const bgGraphics = this.add.graphics();
        
        // Dark purple/blue base
        bgGraphics.fillStyle(0x0a0a1a, 1);
        bgGraphics.fillRect(0, 0, this.gameWidth, this.gameHeight);
        bgGraphics.setDepth(0);
        
        // Add some darker areas for depth
        const darkAreas = this.add.graphics();
        for (let i = 0; i < 5; i++) {
            const x = Phaser.Math.Between(0, this.gameWidth);
            const y = Phaser.Math.Between(0, this.groundTop);
            const radius = Phaser.Math.Between(100, 200);
            darkAreas.fillStyle(0x050510, 0.3);
            darkAreas.fillCircle(x, y, radius);
        }
        darkAreas.setDepth(0);
        
        // Create static stars in background
        this.stars = [];
        const starCount = Math.floor((this.gameWidth * this.gameHeight) / 8000); // Responsive star count
        
        for (let i = 0; i < starCount; i++) {
            const x = Phaser.Math.Between(0, this.gameWidth);
            const y = Phaser.Math.Between(0, this.groundTop);
            const size = Phaser.Math.Between(1, 3);
            const brightness = Phaser.Math.FloatBetween(0.3, 1);
            
            const star = this.add.circle(x, y, size, 0xffffff, brightness);
            star.setDepth(1);
            this.stars.push(star);
        }
        
        // Add some colorful stars (cyan, yellow, pink)
        const colorfulStarCount = Math.floor(starCount / 10);
        const colors = [0x00ffff, 0xffff00, 0xff00ff];
        
        for (let i = 0; i < colorfulStarCount; i++) {
            const x = Phaser.Math.Between(0, this.gameWidth);
            const y = Phaser.Math.Between(0, this.groundTop);
            const size = Phaser.Math.Between(2, 4);
            const color = colors[Phaser.Math.Between(0, colors.length - 1)];
            const brightness = Phaser.Math.FloatBetween(0.5, 1);
            
            const star = this.add.circle(x, y, size, color, brightness);
            star.setDepth(1);
            this.stars.push(star);
        }
    }
    
    createSparks() {
        // Array to store sparks
        this.sparks = [];
        
        // Create sparks periodically (more frequent, smaller particles)
        this.sparkTimer = this.time.addEvent({
            delay: 300, // Spawn sparks more frequently
            callback: () => {
                this.spawnSpark();
            },
            loop: true
        });
        
        // Spawn initial sparks
        for (let i = 0; i < 10; i++) {
            this.time.delayedCall(i * 100, () => {
                this.spawnSpark();
            });
        }
    }
    
    spawnSpark() {
        // Random x position
        const x = Phaser.Math.Between(0, this.gameWidth);
        const startY = -10; // Start above screen
        
        // Create small spark with neon glow
        const sparkSize = Phaser.Math.Between(1, 3); // Smaller than stars
        const speed = Phaser.Math.Between(300, 600); // Faster movement
        const colors = [0x00ffff, 0xff00ff, 0xffff00, 0x00ff00, 0xff3366]; // Neon colors
        const color = colors[Phaser.Math.Between(0, colors.length - 1)];
        
        // Create spark with simple glow effect (smaller, simpler)
        const spark = this.add.circle(x, startY, sparkSize, color, 1);
        spark.setBlendMode(Phaser.BlendModes.ADD);
        spark.setDepth(2);
        
        // Outer glow (smaller than star)
        const glow = this.add.circle(x, startY, sparkSize * 2, color, 0.4);
        glow.setBlendMode(Phaser.BlendModes.ADD);
        glow.setDepth(1);
        
        // Store spark data
        const sparkData = {
            spark: spark,
            glow: glow,
            speed: speed,
            x: x,
            y: startY,
            color: color,
            life: 1.0 // Life for fade out effect
        };
        
        this.sparks.push(sparkData);
    }
    
    updateFallingStars(deltaSeconds) {
        // Update sparks (renamed from updateFallingStars)
        for (let i = this.sparks.length - 1; i >= 0; i--) {
            const spark = this.sparks[i];
            
            // Move spark down
            spark.y += spark.speed * deltaSeconds;
            
            // Fade out as it falls
            spark.life -= deltaSeconds * 0.001; // Fade out gradually
            const alpha = Math.max(0, spark.life);
            
            // Update visual position
            spark.spark.setPosition(spark.x, spark.y);
            spark.spark.setAlpha(alpha);
            spark.glow.setPosition(spark.x, spark.y);
            spark.glow.setAlpha(alpha * 0.5);
            
            // Remove if off screen or faded out
            if (spark.y > this.gameHeight + 50 || spark.life <= 0) {
                spark.spark.destroy();
                spark.glow.destroy();
                this.sparks.splice(i, 1);
            }
        }
    }
    
    handleResize(gameSize) {
        // Update game dimensions
        this.gameWidth = gameSize.width;
        this.gameHeight = gameSize.height;
        
        // Update ground position
        this.groundY = this.gameHeight - this.groundHeight / 2;
        this.groundTop = this.groundY - this.groundHeight / 2;
        
        // Update ground visual
        if (this.ground) {
            this.ground.x = this.gameWidth / 2;
            this.ground.y = this.groundY;
            this.ground.width = this.gameWidth;
        }
    }

    setupInputHandling() {
        const canvas = this.game.canvas;
        
        // Prevent default context menu
        const preventContextMenu = (e) => {
            e.preventDefault();
            return false;
        };
        canvas.addEventListener('contextmenu', preventContextMenu);
        
        // Disable default left click handling in Phaser
        this.input.mouse.disableContextMenu();
        
        // Enable touch input in Phaser
        this.input.addPointer(1);
        
        // Handle touch events through Phaser (most reliable for mobile)
        this.input.on('pointerdown', (pointer) => {
            // Check if it's a touch event (mobile)
            // Phaser sets pointer.id > 0 for touch events
            const isTouch = pointer.id > 0 || 
                           (this.input.activePointer && this.input.activePointer.id > 0) ||
                           (pointer.event && pointer.event.type && pointer.event.type.includes('touch'));
            
            if (isTouch) {
                // Touch event - allow jump
                this.handleJump();
                return;
            }
            
            // Check if it's right mouse button (desktop)
            if (pointer.rightButtonDown()) {
                // Right mouse button - allow jump
                this.handleJump();
            }
            // Left click is ignored
        });
        
        // Also handle direct canvas events as backup
        const jumpHandler = (e) => {
            // Check if it's a touch event
            if (e.type === 'touchstart') {
                e.preventDefault();
                e.stopPropagation();
                this.handleJump();
                return false;
            }
            
            // Check if it's a mouse event - only right button
            if (e.type === 'mousedown') {
                // Only right mouse button (button 2)
                if (e.button === 2) {
                    e.preventDefault();
                    e.stopPropagation();
                    this.handleJump();
                    return false;
                }
            }
        };
        
        // Mouse events - right click only (capture phase)
        canvas.addEventListener('mousedown', jumpHandler, { capture: true, passive: false });
        
        // Touch events (mobile) - all touches
        canvas.addEventListener('touchstart', jumpHandler, { capture: true, passive: false });
    }

    handleJump() {
        // Don't jump if game is over or paused
        if (this.isGameOver || this.scene.isPaused()) return;
        
        // Unified jump handler - only jump when on ground or platform
        if (this.isOnGround && !this.isJumping) {
            this.playerVelY = this.jumpVelocity;
            this.isJumping = true;
            this.isOnGround = false;
        }
    }

    update(time, delta) {
        // Don't update if game is over
        if (this.isGameOver) return;
        
        // Manual physics update (NO PHYSICS ENGINE)
        const deltaSeconds = delta / 1000; // Convert to seconds
        
        // Apply gravity every frame
        this.playerVelY += this.gravity * deltaSeconds;
        
        // Update position based on velocity (only vertical movement, character stays horizontally)
        // this.playerX += this.playerVelX * deltaSeconds; // Character doesn't move horizontally
        this.playerY += this.playerVelY * deltaSeconds;
        
        // World bounds - keep player in screen
        if (this.playerY < this.playerHeight / 2) {
            this.playerY = this.playerHeight / 2;
            this.playerVelY = 0;
        }
        
        // Note: Ground and platform collision is now handled in checkPlatformCollisions()
        
        // Update player visual position
        this.player.x = this.playerX;
        this.player.y = this.playerY;
        
        // Update player glow position
        if (this.playerGlow) {
            this.playerGlow.x = this.playerX;
            this.playerGlow.y = this.playerY;
        }
        
        // Check platform collisions (platforms can be stepped on)
        this.checkPlatformCollisions(deltaSeconds);
        
        // Update obstacles
        this.updateObstacles(deltaSeconds);
        
        // Update sparks animation
        this.updateFallingStars(deltaSeconds);
    }

    checkPlatformCollisions(deltaSeconds) {
        const playerLeft = this.playerX - this.playerWidth / 2;
        const playerRight = this.playerX + this.playerWidth / 2;
        const playerTop = this.playerY - this.playerHeight / 2;
        const playerBottom = this.playerY + this.playerHeight / 2;
        
        // Track if player is on any platform
        let onPlatform = false;
        
        for (let i = this.obstacles.length - 1; i >= 0; i--) {
            const obstacle = this.obstacles[i];
            const obsLeft = obstacle.x - obstacle.width / 2;
            const obsRight = obstacle.x + obstacle.width / 2;
            const obsTop = obstacle.y - obstacle.height / 2;
            const obsBottom = obstacle.y + obstacle.height / 2;
            
            // Check if player is horizontally overlapping with platform
            const horizontalOverlap = playerRight > obsLeft && playerLeft < obsRight;
            
            if (horizontalOverlap) {
                // Check if player is on top of platform (can step on it)
                // Player bottom is at or slightly below platform top, and player is falling or standing
                const onTopOfPlatform = playerBottom >= obsTop - 2 && 
                                       playerBottom <= obsTop + 15 && // Tolerance for landing
                                       playerTop < obsBottom; // Player is above platform center
                
                if (onTopOfPlatform && this.playerVelY >= -100) {
                    // Player lands on or stands on platform
                    this.playerY = obsTop - this.playerHeight / 2;
                    this.playerVelY = Math.max(0, this.playerVelY); // Stop falling
                    this.isOnGround = true;
                    this.isJumping = false;
                    onPlatform = true;
                    break; // Only stand on one platform at a time
                }
                // Check if player hits obstacle from the side (obstacle approaching from right)
                // Since character doesn't move, obstacle hits character from the right side
                else if (playerRight > obsLeft && 
                         playerLeft < obsRight && 
                         playerTop < obsBottom && 
                         playerBottom > obsTop &&
                         !onTopOfPlatform) {
                    // Obstacle hits character from the side - game over
                    this.gameOver();
                    break;
                }
            }
        }
        
        // If not on any platform, check ground collision
        if (!onPlatform) {
            const playerBottom = this.playerY + this.playerHeight / 2;
            if (playerBottom >= this.groundTop) {
                this.playerY = this.groundTop - this.playerHeight / 2;
                this.playerVelY = 0;
                this.isOnGround = true;
                this.isJumping = false;
            } else {
                // Player is in the air
                this.isOnGround = false;
            }
        }
    }

    updateObstacles(deltaSeconds) {
        const moveSpeed = 210; // Fixed speed for obstacles moving towards character (slightly faster, but still allows jumping)
        
        for (let i = this.obstacles.length - 1; i >= 0; i--) {
            const obstacle = this.obstacles[i];
            obstacle.x -= moveSpeed * deltaSeconds; // Obstacles move left towards character
            
            // Check if obstacle has been passed by character (obstacle is completely behind player)
            if (!obstacle.passed && obstacle.x + obstacle.width / 2 < this.playerX) {
                obstacle.passed = true;
                this.score += 1; // Increment score for each obstacle passed
                if (window.updateScore) {
                    window.updateScore(this.score);
                }
            }
            
            // Update obstacle visual position
            if (obstacle.rect) {
                obstacle.rect.x = obstacle.x;
                obstacle.rect.y = obstacle.y;
            }
            
            // Update glow position
            if (obstacle.glow) {
                obstacle.glow.x = obstacle.x;
                obstacle.glow.y = obstacle.y;
            }
            
            // Remove obstacles that are off screen
            if (obstacle.x + obstacle.width / 2 < 0) {
                if (obstacle.glow) {
                    obstacle.glow.destroy();
                }
                if (obstacle.rect) {
                    obstacle.rect.destroy();
                }
                this.obstacles.splice(i, 1);
            }
        }
    }

    spawnObstacle() {
        // Spawn obstacle from right side of screen (responsive)
        const x = this.gameWidth + 50; // Start off-screen right
        const obstacleWidth = Math.max(30, Math.min(40, this.gameWidth * 0.05)); // Same as player size
        const height = Math.max(60, this.gameHeight * 0.15); // 15% of screen height, min 60px
        const y = this.groundTop - height / 2; // Align with ground top
        
        // Obstacle with neon pink/red color
        const obstacleRect = this.add.rectangle(x, y, obstacleWidth, height, 0xff3366);
        obstacleRect.setDepth(5);
        
        // Add glow effect to obstacle
        const glow = this.add.rectangle(x, y, obstacleWidth + 4, height + 4, 0xff0066).setAlpha(0.4);
        glow.setDepth(4);
        
        // Store obstacle data for manual collision
        const obstacle = {
            x: x,
            y: y,
            width: obstacleWidth,
            height: height,
            rect: obstacleRect,
            glow: glow,
            passed: false // Track if obstacle has been passed by character
        };
        
        this.obstacles.push(obstacle);
    }

    gameOver() {
        // Prevent multiple game over calls
        if (this.gameEnded) return;
        this.gameEnded = true;
        
        // Stop timers
        if (this.obstacleSpawnTimer) {
            this.obstacleSpawnTimer.remove();
        }
        if (this.sparkTimer) {
            this.sparkTimer.remove();
        }
        
        // Stop player movement
        this.playerVelX = 0;
        this.playerVelY = 0;
        
        // Flash effect on game over
        this.cameras.main.flash(500, 255, 0, 0);
        
        // Show game over screen
        if (window.showGameOver) {
            window.showGameOver(this.score);
        }
        
        // Stop scene updates by setting a flag
        this.isGameOver = true;
    }
}
