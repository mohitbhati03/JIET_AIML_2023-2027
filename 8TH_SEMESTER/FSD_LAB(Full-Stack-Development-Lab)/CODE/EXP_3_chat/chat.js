// Real-time chat between tabs of the same browser using BroadcastChannel
const channel = new BroadcastChannel('lab-chat');
const list = document.getElementById('messages');
const form = document.getElementById('chatForm');
const input = document.getElementById('text');
const username = document.getElementById('username');
const tabId = crypto.randomUUID();          // identifies this tab

let history = JSON.parse(localStorage.getItem('chat') || '[]');
history.forEach(render);

function render(m) {
  const li = document.createElement('li');
  if (m.from === tabId) li.classList.add('mine');
  const meta = document.createElement('small');
  meta.textContent = `${m.user} • ${m.time}`;
  const body = document.createElement('span');
  body.textContent = m.text;                // textContent prevents HTML injection
  li.append(meta, body);
  list.appendChild(li);
  list.scrollTop = list.scrollHeight;
}

form.addEventListener('submit', (e) => {
  e.preventDefault();
  const text = input.value.trim();
  if (!text) return;
  const message = {
    from: tabId,
    user: username.value.trim() || 'Guest',
    text,
    time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
  };
  history = JSON.parse(localStorage.getItem('chat') || '[]');
  history.push(message);
  localStorage.setItem('chat', JSON.stringify(history));
  render(message);
  channel.postMessage(message);             // deliver to other tabs
  input.value = '';
});

channel.onmessage = (e) => render(e.data);

document.getElementById('clearBtn').addEventListener('click', () => {
  localStorage.removeItem('chat');
  list.innerHTML = '';
});
