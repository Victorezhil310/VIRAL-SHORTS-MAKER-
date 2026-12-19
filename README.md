# Viral Shorts Studio - Vercel Deployment

This is the **static frontend** version of Viral Shorts Studio for deployment on Vercel.

## Features

- **103 Country Flags** with auto-generated assets
- **22 Arena Themes** with dynamic colors
- **8 Game Modes**: Arena Battle, Blade Duel, Shrinking Ring, Gauntlet Race, Boss Raid, Grow & Eat, Pinball Chaos, Black Hole Vortex
- **Auto Captions** with 3 styles:
  - **Fun + Intense Mix** (default): Balanced hype and fun
  - **Funny Meme Style**: Silly, playful captions
  - **Intense Rivalry**: Aggressive, competitive captions
- **Physics Engine**: Gravity, speed, bounciness, damage
- **Visual Effects**: 3D gloss, lightning arcs, particles, shockwaves, confetti
- **Tournament System**: Win → Next Round, Infinity Loop, Levels
- **Audio**: 6 music styles with bass boost and SFX

## Deploy to Vercel

### Option 1: Vercel CLI

```bash
# Install Vercel CLI
npm i -g vercel

# Deploy
vercel
```

### Option 2: Vercel Dashboard

1. Push this repository to GitHub
2. Go to [vercel.com](https://vercel.com)
3. Click "Add New Project"
4. Import your GitHub repository
5. Deploy!

## Important Notes

- This is a **static frontend** deployment
- Video rendering requires the **Python backend** to run locally
- To render videos, you need to run the backend server:
  ```bash
  cd ViralShortsStudio
  pip install -r requirements.txt
  python server.py
  ```
- The frontend will connect to your local backend at `http://127.0.0.1:3043`

## Caption Styles

The auto-captions system includes safe, fun English captions in three styles:

1. **Hype Mix** (default): Balanced excitement like "WHO TAKES THIS ROUND?!", "OBLITERATED!", "{name} OWNS THIS!"
2. **Funny Meme**: Playful captions like "OOPSIE!", "BONK!", "{name} HAD A BAD TIME"
3. **Intense**: Competitive captions like "WAR BEGINS NOW!", "DEVASTATING BLOW!", "{name} DOMINATES ALL!"

All captions are safe, fun, and non-offensive.

## Project Structure

```
/
├── public/                 # Static files for Vercel
│   ├── index.html         # Main UI
│   ├── styles.css         # Styles
│   ├── app.js             # Frontend logic
│   └── meta.json          # Config data
├── vercel.json            # Vercel config
├── .vercelignore          # Files to ignore
└── ViralShortsStudio/     # Python backend (not deployed)
```

## License

Personal use only.
