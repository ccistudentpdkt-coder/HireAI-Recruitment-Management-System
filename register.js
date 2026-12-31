const API_BASE = "http://localhost:8080/api";

let selectedRole = "CANDIDATE";


// ===================================
// 1. PARTICLE ANIMATION
// ===================================

const particles = document.getElementById("particles");

for (let i = 0; i < 45; i++) {

    const particle = document.createElement("div");

    particle.className = "particle";

    particle.style.left = Math.random() * 100 + "%";

    particle.style.animationDuration =
        (5 + Math.random() * 10) + "s";

    particle.style.animationDelay =
        Math.random() * 8 + "s";

    particles.appendChild(particle);

}



// ===================================
// 2. 3D ROBOT MOUSE ANIMATION
// ===================================

const robot = document.querySelector(".robot");

const pupils = document.querySelectorAll(".pupil");

document.addEventListener("mousemove", function(event) {

    const x = (event.clientX / window.innerWidth - 0.5) * 20;

    const y = (event.clientY / window.innerHeight - 0.5) * 15;

    robot.style.transform =
        `translateY(-5px) rotateY(${x}deg) rotateX(${-y}deg)`;


    const eyeX = (event.clientX / window.innerWidth - 0.5) * 8;

    const eyeY = (event.clientY / window.innerHeight - 0.5) * 5;

    pupils.forEach(pupil => {

        pupil.style.transform =
            `translate(${eyeX}px, ${eyeY}px)`;

    });

});



// ===================================
// 3. ROLE SELECTION
// ===================================

const roleButtons = document.querySelectorAll(".role-option");

const candidateFields =
    document.getElementById("candidateFields");

const recruiterFields =
    document.getElementById("recruiterFields");


function setRequired(ids, required) {

    ids.forEach(id => {

        document.getElementById(id).required = required;

    });

}


function selectRole(role) {

    selectedRole = role;

    roleButtons.forEach(button => {

        button.classList.toggle(
            "active",
            button.dataset.role === role
        );

    });


    if (role === "CANDIDATE") {

        candidateFields.classList.remove("hidden");

        recruiterFields.classList.add("hidden");

        setRequired(
            ["education", "candidateLocation"],
            true
        );

        setRequired(
            [
                "companyName",
                "designation",
                "recruiterLocation"
            ],
            false
        );

    }

    else {

        candidateFields.classList.add("hidden");

        recruiterFields.classList.remove("hidden");

        setRequired(
            ["education", "candidateLocation"],
            false
        );

        setRequired(
            [
                "companyName",
                "designation",
                "recruiterLocation"
            ],
            true
        );

    }

}


roleButtons.forEach(button => {

    button.addEventListener("click", () => {

        selectRole(button.dataset.role);

    });

});



// ===================================
// 4. PASSWORD SHOW / HIDE
// ===================================

document.querySelectorAll(".password-toggle")
    .forEach(button => {

        button.addEventListener("click", function() {

            const target =
                document.getElementById(this.dataset.target);

            const icon = this.querySelector("i");

            if (target.type === "password") {

                target.type = "text";

                icon.className = "bi bi-eye-slash";

            }

            else {

                target.type = "password";

                icon.className = "bi bi-eye";

            }

        });

    });



// ===================================
// 5. PASSWORD STRENGTH
// ===================================

const passwordInput =
    document.getElementById("password");

const strengthBars =
    document.querySelectorAll(".strength-bars span");

const strengthText =
    document.getElementById("strengthText");


passwordInput.addEventListener("input", function() {

    const password = this.value;

    let score = 0;

    if (password.length >= 8) score++;

    if (/[A-Z]/.test(password)) score++;

    if (/[a-z]/.test(password) && /[0-9]/.test(password)) score++;

    if (/[^A-Za-z0-9]/.test(password)) score++;


    strengthBars.forEach((bar, index) => {

        bar.classList.toggle(
            "active",
            index < score
        );

    });


    const labels = [
        "Password strength",
        "Weak password",
        "Fair password",
        "Good password",
        "Strong password"
    ];

    strengthText.textContent = labels[score];

});



