# Forex Risk Calculator Beta - Chrome Extension

A simple Chrome extension to calculate trading risk for EURUSD, GBPUSD, and XAUUSD (Gold).

## Features

- Calculate pip distance between entry and stop loss
- Calculate dollar risk based on lot size
- Risk level indicator (Safe / High Risk)
- Support for 3 major pairs: EURUSD, GBPUSD, XAUUSD
- Dark theme UI optimized for traders

## Installation

1. Open Chrome and go to `chrome://extensions/`
2. Enable "Developer mode" (toggle in top right)
3. Click "Load unpacked"
4. Select the extension folder

## Usage

1. Select your trading pair from dropdown
2. Choose trade type (Buy/Sell)
3. Enter your entry price
4. Enter your stop loss price
5. Enter your lot size
6. Click "Calculate Risk"

## Formula Logic

### Pip Distance
- EURUSD/GBPUSD: Pip size = 0.0001
- XAUUSD: Pip size = 0.1
- Formula: `|Entry - SL| / Pip Size`

### Dollar Risk
- EURUSD/GBPUSD: $10 per pip per standard lot
- XAUUSD: $100 per pip per lot
- Formula: `Pip Distance × Pip Value × Lot Size`

### Risk Level
- Safe: Risk ≤ $500
- High Risk: Risk > $500

## Screenshots

### Extension Popup
![Extension Popup](screenshot/Screenshot 2026-05-07 123956.png)

The main calculator interface showing:
- Pair selection dropdown
- Buy/Sell toggle
- Entry and Stop Loss inputs
- Lot size input
- Calculate button
- Risk level indicator

### Working Example
![Working Example](screenshot/Screenshot 2026-05-07 124116.png)

Example calculation showing:
- EURUSD trade setup
- Pip distance calculation
- Dollar risk result
- Risk level indicator (Safe/High Risk)

## Limitations (Beta Version)

- Only 3 pairs supported
- USD account only
- No trade history
- No risk % calculation
- No API / live data integration

## Files Structure

```
├── manifest.json       # Extension configuration
├── popup.html         # Main UI
├── styles.css         # Styling
├── popup.js           # Calculation logic
└── README.md          # Documentation
```

## Future Pro Features

- More currency pairs
- Trade history tracking
- Risk % of account balance
- Live price data integration
- Multiple account currencies
- Advanced risk management tools
