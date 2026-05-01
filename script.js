/* =============================================
   DITA SWEET HOUSE — script.js
   Handles: Loader, Navbar, Menu Filter,
   Testimonials Carousel, Scroll Reveal,
   Contact Form, Hamburger Menu
   ============================================= */

/* ---- LOADER ---- */
window.addEventListener('load', () => {
  const loader = document.getElementById('loader');
  setTimeout(() => {
    loader.classList.add('hidden');
    document.body.style.overflow = 'auto';
  }, 2000);

  // Prevent scroll while loading
  document.body.style.overflow = 'hidden';
});

/* ---- NAVBAR — scroll effect ---- */
const navbar = document.getElementById('navbar');

window.addEventListener('scroll', () => {
  if (window.scrollY > 60) {
    navbar.classList.add('scrolled');
  } else {
    navbar.classList.remove('scrolled');
  }
});

/* ---- NAVBAR — active link on scroll ---- */
const sections  = document.querySelectorAll('section[id]');
const navLinks  = document.querySelectorAll('.nav-link');

const highlightNav = () => {
  let current = '';

  sections.forEach(section => {
    const top = section.offsetTop - navbar.offsetHeight - 60;
    if (window.scrollY >= top) {
      current = section.getAttribute('id');
    }
  });

  navLinks.forEach(link => {
    link.classList.remove('active-link');
    if (link.getAttribute('href') === `#${current}`) {
      link.classList.add('active-link');
    }
  });
};

window.addEventListener('scroll', highlightNav, { passive: true });

/* ---- HAMBURGER MENU ---- */
const hamburger = document.getElementById('hamburger');
const navLinksEl = document.getElementById('navLinks');

hamburger.addEventListener('click', () => {
  navLinksEl.classList.toggle('open');
  hamburger.classList.toggle('is-open');
});

// Close nav on link click (mobile)
navLinksEl.querySelectorAll('a').forEach(link => {
  link.addEventListener('click', () => {
    navLinksEl.classList.remove('open');
    hamburger.classList.remove('is-open');
  });
});

/* ---- SMOOTH SCROLL — offset for fixed navbar ---- */
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
  anchor.addEventListener('click', e => {
    e.preventDefault();
    const target = document.querySelector(anchor.getAttribute('href'));
    if (!target) return;
    const top = target.getBoundingClientRect().top + window.scrollY - navbar.offsetHeight;
    window.scrollTo({ top, behavior: 'smooth' });
  });
});

/* ---- MENU FILTER TABS ---- */
const tabBtns   = document.querySelectorAll('.tab-btn');
const menuCards = document.querySelectorAll('.menu-card');

tabBtns.forEach(btn => {
  btn.addEventListener('click', () => {
    // Update active tab
    tabBtns.forEach(b => b.classList.remove('active'));
    btn.classList.add('active');

    const cat = btn.dataset.cat;

    menuCards.forEach(card => {
      if (cat === 'all' || card.dataset.cat === cat) {
        card.classList.remove('hidden');
        // Re-trigger entrance animation
        card.style.animation = 'none';
        card.offsetHeight; // reflow
        card.style.animation = '';
      } else {
        card.classList.add('hidden');
      }
    });
  });
});

/* ---- TESTIMONIALS CAROUSEL ---- */
const tCards       = document.querySelectorAll('.tcard');
const dotsContainer = document.getElementById('carouselDots');
let currentSlide   = 0;
let autoSlide;

// Build dots
tCards.forEach((_, i) => {
  const dot = document.createElement('button');
  dot.classList.add('carousel-dot');
  if (i === 0) dot.classList.add('active');
  dot.setAttribute('aria-label', `Slide ${i + 1}`);
  dot.addEventListener('click', () => goToSlide(i));
  dotsContainer.appendChild(dot);
});

const dots = document.querySelectorAll('.carousel-dot');

const goToSlide = (index) => {
  tCards[currentSlide].classList.remove('active');
  dots[currentSlide].classList.remove('active');

  currentSlide = (index + tCards.length) % tCards.length;

  tCards[currentSlide].classList.add('active');
  dots[currentSlide].classList.add('active');

  resetAutoSlide();
};

const resetAutoSlide = () => {
  clearInterval(autoSlide);
  autoSlide = setInterval(() => goToSlide(currentSlide + 1), 5000);
};

// Start auto-rotation
autoSlide = setInterval(() => goToSlide(currentSlide + 1), 5000);

// Swipe support for mobile
let touchStartX = 0;
const carousel = document.getElementById('testimonialsCarousel');

carousel.addEventListener('touchstart', e => {
  touchStartX = e.changedTouches[0].clientX;
}, { passive: true });

