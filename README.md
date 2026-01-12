# Parkour Kalcer

A 2D parkour game built with Phaser.js, inspired by Geometry Dash. This game runs entirely on the frontend and is deployable on Vercel.

## Features

- 🎮 Auto-running player with jump mechanics
- 🎯 Obstacle collision detection
- 📱 Touch input support (mobile)
- 🖱️ Mouse and keyboard support (desktop)
- 🎨 Modern UI with Tailwind CSS
- ⚡ Fast build with Vite
- 🚀 Ready for Vercel deployment

## Getting Started

### Prerequisites

- Node.js (v16 or higher)
- npm or yarn

### Installation

1. Install dependencies:
```bash
npm install
```

2. Start the development server:
```bash
npm start
```
or
```bash
npm run dev
```

The game will open in your browser at `http://localhost:3000`

### Build for Production

```bash
npm run build
```

The built files will be in the `dist` directory.

### Preview Production Build

```bash
npm run preview
```

## Deployment on Vercel

1. Push your code to GitHub/GitLab/Bitbucket
2. Import your repository in Vercel
3. Vercel will automatically detect the Vite configuration
4. Deploy!

Alternatively, use the Vercel CLI:
```bash
npm i -g vercel
vercel
```

## Project Structure

```
ParkourKalcer/
├── index.html              # Main HTML file
├── package.json            # Dependencies and scripts
├── vite.config.js          # Vite configuration
├── tailwind.config.js      # Tailwind CSS configuration
├── postcss.config.js       # PostCSS configuration
├── vercel.json             # Vercel deployment configuration
├── src/
│   ├── main.js             # Entry point, Phaser game initialization
│   ├── game/
│   │   └── Scene.js        # Main game scene with player, obstacles, physics
│   └── styles/
│       └── main.css        # Tailwind imports and global styles
└── dist/                   # Build output (generated)
```

## Game Controls

- **Desktop**: Press `SPACE` or `UP` arrow key to jump
- **Mobile**: Tap anywhere on the screen to jump
- **Mouse**: Click anywhere on the screen to jump

## Extending the Game

### Adding New Obstacles

In `src/game/Scene.js`, modify the `spawnObstacle()` method to create different obstacle types:

```javascript
spawnObstacle() {
    // Create different obstacle types based on score
    const obstacleType = this.score > 100 ? 'spike' : 'block';
    // ... create obstacle based on type
}
```

### Adding Power-ups

1. Create a power-up group in `create()`
2. Add collision detection for power-ups
3. Implement power-up effects (speed boost, double jump, etc.)

### Adding Levels

1. Create multiple scene classes extending `Phaser.Scene`
2. Switch between scenes based on score or completion
3. Increase difficulty progressively

### Adding Sound Effects

1. Add audio files to `src/assets/sounds/`
2. Load sounds in `preload()` method
3. Play sounds on jump, collision, and score milestones

### Customizing Graphics

1. Replace rectangle shapes with sprites
2. Add sprite sheets for animations
3. Create parallax backgrounds

## Technologies Used

- **Phaser.js 3.80+** - Game framework
- **Vite** - Build tool and dev server
- **Tailwind CSS** - Utility-first CSS framework
- **HTML5 Canvas** - Rendering

## License

MIT

