const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const msgEl = document.getElementById('message');

// Login এবং Register ফর্ম অদলবদল করার ফাংশন
function toggleForm(type) {
    msgEl.innerText = '';
    if (type === 'register') {
        document.getElementById('loginSection').classList.add('hidden');
        document.getElementById('registerSection').classList.remove('hidden');
    } else {
        document.getElementById('registerSection').classList.add('hidden');
        document.getElementById('loginSection').classList.remove('hidden');
    }
}

// ১. লগইন সাবমিট
document.getElementById('loginForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    const email = document.getElementById('loginEmail').value.trim();
    const password = document.getElementById('loginPassword').value;

    if (!emailPattern.test(email)) {
        msgEl.style.color = 'red';
        msgEl.innerText = 'সঠিক ইমেইল দিন!';
        return;
    }

    const res = await fetch('/api/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password })
    });

    const data = await res.json();
    if (data.success) {
        localStorage.setItem('user', JSON.stringify(data.user));
        window.location.href = 'dashboard.html';
    } else {
        msgEl.style.color = 'red';
        msgEl.innerText = data.message || 'ইমেইল বা পাসওয়ার্ড ভুল!';
    }
});

// ২. নতুন অ্যাকাউন্ট তৈরি (Sign Up) সাবমিট
document.getElementById('registerForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    const name = document.getElementById('regName').value.trim();
    const email = document.getElementById('regEmail').value.trim();
    const password = document.getElementById('regPassword').value;
    const role = document.getElementById('regRole').value;

    if (!emailPattern.test(email)) {
        msgEl.style.color = 'red';
        msgEl.innerText = 'সঠিক ইমেইল দিন (যেমন: name@gmail.com)';
        return;
    }

    const res = await fetch('/api/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, email, password, role })
    });

    const data = await res.json();
    if (data.success) {
        msgEl.style.color = 'green';
        msgEl.innerText = data.message;
        e.target.reset();
        setTimeout(() => toggleForm('login'), 1500);
    } else {
        msgEl.style.color = 'red';
        msgEl.innerText = data.message;
    }

});
// পাসওয়ার্ড Show / Hide করার ফাংশন
function togglePassword(inputId, btn) {
    const input = document.getElementById(inputId);
    if (input.type === 'password') {
        input.type = 'text';
        btn.innerText = 'Hide';
    } else {
        input.type = 'password';
        btn.innerText = 'Show';
    }
}