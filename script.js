/* ======================================================
   script.js — Dashboard UI
   Purpose  : All interactive behavior for the dashboard
   Note     : Pure Vanilla JavaScript — no libraries used
   ====================================================== */

/* ==================== DOM REFERENCES ==================== */
// We grab all the elements we need once at the top
const sidebar      = document.getElementById('sidebar');
const overlay      = document.getElementById('overlay');
const menuToggle   = document.getElementById('menuToggle');
const pageTitle    = document.getElementById('pageTitle');
const currentDate  = document.getElementById('currentDate');
const searchInput  = document.getElementById('searchInput');
const navLinks     = document.querySelectorAll('.sidebar__link');
const statCards    = document.querySelectorAll('.card');
const tableRows    = document.querySelectorAll('.data-table tbody tr');
const addUserBtn   = document.getElementById('addUserBtn');
const notifBtn     = document.getElementById('notifBtn');
const profileBtn   = document.getElementById('profileBtn');
const actionBtns   = document.querySelectorAll('.action-btn');


/* ==================== 1. SIDEBAR TOGGLE (mobile) ==================== */
/*
 * On small screens the sidebar is hidden off-screen.
 * Clicking the hamburger button slides it in.
 * Clicking the dark overlay slides it back out.
 */

function openSidebar() {
  sidebar.classList.add('open');
  overlay.classList.add('active');
  document.body.style.overflow = 'hidden'; // prevent background scroll
}

function closeSidebar() {
  sidebar.classList.remove('open');
  overlay.classList.remove('active');
  document.body.style.overflow = '';
}

menuToggle.addEventListener('click', () => {
  // If it's already open — close it; otherwise open it
  sidebar.classList.contains('open') ? closeSidebar() : openSidebar();
});

// Clicking the overlay also closes the sidebar
overlay.addEventListener('click', closeSidebar);


/* ==================== 2. NAVIGATION LINKS ==================== */
/*
 * When a nav link is clicked:
 *  - Remove 'active' from all links
 *  - Add 'active' to the clicked link
 *  - Update the navbar page title
 *  - Close the sidebar on mobile
 */

navLinks.forEach(link => {
  link.addEventListener('click', function (e) {
    e.preventDefault();

    // Remove active class from every link
    navLinks.forEach(l => l.classList.remove('active'));

    // Set active on the clicked one
    this.classList.add('active');

    // Read the page name from data-page attribute and update the title
    const pageName = this.getAttribute('data-page');
    pageTitle.textContent = pageName;

    // Close sidebar if on mobile
    closeSidebar();
  });
});


/* ==================== 3. CURRENT DATE DISPLAY ==================== */
/*
 * Show today's date in the welcome banner.
 * Example: "Wednesday, 13 May 2026"
 */

