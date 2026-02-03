# Workout Visualiser

A Tauri + Vue 3 desktop application for visualizing gym workout logs. Paste your workout notes, parse them, and see charts and analytics for your training progress.

## Features

- **Paste & Parse**: Simply paste your gym log text and click "Parse" to analyze
- **Dashboard**: Overview of total work, volume, and distance over time
- **Exercise Analysis**: Track individual exercises with top weight, reps, volume, and work estimates
- **All Exercises View**: See progression charts for all exercises with AI-powered grouping (optional OpenAI integration)
- **3D Animation View**: Watch a 3D humanoid perform your exercises with accurate rep counts and weight visualization
- **Session Details**: Expandable session cards with breakdowns by exercise
- **Parser Debug**: See how your log was interpreted and troubleshoot parsing issues
- **Config File**: Set your bodyweight, pool length, and other preferences
- **Offline-First**: All processing happens locally in memory—no backend, database, or network required

## Quick Start

### Prerequisites

- [Node.js](https://nodejs.org/) (v18 or later)
- [pnpm](https://pnpm.io/) (recommended) or npm
- [Rust](https://rustup.rs/) (for Tauri)

### Installation

```bash
# Clone or navigate to the project directory
cd workout-visualiser

# Install dependencies
pnpm install

# Run in development mode
pnpm tauri dev
```

### Building for Production

```bash
pnpm tauri build
```

## Input Format

The parser expects gym log text in this format:

```
Gym Log 💪🦾

2 February: Pull 181
treadmill, 10min
1.73km;
incline rows (dumbbell), 35lbs
12 12 12 12;
cable rows, 100lbs
10 10 10 10;
hammer curls (dumbbell), 17.5lbs
10 12 12 12;
lat pulldowns, 100lbs
10 10 12 12;
bicep curls (barbell), 40lbs
10 12 12 12;
swim, 15min
600yd;

1 February: Push 180
treadmill, 10min
1.7km;
bench (dumbbell), 35lbs
10 12 12 12;
...
```

### Format Details

- **Session Header**: `{day} {month}: {type} {bodyweight?}`
  - Example: `2 February: Pull 181` (Pull session, 181 lbs bodyweight)
- **Exercise Entry**: Ends with `;`
  - Name line: `exercise name, {load|duration}`
  - Optional distance line: `1.73km` or `600yd`
  - Optional sets line: `12 12 12 12` (space-separated rep counts)
  - Optional metrics: `avg_hr=152` (key=value pairs)

## Work Estimate Model

The app calculates a "Work Estimate" in Joules as a proxy for mechanical work performed during strength exercises.

### Formula

```
Work (J) = mass (kg) × g (9.81 m/s²) × displacement (m) × total_reps
```

### Displacement by Movement Pattern

| Movement Type | Estimated Displacement |
|--------------|----------------------|
| Press/Bench/Overhead | 0.5 m |
| Row/Curl/Pulldown | 0.4 m |
| Squat/Leg/Lunge | 0.6 m |
| Deadlift/RDL | 0.5 m |
| Raise/Fly | 0.35 m |
| Shrug | 0.15 m |
| Default | 0.45 m |

### Dumbbell Weight Setting

By default, the app assumes dumbbell weights are logged "per hand" (common gym convention). If you log the total combined weight, disable this setting in the Dashboard.

When enabled: A "35lb dumbbell" entry = 70 lbs total for calculations.

### Important Limitations

**This is NOT an accurate measure of:**
- Calories burned
- Actual energy expenditure
- Metabolic work

**The estimate ignores:**
- Negative (eccentric) work
- Stabilization effort
- Metabolic efficiency
- Time under tension
- Rest periods

Use it only as a **relative proxy** to compare your own sessions over time, not as an absolute measure.

## Configuration

Click the gear icon in the top-right to open the configuration panel. Settings are stored in localStorage.

### Available Settings

| Setting | Description | Default |
|---------|-------------|---------|
| Bodyweight | Your default bodyweight (used for bodyweight exercises) | 180 lbs |
| Pool Length | Length of your swimming pool | 25 m |
| OpenAI API Key | Optional - enables AI-powered exercise grouping | (empty) |
| Animation Speed | Default playback speed for 3D animations | 2.0x |

## 3D Animation View

The 3D View tab shows an animated humanoid performing your exercises:

- **Accurate Rep Counts**: Each rep you logged is animated (e.g., 12 reps = 12 movements)
- **Weight Scaling**: Barbells and dumbbells scale visually based on the weight used
- **Two Modes**:
  - **All Sessions**: Watch all your workouts in chronological order
  - **Single Exercise**: Focus on one exercise across all sessions
- **Playback Controls**: Play/pause, skip forward/back, adjust speed (0.5x to 4x)

### Supported Exercise Animations

| Movement Type | Examples |
|--------------|----------|
| Bench Press | Flat bench, incline bench |
| Overhead Press | Military press, shoulder press |
| Row | Cable row, dumbbell row, bent over row |
| Curl | Bicep curl, hammer curl |
| Lat Pulldown | Cable pulldown |
| Squat | Back squat, leg press |
| Deadlift | Conventional, Romanian (RDL) |
| Leg Extension | Quad extension |
| Leg Curl | Hamstring curl |
| Lateral Raise | Side raises |
| Tricep Pushdown | Cable pushdowns |
| Treadmill | Walking/running animation |

## AI Exercise Grouping (Optional)

If you provide an OpenAI API key in the configuration, the "All Exercises" tab will use GPT to intelligently group similar exercises together (e.g., all bench press variations in one group). Without an API key, it falls back to deterministic keyword-based grouping.

## Tech Stack

- **Frontend**: Vue 3 + TypeScript + Vite
- **State Management**: Pinia
- **Charts**: ECharts
- **3D Graphics**: Three.js
- **Desktop Framework**: Tauri v2 (Rust)

## Project Structure

```
workout-visualiser/
├── src/
│   ├── main.ts              # App entry point
│   ├── App.vue              # Root component
│   ├── components/          # Vue components
│   │   ├── LogInput.vue
│   │   ├── TabNavigation.vue
│   │   ├── DashboardView.vue
│   │   ├── ExercisesView.vue
│   │   ├── AllExercisesView.vue    # All exercises with AI grouping
│   │   ├── AnimationView.vue       # 3D animation view
│   │   ├── SessionsView.vue
│   │   ├── ParserDebugView.vue
│   │   ├── SettingsPanel.vue
│   │   ├── ConfigPanel.vue         # Configuration panel
│   │   ├── ExerciseComparisonChart.vue
│   │   └── charts/
│   │       ├── LineChart.vue
│   │       └── BarChart.vue
│   ├── stores/              # Pinia stores
│   │   ├── logStore.ts
│   │   └── settingsStore.ts
│   ├── parser/              # Log parsing logic
│   │   ├── index.ts
│   │   ├── tokenizer.ts
│   │   └── types.ts
│   ├── normalizer/          # Exercise name normalization
│   │   ├── index.ts
│   │   ├── synonyms.ts
│   │   └── equipment.ts
│   ├── calculator/          # Work/volume calculations
│   │   ├── index.ts
│   │   ├── work.ts
│   │   └── volume.ts
│   ├── animation/           # 3D animation system
│   │   ├── index.ts
│   │   ├── ThreeScene.ts           # Three.js scene setup
│   │   ├── HumanoidModel.ts        # Procedural humanoid
│   │   ├── ExerciseAnimations.ts   # Exercise keyframe definitions
│   │   ├── WeightModels.ts         # Barbell/dumbbell models
│   │   └── AnimationPlayer.ts      # Playback controller
│   ├── ai/                  # AI integrations
│   │   └── openai.ts               # OpenAI exercise grouping
│   ├── config/              # Configuration
│   │   └── index.ts                # Config loader/saver
│   ├── types/               # TypeScript type definitions
│   │   └── index.ts
│   ├── utils/               # Utility functions
│   │   └── date.ts
│   └── data/                # Sample data
│       └── sampleLog.ts
├── src-tauri/               # Tauri (Rust) backend
│   ├── Cargo.toml
│   ├── tauri.conf.json
│   └── src/main.rs
├── config.json              # Default configuration
├── index.html
├── vite.config.ts
├── tsconfig.json
└── package.json
```

## License

MIT
