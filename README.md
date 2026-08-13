# 🇱🇰 Thennakoon Sri Lanka Road Trip

> **Drive • Explore • Discover Sri Lanka**
> The official mobile-first arcade driving browser game and Progressive Web App (PWA) created for **Thennakoon Tours (Pvt) Ltd., Sri Lanka**.

---

## 🌟 Overview

**Thennakoon Sri Lanka Road Trip** is a polished, high-performance arcade road-trip driving game. Players navigate iconic Sri Lankan highways—starting with the scenic **Colombo → Kandy (120 KM)** route—dodging vibrant local traffic (Tuk-tuks, CTB buses, vans, motorbikes), collecting gold coins and fuel canisters, and unlocking a 5-tier luxury fleet of Thennakoon Tours vehicles.

The game acts as an interactive, subtle marketing engine that invites players to directly inquire and book custom private tours across Sri Lanka with **Thennakoon Tours** via pre-filled WhatsApp integration.

---

## 🚀 Key Features

* **📱 Mobile-First Responsive Design**: Optimized for 60 FPS gameplay on Android phones, iPhones, tablets, laptops, and 4K desktops with touch buttons and keyboard controls.
* **🇱🇰 Authentic Sri Lankan Identity**:
  * Route checkpoints: *Colombo City (0 km)* $\to$ *Kadawatha (20 km)* $\to$ *Kegalle (65 km)* $\to$ *Kadugannawa Rock Pass (95 km with mountain mist)* $\to$ *Kandy Royal City (120 km)*.
  * Sri Lankan road elements: Three-wheeler Tuk-tuks, Red CTB buses, private coaches, coconut palm trees, roadside Thennakoon billboards, elephant crossing and railway signs.
* **🚗 Unlockable Thennakoon Fleet**:
  1. **Toyota Aqua** (Free Starter / Eco Hybrid)
  2. **Honda Vezel** (2,500 Coins / Urban Crossover SUV)
  3. **Toyota KDH Van** (5,000 Coins / Group Passenger Van)
  4. **Toyota Prado** (8,000 Coins / Executive 4x4 Off-Road)
  5. **Range Rover** (15,000 Coins / Royal Flagship Luxury SUV)
* **💾 Local Offline Persistence**:
  * High score, coins, unlocked fleet, settings, and trip stats saved via **IndexedDB** with automatic fallback to **localStorage**.
  * Zero backend required.
* **📲 Progressive Web App (PWA)**: Installable directly on iOS and Android home screens with full offline caching.
* **💬 WhatsApp & Viral Social Integration**:
  * One-tap prefilled WhatsApp booking inquiry to Thennakoon Tours.
  * Web Share API / clipboard copy for sharing scores with friends.
* **🎵 Web Audio Synthesizer**: Engine rumble modulating with speed, coin sparkles, fuel pickups, crash thuds, and checkpoint fanfares synthesized natively with zero external audio dependencies.

---

## 🛠️ Technology Stack

