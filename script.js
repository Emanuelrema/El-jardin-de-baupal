// ===========================
// INIT
// ===========================
document.addEventListener('DOMContentLoaded', () => {
  AOS.init({ duration: 700, once: true, offset: 60 });
  initNav();
  initFilters();
  initCart();
  initScrollHighlight();
});

// ===========================
// NAV — scroll + hamburger
// ===========================
function initNav() {
  const navbar = document.getElementById('navbar');
  const hamburger = document.getElementById('hamburger');
  const navLinks = document.querySelector('.nav-links');

  window.addEventListener('scroll', () => {
    navbar.classList.toggle('scrolled', window.scrollY > 40);
  });

  hamburger.addEventListener('click', () => {
    navLinks.classList.toggle('open');
  });

  // close menu on link click
  navLinks.querySelectorAll('a').forEach(link => {
    link.addEventListener('click', () => navLinks.classList.remove('open'));
  });
}

// ===========================
// ACTIVE NAV LINK ON SCROLL
// ===========================
function initScrollHighlight() {
  const sections = document.querySelectorAll('section[id]');
  const links = document.querySelectorAll('.nav-links a');

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        links.forEach(l => l.classList.remove('active'));
        const activeLink = document.querySelector(`.nav-links a[href="#${entry.target.id}"]`);
        if (activeLink) activeLink.classList.add('active');
      }
    });
  }, { threshold: 0.4 });

  sections.forEach(s => observer.observe(s));
}

// ===========================
// CATALOG FILTERS
// ===========================
function initFilters() {
  const btns = document.querySelectorAll('.filter-btn');
  const cards = document.querySelectorAll('.card');

  btns.forEach(btn => {
    btn.addEventListener('click', () => {
      btns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');

      const filter = btn.dataset.filter;
      cards.forEach(card => {
        const match = filter === 'all' || card.dataset.category === filter;
        card.style.transition = 'opacity .3s, transform .3s';
        if (match) {
          card.style.opacity = '0';
          card.classList.remove('hidden');
          requestAnimationFrame(() => {
            card.style.opacity = '1';
            card.style.transform = 'translateY(0)';
          });
        } else {
          card.style.opacity = '0';
          setTimeout(() => card.classList.add('hidden'), 280);
        }
      });
    });
  });
}

// ===========================
// CART
// ===========================
let cart = [];

function initCart() {
  renderCart();
}

function addToCart(name, price) {
  const existing = cart.find(i => i.name === name);
  if (existing) {
    existing.qty++;
  } else {
    cart.push({ name, price, qty: 1 });
  }
  renderCart();
  showCartFeedback();

  // open panel briefly
  const panel = document.getElementById('cartPanel');
  panel.classList.add('open');
}

function removeFromCart(name) {
  cart = cart.filter(i => i.name !== name);
  renderCart();
}

function toggleCart() {
  document.getElementById('cartPanel').classList.toggle('open');
}

function renderCart() {
  const count = cart.reduce((s, i) => s + i.qty, 0);
  document.getElementById('cartCount').textContent = count;

  const itemsEl = document.getElementById('cartItems');
  const totalEl = document.getElementById('cartTotal');
  const checkoutEl = document.getElementById('cartCheckout');

  if (cart.length === 0) {
    itemsEl.innerHTML = '<p class="cart-empty">Tu carrito está vacío.</p>';
    totalEl.style.display = 'none';
    checkoutEl.style.display = 'none';
    return;
  }

  itemsEl.innerHTML = cart.map(item => `
    <div class="cart-item">
      <div>
        <div class="cart-item-name">${item.name}${item.qty > 1 ? ` ×${item.qty}` : ''}</div>
      </div>
      <div style="display:flex;align-items:center;gap:.6rem">
        <span class="cart-item-price">$${(item.price * item.qty).toLocaleString()}</span>
        <span class="cart-item-remove" onclick="removeFromCart('${item.name}')">✕</span>
      </div>
    </div>
  `).join('');

  const total = cart.reduce((s, i) => s + i.price * i.qty, 0);
  document.getElementById('totalAmount').textContent = `$${total.toLocaleString()}`;
  totalEl.style.display = 'flex';
  checkoutEl.style.display = 'block';
}

function showCartFeedback() {
  const fab = document.getElementById('cartFab');
  fab.style.transform = 'scale(1.25)';
  setTimeout(() => fab.style.transform = 'scale(1)', 250);
}

// ===========================
// WHATSAPP CONTACT
// ===========================
function sendWhatsApp() {
  const name = document.getElementById('fname').value.trim();
  const email = document.getElementById('femail').value.trim();
  const type = document.getElementById('ftype').value;
  const msg = document.getElementById('fmsg').value.trim();

  if (!name || !msg) {
    alert('Por favor completa tu nombre y mensaje.');
    return;
  }

  let cartSummary = '';
  if (cart.length > 0) {
    const total = cart.reduce((s, i) => s + i.price * i.qty, 0);
    cartSummary = '\n\n🛒 *Productos de interés:*\n' +
      cart.map(i => `- ${i.name} ×${i.qty} = $${(i.price * i.qty).toLocaleString()}`).join('\n') +
      `\n*Total: $${total.toLocaleString()}*`;
  }

  const text = `¡Hola! Soy *${name}*${email ? ` (${email})` : ''}.\n\n*Tipo de arreglo:* ${type || 'No especificado'}\n\n*Mensaje:* ${msg}${cartSummary}`;
  const phone = '528112345678'; // reemplazar con número real
  const url = `https://wa.me/${phone}?text=${encodeURIComponent(text)}`;
  window.open(url, '_blank');
}