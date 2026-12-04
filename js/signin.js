const EMAIL_STORAGE_KEY = 'pharmacy_remembered_email_v1';

const signInForm = document.getElementById('signin-form');
const emailInput = document.getElementById('signin-email');
const rememberEmail = document.getElementById('remember-email');
const message = document.getElementById('signin-message');

function showMessage(text) {
  message.textContent = text;
  message.classList.remove('hidden');
}

try {
  const savedEmail = localStorage.getItem(EMAIL_STORAGE_KEY);
  if (savedEmail) {
    emailInput.value = savedEmail;
    rememberEmail.checked = true;
  }
} catch {
  // Sign-in remains usable when browser storage is unavailable.
}

signInForm.addEventListener('submit', (event) => {
  event.preventDefault();

  try {
    if (rememberEmail.checked) {
      localStorage.setItem(EMAIL_STORAGE_KEY, emailInput.value.trim());
    } else {
      localStorage.removeItem(EMAIL_STORAGE_KEY);
    }
  } catch {
    showMessage('Sign-in is a visual demo only. Browser storage is unavailable and no account service is connected.');
    return;
  }

  showMessage('Sign-in is a visual demo only. No account service is connected, so your password was not sent or saved.');
});

document.getElementById('forgot-password').addEventListener('click', () => {
  showMessage('Password recovery is not available in this demo because there is no account service connected.');
});

document.querySelectorAll('[data-provider]').forEach((button) => {
  button.addEventListener('click', () => {
    showMessage(`${button.dataset.provider} sign-in is not connected in this demo.`);
  });
});