// ===================================
// 6. PHONE VALIDATION
// ===================================

document.getElementById("phone")
    .addEventListener("input", function() {

        this.value = this.value
            .replace(/\D/g, "")
            .slice(0, 10);

    });



// ===================================
// 7. FORM SUBMISSION
// ===================================

const registerForm =
    document.getElementById("registerForm");

const registerButton =
    document.getElementById("registerButton");

const registerMessage =
    document.getElementById("registerMessage");


function showMessage(message, type) {

    registerMessage.textContent = message;

    registerMessage.className =
        "register-message " + type;

}


registerForm.addEventListener("submit", async function(event) {

    event.preventDefault();

    showMessage("", "");


    const fullName =
        document.getElementById("fullName").value.trim();

    const email =
        document.getElementById("email").value.trim();

    const phone =
        document.getElementById("phone").value.trim();

    const password =
        document.getElementById("password").value;

    const confirmPassword =
        document.getElementById("confirmPassword").value;


    // Basic validation

    if (fullName.length < 3) {

        showMessage(
            "Please enter a valid full name.",
            "error"
        );

        return;

    }


    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {

        showMessage(
            "Please enter a valid email address.",
            "error"
        );

        return;

    }


    if (!/^\d{10}$/.test(phone)) {

        showMessage(
            "Phone number must contain 10 digits.",
            "error"
        );

        return;

    }


    if (password.length < 8) {

        showMessage(
            "Password must contain at least 8 characters.",
            "error"
        );

        return;

    }


    if (password !== confirmPassword) {

        showMessage(
            "Password and Confirm Password do not match.",
            "error"
        );

        return;

    }


    if (!document.getElementById("terms").checked) {

        showMessage(
            "Please accept the Terms and Conditions.",
            "error"
        );

        return;

    }



    // Common Data

    const commonData = {

        fullName: fullName,

        email: email,

        phone: phone,

        password: password

    };


    let endpoint;

    let requestData;


    // Candidate Registration

    if (selectedRole === "CANDIDATE") {

        endpoint = `${API_BASE}/candidate/register`;

        requestData = {

            ...commonData,

            skills:
                document.getElementById("skills").value.trim(),

            education:
                document.getElementById("education").value.trim(),

            experienceYears: Number(
                document.getElementById("experienceYears").value
            ),

            candidateLocation:
                document.getElementById("candidateLocation").value.trim()

        };

    }


    // Recruiter Registration

    else {

        endpoint = `${API_BASE}/recruiter/register`;

        requestData = {

            ...commonData,

            companyName:
                document.getElementById("companyName").value.trim(),

            designation:
                document.getElementById("designation").value.trim(),

            companyWebsite:
                document.getElementById("companyWebsite").value.trim(),

            recruiterLocation:
                document.getElementById("recruiterLocation").value.trim()

        };

    }



    // API Request

    try {

        registerButton.disabled = true;

        registerButton.querySelector("span").textContent =
            "Creating Account...";


        const response = await fetch(endpoint, {

            method: "POST",

            headers: {

                "Content-Type": "application/json"

            },

            body: JSON.stringify(requestData)

        });


        const result = await response.json().catch(() => ({}));


        if (!response.ok) {

            throw new Error(
                result.message ||
                result.error ||
                "Registration failed. Please check your details."
            );

        }


        showMessage(
            "Account created successfully! Redirecting to login...",
            "success"
        );


        registerForm.reset();

        setTimeout(() => {

            window.location.href = "login.html";

        }, 1500);


    }

    catch(error) {

        console.error("Registration Error:", error);

        showMessage(
            error.message || "Unable to connect to server.",
            "error"
        );

    }

    finally {

        registerButton.disabled = false;

        registerButton.querySelector("span").textContent =
            "Create Account";

    }

});



// ===================================
// 8. INITIALIZE
// ===================================

document.addEventListener("DOMContentLoaded", function() {

    selectRole("CANDIDATE");

});