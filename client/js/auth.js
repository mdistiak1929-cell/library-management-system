<!-- Module: Authentication & Access Control | Developed by: Nusrat Jahan (ID:2241081278) -->
// ১. Password Show / Hide টগল হেল্পার
function setupPasswordToggle(toggleId, inputId) {
    const toggleBtn = document.getElementById(toggleId);
    const inputField = document.getElementById(inputId);

    if (toggleBtn && inputField) {
        toggleBtn.addEventListener('click', () => {
            const isPassword = inputField.type === 'password';
            inputField.type = isPassword ? 'text' : 'password';
            toggleBtn.textContent = isPassword ? 'Hide' : 'Show';
        });
    }
}

setupPasswordToggle('togglePassword', 'password');
setupPasswordToggle('togglePin', 'recoveryPin');
setupPasswordToggle('toggleNewPassword', 'newPassword');

// ২. Admin Login সাবমিট
const loginForm = document.getElementById('loginForm');
if (loginForm) {
    loginForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const email = document.getElementById('email').value.trim();
        const password = document.getElementById('password').value;

        try {
            const response = await fetch('/api/login', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ email, password })
            });

            const data = await response.json();

            if (response.ok && data.success) {
                localStorage.setItem('user', JSON.stringify(data.user));
                window.location.href = 'dashboard.html';
            } else {
                alert(data.message || 'ইমেইল বা পাসওয়ার্ড ভুল!');
            }
        } catch (error) {
            console.error('Login Error:', error);
            alert('সার্ভারের সাথে সংযোগ করা যাচ্ছে না!');
        }
    });
}

// ৩. Forgot Password Modal ওপেন ও ক্লোজ
const forgotPassLink = document.getElementById('forgotPassLink');
const resetModal = document.getElementById('resetModal');
const closeResetModal = document.getElementById('closeResetModal');
const resetPasswordForm = document.getElementById('resetPasswordForm');

if (forgotPassLink) {
    forgotPassLink.addEventListener('click', (e) => {
        e.preventDefault();
        resetModal.style.display = 'flex';
    });
}

if (closeResetModal) {
    closeResetModal.addEventListener('click', () => {
        resetModal.style.display = 'none';
    });
}

// ৪. Master Recovery PIN দিয়ে নতুন পাসওয়ার্ড আপডেট
if (resetPasswordForm) {
    resetPasswordForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const email = document.getElementById('resetEmail').value.trim();
        const recoveryPin = document.getElementById('recoveryPin').value.trim();
        const newPassword = document.getElementById('newPassword').value;

        try {
            const response = await fetch('/api/reset-password', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ email, recoveryPin, newPassword })
            });

            const data = await response.json();
            alert(data.message);

            if (response.ok && data.success) {
                resetModal.style.display = 'none';
                resetPasswordForm.reset();
                // রিসেটের পর টগল টেক্সট আবার Show করে দেওয়া
                document.getElementById('togglePin').textContent = 'Show';
                document.getElementById('toggleNewPassword').textContent = 'Show';
                document.getElementById('recoveryPin').type = 'password';
                document.getElementById('newPassword').type = 'password';
            }
        } catch (error) {
            console.error('Reset Error:', error);
            alert('পাসওয়ার্ড আপডেট করা যায়নি, আবার চেষ্টা করুন।');
        }
    });
}
