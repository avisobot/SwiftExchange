// BDExchange – App Logic

const RATE = 115;
const MIN = 0.20;
const MAX = 0.40;
const OPEN_HOUR = 22;  // 10 PM
const CLOSE_HOUR = 23; // 11 PM

// ---- TIME STATUS ----
function checkTime() {
  const now = new Date();
  const h = now.getHours();
  const isOpen = h >= OPEN_HOUR && h < CLOSE_HOUR;
  const notice = document.getElementById('timeNotice');
  if (!notice) return;

  if (isOpen) {
    notice.className = 'time-notice open';
    notice.innerHTML = '🟢 Exchange এখন <strong>খোলা</strong> – তাৎক্ষণিক পেমেন্ট পাবেন!';
  } else {
    const nextOpen = h < OPEN_HOUR ? OPEN_HOUR - h : (24 - h + OPEN_HOUR);
    notice.className = 'time-notice closed';
    notice.innerHTML = `🟡 Exchange এখন <strong>বন্ধ</strong>। রাত ১০টায় খুলবে। এখন করলে ২৪ ঘণ্টা অপেক্ষা করতে হবে।`;
  }
}
checkTime();
setInterval(checkTime, 30000);

// ---- LIVE CALCULATION ----
const amountInput = document.getElementById('amount');
if (amountInput) {
  amountInput.addEventListener('input', () => {
    const val = parseFloat(amountInput.value);
    const preview = document.getElementById('calcPreview');
    if (isNaN(val)) {
      preview.textContent = '';
      return;
    }
    if (val < MIN || val > MAX) {
      preview.textContent = `⚠️ পরিমাণ $${MIN} – $${MAX} এর মধ্যে হতে হবে`;
      preview.style.color = 'var(--danger)';
    } else {
      const taka = (val * RATE).toFixed(0);
      preview.textContent = `≈ ${taka} টাকা Bkash-এ পাবেন`;
      preview.style.color = 'var(--accent)';
    }
  });
}

// ---- COPY LTC ----
function copyLTC() {
  const addr = document.getElementById('ltcAddress').textContent;
  navigator.clipboard.writeText(addr).then(() => {
    showToast('LTC Address কপি করা হয়েছে!', 'success');
  });
}

// ---- FORM SUBMIT ----
function submitForm(e) {
  e.preventDefault();
  const amount = parseFloat(document.getElementById('amount').value);
  const bkash = document.getElementById('bkash').value;
  const ltcReceive = document.getElementById('ltcReceive').value;
  const screenshot = document.getElementById('screenshotUrl').value;

  // Validate amount
  if (amount < MIN || amount > MAX) {
    showToast(`পরিমাণ $${MIN} থেকে $${MAX} এর মধ্যে হতে হবে`, 'error');
    return;
  }

  // Validate LTC address
  if (!ltcReceive.startsWith('L') && !ltcReceive.startsWith('M') && !ltcReceive.startsWith('ltc1')) {
    showToast('LTC address সঠিক নয়। L বা M দিয়ে শুরু হওয়া উচিত।', 'error');
    return;
  }

  const isOpen = (() => {
    const h = new Date().getHours();
    return h >= OPEN_HOUR && h < CLOSE_HOUR;
  })();

  const taka = (amount * RATE).toFixed(0);
  const timeMsg = isOpen
    ? 'আপনার Bkash নম্বরে শীঘ্রই টাকা পাঠানো হবে।'
    : 'Exchange এখন বন্ধ। আপনার আবেদন গৃহীত হয়েছে। ২৪ ঘণ্টার মধ্যে টাকা পাঠানো হবে।';

  document.getElementById('successMsg').textContent =
    `$${amount} × ${RATE} = ${taka} টাকা আপনার ${bkash} নম্বরে পাঠানো হবে। ${timeMsg}`;

  document.getElementById('exchangeForm').style.display = 'none';
  document.getElementById('successBox').style.display = 'block';
}

function resetForm() {
  document.getElementById('exchangeForm').reset();
  document.getElementById('calcPreview').textContent = '';
  document.getElementById('exchangeForm').style.display = 'flex';
  document.getElementById('successBox').style.display = 'none';
}

