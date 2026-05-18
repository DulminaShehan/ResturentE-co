document.addEventListener('DOMContentLoaded', () => {
  const loginForm = document.getElementById('loginForm');
  const registerForm = document.getElementById('registerForm');

  if (loginForm) {
    loginForm.addEventListener('submit', async (event) => {
      event.preventDefault();
      const loginMsg = document.getElementById('loginMsg');

      try {
        const response = await RestoApp.apiFetch('/api/auth/login', {
          method: 'POST',
          body: JSON.stringify({
            email: document.getElementById('loginEmail').value.trim(),
            password: document.getElementById('loginPassword').value
          })
        });

        RestoApp.storage.setToken(response.token);
        RestoApp.storage.setUser(response.user);
        window.location.href = 'index.html';
      } catch (error) {
        loginMsg.textContent = error.message;
      }
    });
  }

  if (registerForm) {
    registerForm.addEventListener('submit', async (event) => {
      event.preventDefault();
      const registerMsg = document.getElementById('registerMsg');

      try {
        const response = await RestoApp.apiFetch('/api/auth/register', {
          method: 'POST',
          body: JSON.stringify({
            name: document.getElementById('registerName').value.trim(),
            email: document.getElementById('registerEmail').value.trim(),
            password: document.getElementById('registerPassword').value
          })
        });

        RestoApp.storage.setToken(response.token);
        RestoApp.storage.setUser(response.user);
        window.location.href = 'index.html';
      } catch (error) {
        registerMsg.textContent = error.message;
      }
    });
  }
});
