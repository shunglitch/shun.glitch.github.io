/* ===========================
   SIDEBAR MENU
   =========================== */

const menuToggle = document.querySelector('.menu-toggle');
const sidebar = document.querySelector('.sidebar');
const sidebarOverlay = document.querySelector('.sidebar-overlay');
const closeMenu = document.querySelector('.close-menu');
const menuLinks = document.querySelectorAll('.menu-links a');

// Open menu
menuToggle.addEventListener('click', () => {
    sidebar.classList.add('active');
    sidebarOverlay.classList.add('active');
    menuToggle.classList.add('active');
    document.body.style.overflow = 'hidden'; // Prevent scrolling when menu open
});

// Close menu function
function closeSidebar() {
    sidebar.classList.remove('active');
    sidebarOverlay.classList.remove('active');
    menuToggle.classList.remove('active');
    document.body.style.overflow = ''; // Re-enable scrolling
}

// Close menu when clicking X button
closeMenu.addEventListener('click', closeSidebar);

// Close menu when clicking overlay
sidebarOverlay.addEventListener('click', closeSidebar);

// Close menu when clicking a link
menuLinks.forEach(link => {
    link.addEventListener('click', closeSidebar);
});

// Close menu with Escape key
document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && sidebar.classList.contains('active')) {
        closeSidebar();
    }
});


/* ===========================
   LANGUAGE SWITCHING
   =========================== */

const langSelect = document.querySelector('.lang-select');
const translatedElements = document.querySelectorAll('[data-en]');
let currentLang = 'en';

// Detect browser language on first visit
function detectBrowserLanguage() {
    const browserLang = navigator.language || navigator.userLanguage;
    
    if (browserLang.startsWith('es')) {
        currentLang = 'es';
        switchLanguage('es');
    }
}

// Function to switch language
function switchLanguage(lang) {
    currentLang = lang;
    
    // Update all translated elements
    translatedElements.forEach(element => {
        const translation = element.getAttribute(`data-${lang}`);
        if (translation) {
            element.textContent = translation;
        }
    });
    
    // Update dropdown selection
    langSelect.value = lang;
    
    // Save preference
    localStorage.setItem('preferredLang', lang);
}

// Language selector change event
langSelect.addEventListener('change', (e) => {
    switchLanguage(e.target.value);
});

// Load saved language or auto-detect
function loadSavedLanguage() {
    const savedLang = localStorage.getItem('preferredLang');
    
    if (savedLang) {
        switchLanguage(savedLang);
    } else {
        detectBrowserLanguage();
    }
}

loadSavedLanguage();


/* ===========================
   DOWNLOAD BUTTON FUNCTIONALITY
   =========================== */

const downloadButtons = document.querySelectorAll('.download-btn');

downloadButtons.forEach(button => {
    button.addEventListener('click', (e) => {
        const botCard = e.target.closest('.bot-card');
        const botName = botCard.querySelector('h3').textContent;
        const botImage = botCard.querySelector('.bot-image img');
        const imageSrc = botImage.getAttribute('src');
        
        const link = document.createElement('a');
        link.href = imageSrc;
        link.download = `${botName}.png`;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        
        showDownloadMessage(botName);
    });
});

function showDownloadMessage(botName) {
    const message = document.createElement('div');
    message.className = 'download-message';
    message.textContent = currentLang === 'en' 
        ? `Downloading ${botName}...` 
        : `Descargando ${botName}...`;
    
    document.body.appendChild(message);
    
    setTimeout(() => {
        message.classList.add('fade-out');
        setTimeout(() => {
            document.body.removeChild(message);
        }, 300);
    }, 3000);
}


/* ===========================
   SCROLL REVEAL + SECTION RAIL
   =========================== */

const revealObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            entry.target.classList.add('in');
            revealObserver.unobserve(entry.target);
        }
    });
}, { threshold: 0.12 });

document.querySelectorAll('.reveal, .bot-card').forEach(el => {
    revealObserver.observe(el);
});

// Highlight the active number (01 / 02 / 03) on the right rail
const panels = document.querySelectorAll('.panel');
const railItems = document.querySelectorAll('.rail-item');

if (panels.length && railItems.length) {
    const railObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                const id = entry.target.getAttribute('id');
                railItems.forEach(item => {
                    item.classList.toggle('active', item.getAttribute('href') === `#${id}`);
                });
            }
        });
    }, { threshold: 0.55 });

    panels.forEach(panel => railObserver.observe(panel));
}
/*Scrolling section (no mames wey q no lo encontraste jajaja xddd)*/


   document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('Click', function(e) {
        const ref = this.getAttribute('ref');

        if (!href === '#') return;
        if (!target) return;

        e.preventDefault();
        target.scrollingintoView({
            behavior: 'smooth',
            block: 'start'
        });
    });
});


/* Control del glicth */

const glitchTitle = document.querySelector('.glitch');
const pageGlitch = document.querySelector('.page-glitch');

// adjustable settings
const SWEEP_MS   = 750; // must match --sweep in CSS
const FLASH_MS   = 280; // must match page-flash duration
const PROXIMITY  = 180; // px from the title that counts as "close"
const COOLDOWN   = 500; // min ms between glitches

let isGlitching = false;
let lastGlitch = 0;
let cursorInZone = false; // cursor must LEAVE and come back to re-trigger

function runGlitch() {
    const now = performance.now();

    // Bail if no title, already running, or still cooling down
    if (!glitchTitle || isGlitching || now - lastGlitch < COOLDOWN) return;

    isGlitching = true;
    glitchTitle.classList.add('glitching');

    // When the sweep reaches the bottom -> flash the whole page
    setTimeout(() => {
        glitchTitle.classList.remove('glitching');

        if (pageGlitch) {
            pageGlitch.classList.add('active');
            setTimeout(() => pageGlitch.classList.remove('active'), FLASH_MS);
        }

        isGlitching = false;
        lastGlitch = performance.now();
    }, SWEEP_MS);
}

// Play once on arrival
window.addEventListener('load', () => {
    setTimeout(runGlitch, 400); // small delay so fonts/paint settle
});

// Re-trigger when the cursor approaches
let rafQueued = false;

window.addEventListener('mousemove', (e) => {
    if (!glitchTitle || rafQueued) return;

    // Throttle: only measure once per animation frame
    rafQueued = true;
    requestAnimationFrame(() => {
        rafQueued = false;

        const rect = glitchTitle.getBoundingClientRect();

        // Distance from cursor to the nearest edge of the title box.
        // If the cursor is inside the box, both values are 0.
        const dx = Math.max(rect.left - e.clientX, 0, e.clientX - rect.right);
        const dy = Math.max(rect.top - e.clientY, 0, e.clientY - rect.bottom);
        const distance = Math.hypot(dx, dy);

        if (distance <= PROXIMITY) {
            if (!cursorInZone) {
                cursorInZone = true;
                runGlitch();
            }
        } else {
            cursorInZone = false; // reset so the next approach fires again
        }
    });
});