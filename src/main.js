import './styles.css';

const track = document.querySelector('.lookbook-track');
const looks = [...document.querySelectorAll('.look')];
const current = document.querySelector('#lookbook-current');

function activeLookIndex() {
  if (!track || !looks.length) return 0;
  const trackCenter = track.getBoundingClientRect().left + track.clientWidth / 2;
  return looks.reduce((best, look, index) => {
    const rect = look.getBoundingClientRect();
    const distance = Math.abs(rect.left + rect.width / 2 - trackCenter);
    return distance < best.distance ? { index, distance } : best;
  }, { index: 0, distance: Infinity }).index;
}

function moveLookbook(direction) {
  const index = activeLookIndex();
  const nextIndex = Math.max(0, Math.min(looks.length - 1, index + direction));
  looks[nextIndex]?.scrollIntoView({ behavior: 'smooth', block: 'nearest', inline: 'center' });
}

document.querySelector('[data-scroll="prev"]')?.addEventListener('click', () => moveLookbook(-1));
document.querySelector('[data-scroll="next"]')?.addEventListener('click', () => moveLookbook(1));

track?.addEventListener('scroll', () => {
  window.requestAnimationFrame(() => {
    current.textContent = String(activeLookIndex() + 1);
  });
}, { passive: true });

track?.addEventListener('keydown', (event) => {
  if (event.key === 'ArrowRight') moveLookbook(1);
  if (event.key === 'ArrowLeft') moveLookbook(-1);
});

const revealObserver = new IntersectionObserver((entries) => {
  entries.forEach((entry) => {
    if (entry.isIntersecting) {
      entry.target.classList.add('is-visible');
      revealObserver.unobserve(entry.target);
    }
  });
}, { threshold: 0.14 });

document.querySelectorAll('[data-reveal]').forEach((element) => revealObserver.observe(element));

const dateInput = document.querySelector('input[type="date"]');
if (dateInput) dateInput.min = new Date().toISOString().split('T')[0];

const upload = document.querySelector('#inspiration');
const uploadLabel = document.querySelector('#upload-label');

upload?.addEventListener('change', () => {
  const file = upload.files?.[0];
  upload.setCustomValidity('');
  if (!file) {
    uploadLabel.textContent = 'Choose an image';
    return;
  }
  if (!file.type.startsWith('image/')) upload.setCustomValidity('Please choose an image file.');
  if (file.size > 10 * 1024 * 1024) upload.setCustomValidity('Please choose an image smaller than 10 MB.');
  uploadLabel.textContent = file.name;
});

const form = document.querySelector('#event-form');
const success = document.querySelector('#form-success');
const contact = form?.elements.contact;

form?.addEventListener('submit', (event) => {
  event.preventDefault();
  const contactValue = contact.value.trim();
  const isEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(contactValue);
  const isPhone = contactValue.replace(/\D/g, '').length >= 7;
  contact.setCustomValidity(isEmail || isPhone ? '' : 'Please enter a valid email address or phone number.');

  if (!form.checkValidity()) {
    form.reportValidity();
    return;
  }

  form.hidden = true;
  success.hidden = false;
  success.focus();
});

contact?.addEventListener('input', () => contact.setCustomValidity(''));

document.querySelector('.success-reset')?.addEventListener('click', () => {
  form.reset();
  uploadLabel.textContent = 'Choose an image';
  success.hidden = true;
  form.hidden = false;
  form.querySelector('input')?.focus();
});
