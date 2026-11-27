# North Star Control

An interactive 3D Santa Tracker featuring a twilight Earth globe, continuous autonomous sleigh flight, Aerospace Mission Control HUD telemetry, personalized gift delivery tracking, holiday carols, and an unlockable Santa Photobooth.

## Live Demo
[santa-tracker-live](https://flipcanva.web.app/?room=TWFPZW)

## Features

- **3D Satellite Earth & Autonomous Sleigh Flight**: Interactive Three.js globe using NASA GIBS satellite imagery (`/api/earth-texture`) with procedural texture fallback, day/night solar terminator, clouds, and a smooth 26-stop global spline route.
- **Mission Control HUD**: Live Christmas Eve countdown, top-left telemetry card (heading compass, speed, altitude, coordinates, and gifts given), and city beacon inspector.
- **My Christmas Wish ETA**: Enter your name, destination, and Christmas gift to track a personalized delivery ETA alongside Santa's route.
- **Unlockable Santa Photobooth**: Unlocks once Santa reaches your matched destination, supporting live webcam capture or photo upload with festive Santa frames and PNG download.
- **Advent Traditions & Flight Log**: 24-day World Holiday Traditions calendar with globe fly-to navigation and a searchable 26-sector global flight log.
- **Christmas Carols Player**: Built-in Web Audio holiday jukebox defaulting to *Jingle Bells* plus three classic carols with playback, loop, and volume controls.

## Tech Stack

- **Frontend**: React 19, TypeScript, Vite, Three.js, Tailwind CSS, Lucide Icons
- **Backend**: Express (`server.ts`) for NASA GIBS texture caching/proxying and static production serving

## Getting Started

1. **Install dependencies**

   ```bash
   npm install
   ```

2. **Start the development server** (runs on port `3000`)

   ```bash
   npm run dev
   ```

3. **Build and run for production**

   ```bash
   npm run build
   npm start
   ```

## Scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Start Express + Vite dev server on port 3000 |
| `npm run build` | Build the frontend bundle into `dist/` |
| `npm start` | Start the production Express server |
| `npm run lint` | Run TypeScript type checking (`tsc --noEmit`) |

## Project Structure

```text
├── server.ts                 # Express server & /api/earth-texture proxy
├── index.html                # App HTML entry point
└── src/
    ├── App.tsx               # Main application state & flight loop
    ├── components/           # 3D globe, HUD cards, drawers & modals
    ├── data/                 # Flight route, carols, traditions & wish matching
    └── utils/                # Globe textures, 3D sleigh, sound & canvas helpers
```
