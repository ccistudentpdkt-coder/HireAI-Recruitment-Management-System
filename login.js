// HireAI Login - connected to the Spring Boot API
const API_URL = "http://localhost:8080";

const loginForm = document.getElementById("loginForm");
const passwordInput = document.getElementById("password");
const togglePassword = document.getElementById("togglePassword");
const authCard = document.getElementById("authCard");
const message = document.getElementById("loginMessage");
const loginButton = document.getElementById("loginButton");

// Show / hide password
if (togglePassword && passwordInput) {
    togglePassword.addEventListener("click", () => {
        const showing = passwordInput.type === "password";
        passwordInput.type = showing ? "text" : "password";
        togglePassword.textContent = showing ? "🙈" : "👁";
    });
}

// Small card tilt effect
if (authCard) {
    authCard.addEventListener("mousemove", (event) => {
        const rect = authCard.getBoundingClientRect();
        const x = event.clientX - rect.left;
        const y = event.clientY - rect.top;
        const rotateX = (rect.height / 2 - y) / 25;
        const rotateY = (x - rect.width / 2) / 25;
        authCard.style.transform = `rotateX(${rotateX}deg) rotateY(${rotateY}deg)`;
    });
    authCard.addEventListener("mouseleave", () => {
        authCard.style.transform = "rotateX(0deg) rotateY(0deg)";
    });
}

function showMessage(text, success = false) {
    if (!message) return;
    message.textContent = text;
    message.style.color = success ? "#00f5a0" : "#ff6b6b";
}

if (loginForm) {
    loginForm.addEventListener("submit", async (event) => {
        event.preventDefault();

        const email = document.getElementById("email").value.trim();
        const pass = passwordInput.value;
        const role = document.getElementById("role").value;

        if (!email || !pass || !role) {
            showMessage("Please enter email, password and select your role.");
            return;
        }

        if (pass.length < 6) {
            showMessage("Password must contain at least 6 characters.");
            return;
        }

        const remember = document.getElementById("rememberMe");
        const originalButtonText = loginButton ? loginButton.textContent : "Login Now →";
        if (loginButton) {
            loginButton.disabled = true;
            loginButton.textContent = "Logging in...";
        }
        showMessage("Connecting to HireAI...");

        try {
            const response = await fetch(`${API_URL}/api/auth/login`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ email, password: pass, role })
            });

            const raw = await response.text();
            let result = {};
            try {
                result = raw ? JSON.parse(raw) : {};
            } catch {
                result = { message: raw };
            }

            if (!response.ok) {
                throw new Error(result.message || `Login failed (HTTP ${response.status}).`);
            }

            // Backend LoginResponse returns {id, name, email, role, message};
            // it does not currently issue a JWT token.
            const returnedRole = String(result.role || "").toUpperCase();
            if (!returnedRole || returnedRole !== role) {
                throw new Error("The server response role does not match the selected role.");
            }

            const storage = remember && remember.checked ? localStorage : sessionStorage;
            storage.setItem("role", returnedRole);
            storage.setItem("user", JSON.stringify(result));
            storage.setItem("userId", String(result.id ?? ""));

            showMessage(result.message || "Login successful! Opening dashboard...", true);

            window.setTimeout(() => {
                // The supplied frontend currently provides index.html as its main dashboard.
                window.location.href = "index.html";
            }, 700);

        } catch (error) {
            if (error instanceof TypeError) {
                showMessage("Cannot connect to backend. Check that Spring Boot is running at http://localhost:8080.");
            } else {
                showMessage(error.message || "Unable to login. Please try again.");
            }
        } finally {
            if (loginButton) {
                loginButton.disabled = false;
                loginButton.textContent = originalButtonText;
            }
        }
    });
}

const forgotPassword = document.getElementById("forgotPassword");
if (forgotPassword) {
    forgotPassword.addEventListener("click", (event) => {
        event.preventDefault();
        alert("Please contact the administrator to reset your password.");
    });
}
