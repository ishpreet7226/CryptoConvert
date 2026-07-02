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

  const amountInput = document.getElementById("amount");
  const currencySelect = document.getElementById("currency-select");
  const convertBtn = document.getElementById("convert-btn");
  const swapBtn = document.getElementById("swap-btn");
  const favoriteBtn = document.getElementById("favorite-btn");
  const favoritesList = document.getElementById("favorites-list");

  const exchangeRate = document.getElementById("exchange-rate");
  const convertedAmount = document.getElementById("converted-amount");
  const lastUpdated = document.getElementById("last-updated");

  let chartInstance = null; // For Chart.js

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
          `<option value="${coin.id}" data-symbol="${coin.symbol.toUpperCase()}">${coin.name} (${coin.symbol.toUpperCase()})</option>`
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

  async function convertCrypto() {

    const amount = parseFloat(amountInput.value);

    if (isNaN(amount) || amount <= 0) {
      alert("Please enter a valid amount.");
      return;
    }

    const crypto = cryptoSelect.value;
    const currency = currencySelect.value;

    try {

      const url =
        `https://api.coingecko.com/api/v3/simple/price?ids=${crypto}&vs_currencies=${currency}`;

      const response = await fetch(url);

      if (!response.ok) {
        throw new Error("Failed to fetch exchange rate.");
      }

      const data = await response.json();

      const rate = data[crypto][currency];

      const result = amount * rate;

      exchangeRate.textContent =
        `1 ${crypto.toUpperCase()} = ${new Intl.NumberFormat(
          "en-IN",
          {
            style: "currency",
            currency: currency.toUpperCase()
          }
        ).format(rate)}`;

      convertedAmount.textContent =
        new Intl.NumberFormat(
          "en-IN",
          {
            style: "currency",
            currency: currency.toUpperCase()
          }
        ).format(result);

      lastUpdated.textContent =
        new Date().toLocaleTimeString();

      // Fetch and draw historical chart data
      await drawChart(crypto, currency);

    }
    catch (error) {

      console.error(error);

      alert("Unable to fetch exchange rate.");

    }

  }

  // --- Favorites Logic ---
  const loadFavorites = () => {
    const favs = JSON.parse(localStorage.getItem('favorites')) || [];
    renderFavorites(favs);
  };

  const saveFavorite = () => {
    const cryptoId = cryptoSelect.value;
    const cryptoSymbol = cryptoSelect.options[cryptoSelect.selectedIndex]?.dataset.symbol || cryptoId.toUpperCase();
    const currency = currencySelect.value.toUpperCase();

    let favs = JSON.parse(localStorage.getItem('favorites')) || [];
    const newFav = { cryptoId, cryptoSymbol, currency };

    // Check if already exists
    if (!favs.some(f => f.cryptoId === cryptoId && f.currency === currency)) {
      favs.push(newFav);
      localStorage.setItem('favorites', JSON.stringify(favs));
      renderFavorites(favs);
    } else {
      alert("This pair is already in your favorites.");
    }
  };

  const renderFavorites = (favs) => {
    if (!favoritesList) return;
    favoritesList.innerHTML = favs.map(fav => `
      <li class="favorite-pill glass-card" style="cursor:pointer;" data-crypto="${fav.cryptoId}" data-currency="${fav.currency}">
        <span>${fav.cryptoSymbol}</span>
        <span class="favorite-arrow" aria-hidden="true">→</span>
        <span>${fav.currency}</span>
      </li>
    `).join('');

    // Add click listeners to apply favorite
    favoritesList.querySelectorAll('.favorite-pill').forEach(pill => {
      pill.addEventListener('click', () => {
        cryptoSelect.value = pill.dataset.crypto;
        currencySelect.value = pill.dataset.currency.toLowerCase();
        // Trigger conversion automatically if amount exists
        if (amountInput.value) convertCrypto();
      });
    });
  };

  if (favoriteBtn) {
    favoriteBtn.addEventListener('click', saveFavorite);
  }

  // Initial load
  loadFavorites();

  // --- Chart.js Logic ---
  const drawChart = async (cryptoId, currency) => {
    try {
      const url = `https://api.coingecko.com/api/v3/coins/${cryptoId}/market_chart?vs_currency=${currency}&days=7`;
      const response = await fetch(url);
      if (!response.ok) throw new Error("Failed to fetch chart data");

      const data = await response.json();
      const prices = data.prices;

      const labels = prices.map(p => {
        const date = new Date(p[0]);
        return `${date.getMonth() + 1}/${date.getDate()}`;
      });
      const dataPoints = prices.map(p => p[1]);

      const ctx = document.getElementById('historyChart');
      if (!ctx) return;

      if (chartInstance) {
        chartInstance.destroy();
      }

      chartInstance = new Chart(ctx, {
        type: 'line',
        data: {
          labels: labels,
          datasets: [{
            label: `${cryptoId.toUpperCase()} Price in ${currency.toUpperCase()} (7 Days)`,
            data: dataPoints,
            borderColor: '#3b82f6',
            backgroundColor: 'rgba(59, 130, 246, 0.1)',
            borderWidth: 2,
            fill: true,
            tension: 0.1,
            pointRadius: 0,
            pointHoverRadius: 4
          }]
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          interaction: {
            mode: 'index',
            intersect: false,
          },
          plugins: {
            legend: {
              labels: { color: '#f8fafc' }
            }
          },
          scales: {
            x: {
              ticks: { color: '#94a3b8', maxTicksLimit: 7 },
              grid: { color: 'rgba(255, 255, 255, 0.1)' }
            },
            y: {
              ticks: { color: '#94a3b8' },
              grid: { color: 'rgba(255, 255, 255, 0.1)' }
            }
          }
        }
      });
    } catch (err) {
      console.error(err);
    }
  };

  // --- Swap Logic ---
  if (swapBtn) {
    swapBtn.addEventListener('click', () => {
      alert("Swap feature currently disabled for differing asset types (crypto vs fiat).");
    });
  }

  // Auto-refresh every 60 seconds.
  setInterval(loadMarketData, REFRESH_INTERVAL_MS);

  convertBtn.addEventListener("click", convertCrypto);

});