function displayCurrentDate() {
  const now     = new Date();
  const options = { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' };
  const formatted = now.toLocaleDateString('en-US', options);

  currentDate.innerHTML = `
    <i class="fa-regular fa-calendar" style="margin-right:6px;"></i>
    ${formatted}
  `;
}

displayCurrentDate(); // Call immediately on page load


/* ==================== 4. COUNTER ANIMATION ==================== */
/*
 * Animates the statistic numbers from 0 up to their target value.
 * Each card has a data-target attribute with the final number.
 * An optional data-prefix (e.g. "$") is prepended to the value.
 */

function animateCounter(element, target, prefix = '') {
  let current  = 0;
  const step   = Math.ceil(target / 80); // How much to add per frame
  const timer  = setInterval(() => {
    current += step;
    if (current >= target) {
      current = target;
      clearInterval(timer);
    }
    // Format with commas for readability (e.g. 12,480)
    element.textContent = prefix + current.toLocaleString();
  }, 18); // ~60fps feel
}

// Find all card value elements and start their counters
const counterElements = document.querySelectorAll('.card__value[data-target]');

counterElements.forEach(el => {
  const target = parseInt(el.getAttribute('data-target'), 10);
  const prefix = el.getAttribute('data-prefix') || '';
  animateCounter(el, target, prefix);
});


/* ==================== 5. ENTRANCE ANIMATIONS ==================== */
/*
 * Add staggered fade-in-up animation to the statistics cards
 * so they appear one after another instead of all at once.
 */

statCards.forEach((card, index) => {
  card.classList.add('animate-in', `delay-${index + 1}`);
  card.style.opacity = '0'; // start invisible
});

// After a short delay, trigger the animations
setTimeout(() => {
  statCards.forEach(card => {
    card.style.opacity = ''; // remove inline opacity so CSS animation takes over
  });
}, 100);


/* ==================== 6. LIVE SEARCH / FILTER ==================== */
/*
 * Filter the table rows in real-time as the user types in the search box.
 * We check if the row text contains the search query (case-insensitive).
 */

searchInput.addEventListener('input', function () {
  const query = this.value.toLowerCase().trim();

  tableRows.forEach(row => {
    // Get all text content from the row
    const rowText = row.textContent.toLowerCase();

    if (rowText.includes(query)) {
      row.style.display = '';           // show the row
    } else {
      row.style.display = 'none';       // hide non-matching rows
    }
  });
});


/* ==================== 7. ACTION BUTTONS (Edit / Delete) ==================== */
/*
 * Edit button  → shows a simple alert with the user's name.
 * Delete button → asks for confirmation, then removes the table row.
 * (No real backend — this is just UI demonstration)
 */

document.querySelectorAll('.action-btn--edit').forEach(btn => {
  btn.addEventListener('click', function () {
    // Traverse up to the row, then find the user name cell
    const row      = this.closest('tr');
    const userName = row.querySelector('.table-user span').textContent;
    showToast(`✏️ Editing user: ${userName}`, 'info');
  });
});

document.querySelectorAll('.action-btn--delete').forEach(btn => {
  btn.addEventListener('click', function () {
    const row      = this.closest('tr');
    const userName = row.querySelector('.table-user span').textContent;

    // Confirm before deleting
    if (confirm(`Are you sure you want to delete "${userName}"?`)) {
      // Animate the row out, then remove it
      row.style.transition = 'opacity .3s ease, transform .3s ease';
      row.style.opacity    = '0';
      row.style.transform  = 'translateX(20px)';

      setTimeout(() => row.remove(), 320);
      showToast(`🗑️ "${userName}" has been removed.`, 'danger');
    }
  });
});


/* ==================== 8. ADD USER BUTTON ==================== */
/*
 * Clicking "Add User" shows a toast notification.
 * (In a real app this would open a modal form.)
 */

addUserBtn.addEventListener('click', () => {
  showToast('➕ Add User form would open here!', 'success');
});


/* ==================== 9. NOTIFICATION BUTTON ==================== */

notifBtn.addEventListener('click', () => {
  showToast('🔔 You have 3 new notifications.', 'info');
  // Clear the badge number
  const badge = notifBtn.querySelector('.badge');
  if (badge) badge.style.display = 'none';
});


/* ==================== 10. PROFILE BUTTON ==================== */

profileBtn.addEventListener('click', () => {
  showToast('👤 Profile settings coming soon!', 'info');
});


/* ==================== 11. TOAST NOTIFICATION SYSTEM ==================== */
/*
 * A lightweight toast (snackbar) system.
 * showToast(message, type) — type: 'success' | 'info' | 'danger'
 *
 * We create a container once and append individual toasts to it.
 */

// Create the toast container if it doesn't exist yet
let toastContainer = document.getElementById('toast-container');

if (!toastContainer) {
  toastContainer = document.createElement('div');
  toastContainer.id = 'toast-container';

  // Inline styles for the container
  Object.assign(toastContainer.style, {
    position:   'fixed',
    bottom:     '24px',
    right:      '24px',
    display:    'flex',
    flexDirection: 'column',
    gap:        '10px',
    zIndex:     '9999',
    maxWidth:   '320px',
  });

  document.body.appendChild(toastContainer);
}

/**
 * showToast — displays a temporary notification message
 * @param {string} message - Text to show
 * @param {string} type    - 'success' | 'info' | 'danger'
 */
function showToast(message, type = 'info') {
  // Color map for different toast types
  const colors = {
    success: { bg: '#ecfdf5', border: '#10b981', text: '#065f46', icon: '✅' },
    info:    { bg: '#eff6ff', border: '#3b82f6', text: '#1e40af', icon: 'ℹ️' },
    danger:  { bg: '#fef2f2', border: '#ef4444', text: '#991b1b', icon: '⚠️' },
  };

  const color = colors[type] || colors.info;

  // Build the toast element
  const toast = document.createElement('div');

  Object.assign(toast.style, {
    background:    color.bg,
    border:        `1px solid ${color.border}`,
    color:         color.text,
    padding:       '12px 16px',
    borderRadius:  '10px',
    fontSize:      '13px',
    fontWeight:    '500',
    fontFamily:    "'Inter', sans-serif",
    boxShadow:     '0 4px 16px rgba(0,0,0,.1)',
    display:       'flex',
    alignItems:    'center',
    gap:           '8px',
    opacity:       '0',
    transform:     'translateX(30px)',
    transition:    'all .3s ease',
    cursor:        'pointer',
  });

  toast.textContent = message;

  // Clicking the toast dismisses it early
  toast.addEventListener('click', () => removeToast(toast));

  toastContainer.appendChild(toast);

  // Trigger the slide-in animation on next frame
  requestAnimationFrame(() => {
    requestAnimationFrame(() => {
      toast.style.opacity   = '1';
      toast.style.transform = 'translateX(0)';
    });
  });

  // Auto-remove after 3.5 seconds
  setTimeout(() => removeToast(toast), 3500);
}

/**
 * removeToast — slides out and removes a toast element
 * @param {HTMLElement} toast
 */
function removeToast(toast) {
  toast.style.opacity   = '0';
  toast.style.transform = 'translateX(30px)';
  setTimeout(() => {
    if (toast.parentNode) toast.parentNode.removeChild(toast);
  }, 320);
}


/* ==================== 12. KEYBOARD SHORTCUT ==================== */
/*
 * Press "/" anywhere on the page to focus the search box.
 * This is a common UX pattern in dashboards.
 */

document.addEventListener('keydown', (e) => {
  // Only trigger if user isn't already typing in an input
  const tag = document.activeElement.tagName.toLowerCase();
  if (e.key === '/' && tag !== 'input' && tag !== 'textarea') {
    e.preventDefault();
    searchInput.focus();
    showToast('🔍 Search activated. Type to filter users.', 'info');
  }

  // Press Escape to clear search and close sidebar
  if (e.key === 'Escape') {
    searchInput.value = '';
    searchInput.dispatchEvent(new Event('input')); // re-run filter to show all rows
    closeSidebar();
    searchInput.blur();
  }
});


/* ==================== PAGE LOAD COMPLETE ==================== */
console.log('%c✅ Dashboard UI Loaded Successfully!', 'color:#6366f1;font-weight:bold;font-size:14px;');
console.log('%cBuilt with: HTML + CSS + Vanilla JavaScript', 'color:#64748b;font-size:12px;');
