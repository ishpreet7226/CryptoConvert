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

});