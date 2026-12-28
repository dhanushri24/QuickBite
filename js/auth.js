import { supabase } from "./supabaseClient.js";

// Get HTML elements
const loginForm = document.getElementById("loginForm");
const signupForm = document.getElementById("signupForm");

const authTitle = document.getElementById("authTitle");
const authSubtitle = document.getElementById("authSubtitle");

const switchAuth = document.getElementById("switchAuth");
const switchText = document.getElementById("switchText");

const authMessage = document.getElementById("authMessage");

let isSignup = false;

// Display messages safely
function showMessage(message, isError = false) {
    authMessage.textContent = message;
    authMessage.style.color = isError ? "#dc2626" : "#16a34a";
}

// Switch between Login and Signup
switchAuth.addEventListener("click", () => {
    isSignup = !isSignup;

    loginForm.hidden = isSignup;
    signupForm.hidden = !isSignup;

    authTitle.textContent = isSignup ? "Create Account" : "Welcome Back!";

    authSubtitle.textContent = isSignup
        ? "Join QuickBite and enjoy delicious food."
        : "Login to continue ordering delicious food.";

    switchText.textContent = isSignup
        ? "Already have an account?"
        : "Don't have an account?";

    switchAuth.textContent = isSignup ? "Login" : "Sign Up";

    showMessage("");
});

// LOGIN
loginForm.addEventListener("submit", async (event) => {
    event.preventDefault();

    const button = loginForm.querySelector('button[type="submit"]');

    const email = document.getElementById("loginEmail").value.trim();
    const password = document.getElementById("loginPassword").value;

    button.disabled = true;
    button.textContent = "Logging in...";

    try {
        const { error } = await supabase.auth.signInWithPassword({
            email,
            password
        });

        if (error) throw error;

        showMessage("Login successful! Redirecting...");

        window.location.href = "index.html";

    } catch (error) {
        showMessage(error.message, true);
    } finally {
        button.disabled = false;
        button.textContent = "Login";
    }
});

// SIGNUP
signupForm.addEventListener("submit", async (event) => {
    event.preventDefault();

    const button = signupForm.querySelector('button[type="submit"]');

    const name = document.getElementById("signupName").value.trim();
    const email = document.getElementById("signupEmail").value.trim();
    const password = document.getElementById("signupPassword").value;

    button.disabled = true;
    button.textContent = "Creating account...";

    try {
        const { data, error } = await supabase.auth.signUp({
            email,
            password,
            options: {
                data: {
                    full_name: name
                }
            }
        });

        if (error) throw error;

        if (data.session) {
            showMessage("Account created successfully! Redirecting...");
            window.location.href = "index.html";
        } else {
            showMessage("Account created! Please check your email to confirm your account.");
        }

    } catch (error) {
        showMessage(error.message, true);
    } finally {
        button.disabled = false;
        button.textContent = "Create Account";
    }
});