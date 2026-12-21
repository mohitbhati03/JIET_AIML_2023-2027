const themeBtn = document.getElementById('themeBtn');
const form = document.getElementById('joinForm');
const msg = document.getElementById('msg');

document.getElementById('year').textContent = new Date().getFullYear();

// Toggle between light and dark theme
themeBtn.addEventListener('click', () => {
  const dark = document.body.classList.toggle('dark');
  themeBtn.textContent = dark ? 'Light Mode' : 'Dark Mode';
});

// Client-side form validation
form.addEventListener('submit', (e) => {
  e.preventDefault();

  const name = document.getElementById('name').value.trim();
  const email = document.getElementById('email').value.trim();

  if (!name || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    msg.textContent = 'Please enter a valid name and email.';
    msg.style.color = 'crimson';
    return;
  }

  msg.textContent = `Thank you, ${name}! Registration received.`;
  msg.style.color = 'green';

  form.reset();
});