carousel.addEventListener('touchend', e => {
  const diff = touchStartX - e.changedTouches[0].clientX;
  if (Math.abs(diff) > 40) {
    goToSlide(diff > 0 ? currentSlide + 1 : currentSlide - 1);
  }
}, { passive: true });

/* ---- SCROLL REVEAL ---- */
const revealEls = document.querySelectorAll('.reveal');

const revealObserver = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.classList.add('visible');
      revealObserver.unobserve(entry.target);
    }
  });
}, { threshold: 0.12 });

revealEls.forEach(el => revealObserver.observe(el));

/* ---- MENU CARD STAGGER ANIMATION ---- */
const menuObserver = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      const cards = entry.target.querySelectorAll('.menu-card');
      cards.forEach((card, i) => {
        card.style.transitionDelay = `${i * 0.08}s`;
        card.style.opacity = '1';
        card.style.transform = 'translateY(0)';
      });
      menuObserver.unobserve(entry.target);
    }
  });
}, { threshold: 0.05 });

const menuGrid = document.getElementById('menuGrid');
if (menuGrid) {
  // Set initial state
  menuGrid.querySelectorAll('.menu-card').forEach(card => {
    card.style.opacity = '0';
    card.style.transform = 'translateY(30px)';
    card.style.transition = 'opacity 0.5s ease, transform 0.5s ease, border-color 0.35s, box-shadow 0.35s';
  });
  menuObserver.observe(menuGrid);
}

/* ---- GALLERY — lightbox ---- */
const galleryItems = document.querySelectorAll('.gm-item img');

// Create lightbox elements
const lightbox    = document.createElement('div');
lightbox.id       = 'lightbox';
lightbox.innerHTML = `
  <div class="lb-overlay"></div>
  <div class="lb-content">
    <button class="lb-close" aria-label="Close">&times;</button>
    <button class="lb-prev" aria-label="Previous">&#8249;</button>
    <img class="lb-img" src="" alt="Gallery Image" />
    <button class="lb-next" aria-label="Next">&#8250;</button>
  </div>
`;
document.body.appendChild(lightbox);

// Lightbox styles (injected)
const lbStyle = document.createElement('style');
lbStyle.textContent = `
  #lightbox {
    position: fixed; inset: 0; z-index: 999;
    display: none; align-items: center; justify-content: center;
  }
  #lightbox.open { display: flex; }
  .lb-overlay {
    position: absolute; inset: 0;
    background: rgba(10,6,3,0.92);
    backdrop-filter: blur(8px);
    cursor: pointer;
  }
  .lb-content {
    position: relative; z-index: 1;
    display: flex; align-items: center; gap: 1rem;
    max-width: 90vw; max-height: 90vh;
    padding: 1rem;
  }
  .lb-img {
    max-width: 80vw; max-height: 80vh;
    border-radius: 12px;
    object-fit: contain;
    border: 2px solid rgba(201,146,58,0.3);
    box-shadow: 0 20px 60px rgba(0,0,0,0.6);
    animation: lbFadeIn 0.35s ease;
  }
  @keyframes lbFadeIn {
    from { opacity: 0; transform: scale(0.95); }
    to   { opacity: 1; transform: scale(1); }
  }
  .lb-close {
    position: absolute; top: -1.5rem; right: -1rem;
    background: rgba(201,146,58,0.9); border: none; border-radius: 50%;
    width: 36px; height: 36px; font-size: 1.3rem;
    color: #0f0a06; cursor: pointer; line-height: 1;
    display: flex; align-items: center; justify-content: center;
  }
  .lb-prev, .lb-next {
    background: rgba(201,146,58,0.15); border: 1px solid rgba(201,146,58,0.3);
    color: #e8b05a; font-size: 2rem; border-radius: 50%;
    width: 44px; height: 44px; cursor: pointer; flex-shrink: 0;
    display: flex; align-items: center; justify-content: center;
    transition: background 0.3s;
  }
  .lb-prev:hover, .lb-next:hover { background: rgba(201,146,58,0.35); }
`;
document.head.appendChild(lbStyle);

let lbIndex = 0;
const lbImgEl = lightbox.querySelector('.lb-img');
const imgSrcs  = Array.from(galleryItems).map(img => img.src);

const openLightbox = (index) => {
  lbIndex = index;
  lbImgEl.src = imgSrcs[lbIndex];
  lightbox.classList.add('open');
  document.body.style.overflow = 'hidden';
};

const closeLightbox = () => {
  lightbox.classList.remove('open');
  document.body.style.overflow = '';
};

