# HydroTrack

HydroTrack is a mobile hydration tracker built with Expo and React Native. It helps users monitor daily water consumption, set automatic reminders, view progress toward a 1.5 litre daily goal, and generate hydration reports.

## Features

- Track water intake with quick-add buttons and custom entries
- Automatic scheduled reminders between 7:00 a.m. and 8:00 p.m.
- Daily progress summary with target completion percentage
- Weekly progress chart and average daily intake
- Hydration report with goal achievements and missed days
- Consumption frequency analysis by time interval

## Getting Started

1. Install dependencies:

```bash
npm install
```

2. Start the app:

```bash
npm start
```

3. Open it on a device or simulator using Expo.

## Notes

- Notifications require permission to schedule reminders.
- Data is saved locally using AsyncStorage.
- The app calculates weekly charts and hydration metrics from the last 7 days.
