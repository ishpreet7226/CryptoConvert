// =========================================================
// CryptoConvert — Dashboard
// Only handles: route protection, username display, logout.
// No API calls, no conversion logic, no favorites logic yet.
// =========================================================

document.addEventListener('DOMContentLoaded', () => {

  /**
   * Route protection.
   * If the user is not logged in (per sessionStorage), bounce
   * them back to the login page before showing any dashboard UI.
   */
  const isLoggedIn = sessionStorage.getItem('loggedIn') === 'true';

  if (!isLoggedIn) {
    window.location.href = 'index.html';
    return; // Stop running the rest of the script.
  }

  /**
   * Display the logged-in username in the navbar.
   * Falls back to a generic greeting if none is stored.
   */
  const welcomeMessage = document.getElementById('welcome-message');
  const username = sessionStorage.getItem('username');

  welcomeMessage.textContent = username
    ? `Welcome, ${username}`
    : 'Welcome';

  /**
   * Logout: clear the session and return to the login page.
   */
  const logoutBtn = document.getElementById('logout-btn');

  logoutBtn.addEventListener('click', () => {
    sessionStorage.clear();
    window.location.href = 'index.html';
  });

  // =======================================================
  // Live market data (CoinGecko)
  // =======================================================

  const COINGECKO_URL =
    'https://api.coingecko.com/api/v3/coins/markets' +
    '?vs_currency=inr&ids=bitcoin,ethereum,solana,dogecoin,ripple' +
    '&order=market_cap_desc&per_page=5&page=1&sparkline=false';

  const REFRESH_INTERVAL_MS = 60 * 1000; // 60 seconds

  const marketGrid = document.getElementById('market-grid');
  const marketStatus = document.getElementById('market-status');
  const marketLastUpdated = document.getElementById('market-last-updated');
  const cryptoSelect = document.getElementById('crypto-select');

  /**
   * Format a number as Indian Rupees, matching the placeholder
   * style already used elsewhere on the dashboard (₹ symbol).
   * @param {number} value
   * @returns {string}
   */
  const formatPrice = (value) => {
    const formatted = new Intl.NumberFormat('en-IN', {
      maximumFractionDigits: value < 1 ? 4 : 2,
    }).format(value);
    return `₹${formatted}`;
  };

  /**
   * Format the 24h price change percentage with a leading sign.
   * @param {number} value
   * @returns {string}
   */
  const formatChange = (value) => {
    const rounded = value.toFixed(1);
    return value >= 0 ? `+${rounded}%` : `${rounded}%`;
  };

  /**
   * Build the market card markup for a single coin.
   * @param {object} coin - A coin object from the CoinGecko response.
   * @returns {string} HTML string for one market card.
   */
  const buildMarketCard = (coin) => {
    const changeValue = coin.price_change_percentage_24h ?? 0;
    const changeClass = changeValue >= 0 ? 'market-change-up' : 'market-change-down';

    return `
      <article class="market-card glass-card">
        <div class="market-card-top">
          <img class="market-icon market-icon-img" src="${coin.image}" alt="" width="34" height="34">
          <span class="market-name">${coin.name} <span class="market-symbol">(${coin.symbol.toUpperCase()})</span></span>
        </div>
        <p class="market-price">${formatPrice(coin.current_price)}</p>
        <p class="market-change ${changeClass}">${formatChange(changeValue)}</p>
      </article>
    `;
  };

  /**
   * Populate the "Cryptocurrency" dropdown in the converter card
   * using the live coin list instead of the hardcoded options.
   * @param {Array<object>} coins
   */
  const populateCryptoDropdown = (coins) => {
    if (!cryptoSelect) return;

    cryptoSelect.innerHTML = coins
      .map(
        (coin) =>
          `<option value="${coin.symbol.toUpperCase()}">${coin.name} (${coin.symbol.toUpperCase()})</option>`
      )
      .join('');
  };

  /**
   * Show the current time as "Updated: H:MM AM/PM" next to the
   * Live Market heading.
   */
  const updateMarketTimestamp = () => {
    if (!marketLastUpdated) return;

    const now = new Date();
    const time = now.toLocaleTimeString('en-US', {
      hour: 'numeric',
      minute: '2-digit',
      hour12: true,
    });

    marketLastUpdated.textContent = `Updated: ${time}`;
  };

  /**
   * Fetch live market data from CoinGecko and render it into
   * the market cards and crypto dropdown. Shows a loading state
   * while the request is in flight and an error message if it fails.
   */
  const loadMarketData = async () => {
    marketStatus.textContent = 'Loading market data...';
    marketStatus.classList.remove('is-error', 'is-hidden');

    try {
      const response = await fetch(COINGECKO_URL);

      if (!response.ok) {
        throw new Error(`CoinGecko request failed with status ${response.status}`);
      }

      const coins = await response.json();

      if (!Array.isArray(coins) || coins.length === 0) {
        throw new Error('CoinGecko returned no market data.');
      }

      // Render market cards.
      marketGrid.innerHTML = '';
      coins.forEach((coin) => {
        marketGrid.insertAdjacentHTML('beforeend', buildMarketCard(coin));
      });

      // Populate the crypto dropdown from the same data.
      populateCryptoDropdown(coins);

      // Update timestamps and hide the status line.
      updateMarketTimestamp();
      marketStatus.classList.add('is-hidden');
    } catch (error) {
      console.error('Failed to load market data:', error);
      marketStatus.textContent = 'Unable to load cryptocurrency data. Please try again later.';
      marketStatus.classList.remove('is-hidden');
      marketStatus.classList.add('is-error');
    }
  };

  // Initial fetch on page load.
  loadMarketData();

  // Auto-refresh every 60 seconds.
  setInterval(loadMarketData, REFRESH_INTERVAL_MS);

});