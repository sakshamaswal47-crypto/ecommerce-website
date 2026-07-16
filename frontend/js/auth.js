/* =========================================================================
   AUTH PAGE LOGIC — shared between signup.html and login.html
   Detects which form is present on the page and wires up the right handler.
   ========================================================================= */

const formError = document.getElementById('form-error');

function showFormError(message) {
  formError.textContent = message;
  formError.classList.add('visible');
}
function hideFormError() {
  formError.classList.remove('visible');
}

/* Redirect to the store immediately if already logged in */
if (Auth.isLoggedIn()) {
  window.location.href = 'index.html';
}

/* ----------------------------- Signup form ----------------------------- */
const signupForm = document.getElementById('signup-form');
if (signupForm) {
  signupForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    hideFormError();

    const submitBtn = document.getElementById('submit-btn');
    const name = document.getElementById('name').value.trim();
    const email = document.getElementById('email').value.trim();
    const password = document.getElementById('password').value;

    submitBtn.disabled = true;
    submitBtn.textContent = 'Creating account...';

    try {
      const data = await apiRequest('/auth/signup', { method: 'POST', body: { name, email, password } });
      Auth.setSession(data.token, data.user);
      showToast('Account created! Redirecting...');
      setTimeout(() => (window.location.href = 'index.html'), 700);
    } catch (error) {
      showFormError(error.message);
      submitBtn.disabled = false;
      submitBtn.textContent = 'Create Account';
    }
  });
}

/* ----------------------------- Login form ----------------------------- */
const loginForm = document.getElementById('login-form');
if (loginForm) {
  loginForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    hideFormError();

    const submitBtn = document.getElementById('submit-btn');
    const email = document.getElementById('email').value.trim();
    const password = document.getElementById('password').value;

    submitBtn.disabled = true;
    submitBtn.textContent = 'Logging in...';

    try {
      const data = await apiRequest('/auth/login', { method: 'POST', body: { email, password } });
      Auth.setSession(data.token, data.user);
      showToast('Logged in! Redirecting...');
      setTimeout(() => (window.location.href = 'index.html'), 700);
    } catch (error) {
      showFormError(error.message);
      submitBtn.disabled = false;
      submitBtn.textContent = 'Log In';
    }
  });
}
