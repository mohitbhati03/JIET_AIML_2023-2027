const $ = (s) => document.querySelector(s);
const rupee = (n) => '₹' + Number(n).toLocaleString('en-IN');
const toast = (m) => ($('#toast').textContent = m);
const tokens = () => JSON.parse(localStorage.getItem('tokens') || '[]');

async function api(url, body, headers = {}) {
  const res = await fetch(url, {
    method: body ? 'POST' : 'GET',
    headers: { 'Content-Type': 'application/json', ...headers },
    body: body && JSON.stringify(body)
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error);
  return data;
}

// Builds DOM nodes with textContent so user input is never treated as HTML
function el(tag, textValue, props = {}) {
  const node = Object.assign(document.createElement(tag), props);
  if (textValue !== undefined) node.textContent = textValue;
  return node;
}

function card(title, lines, controls = []) {
  const c = el('div', undefined, { className: 'card' });
  c.append(el('h3', title), ...lines.map((l) => el('p', l)), ...controls);
  return c;
}

function button(label, action) {
  return el('button', label, {
    onclick: () => action().then(refresh).catch((e) => toast(e.message))
  });
}

const fill = (id, nodes) =>
  $(id).replaceChildren(...(nodes.length ? nodes : [el('p', 'Nothing here yet.')]));

async function loadShop() {
  const list = await api('/api/shop');
  fill('#shopList', list.map((i) => {
    return card(i.title, [`Condition when acquired: ${i.condition}`, rupee(i.sellingPrice)], [
      button('Buy Now', async () => {
        const buyer = prompt('Your name:');
        if (!buyer) return;
        const r = await api(`/api/shop/${i.id}/buy`, { buyer });
        toast(`Order placed for ${r.title}: ${rupee(r.paid)}`);
      })
    ]);
  }));
}

async function loadMine() {
  const list = await api('/api/my', { tokens: tokens() });
  fill('#myList', list.map((i) => {
    const lines = [`Asked: ${rupee(i.askingPrice)}`, `Status: ${i.status}`];
    if (i.offerPrice) lines.push(`Our offer: ${rupee(i.offerPrice)}`);
    const respond = (accept) =>
      api(`/api/items/${i.id}/respond`, { token: i.token, accept });
    return card(i.title, lines, i.status === 'offered'
      ? [button('Accept', () => respond(true)), button('Decline', () => respond(false))]
      : []);
  }));
}

async function loadAdmin() {
  const key = $('#key').value;
  if (!key) return;
  const auth = { 'x-admin-key': key };
  const list = await api('/api/admin/items', null, auth);
  const sold = list.filter((i) => i.status === 'sold');
  const sum = (arr, f) => arr.reduce((a, i) => a + (f(i) || 0), 0);
  const revenue = sum(sold, (i) => i.sellingPrice);
  const cost = sum(sold, (i) => i.offerPrice + i.refurbCost);
  const stock = list.filter((i) => ['acquired', 'listed'].includes(i.status));

  fill('#stats', [
    card('Revenue', [rupee(revenue)]),
    card('Gross profit', [rupee(revenue - cost),
      `Margin: ${revenue ? Math.round(((revenue - cost) / revenue) * 100) : 0}%`]),
    card('Money in stock', [rupee(sum(stock, (i) => i.offerPrice + (i.refurbCost || 0)))])
  ]);

  fill('#adminList', list.map((i) => {
    const lines = [`Seller: ${i.seller}`, `Asked: ${rupee(i.askingPrice)}`, `Status: ${i.status}`];
    const controls = [];
    const url = `/api/admin/items/${i.id}`;

    if (i.status === 'submitted') {
      const offer = el('input', undefined, { type: 'number', placeholder: 'Offer ₹' });
      controls.push(offer,
        button('Make Offer', () => api(`${url}/offer`, { price: offer.value }, auth)));
    }
    if (i.status === 'acquired') {
      const cost = el('input', undefined, { type: 'number', placeholder: 'Refurb cost ₹' });
      const price = el('input', undefined, { type: 'number', placeholder: 'Selling price ₹' });
      lines.push(`Bought at: ${rupee(i.offerPrice)}`);
      controls.push(cost, price, button('Refurbished: List for Sale', () =>
        api(`${url}/list`, { refurbCost: cost.value, sellingPrice: price.value }, auth)));
    }
    if (i.status === 'sold') {
      lines.push(`Profit: ${rupee(i.sellingPrice - i.offerPrice - i.refurbCost)}`);
    }
    return card(i.title, lines, controls);
  }));
}

function refresh() {
  return Promise.all([loadShop(), loadMine(), loadAdmin()]).catch((e) => toast(e.message));
}

document.querySelectorAll('nav button').forEach((b) => {
  b.onclick = () => ['shop', 'sell', 'admin']
    .forEach((id) => (document.getElementById(id).hidden = id !== b.dataset.tab));
});
$('#loginBtn').onclick = refresh;
$('#sellForm').onsubmit = async (e) => {
  e.preventDefault();
  try {
    const item = await api('/api/items', Object.fromEntries(new FormData(e.target)));
    localStorage.setItem('tokens', JSON.stringify([...tokens(), item.token]));
    e.target.reset();
    toast('Request submitted.');
    refresh();
  } catch (err) { toast(err.message); }
};

io().on('changed', (message) => { toast(message); refresh(); });
refresh();
