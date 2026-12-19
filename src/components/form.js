// Enquiry form: posts to Netlify Forms when deployed there; friendly message elsewhere.
export function enquiryForm(form) {
  if (!form) return;
  const status = form.querySelector('.form__status');
  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    if (!form.reportValidity()) return;
    const body = new URLSearchParams(new FormData(form)).toString();
    status.textContent = 'Sending…';
    try {
      const res = await fetch('/', { method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded' }, body });
      if (!res.ok) throw new Error(res.status);
      form.reset();
      status.textContent = 'Thank you! A Gen Innovations dealer will call you shortly.';
    } catch {
      status.textContent = 'Thanks! (The form will deliver enquiries once the site is deployed with a form backend such as Netlify Forms.)';
    }
  });
}
