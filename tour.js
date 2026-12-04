const tour = document.querySelector('#preview');
const email = tour.querySelector('#sample-email');
const emailAction = tour.querySelector('#email-action');
const scanAction = tour.querySelector('#scan-action');
const lockScreen = tour.querySelector('#lock-screen');
const initialScan = { src: lockScreen.getAttribute('src'), alt: lockScreen.alt };
const feedback = tour.querySelector('#demo-feedback');
const viewer = tour.querySelector('.photo-viewer');

tour.dataset.interactive = 'true';

tour.querySelectorAll('input[name="feature"]').forEach(input => {
  input.addEventListener('change', () => { feedback.textContent = ''; });
});

tour.querySelectorAll('[data-open-feature]').forEach(button => {
  button.addEventListener('click', () => {
    const choice = document.getElementById(button.dataset.openFeature);
    choice.click();
    choice.focus({ preventScroll: true });
  });
});

emailAction.addEventListener('click', () => {
  email.hidden = !email.hidden;
  emailAction.setAttribute('aria-expanded', String(!email.hidden));
  emailAction.textContent = email.hidden ? 'View sample shipping email' : 'See the matched parcel';
  feedback.textContent = email.hidden ? 'Morrowfold Studio’s parcel is in Deliveries.' : email.innerText;
  tour.querySelector('.parcel-hit').hidden = !email.hidden;
});

tour.querySelectorAll('[data-open-photo]').forEach(link => {
  link.addEventListener('click', event => {
    if (!viewer.showModal || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    viewer.showModal();
  });
});

viewer.addEventListener('click', event => {
  if (event.target === viewer) viewer.close();
});

function advanceScan() {
  const delivered = lockScreen.getAttribute('src') === initialScan.src;
  lockScreen.src = delivered ? 'assets/lock-delivered.webp' : initialScan.src;
  lockScreen.alt = delivered
    ? 'Sample Lock Screen. Morrowfold Studio, Folio Relay. Delivered. Carrier scan at 14:08.'
    : initialScan.alt;
  scanAction.textContent = delivered ? 'Replay the earlier scan' : 'Preview the delivery scan';
  feedback.textContent = delivered ? 'Parcel delivered at 14:08.' : 'Out for delivery at 8:42.';
  tour.querySelector('.activity-hit').setAttribute('aria-label', delivered ? 'Replay the earlier sample carrier scan' : 'Play the next sample carrier scan');
}

tour.querySelectorAll('[data-scan]').forEach(button => button.addEventListener('click', advanceScan));
