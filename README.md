# Car Rental via Blockchain

A full-stack car rental web app with blockchain payment, map-based pickup/drop selection, dynamic pricing, booking confirmation UI, and email receipt delivery.

## Tech Stack

- Frontend: React, React Router, MUI, CSS
- Blockchain: Solidity, Hardhat, Ethers.js
- Backend: Node.js, Express, Nodemailer, PDFKit
- Maps: Google Maps JavaScript API (`@react-google-maps/api`)

## Project Structure

- `src/` - React frontend
- `contracts/` - Solidity smart contract (`CarRental.sol`)
- `scripts/` - Hardhat deployment script
- `backend/` - Express API for confirmation email + PDF receipt
- `.env.example` - frontend env template
- `backend/.env.example` - backend env template

## Prerequisites

- Node.js 18+ (recommended)
- npm 9+
- MetaMask browser extension
- Gmail account with App Password (for backend email)
- Google Maps API key

## Environment Setup (Important)

Do **not** commit `.env` files. They are ignored by `.gitignore`.

### 1) Frontend env

Create a file named `.env` in project root:

```env
REACT_APP_GOOGLE_MAPS_API_KEY=your_google_maps_api_key
REACT_APP_EMAIL_API_URL=http://localhost:5000
```

### 2) Backend env

Create a file named `backend/.env`:

```env
PORT=5000
EMAIL_USER=your-gmail-address@gmail.com
EMAIL_PASS=your-gmail-app-password
FRONTEND_ORIGIN=http://localhost:3000
```

## Install Dependencies

### Frontend + Hardhat (root)

```bash
npm install
```

### Backend

```bash
cd backend
npm install
cd ..
```

## Run the Project (Local)

Open multiple terminals.

### Terminal 1: Hardhat local chain

```bash
npx hardhat node
```

### Terminal 2: Deploy contract

```bash
npx hardhat run scripts/deploy.js --network localhost
```

Copy the deployed address and ensure frontend uses the latest one in `src/components/BookCar.jsx` (`contractAddress`).

### Terminal 3: Backend API (email service)

```bash
cd backend
npm run dev
```

### Terminal 4: Frontend

```bash
npm start
```

App runs at `http://localhost:3000`.

## Build for Production

### Frontend

```bash
npm run build
```

### Backend

```bash
cd backend
npm start
```

## Features Included

- Car selection with Indian car dataset and matching images
- Pickup/drop via Google Maps click + reverse geocoding
- Date-based booking flow with validations
- Dynamic pricing (weekend surcharge + long-booking discount)
- Blockchain payment via smart contract
- Booking confirmation page with transaction hash
- Saved bookings persistence (localStorage)
- Email confirmation with PDF receipt attachment

## Validation Notes

- If email fails, booking still completes and error is shown gracefully.
- Confirmation route is `/booking-confirmation` after successful transaction.
- Scroll-to-top behavior is enabled on route changes and confirmation page mount.

## Security Note

If a real API key or password was ever exposed, rotate it immediately:

- Regenerate Google Maps API key
- Regenerate Gmail App Password

Then update your local `.env` files.

## GitHub Push Checklist

1. Confirm `.env` is **not** tracked:

```bash
git status
```

2. Stage and commit:

```bash
git add .
git commit -m "Project setup, README, env templates, and app updates"
```

3. Add remote (first time only) and push:

```bash
git remote add origin <your-repo-url>
git branch -M main
git push -u origin main
```

## About `requirements.txt`

This is not a Python project; dependencies are managed via `package.json`.
A small `requirements.txt` is included only as a note for submission clarity.
