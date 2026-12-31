'use strict';
/* ===== CONFIG: replace placeholders here (also update hrefs in index.html if you prefer) ===== */
const CONFIG = {
  email: 'alisterclietus.work@gmail.com',
  phone: '+91 9074573015', phoneLink: '+919074573015',
  whatsapp: '919074573015',            // country code + number, no "+"
  instagram: 'yourhandle'
};
(function applyConfig() {
  const map = {
    email: ['mailto:' + CONFIG.email, CONFIG.email],
    phone: ['tel:' + CONFIG.phoneLink, CONFIG.phone],
    insta: ['https://instagram.com/' + CONFIG.instagram, '@' + CONFIG.instagram],
    'insta-f': ['https://instagram.com/' + CONFIG.instagram],
    wa: ['https://wa.me/' + CONFIG.whatsapp], 'wa-f': ['https://wa.me/' + CONFIG.whatsapp], 'wa-fl': ['https://wa.me/' + CONFIG.whatsapp]
  };
  document.querySelectorAll('[data-cfg]').forEach(a => { const m = map[a.dataset.cfg]; if (m) { a.href = m[0]; if (m[1]) a.textContent = m[1]; } });
})();

/* ===== Backend hook: connect Google Forms / Firebase / Supabase / your API here ===== */
const BACKEND_CONNECTED = false; // set true once submitToBackend sends real data
async function submitToBackend(type, data) {
  // type is "student" or "volunteer". Example (custom API):
  // const r = await fetch('https://your-api.example.com/' + type, {method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(data)});
  // if (!r.ok) throw new Error('Request failed');
  // Firebase:  await addDoc(collection(db, type + 's'), data);
  // Supabase:  await supabase.from(type + 's').insert(data);
  await new Promise(r => setTimeout(r, 900)); // prototype delay only
  return { ok: true };
}

/* ===== Mobile menu ===== */
const burger = document.querySelector('.burger'), menu = document.getElementById('menu');
const setMenu = o => { menu.classList.toggle('open', o); burger.setAttribute('aria-expanded', o); };
burger.addEventListener('click', () => setMenu(!menu.classList.contains('open')));
menu.addEventListener('click', e => { if (e.target.closest('a')) setMenu(false); });
document.addEventListener('keydown', e => { if (e.key === 'Escape') setMenu(false); });

/* ===== Scroll reveal ===== */
const io = 'IntersectionObserver' in window ? new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { threshold: .15 }) : null;
document.querySelectorAll('.reveal').forEach(el => io ? io.observe(el) : el.classList.add('in'));
document.getElementById('yr').textContent = new Date().getFullYear();

/* ===== Forms ===== */
function fieldError(f) {
  const v = f.value.trim();
  if (f.type === 'checkbox') return f.required && !f.checked ? 'Please tick this box so we can contact you.' : '';
  if (f.required && !v) return 'This field is required.';
  if (v && f.type === 'email' && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v)) return 'Enter a valid email address, like name@example.com.';
  if (v && f.type === 'tel' && !/^\+?[0-9\s-]{7,15}$/.test(v)) return 'Enter a valid phone number (7–15 digits).';
  if (v && f.type === 'number' && (+v < +f.min || +v > +f.max)) return `Enter a number between ${f.min} and ${f.max}.`;
  return '';
}
function showError(f, text) {
  const box = f.closest('.f'); box.classList.toggle('err', !!text);
  let t = box.querySelector('.err-t');
  if (text) { if (!t) { t = document.createElement('div'); t.className = 'err-t'; t.id = f.id + '-e'; box.appendChild(t); } t.textContent = text; f.setAttribute('aria-invalid', 'true'); f.setAttribute('aria-describedby', t.id); }
  else { if (t) t.remove(); f.removeAttribute('aria-invalid'); f.removeAttribute('aria-describedby'); }
}
document.querySelectorAll('.form').forEach(form => {
  const fields = [...form.querySelectorAll('input,textarea,select')], msg = form.querySelector('.msg'), btn = form.querySelector('button');
  fields.forEach(f => f.addEventListener('blur', () => showError(f, fieldError(f))));
  fields.forEach(f => f.addEventListener('input', () => f.closest('.err') && showError(f, fieldError(f))));
  form.addEventListener('submit', async e => {
    e.preventDefault(); msg.className = 'msg'; msg.textContent = '';
    let first = null;
    fields.forEach(f => { const t = fieldError(f); showError(f, t); if (t && !first) first = f; });
    if (first) { first.focus(); msg.className = 'msg bad'; msg.textContent = 'Please fix the highlighted fields and try again.'; return; }
    const data = {}; fields.forEach(f => data[f.name] = f.type === 'checkbox' ? f.checked : f.value.trim());
    const label = btn.textContent; btn.disabled = true; btn.textContent = 'Sending…';
    try {
      await submitToBackend(form.dataset.type, data);
      msg.className = 'msg ok';
      msg.textContent = BACKEND_CONNECTED
        ? 'Thank you! We have received your details and will be in touch soon.'
        : 'Thank you! Your details passed validation. (Prototype: nothing was sent or stored. A backend must be connected for real submissions.)';
      form.reset();
    } catch (err) { msg.className = 'msg bad'; msg.textContent = 'Something went wrong. Please try again, or contact us on WhatsApp.'; }
    finally { btn.disabled = false; btn.textContent = label; }
  });
});

/* ===== Extra animation triggers ===== */
const watch = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('seen', 'in'); watch.unobserve(e.target); } }), { threshold: .3 });
document.querySelectorAll('.vision,.steps').forEach(el => watch.observe(el));
