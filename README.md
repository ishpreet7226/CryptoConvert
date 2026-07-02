# 📈 CryptoConvert

![CryptoConvert Dashboard](./logo.png)

A modern, fast, and secure **Cryptocurrency to Fiat Converter** web application. Built with vanilla web technologies and powered by the [CoinGecko API](https://www.coingecko.com/en/api), CryptoConvert allows users to instantly check live exchange rates, view historical price trends, and manage their favorite currency pairs.

---

## 🌟 Features

- **🔒 Secure Authentication:** Local JSON-based user authentication system ensuring restricted access to the dashboard.
- **💱 Real-time Conversion:** Accurate, up-to-the-minute cryptocurrency to fiat currency conversion powered by CoinGecko.
- **📊 Interactive Price Charts:** 7-day historical price trend visualizations integrated via [Chart.js](https://www.chartjs.org/).
- **⭐ Favorite Pairs:** Save your most frequently used trading pairs using LocalStorage for quick access across sessions.
- **🔄 Auto-Refresh Data:** Market rates and statistics auto-update every 60 seconds.
- **💎 Modern UI/UX:** Sleek glassmorphism aesthetic built with pure CSS and a responsive layout for mobile and desktop screens.

---

## 🛠️ Tech Stack

- **Frontend:** HTML5, Vanilla JavaScript (ES6+), CSS3 (Glassmorphism, Flexbox, Grid)
- **Data Visualization:** Chart.js
- **API Integration:** CoinGecko REST API v3
- **Data Storage:** LocalStorage (for favorites) & JSON (for mocked user authentication)

---

## 🚀 Getting Started

Follow these steps to set up the project locally on your machine.

### Prerequisites

You simply need a modern web browser and a local server environment (like VSCode Live Server, Node's `http-server`, or similar) to handle the `fetch()` requests properly due to CORS policies.

### Installation

1. **Clone the repository:**
   ```bash
   git clone https://github.com/ishpreet7226/CryptoConvert.git
   ```

2. **Navigate to the project directory:**
   ```bash
   cd CryptoConvert
   ```

3. **Start a local development server:**
   - If you use VSCode, you can use the **Live Server** extension.
   - Alternatively, using `npx`:
     ```bash
     npx http-server .
     ```

4. **Open your browser:**
   Navigate to `http://localhost:8080` (or whichever port your local server provides).

---

## 🔐 Demo Credentials

To access the dashboard, you can use one of the pre-configured mock user accounts from `data/users.json`:

| Username | Password |
| :--- | :--- |
| `admin` | `password123` |
| `testuser` | `securepass` |
| `student` | `jsbasiç2026` |

---

## 📂 Project Structure

```
CryptoConvert/
├── css/
│   ├── dashboard.css    # Styles for the main dashboard view
│   ├── login.css        # Styles for the login portal
│   └── style.css        # Global CSS tokens and resets
├── data/
│   └── users.json       # Mock database for user credentials
├── js/
│   ├── dashboard.js     # Chart rendering, API fetching, and dashboard logic
│   └── login.js         # Authentication logic and validation
├── dashboard.html       # The main converter dashboard interface
├── index.html           # Login page
├── logo.png             # App logo
└── README.md            # Project documentation
```

---

## 🤝 Contributing

Contributions, issues, and feature requests are welcome! Feel free to check the [issues page](https://github.com/ishpreet7226/CryptoConvert/issues).

1. Fork the project.
2. Create your feature branch (`git checkout -b feature/AmazingFeature`).
3. Commit your changes (`git commit -m 'feat: Add some AmazingFeature'`).
4. Push to the branch (`git push origin feature/AmazingFeature`).
5. Open a Pull Request.

---

## 📜 License

This project is licensed under the MIT License.

---
*Built with ❤️ for the BEE class project.*