* **Game Engine**: [Phaser 3.88+](https://phaser.io/)
* **Language**: [TypeScript](https://www.typescriptlang.org/)
* **Bundler & Dev Server**: [Vite](https://vitejs.dev/)
* **PWA & Service Worker**: `vite-plugin-pwa`
* **Storage**: IndexedDB API + localStorage fallback
* **Deployment Target**: Vercel (Static Web App)

---

## 📂 Project Structure

```
thennakoon-sri-lanka-road-trip/
├── index.html              # Mobile-first viewport, PWA tags, UI modals
├── package.json            # Dependencies & build scripts
├── tsconfig.json           # Strict TypeScript configuration
├── vite.config.ts          # Vite & PWA Service Worker configuration
├── vercel.json             # Vercel routing & caching headers
├── public/
│   ├── favicon.svg         # SVG game icon
│   ├── pwa-192x192.png     # PWA icon 192x192
│   └── pwa-512x512.png     # PWA icon 512x512
├── src/
│   ├── main.ts             # Application entrypoint & DOM modal bindings
│   ├── config/
│   │   ├── company.ts      # Centralized Thennakoon Tours company info & WhatsApp
│   │   ├── vehicles.ts     # Vehicle roster, prices, stats, colors & textures
│   │   ├── routes.ts       # Colombo->Kandy route checkpoints & future routes
│   │   └── gameConfig.ts   # Dimensions, physics, lanes, and balance metrics
│   ├── services/
│   │   ├── storageService.ts # Robust IndexedDB + localStorage save system
│   │   ├── audioService.ts   # Web Audio API Synthesizer & haptic feedback
│   │   ├── shareService.ts   # Web Share API & clipboard fallback
│   │   └── pwaService.ts     # PWA install prompt & offline status
│   ├── styles/
│   │   ├── main.css        # Responsive layout & theme tokens
│   │   └── ui.css          # Modal dialogs, switches, cards & toast styling
│   └── game/
│       ├── objects/
│       │   ├── PlayerVehicle.ts    # Player car physics, steering & invulnerability
│       │   ├── TrafficVehicle.ts   # Tuk-tuks, CTB buses, vans, motorbikes
│       │   ├── Coin.ts             # Collectible gold coins
│       │   ├── FuelPickup.ts       # Refuel jerrycans
│       │   └── RoadsideElement.ts  # Palms, billboards, warning signs
│       ├── systems/
│       │   ├── TrafficSystem.ts    # Wave-based traffic & pickup spawner
│       │   ├── ProgressSystem.ts   # Distance, fuel drain, score & checkpoints
│       │   └── TouchControls.ts    # Virtual on-screen touch buttons
│       └── scenes/
│           ├── BootScene.ts    # Procedural crisp vector texture generator
│           ├── PreloadScene.ts # Loading bar & storage init
│           ├── MenuScene.ts    # Main home screen, high score & navigation
│           ├── VehicleScene.ts # Vehicle showroom & unlock system
│           ├── GameScene.ts    # Main vertical highway arcade gameplay loop
│           └── ResultScene.ts  # Victory / Game Over screen & WhatsApp CTA
```

---

## 💻 How to Run Locally

1. **Clone the repository**:
   ```bash
   git clone <repo-url>
   cd thennakoon-sri-lanka-road-trip
   ```

2. **Install dependencies**:
   ```bash
   npm install
   ```

3. **Start local development server**:
   ```bash
   npm run dev
   ```
   Open your browser at `http://localhost:3000`.

4. **Build production bundle**:
   ```bash
   npm run build
   ```

5. **Preview production build locally**:
   ```bash
   npm run preview
   ```

---

## 🚢 Deploy to Vercel

The project is built as a pure static client-side web application ready for immediate Vercel deployment with zero backend configuration needed.

### Option 1: Vercel CLI
```bash
npm install -g vercel
vercel
```

### Option 2: Vercel Dashboard (Git Integration)
1. Push this repository to GitHub, GitLab, or Bitbucket.
2. In the Vercel Dashboard, click **Add New Project** and import the repository.
3. Vercel automatically detects:
   - **Framework Preset**: Vite
   - **Build Command**: `npm run build`
   - **Output Directory**: `dist`
4. Click **Deploy**.

---

## 🎮 How to Play

### Mobile Controls:
* **Steer Left (◀)**: Tap or hold the left virtual button.
* **Steer Right (▶)**: Tap or hold the right virtual button.
* **Brake (🛑)**: Tap or hold the brake button to slow down.

### Desktop Controls:
* **Steer Left**: `Arrow Left` or `A`
* **Steer Right**: `Arrow Right` or `D`
* **Brake**: `Arrow Down` or `S`
* **Pause / Menu**: `Space` or `Escape`

---

## 🔧 Customization Guide

### 1. Changing Company Contact Information & WhatsApp
Open `src/config/company.ts` and modify `COMPANY_CONFIG`:
```typescript
export const COMPANY_CONFIG = {
  companyName: 'Thennakoon Tours (Pvt) Ltd',
  tagline: 'Drive • Explore • Discover Sri Lanka',
  phone1: '+94 77 123 4567',
  phone2: '+94 81 234 5678',
  website: 'https://thennakoontours.com',
  whatsappNumber: '94771234567', // WhatsApp number without '+' or special symbols
  email: 'info@thennakoontours.com',
  address: 'Kandy & Colombo, Sri Lanka',
  // ...
};
```

### 2. Adding a New Vehicle to the Fleet
Open `src/config/vehicles.ts` and add a new entry to the `VEHICLES` array:
```typescript
{
  id: 'mitsubishi-montero',
  name: 'Mitsubishi Montero',
  category: 'Full-Size 4x4 SUV',
  description: 'Rugged safari explorer with high ground clearance.',
  price: 10000,
  stats: {
    speed: 80,
    handling: 75,
    fuelEfficiency: 60
  },
  textureKey: 'vehicle_montero',
  primaryColor: 0x27ae60,
  accentColor: 0x1e8449,
  roofColor: 0x111111,
  width: 44,
  length: 82,
  badge: 'SAFARI EXPEDITION',
  unlockedByDefault: false
}
```

### 3. Adding New Sri Lankan Road Trip Routes
Open `src/config/routes.ts` and add to the `ROUTES` array:
```typescript
{
  id: 'kandy-nuwaraeliya',
  name: 'Kandy → Nuwara Eliya Tea Highway',
  startLocation: 'Kandy',
  destination: 'Nuwara Eliya',
  virtualDistanceKm: 80,
  description: 'Climb through mist-covered tea plantations and waterfalls.',
  difficulty: 'Challenging',
  unlockRequirement: 1,
  availableInV1: true,
  checkpoints: [
    { id: 'kandy', name: 'Kandy City', distanceKm: 0, welcomeMessage: 'DEPARTURE: KANDY', sceneryTheme: 'hill_capital' },
    { id: 'gampola', name: 'Gampola Bridge', distanceKm: 25, welcomeMessage: 'WELCOME TO GAMPOLA', sceneryTheme: 'tropical_plantations' },
    { id: 'ramboda', name: 'Ramboda Falls Pass', distanceKm: 55, welcomeMessage: 'RAMBODA WATERFALLS 🌊', sceneryTheme: 'mountain_pass', hasFog: true },
    { id: 'nuwaraeliya', name: 'Nuwara Eliya Town', distanceKm: 80, welcomeMessage: 'WELCOME TO LITTLE ENGLAND! 🍓', sceneryTheme: 'hill_capital' }
  ]
}
```

---

## 📜 License & Copyright

© 2026 **Thennakoon Tours (Pvt) Ltd.** All Rights Reserved.  
Built for tourism promotion and brand engagement across Sri Lanka.