// ---- HELP POPUPS ----
const helpContent = {
  amount: {
    title: 'পরিমাণ (Amount) কী?',
    body: 'আপনি কত ডলার sell করতে চান তা লিখুন। সর্বনিম্ন $0.20 এবং সর্বোচ্চ $0.40 দিতে পারবেন। উদাহরণ: 0.30 লিখলে ৩৪.৫০ টাকা পাবেন।'
  },
  bkash: {
    title: 'Bkash নম্বর কোনটি?',
    body: 'আপনার বিকাশ অ্যাকাউন্টের মোবাইল নম্বর দিন। উদাহরণ: 01712345678। এই নম্বরে আপনার টাকা পাঠানো হবে। সঠিক নম্বর না দিলে টাকা হারিয়ে যেতে পারে।'
  },
  ltc: {
    title: 'LTC Receive Address কী?',
    body: 'আপনার Trust Wallet বা যেকোনো crypto wallet-এ LTC-এর "Receive" address টি দিন। এটি সাধারণত L বা M দিয়ে শুরু হয়। Wallet খুলুন → LTC → Receive → Address কপি করুন।'
  },
  screenshot: {
    title: 'Screenshot কোথায় পাব?',
    body: 'LTC পাঠানোর পর আপনার wallet-এ transaction-এর screenshot নিন। তারপর imgbb.com-এ গিয়ে ছবিটি আপলোড করুন (ফ্রি)। আপলোড শেষে লিংকটি কপি করে এখানে paste করুন।'
  }
};

function showHelp(type) {
  const data = helpContent[type];
  document.getElementById('helpContent').innerHTML =
    `<h4>${data.title}</h4><p>${data.body}</p>`;
  document.getElementById('helpModal').classList.add('active');
}

function closeHelp(e) {
  if (e.target === document.getElementById('helpModal')) {
    document.getElementById('helpModal').classList.remove('active');
  }
}

// ---- MODALS ----
function openModal(id) {
  document.getElementById(id).classList.add('active');
}

function closeModal(id) {
  document.getElementById(id).classList.remove('active');
}

function closeModal2(e, id) {
  if (e.target === document.getElementById(id)) closeModal(id);
}

function switchModal(from, to) {
  closeModal(from);
  setTimeout(() => openModal(to), 150);
  return false;
}

// ---- AUTH (localStorage) ----
function handleRegister(e) {
  e.preventDefault();
  const form = e.target;
  const name = form[0].value;
  const email = form[1].value;
  const phone = form[2].value;
  const pass = form[3].value;

  const users = JSON.parse(localStorage.getItem('bdex_users') || '[]');
  if (users.find(u => u.email === email)) {
    showToast('এই ইমেইল দিয়ে আগেই অ্যাকাউন্ট আছে!', 'error');
    return;
  }
  users.push({ name, email, phone, pass });
  localStorage.setItem('bdex_users', JSON.stringify(users));
  localStorage.setItem('bdex_current', JSON.stringify({ name, email }));
  closeModal('registerModal');
  showToast(`স্বাগতম, ${name}! সফলভাবে নিবন্ধিত হয়েছেন।`, 'success');
  updateAuthUI(name);
}

function handleLogin(e) {
  e.preventDefault();
  const form = e.target;
  const email = form[0].value;
  const pass = form[1].value;

  const users = JSON.parse(localStorage.getItem('bdex_users') || '[]');
  const user = users.find(u => u.email === email && u.pass === pass);
  if (!user) {
    showToast('ইমেইল বা পাসওয়ার্ড ভুল!', 'error');
    return;
  }
  localStorage.setItem('bdex_current', JSON.stringify({ name: user.name, email }));
  closeModal('loginModal');
  showToast(`স্বাগতম ফিরে, ${user.name}!`, 'success');
  updateAuthUI(user.name);
}

function updateAuthUI(name) {
  const auth = document.querySelector('.nav-auth');
  if (auth) {
    auth.innerHTML = `<span style="color:var(--accent);font-weight:700">👤 ${name}</span>
      <button onclick="logout()" class="btn-outline">লগআউট</button>`;
  }
}

function logout() {
  localStorage.removeItem('bdex_current');
  location.reload();
}

// Check on load
window.addEventListener('DOMContentLoaded', () => {
  const cur = localStorage.getItem('bdex_current');
  if (cur) {
    const user = JSON.parse(cur);
    updateAuthUI(user.name);
  }
});

// ---- FAQ ----
function toggleFaq(btn) {
  const item = btn.closest('.faq-item');
  const isOpen = item.classList.contains('open');
  document.querySelectorAll('.faq-item').forEach(i => i.classList.remove('open'));
  if (!isOpen) item.classList.add('open');
  const span = btn.querySelector('span');
  document.querySelectorAll('.faq-q span').forEach(s => s.textContent = '+');
  if (!isOpen) span.textContent = '–';
}

// ---- HAMBURGER ----
function toggleMenu() {
  document.querySelector('.navbar').classList.toggle('menu-open');
}

// ---- TOAST ----
function showToast(msg, type = '') {
  const t = document.getElementById('toast');
  t.textContent = msg;
  t.className = `toast ${type} show`;
  setTimeout(() => t.classList.remove('show'), 3500);
}
