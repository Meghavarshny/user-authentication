// API base URL - adjust this if your backend runs on a different port
const API_BASE_URL = window.location.origin + "/api/auth";

// DOM Elements
const loginForm = document.getElementById("login-form");
const registerForm = document.getElementById("register-form");
const showLoginBtn = document.getElementById("show-login");
const showRegisterBtn = document.getElementById("show-register");
const loginMessage = document.getElementById("login-message");
const registerMessage = document.getElementById("register-message");
const profileSection = document.getElementById("profile-section");
const profileInfo = document.getElementById("profile-info");
const logoutJwtBtn = document.getElementById("logout-jwt");

// Check if user is already logged in (JWT)
document.addEventListener("DOMContentLoaded", () => {
  const token = localStorage.getItem("token");
  if (token) {
    showProfile();
  }

  // Check if we're on the Auth0 callback page
  if (window.location.search.includes("code=")) {
    // This is an Auth0 callback, let the backend handle it
    return;
  }
});

// Form toggle functionality
showLoginBtn.addEventListener("click", () => {
  loginForm.style.display = "block";
  registerForm.style.display = "none";
  showLoginBtn.classList.add("active");
  showRegisterBtn.classList.remove("active");
});

showRegisterBtn.addEventListener("click", () => {
  loginForm.style.display = "none";
  registerForm.style.display = "block";
  showRegisterBtn.classList.add("active");
  showLoginBtn.classList.remove("active");
});

// Login form submission
loginForm.addEventListener("submit", async (e) => {
  e.preventDefault();

  const email = document.getElementById("login-email").value;
  const password = document.getElementById("login-password").value;

  try {
    const response = await fetch(`${API_BASE_URL}/login`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ email, password }),
    });

    const data = await response.json();

    if (response.ok) {
      // Save token to localStorage
      localStorage.setItem("token", data.data.token);

      // Show success message
      showMessage(loginMessage, "Login successful! Redirecting...", "success");

      // Clear form
      loginForm.reset();

      // Show profile after a short delay
      setTimeout(() => {
        showProfile();
      }, 1000);
    } else {
      showMessage(loginMessage, data.message || "Login failed", "error");
    }
  } catch (error) {
    showMessage(loginMessage, "Network error. Please try again.", "error");
    console.error("Login error:", error);
  }
});

// Registration form submission
registerForm.addEventListener("submit", async (e) => {
  e.preventDefault();

  const username = document.getElementById("register-username").value;
  const email = document.getElementById("register-email").value;
  const password = document.getElementById("register-password").value;

  try {
    const response = await fetch(`${API_BASE_URL}/register`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ username, email, password }),
    });

    const data = await response.json();

    if (response.ok) {
      showMessage(
        registerMessage,
        "Registration successful! You can now login.",
        "success"
      );

      // Clear form
      registerForm.reset();

      // Switch to login form after a short delay
      setTimeout(() => {
        showLoginBtn.click();
      }, 2000);
    } else {
      showMessage(
        registerMessage,
        data.message || "Registration failed",
        "error"
      );
    }
  } catch (error) {
    showMessage(registerMessage, "Network error. Please try again.", "error");
    console.error("Registration error:", error);
  }
});

// Logout JWT user
logoutJwtBtn.addEventListener("click", () => {
  localStorage.removeItem("token");
  profileSection.style.display = "none";
  showLoginBtn.click();
  loginForm.style.display = "block";
});

// Function to show user profile
async function showProfile() {
  const token = localStorage.getItem("token");

  if (!token) {
    return;
  }

  try {
    const response = await fetch(`${API_BASE_URL}/profile`, {
      method: "GET",
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });

    const data = await response.json();

    if (response.ok) {
      // Hide forms and show profile
      document.querySelector(".form-container").style.display = "none";
      document.querySelector(".social-login").style.display = "none";
      document.querySelector(".divider").style.display = "none";
      profileSection.style.display = "block";

      // Display user info
      profileInfo.innerHTML = `
                <p><strong><i class="fas fa-id-card"></i> User ID:</strong> <span>${data.data.user.id}</span></p>
                <p><strong><i class="fas fa-user"></i> Username:</strong> <span>${data.data.user.username}</span></p>
                <p><strong><i class="fas fa-envelope"></i> Email:</strong> <span>${data.data.user.email}</span></p>
                <p><strong><i class="fas fa-key"></i> Authentication Type:</strong> <span>JWT Token</span></p>
            `;
    } else {
      // Token might be invalid, remove it
      localStorage.removeItem("token");
      showMessage(
        loginMessage,
        "Session expired. Please login again.",
        "error"
      );
    }
  } catch (error) {
    console.error("Profile fetch error:", error);
    localStorage.removeItem("token");
  }
}

// Function to show messages
function showMessage(element, message, type) {
  element.textContent = message;
  element.className = `message ${type}`;

  // Clear message after 5 seconds
  setTimeout(() => {
    element.textContent = "";
    element.className = "message";
  }, 5000);
}
