// Nomor WhatsApp toko, format 62812xxxxxxx (tanpa + atau 0 di depan).
const WA = '6281234487931';
// Foto: taruh di folder foto/ dengan nama sesuai id (1.jpg, 2.jpg, ...).
const PRODUCTS = [
  { id: 1, name: 'Kaos Oversize Senja', price: 149000, cat: 'top', isNew: true, icon: '👕' },
  { id: 2, name: 'Kemeja Linen Pantai', price: 259000, cat: 'top', isNew: true, icon: '👔' },
  { id: 3, name: 'Hoodie Kabut', price: 329000, cat: 'top', isNew: false, icon: '🧥' },
  { id: 4, name: 'Celana Cargo Rimba', price: 289000, cat: 'bottom', isNew: true, icon: '👖' },
  { id: 5, name: 'Dress Lembayung', price: 309000, cat: 'top', isNew: false, icon: '👗' },
  { id: 6, name: 'Topi Jalanan', price: 99000, cat: 'acc', isNew: false, icon: '🧢' },
  { id: 7, name: 'Parfum Hujan 50ml', price: 179000, cat: 'fragrance', isNew: true, icon: '🧴' },
];

const $ = s => document.querySelector(s);
const rupiah = n => new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 }).format(n);
const esc = s => String(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const find = id => PRODUCTS.find(p => p.id === id);
const load = key => { try { const v = JSON.parse(localStorage.getItem(key)); return Array.isArray(v) ? v : []; } catch { return []; } };
const save = (key, v) => { try { localStorage.setItem(key, JSON.stringify(v)); } catch { /* mode privat: data hanya bertahan selama tab terbuka */ } };

let cart = load('cart').filter(i => find(i.id) && i.qty > 0);
let orders = load('orders');
const total = items => items.reduce((sum, i) => sum + find(i.id).price * i.qty, 0);

function updateCart() {
  save('cart', cart);
  $('#count').textContent = cart.reduce((n, i) => n + i.qty, 0);
}

const thumb = p => `<div class="thumb"><span aria-hidden="true">${p.icon}</span><img src="foto/${p.id}.jpg" alt="${p.name}" loading="lazy" onerror="this.remove()"></div>`;
const waLink = text => `https://wa.me/${WA}?text=${encodeURIComponent(text)}`;

const cards = list => list.length
  ? `<div class="grid">${list.map(p => `<button class="card product" data-id="${p.id}">${thumb(p)}<h3>${p.name}</h3><p class="price">${rupiah(p.price)}</p></button>`).join('')}</div>`
  : '<p>Produk tidak ditemukan.</p>';

const page = (title, body) => `<section class="narrow"><h2>${title}</h2>${body}</section>`;

const VIEWS = {
  home: () => `<div class="hero card"><h1>Gaya santai,<br>rasa premium.</h1><p>Koleksi baju lokal untuk dipakai setiap hari.</p><a class="btn" href="#all">SHOP HERE</a></div><h2>Terbaru</h2>${cards(PRODUCTS.filter(p => p.isNew))}`,
  new: () => `<h2>New Arrivals</h2>${cards(PRODUCTS.filter(p => p.isNew))}`,
  all: () => `<h2>All Products</h2><input class="search" id="search" type="search" placeholder="Cari produk..." aria-label="Cari produk"><div id="results">${cards(PRODUCTS)}</div>`,
  fragrance: () => `<h2>Fragrance</h2>${cards(PRODUCTS.filter(p => p.cat === 'fragrance'))}`,
  community: () => page('Community', '<div class="card">Tag <b>@loka.apparel</b> di fotomu, outfit terbaik kami tampilkan di sini.</div>'),
  about: () => page('About', '<div class="card">LOKA adalah brand baju lokal. Ganti teks ini dengan cerita tokomu.</div>'),
  cart: () => page('Keranjang', !cart.length ? '<p>Keranjang masih kosong.</p>' :
    cart.map((i, n) => `<div class="card row"><span>${find(i.id).icon} ${find(i.id).name}${i.size ? ` (${esc(i.size)})` : ''}<br><span class="price">${rupiah(find(i.id).price)}</span></span><span><button class="btn ghost" data-qty="-1" data-i="${n}" aria-label="Kurangi">−</button> ${Number(i.qty)} <button class="btn ghost" data-qty="1" data-i="${n}" aria-label="Tambah">+</button></span></div>`).join('') +
    `<h3>Total: ${rupiah(total(cart))}</h3><form id="checkout" class="card"><input name="nama" placeholder="Nama" aria-label="Nama" required><input name="hp" type="tel" pattern="[0-9+ \\-]{9,16}" placeholder="No. HP" aria-label="No. HP" required><textarea name="alamat" placeholder="Alamat lengkap" aria-label="Alamat lengkap" required></textarea><button class="btn">Pesan via WhatsApp</button></form>`),
  orders: () => page('Pesanan', !orders.length ? '<p>Belum ada pesanan.</p>' :
    orders.map(o => `<div class="card row"><span><b>#${esc(o.id)}</b> · ${esc(o.date)}<br>${esc(o.items)}<br>${esc(o.nama)}, ${esc(o.alamat)}</span><span class="price">${rupiah(o.total)}</span>${WA && o.pesan ? `<a class="btn ghost" href="${esc(waLink(o.pesan))}" target="_blank" rel="noopener">Kirim ulang</a>` : ''}</div>`).join('')),
};

function render() {
  const key = location.hash.slice(1);
  const view = Object.hasOwn(VIEWS, key) ? key : 'home';
  $('#app').innerHTML = VIEWS[view]();
  document.querySelectorAll('nav a').forEach(a => a.hash === '#' + view ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current'));
  $('#detail').close();
}

function openDetail(p) {
  const sizes = ['top', 'bottom'].includes(p.cat);
  $('#detail').innerHTML = `${thumb(p)}<h3>${p.name}</h3><p class="price">${rupiah(p.price)}</p>
    ${sizes ? '<select id="size" aria-label="Ukuran"><option>S</option><option selected>M</option><option>L</option><option>XL</option></select>' : ''}
    <div class="row"><button class="btn ghost" data-close>Tutup</button><button class="btn" data-add="${p.id}">+ Keranjang</button></div>`;
  $('#detail').showModal();
}

document.addEventListener('click', e => {
  const b = e.target.closest('button');
  if (!b) return;
  if (b.dataset.id) openDetail(find(+b.dataset.id));
  if ('close' in b.dataset) $('#detail').close();
  if (b.dataset.add) {
    const id = +b.dataset.add, size = $('#size')?.value || '';
    const item = cart.find(i => i.id === id && i.size === size);
    item ? item.qty++ : cart.push({ id, size, qty: 1 });
    updateCart();
    $('#detail').close();
  }
  if (b.dataset.qty) {
    const i = +b.dataset.i;
    cart[i].qty += +b.dataset.qty;
    if (cart[i].qty < 1) cart.splice(i, 1);
    updateCart();
    render();
  }
});

document.addEventListener('input', e => {
  if (e.target.id !== 'search') return;
  const q = e.target.value.trim().toLowerCase();
  $('#results').innerHTML = cards(PRODUCTS.filter(p => p.name.toLowerCase().includes(q)));
});

// shortcut: pesanan dikirim manual lewat WhatsApp; pakai backend + payment gateway kalau order sudah ramai.
document.addEventListener('submit', e => {
  if (e.target.id !== 'checkout') return;
  e.preventDefault();
  if (!WA) return alert('Toko belum bisa menerima pesanan: nomor WhatsApp belum diisi.');
  const data = Object.fromEntries(new FormData(e.target));
  const id = Date.now().toString(36).toUpperCase();
  const items = cart.map(i => `${find(i.id).name}${i.size ? ' ' + i.size : ''} x${i.qty}`).join(', ');
  const pesan = `Halo, saya mau pesan (#${id}):\n${items}\nTotal: ${rupiah(total(cart))}\n\nNama: ${data.nama}\nHP: ${data.hp}\nAlamat: ${data.alamat}`;
  window.open(waLink(pesan), '_blank', 'noopener');
  orders.unshift({ ...data, id, items, pesan, date: new Date().toLocaleDateString('id-ID'), total: total(cart) });
  save('orders', orders);
  cart = [];
  updateCart();
  location.hash = 'orders';
});

addEventListener('hashchange', render);
updateCart();
render();
