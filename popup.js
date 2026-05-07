// Cache for storing prices
let priceCache = {
  EURUSD: null,
  GBPUSD: null,
  XAUUSD: null,
  lastUpdate: null
};

// Fetch current market price for selected pair
async function fetchMarketPrice(pair) {
  try {
    let price = null;
    
    if (pair === "EURUSD") {
      // Fetch EUR/USD rate
      const response = await fetch('https://api.frankfurter.app/latest?from=EUR&to=USD');
      const data = await response.json();
      price = data.rates.USD;
    } else if (pair === "GBPUSD") {
      // Fetch GBP/USD rate
      const response = await fetch('https://api.frankfurter.app/latest?from=GBP&to=USD');
      const data = await response.json();
      price = data.rates.USD;
    } else if (pair === "XAUUSD") {
      // XAUUSD is Gold/USD (not Silver)
      // Using static price since free gold APIs are limited
      // Current typical gold price range: $2600-$2700
      price = 2680.00; // Current approximate gold price
      // No error - this is intentional
    }
    
    return price;
  } catch (error) {
    // Only log errors for forex pairs that should fetch from API
    if (pair !== "XAUUSD") {
      console.error('Error fetching price for ' + pair + ':', error);
    }
    
    // Return fallback prices
    if (pair === "EURUSD") return 1.10000;
    if (pair === "GBPUSD") return 1.25000;
    if (pair === "XAUUSD") return 2680.00; // Gold price
    
    return null;
  }
}

// Update entry price input with market price
async function updateMarketPrice(pair) {
  const entryInput = document.getElementById('entry');
  const slInput = document.getElementById('sl');
  
  // Show loading state
  entryInput.placeholder = 'Loading...';
  
  // Check cache first (valid for 1 minute)
  const now = Date.now();
  if (priceCache[pair] && priceCache.lastUpdate && (now - priceCache.lastUpdate < 60000)) {
    const cachedPrice = priceCache[pair];
    entryInput.value = cachedPrice;
    entryInput.placeholder = cachedPrice;
    return;
  }
  
  // Fetch fresh price
  const price = await fetchMarketPrice(pair);
  
  if (price) {
    // Format price based on pair
    let formattedPrice;
    if (pair === "EURUSD" || pair === "GBPUSD") {
      formattedPrice = price.toFixed(5); // 5 decimal places for forex
    } else if (pair === "XAUUSD") {
      formattedPrice = price.toFixed(2); // 2 decimal places for gold
    }
    
    // Update cache
    priceCache[pair] = formattedPrice;
    priceCache.lastUpdate = now;
    
    // Update input
    entryInput.value = formattedPrice;
    entryInput.placeholder = formattedPrice;
    
    // Auto-suggest stop loss
    const tradeType = document.querySelector('input[name="trade"]:checked').value;
    if (pair === "EURUSD" || pair === "GBPUSD") {
      const slPrice = tradeType === 'buy' 
        ? (parseFloat(formattedPrice) - 0.0020).toFixed(5) // 20 pips
        : (parseFloat(formattedPrice) + 0.0020).toFixed(5);
      slInput.placeholder = slPrice;
    } else if (pair === "XAUUSD") {
      // For gold, use $5-10 stop loss (500-1000 pips)
      const slPrice = tradeType === 'buy'
        ? (parseFloat(formattedPrice) - 5.00).toFixed(2) // $5 stop loss
        : (parseFloat(formattedPrice) + 5.00).toFixed(2);
      slInput.placeholder = slPrice;
    }
  } else {
    // Fallback to default placeholders
    if (pair === "EURUSD") {
      entryInput.placeholder = '1.10000';
      slInput.placeholder = '1.09800';
    } else if (pair === "GBPUSD") {
      entryInput.placeholder = '1.25000';
      slInput.placeholder = '1.24800';
    } else if (pair === "XAUUSD") {
      entryInput.placeholder = '2680.00';
      slInput.placeholder = '2675.00';
    }
  }
}

