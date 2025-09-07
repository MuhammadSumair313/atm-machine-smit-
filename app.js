// =====================
// ATM Simulation Logic
// =====================
(function () {
  const PKR = new Intl.NumberFormat('en-PK', { style: 'currency', currency: 'PKR', maximumFractionDigits: 0 });
  const CORRECT_PIN = '1234';

  // State (persisted in localStorage)
  let balance = toInt(localStorage.getItem('balance'), 10000);
  let transactions = readJSON('transactions', []);

  // Elements
  const loginScreen = qs('#login-screen');
  const menuScreen  = qs('#menu-screen');
  const pinInput    = qs('#pin-input');
  const pinSubmit   = qs('#pin-submit');
  const loginMsg    = qs('#login-msg');

  const balanceText = qs('#balance-text');
  const message     = qs('#message');
  const miniList    = qs('#mini-list');

  const btnBalance  = qs('#btn-balance');
  const btnWithdraw = qs('#btn-withdraw');
  const btnDeposit  = qs('#btn-deposit');
  const btnMini     = qs('#btn-mini');
  const btnLogout   = qs('#btn-logout');

  // ========== Helpers ==========
  function qs(sel, root = document) { return root.querySelector(sel); }
  function toInt(val, fallback = 0) {
    const n = parseInt(val, 10);
    return Number.isFinite(n) ? n : fallback;
  }
  function readJSON(key, fallback) {
    try { const v = JSON.parse(localStorage.getItem(key)); return v ?? fallback; } catch { return fallback; }
  }
  function saveState() {
    localStorage.setItem('balance', String(balance));
    localStorage.setItem('transactions', JSON.stringify(transactions.slice(-10))); // keep last 10
  }
  function showMessage(text) { message.textContent = text; }
  function showBalance() { balanceText.textContent = PKR.format(balance); }

  function addTxn(type, amount) {
    const entry = { type, amount, ts: new Date().toISOString() };
    transactions.push(entry);
    saveState();
    renderMini();
  }
  function renderMini() {
    miniList.innerHTML = '';
    const last = [...transactions].slice(-5).reverse();
    last.forEach(t => {
      const li = document.createElement('li');
      const when = new Date(t.ts).toLocaleString();
      li.innerHTML = `<span class="type type--${t.type}">${t.type.toUpperCase()}</span><span class="amt">${PKR.format(t.amount)}</span><span class="when">${when}</span>`;
      miniList.appendChild(li);
    });
  }

  function switchToMenu() {
    loginScreen.classList.add('hidden');
    menuScreen.classList.remove('hidden');
    pinInput.value = '';
    showBalance();
    renderMini();
    showMessage('Logged in successfully.');
  }

  // ========== PIN / Login ==========
  function verifyPin() {
    const entered = pinInput.value.trim();
    if (entered.length !== 4) {
      loginMsg.textContent = 'PIN must be 4 digits.';
      return;
    }
    if (entered === CORRECT_PIN) {
      loginMsg.textContent = '';
      switchToMenu();
    } else {
      loginMsg.textContent = 'Incorrect PIN. Try again.';
      pinInput.value = '';
      pinInput.focus();
    }
  }

  // Keypad for PIN
  document.addEventListener('click', (e) => {
    const btn = e.target.closest('button');
    if (!btn) return;

    // Keypad numbers
    const digit = btn.getAttribute('data-key');
    if (digit != null) {
      if (pinInput.value.length < 4) pinInput.value += digit;
      return;
    }

    // Clear
    if (btn.getAttribute('data-action') === 'clear') {
      pinInput.value = '';
      loginMsg.textContent = '';
      return;
    }

    // OK
    if (btn.id === 'pin-submit') {
      verifyPin();
    }
  });

  pinInput.addEventListener('keyup', (e) => {
    if (e.key === 'Enter') verifyPin();
  });

  // ========== Actions ==========
  btnBalance.addEventListener('click', () => {
    showBalance();
    showMessage(`Your balance is ${PKR.format(balance)}.`);
  });

  btnDeposit.addEventListener('click', () => {
    const raw = prompt('Enter amount to deposit (PKR):');
    const amt = toInt(raw, -1);
    if (amt <= 0) { showMessage('Invalid amount.'); return; }
    balance += amt;
    saveState();
    showBalance();
    addTxn('deposit', amt);
    showMessage(`Deposited ${PKR.format(amt)}. New balance: ${PKR.format(balance)}.`);
  });

  btnWithdraw.addEventListener('click', () => {
    const raw = prompt('Enter amount to withdraw (PKR):');
    const amt = toInt(raw, -1);
    if (amt <= 0) { showMessage('Invalid amount.'); return; }
    if (amt > balance) { showMessage('Insufficient balance.'); return; }
    // (Optional rule) enforce multiples of 500:
    // if (amt % 500 !== 0) { showMessage('Enter multiples of 500.'); return; }
    balance -= amt;
    saveState();
    showBalance();
    addTxn('withdraw', amt);
    showMessage(`Withdrew ${PKR.format(amt)}. New balance: ${PKR.format(balance)}.`);
  });

  btnMini.addEventListener('click', renderMini);

  btnLogout.addEventListener('click', () => {
    menuScreen.classList.add('hidden');
    loginScreen.classList.remove('hidden');
    showMessage('');
    loginMsg.textContent = '';
    pinInput.focus();
  });

  // Initialize
  showBalance();
  renderMini();
})();
