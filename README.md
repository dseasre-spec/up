# تذكيري — RemindY

A smart, dark-themed reminder and note-taking app built with **Expo SDK 52** and **expo-router v4**.

---

## Quick Start

```bash
# 1. Install dependencies
npm install

# 2. Start the dev server
npx expo start

# 3. Press A (Android emulator) or I (iOS simulator) or scan QR with Expo Go
```

---

## Build APK (EAS)

```bash
# Install EAS CLI
npm install -g eas-cli

# Login
eas login

# Configure project (first time only)
eas build:configure

# Build preview APK for Android
eas build --platform android --profile preview

# Production build
eas build --platform android --profile production
```

---

## Project Structure

```
remindy/
├── app/                        # expo-router screens
│   ├── _layout.tsx             # Root layout — providers, SplashScreen, notification handler
│   ├── fire.tsx                # 🔥 Fire Zone full screen (pushed from Home)
│   ├── settings.tsx            # ⚙️  Notification settings
│   ├── note/[id].tsx           # Add / Edit note modal
│   └── (tabs)/
│       ├── _layout.tsx         # Bottom tab bar with center FAB
│       ├── index.tsx           # 🏠 Home — stacked swipeable cards + category grid
│       ├── every.tsx           # 🔔 Every Day tab
│       ├── ideas.tsx           # 💡 Ideas tab
│       ├── notes.tsx           # 📝 Notes tab
│       └── fab-placeholder.tsx # Center slot for FAB button
│
├── components/
│   ├── CategoryChip.tsx        # Inline category selector pill
│   ├── CategoryScreen.tsx      # Reusable category list screen
│   ├── EmptyState.tsx          # Empty list placeholder
│   ├── FloatingAddButton.tsx   # Animated FAB with haptic feedback
│   ├── NoteCard.tsx            # Swipe-to-delete note card
│   └── SearchBar.tsx           # Animated focus search bar
│
├── constants/
│   └── colors.ts               # Full palette + CategoryMeta registry
│
├── contexts/
│   ├── NotesContext.tsx         # CRUD + AsyncStorage persistence
│   └── SettingsContext.tsx      # Per-category notification schedules
│
├── hooks/
│   ├── useAsyncStorage.ts       # Typed key-value persistence hook
│   └── useNotifications.ts      # Notification setup + deep-link routing
│
├── app.json                     # Expo config — dark mode, EAS, notifications
├── eas.json                     # EAS build profiles (dev / preview APK / production)
├── babel.config.js              # Reanimated plugin
└── tsconfig.json                # Strict TypeScript + path aliases
```

---

## Color Palette

| Token        | Hex       | Usage              |
|--------------|-----------|--------------------|
| `bg`         | `#1E1E1E` | Base background    |
| `bg2`        | `#2A2A2A` | Cards, panels      |
| `blue`       | `#7ACBFF` | Every Day accent   |
| `red`        | `#FF5F6C` | Fire Zone accent   |
| `green`      | `#8EBD85` | Ideas accent       |
| `yellow`     | `#F8E099` | Notes accent       |

---

## Features

- **Stacked swipeable cards** on Home — swipe left/right to cycle through recent notes
- **4 categories** with distinct color themes: Every Day, Fire Zone, Ideas, Notes
- **Swipe-to-delete** on NoteCard with animated reveal
- **Floating Action Button** with haptic feedback and bounce-in animation
- **Per-category notification scheduling** — toggle, time picker, day picker
- **AsyncStorage persistence** — all notes and settings survive app restarts
- **Arabic title** (تذكيري) with RTL support
- **Expo Router** file-based navigation with modal and push transitions
- **EAS Build** ready — preview APK + production configs included

---

## Adding a New Category

1. Add the key to `CategoryKey` type in `constants/colors.ts`
2. Add metadata to `CategoryMeta` in the same file
3. Add a default entry to `DEFAULTS` in `contexts/SettingsContext.tsx`
4. Create `app/(tabs)/your-tab.tsx` importing `CategoryScreen`
5. Register the tab in `app/(tabs)/_layout.tsx`