galleryItems.forEach((img, i) => {
  img.style.cursor = 'pointer';
  img.addEventListener('click', () => openLightbox(i));
});

lightbox.querySelector('.lb-overlay').addEventListener('click', closeLightbox);
lightbox.querySelector('.lb-close').addEventListener('click', closeLightbox);

lightbox.querySelector('.lb-prev').addEventListener('click', () => {
  lbIndex = (lbIndex - 1 + imgSrcs.length) % imgSrcs.length;
  lbImgEl.src = imgSrcs[lbIndex];
});

lightbox.querySelector('.lb-next').addEventListener('click', () => {
  lbIndex = (lbIndex + 1) % imgSrcs.length;
  lbImgEl.src = imgSrcs[lbIndex];
});

document.addEventListener('keydown', e => {
  if (lightbox.classList.contains('open')) {
    if (e.key === 'Escape') closeLightbox();
    if (e.key === 'ArrowLeft') lightbox.querySelector('.lb-prev').click();
    if (e.key === 'ArrowRight') lightbox.querySelector('.lb-next').click();
  }
});

/* ---- CONTACT FORM ---- */
const formSubmit  = document.getElementById('formSubmit');
const formSuccess = document.getElementById('formSuccess');

if (formSubmit) {
  formSubmit.addEventListener('click', () => {
    const name  = document.getElementById('formName').value.trim();
    const email = document.getElementById('formEmail').value.trim();
    const msg   = document.getElementById('formMsg').value.trim();

    if (!name || !email || !msg) {
      alert('Please fill in all fields before submitting.');
      return;
    }

    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailPattern.test(email)) {
      alert('Please enter a valid email address.');
      return;
    }

    formSubmit.disabled = true;
    formSubmit.textContent = 'Sending...';

    // Simulate form submission
    setTimeout(() => {
      formSubmit.textContent = 'Message Sent ✓';
      formSuccess.style.display = 'block';
      document.getElementById('formName').value  = '';
      document.getElementById('formEmail').value = '';
      document.getElementById('formMsg').value   = '';
    }, 1200);
  });
}

/* ---- COUNTER ANIMATION (hero badges) ---- */
const animateCounter = (el, target, suffix = '') => {
  let current = 0;
  const step  = Math.ceil(target / 40);
  const timer = setInterval(() => {
    current += step;
    if (current >= target) {
      current = target;
      clearInterval(timer);
    }
    el.textContent = current + suffix;
  }, 30);
};

/* Trigger counters when hero is visible */
const heroObserver = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      heroObserver.disconnect();
    }
  });
}, { threshold: 0.3 });

const heroSection = document.getElementById('home');
if (heroSection) heroObserver.observe(heroSection);

/* ---- PARALLAX — subtle hero image ---- */
const heroImg = document.querySelector('.hero-img');

window.addEventListener('scroll', () => {
  if (!heroImg) return;
  const scrollY = window.scrollY;
  if (scrollY < window.innerHeight) {
    heroImg.style.transform = `scale(1) translateY(${scrollY * 0.05}px)`;
  }
}, { passive: true });

/* ---- EXPERIENCE STRIP — image parallax on hover ---- */
document.querySelectorAll('.exp-item').forEach(item => {
  item.addEventListener('mousemove', e => {
    const rect  = item.getBoundingClientRect();
    const xPct  = ((e.clientX - rect.left) / rect.width - 0.5) * 10;
    const yPct  = ((e.clientY - rect.top) / rect.height - 0.5) * 10;
    const img   = item.querySelector('img');
    img.style.transform = `scale(1.08) translate(${xPct}px, ${yPct}px)`;
  });

  item.addEventListener('mouseleave', e => {
    const img = item.querySelector('img');
    img.style.transform = '';
    img.style.transition = 'transform 0.6s ease';
  });
});

/* ---- ACTIVE NAV LINK STYLE (injected) ---- */
const activeNavStyle = document.createElement('style');
activeNavStyle.textContent = `.active-link { color: var(--gold2) !important; }
.active-link::after { width: 100% !important; }`;
document.head.appendChild(activeNavStyle);

/* ---- HAMBURGER ICON ANIMATION ---- */
const hamStyle = document.createElement('style');
hamStyle.textContent = `
  .hamburger.is-open span:nth-child(1) { transform: translateY(7px) rotate(45deg); }
  .hamburger.is-open span:nth-child(2) { opacity: 0; }
  .hamburger.is-open span:nth-child(3) { transform: translateY(-7px) rotate(-45deg); }
`;
document.head.appendChild(hamStyle);

console.log('🍬 Dita Sweet House — Est. 1950. Peshawar\'s Sweetest Legacy.');
