# HabitPulse

HabitPulse is a comprehensive habit tracking application featuring a React Native (Expo) frontend and a Node.js (Express) backend. Track your daily habits, set goals, and monitor your progress over time!

## Screenshots

<p align="center">
  <img src="./assets/today-screen.png" width="30%" alt="Today Screen">
  <img src="./assets/create-habit-screen.png" width="30%" alt="Create Habit Screen">
  <img src="./assets/settings_screen.png" width="30%" alt="Settings Screen">
</p>
<p align="center">
  <img src="./assets/habit-id.png" width="30%" alt="Habit Details">
  <img src="./assets/push-screen.png" width="30%" alt="Push Notifications">
</p>
<p align="center">
  <img src="./assets/static-screen.png" alt="Static">
</p>

## Project Structure

The project is divided into two main parts:
- **`HabitPulse/`**: The React Native (Expo) mobile application.
- **`backend/`**: The Express Node.js API with Drizzle ORM and PostgreSQL.

## Prerequisites

Before you begin, ensure you have the following installed:
- [Node.js](https://nodejs.org/)
- [npm](https://www.npmjs.com/)
- [Expo CLI](https://docs.expo.dev/get-started/installation/)
- [PostgreSQL](https://www.postgresql.org/) (for the backend database)

## Setup Instructions

### 1. Backend Setup

1. Navigate to the `backend` directory:
   ```bash
   cd backend
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Set up your environment variables. Ensure the `.env` file in the `backend` directory contains your database URL:
   ```env
   DATABASE_URL="postgres://user:password@localhost:5432/habitpulse"
   ```
4. Push the database schema:
   ```bash
   npm run db:push
   ```
5. Start the backend development server:
   ```bash
   npm run dev
   ```
   *Note: This will watch for file changes using `node --watch src/index.js`.*

### 2. Frontend (Expo App) Setup

1. Open a new terminal and navigate to the `HabitPulse` directory:
   ```bash
   cd HabitPulse
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Ensure your environment variables are configured (e.g., `HabitPulse/.env`).
4. Start the Expo development server:
   ```bash
   npm start
   ```
5. Use the **Expo Go** app on your physical device to scan the QR code in the terminal, or run the app on an Android/iOS emulator.

## Technologies Used

- **Frontend**: React Native, Expo, React Navigation, Expo Notifications
- **Backend**: Node.js, Express, Drizzle ORM, PostgreSQL, Expo Server SDK
