const API_URL = "http://localhost:8080";

const registerForm = document.getElementById("registerForm");

const authCard = document.getElementById("authCard");

// 3D Mouse Effect

authCard.addEventListener("mousemove", (event) => {

    const rect = authCard.getBoundingClientRect();

    const x = event.clientX - rect.left;
    const y = event.clientY - rect.top;

    const rotateX = (rect.height / 2 - y) / 35;
    const rotateY = (x - rect.width / 2) / 35;

    authCard.style.transform =
        `rotateX(${rotateX}deg) rotateY(${rotateY}deg)`;

});

authCard.addEventListener("mouseleave", () => {

    authCard.style.transform = "rotateX(0deg) rotateY(0deg)";

});

// Registration

registerForm.addEventListener("submit", async (event) => {

    event.preventDefault();

    const fullName = document.getElementById("fullName").value.trim();
    const email = document.getElementById("email").value.trim();
    const phone = document.getElementById("phone").value.trim();
    const role = document.getElementById("role").value;

    const password = document.getElementById("password").value;
    const confirmPassword = document.getElementById("confirmPassword").value;

    const message = document.getElementById("registerMessage");

    if (password.length < 6) {
        message.textContent = "Password must contain at least 6 characters.";
        message.style.color = "#ff6b6b";
        return;
    }

    if (password !== confirmPassword) {
        message.textContent = "Passwords do not match!";
        message.style.color = "#ff6b6b";
        return;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        message.textContent = "Enter a valid email address.";
        message.style.color = "#ff6b6b";
        return;
    }

    if (!/^\d{10}$/.test(phone)) {
        message.textContent = "Enter a valid 10-digit phone number.";
        message.style.color = "#ff6b6b";
        return;
    }

    const userData = {
        fullName,
        email,
        phone,
        password
    };

    let endpoint = "";

    if (role === "CANDIDATE") {

        endpoint = "/api/candidate/register";

    } else if (role === "RECRUITER") {

        endpoint = "/api/recruiter/register";

    } else {

        message.textContent = "Please select a valid role.";
        message.style.color = "#ff6b6b";
        return;

    }

    try {

        message.textContent = "Creating your account...";
        message.style.color = "#00d4ff";

        const response = await fetch(`${API_URL}${endpoint}`, {

            method: "POST",

            headers: {
                "Content-Type": "application/json"
            },

            body: JSON.stringify(userData)

        });

        const result = await response.json();

        if (!response.ok) {
            throw new Error(result.message || "Registration failed");
        }

        message.textContent = "Registration successful!";
        message.style.color = "#00f5a0";

        setTimeout(() => {
            window.location.href = "login.html";
        }, 1500);

    } catch (error) {

        message.textContent = error.message || "Server connection failed.";
        message.style.color = "#ff6b6b";

    }

});