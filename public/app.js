
const loginTab = document.getElementById("loginTab");
const registerTab = document.getElementById("registerTab");

const formTitle = document.getElementById("formTitle");
const formSubtitle = document.getElementById("formSubtitle");
const nameGroup = document.getElementById("nameGroup");
const submitBtn = document.getElementById("submitBtn");
const authForm = document.getElementById("authForm");
const message = document.getElementById("message");

let currentMode = "login";

loginTab.addEventListener("click", () => {
    currentMode = "login";

    loginTab.classList.add("active");
    registerTab.classList.remove("active");

    formTitle.textContent = "Welcome Back!";
    formSubtitle.textContent = "Sign in to continue your journey.";
    submitBtn.textContent = "Sign In";
    nameGroup.hidden = true;
    message.textContent = "";
});

registerTab.addEventListener("click", () => {
    currentMode = "register";

    registerTab.classList.add("active");
    loginTab.classList.remove("active");

    formTitle.textContent = "Create Account";
    formSubtitle.textContent = "Start organizing your work today.";
    submitBtn.textContent = "Create Account";
    nameGroup.hidden = false;
    message.textContent = "";
});

authForm.addEventListener("submit", async (e) => {
    e.preventDefault();

    const email = document.getElementById("email").value.trim();
    const password = document.getElementById("password").value;

    const name = document.getElementById("name").value.trim();

    if (currentMode === "register" && !name) {
        message.textContent = "Please enter your name.";
        return;
    }

    const endpoint = currentMode === "register"
        ? "/api/users/register"
        : "/api/users/login";

    const data = currentMode === "register"
        ? { name, email, password }
        : { email, password };

    try {
        submitBtn.disabled = true;
        submitBtn.textContent = "Please wait...";

        const response = await fetch(endpoint, {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify(data)
        });

        const result = await response.json();

        if (!response.ok) {
            throw new Error(result.message || "Something went wrong.");
        }

        if (currentMode === "login") {
            const token = result.token;

            if (!token) {
                throw new Error("Login succeeded but no token was returned.");
            }

            localStorage.setItem("token", token);

            message.style.color = "#4ade80";
            message.textContent = "Login successful!";

            window.location.href = "dashboard.html";
        } else {
            message.style.color = "#4ade80";
            message.textContent = "Registration successful! Please log in.";

            loginTab.click();
            authForm.reset();
        }

    } catch (error) {
        message.style.color = "#fb7185";
        message.textContent = error.message;
    } finally {
        submitBtn.disabled = false;
        submitBtn.textContent =
            currentMode === "register" ? "Create Account" : "Sign In";
    }
});
