// =========================================================
// CryptoConvert - Login Authentication
// Reads credentials from users.json using fetch()
// =========================================================

document.addEventListener("DOMContentLoaded", () => {
    const form = document.getElementById("login-form");
    const usernameInput = document.getElementById("username");
    const passwordInput = document.getElementById("password");
    const formMessage = document.getElementById("form-message");
    const togglePasswordBtn = document.getElementById("toggle-password");

    // Display message
    function showMessage(message, isError = true) {
        formMessage.textContent = message;
        formMessage.classList.add("is-visible");

        if (isError) {
            formMessage.style.color = "#ff6b6b";
        } else {
            formMessage.style.color = "#4ade80";
        }
    }

    // Clear message
    function clearMessage() {
        formMessage.textContent = "";
        formMessage.classList.remove("is-visible");
    }

    // Show/Hide Password
    togglePasswordBtn.addEventListener("click", () => {
        const hidden = passwordInput.type === "password";

        passwordInput.type = hidden ? "text" : "password";

        togglePasswordBtn.setAttribute(
            "aria-label",
            hidden ? "Hide password" : "Show password"
        );

        togglePasswordBtn.querySelector(".toggle-icon").textContent =
            hidden ? "🙈" : "👁️";
    });

    // Login Form
    form.addEventListener("submit", async (e) => {
        e.preventDefault();

        clearMessage();

        const username = usernameInput.value.trim();
        const password = passwordInput.value;

        // Validation
        if (username === "") {
            showMessage("Please enter your username.");
            usernameInput.focus();
            return;
        }

        if (password === "") {
            showMessage("Please enter your password.");
            passwordInput.focus();
            return;
        }

        try {
            // Read users.json
            const response = await fetch("data/users.json");

            if (!response.ok) {
                throw new Error("Unable to load users.");
            }

            const users = await response.json();

            // Check credentials
            const validUser = users.find(
                (user) =>
                    user.username === username &&
                    user.password === password
            );

            if (validUser) {
                showMessage("Login successful! Redirecting...", false);

                // Save login status (optional but recommended)
                sessionStorage.setItem("loggedIn", "true");
                sessionStorage.setItem("username", username);

                setTimeout(() => {
                    window.location.href = "dashboard.html";
                }, 1000);

            } else {
                showMessage("Invalid username or password.");
            }

        } catch (error) {
            console.error(error);
            showMessage("Unable to load user database.");
        }
    });
});