// Risk calculation logic for different pairs
function calculateRisk(entry, stopLoss, lot, pair) {
  let pipSize, pipValue;
  
  // Define pip size and pip value based on pair
  if (pair === "EURUSD" || pair === "GBPUSD") {
    // Standard forex pairs
    pipSize = 0.0001; // 1 pip = 0.0001
    pipValue = 10; // $10 per pip per standard lot (1.0)
  } else if (pair === "XAUUSD") {
    // Gold (XAUUSD) - XAU/USD
    // On most brokers: 1 pip = 0.10, 1 point = 0.01
    pipSize = 0.10; // 1 pip = 0.10 for gold
    pipValue = 10; // $10 per pip per 1 oz (standard lot)
    // Example: Entry 2500, SL 2490 = 10.00 / 0.10 = 100 pips
    // Risk = 100 pips × $10 × lot size
  }
  
  // Calculate pip distance
  const pipDistance = Math.abs(entry - stopLoss) / pipSize;
  
  // Calculate dollar risk
  // Formula: Pip Distance × Pip Value × Lot Size
  const dollarRisk = pipDistance * pipValue * lot;
  
  return {
    pipDistance: pipDistance.toFixed(1),
    dollarRisk: dollarRisk.toFixed(2)
  };
}

// Determine risk level based on dollar amount
function getRiskLevel(dollarRisk) {
  // Risk threshold: $500
  if (dollarRisk > 500) {
    return {
      text: 'High Risk ⚠',
      class: 'high'
    };
  } else {
    return {
      text: 'Safe ✓',
      class: 'safe'
    };
  }
}

// Toggle sell mode for dynamic button color
document.querySelectorAll('input[name="trade"]').forEach(radio => {
  radio.addEventListener('change', (e) => {
    if (e.target.value === 'sell') {
      document.body.classList.add('sell-mode');
      // Change logo to red
      updateLogoColor('#EF4444', '#DC2626');
    } else {
      document.body.classList.remove('sell-mode');
      // Change logo to green
      updateLogoColor('#4CAF50', '#45a049');
    }
    
    // Update stop loss suggestion when trade type changes
    const pair = document.getElementById('pair').value;
    const entryValue = document.getElementById('entry').value;
    if (entryValue) {
      updateStopLossSuggestion(pair, parseFloat(entryValue), e.target.value);
    }
  });
});

// Update logo gradient colors
function updateLogoColor(startColor, endColor) {
  const gradientStart = document.getElementById('gradientStart');
  const gradientEnd = document.getElementById('gradientEnd');
  
  if (gradientStart && gradientEnd) {
    gradientStart.setAttribute('stop-color', startColor);
    gradientEnd.setAttribute('stop-color', endColor);
  }
}

// Update stop loss suggestion based on entry and trade type
function updateStopLossSuggestion(pair, entryPrice, tradeType) {
  const slInput = document.getElementById('sl');
  
  if (pair === "EURUSD" || pair === "GBPUSD") {
    const slPrice = tradeType === 'buy' 
      ? (entryPrice - 0.0020).toFixed(5) // 20 pips
      : (entryPrice + 0.0020).toFixed(5);
    slInput.placeholder = slPrice;
  } else if (pair === "XAUUSD") {
    // For gold, use $5 stop loss
    const slPrice = tradeType === 'buy'
      ? (entryPrice - 5.00).toFixed(2)
      : (entryPrice + 5.00).toFixed(2);
    slInput.placeholder = slPrice;
  }
}

// Show toast notification
function showToast(message) {
  const toast = document.getElementById('toast');
  toast.textContent = message;
  toast.className = 'toast show';
  
  // Hide after 3 seconds
  setTimeout(() => {
    toast.classList.remove('show');
  }, 3000);
}

// Pair icons mapping - using real logo URLs
const pairIcons = {
  'EURUSD': 'https://cdn.jsdelivr.net/gh/atomiclabs/cryptocurrency-icons@1a63530be6e374711a8554f31b17e4cb92c25fa5/svg/color/eur.svg',
  'GBPUSD': 'https://cdn.jsdelivr.net/gh/atomiclabs/cryptocurrency-icons@1a63530be6e374711a8554f31b17e4cb92c25fa5/svg/color/gbp.svg',
  'XAUUSD': 'https://cryptologos.cc/logos/pax-gold-paxg-logo.svg'
};

// Update pair icon
function updatePairIcon(pair) {
  const pairIconElement = document.getElementById('pairIcon');
  pairIconElement.src = pairIcons[pair] || 'https://cdn.jsdelivr.net/gh/atomiclabs/cryptocurrency-icons@1a63530be6e374711a8554f31b17e4cb92c25fa5/svg/color/usd.svg';
  
  // Add animation
  pairIconElement.style.transform = 'scale(1.2)';
  setTimeout(() => {
    pairIconElement.style.transform = 'scale(1)';
  }, 200);
}

// Pair selection change event
document.getElementById('pair').addEventListener('change', (e) => {
  const selectedPair = e.target.value;
  
  // Update pair icon
  updatePairIcon(selectedPair);
  
  // Clear stop loss input when switching pairs
  const slInput = document.getElementById('sl');
  slInput.value = '';
  
  // Update market price and stop loss placeholder
  updateMarketPrice(selectedPair);
});

// Main calculate button event listener
document.getElementById('calculate').addEventListener('click', () => {
  // Get input values
  const pair = document.getElementById('pair').value;
  const entry = parseFloat(document.getElementById('entry').value);
  const stopLoss = parseFloat(document.getElementById('sl').value);
  const lotSize = parseFloat(document.getElementById('lot').value);
  
  // Validation checks
  if (!entry || isNaN(entry)) {
    showToast('Please enter a valid Entry Price');
    return;
  }
  
  if (!stopLoss || isNaN(stopLoss)) {
    showToast('Please enter a valid Stop Loss');
    return;
  }
  
  if (!lotSize || isNaN(lotSize)) {
    showToast('Please enter a valid Lot Size');
    return;
  }
  
  if (entry === stopLoss) {
    showToast('Entry Price and Stop Loss cannot be the same');
    return;
  }
  
  if (lotSize <= 0) {
    showToast('Lot Size must be greater than 0');
    return;
  }
  
  // Additional validation for realistic values
  if (pair === "EURUSD" || pair === "GBPUSD") {
    if (entry < 0.5 || entry > 3.0) {
      showToast('Entry Price seems unrealistic for ' + pair);
      return;
    }
    if (stopLoss < 0.5 || stopLoss > 3.0) {
      showToast('Stop Loss seems unrealistic for ' + pair);
      return;
    }
  } else if (pair === "XAUUSD") {
    if (entry < 500 || entry > 10000) {
      showToast('Entry Price seems unrealistic for Gold (typical range: 500-10000)');
      return;
    }
    if (stopLoss < 500 || stopLoss > 10000) {
      showToast('Stop Loss seems unrealistic for Gold (typical range: 500-10000)');
      return;
    }
  }
  
  if (lotSize > 100) {
    showToast('Lot Size seems too large (max recommended: 100)');
    return;
  }
  
  // Perform calculation
  const result = calculateRisk(entry, stopLoss, lotSize, pair);
  const dollarRisk = parseFloat(result.dollarRisk);
  const riskLevel = getRiskLevel(dollarRisk);
  
  // Display results
  document.getElementById('pipDistance').textContent = result.pipDistance;
  document.getElementById('dollarRisk').textContent = result.dollarRisk;
  
  const riskElement = document.getElementById('riskLevel');
  riskElement.textContent = riskLevel.text;
  riskElement.className = 'result-value ' + riskLevel.class;
  
  // Log for debugging (optional)
  console.log('Calculation Results:', {
    pair: pair,
    entry: entry,
    stopLoss: stopLoss,
    lotSize: lotSize,
    pipDistance: result.pipDistance,
    dollarRisk: result.dollarRisk,
    riskLevel: riskLevel.text
  });
});

// Calculate on Enter key press
document.querySelectorAll('input[type="number"]').forEach(input => {
  input.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') {
      document.getElementById('calculate').click();
    }
  });
});

// Initialize on page load
document.addEventListener('DOMContentLoaded', () => {
  // Set default lot size
  document.getElementById('lot').placeholder = '0.50';
  
  // Ensure Buy is selected by default
  document.getElementById('buy').checked = true;
  document.body.classList.remove('sell-mode');
  
  // Set initial pair icon
  updatePairIcon('EURUSD');
  
  // Load initial market price for EURUSD
  updateMarketPrice('EURUSD');
});
