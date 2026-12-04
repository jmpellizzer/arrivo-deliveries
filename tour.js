const story = document.querySelector('.story');
const chapters = Array.from(story.querySelectorAll('.chapter'));
const links = Array.from(story.querySelectorAll('.chapter-nav a'));
const feedback = document.querySelector('#demo-feedback');
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
const tallScreen = matchMedia('(min-height: 610px)');
const legibleScreen = matchMedia('(min-width: 350px)');
const ui = chapters.map(chapter => ({
  caption: chapter.querySelector('.caption'),
  screen: chapter.querySelector('.screen'),
}));
const menu = story.querySelector('.chapter-nav');
let stage, observer, stageSize, current = -1;

function setChapter(index) {
  if (index === current) return;
  current = index;
  story.dataset.show = chapters[index].id;
  ui.forEach(({caption, screen}, i) => {
    for (const el of [caption, screen]) {
      el.inert = i !== index;
      el.setAttribute('aria-hidden', String(i !== index));
    }
    if (i === index) links[i].setAttribute('aria-current', 'step');
    else links[i].removeAttribute('aria-current');
  });
}

function syncChapter() {
  const edge = document.querySelector('header.bar').getBoundingClientRect().height + stage.clientHeight * 0.35;
  let index = 0;
  chapters.forEach((chapter, i) => {
    if (chapter.getBoundingClientRect().top <= edge) index = i;
  });
  setChapter(index);
}

function watchChapters() {
  observer?.disconnect();
  const top = Math.floor(document.querySelector('header.bar').offsetHeight + stage.clientHeight * .35);
  const bottom = Math.max(0, document.documentElement.clientHeight - top - 4);
  observer = new IntersectionObserver(syncChapter, { rootMargin: `-${top}px 0px -${bottom}px 0px` });
  chapters.forEach(chapter => observer.observe(chapter));
  syncChapter();
}

function configureTour() {
  const pin = tallScreen.matches && legibleScreen.matches && !reducedMotion.matches;
  if (pin === Boolean(stage)) return;
  if (pin) {
    stage = document.createElement('div');
    stage.className = 'stage';
    stage.innerHTML = '<div class="stage-inner"><div class="captions"></div><div class="instrument"><div class="print-sheet" aria-hidden="true"><img src="assets/amber-orbit.svg" alt=""></div><div class="handset"><div class="glass"></div></div></div></div>';
    story.prepend(stage);
    for (const {caption,screen} of ui) {
      stage.querySelector('.captions').append(caption);
      stage.querySelector('.glass').append(screen);
    }
    stage.querySelector('.stage-inner').append(menu);
    story.classList.add('pinned');
    watchChapters();
    stageSize = new ResizeObserver(watchChapters);
    stageSize.observe(stage);
  } else {
    observer.disconnect();
    stageSize.disconnect();
    ui.forEach(({caption, screen}, i) => {
      for (const el of [caption, screen]) {
        el.inert = false;
        el.removeAttribute('aria-hidden');
        chapters[i].append(el);
      }
    });
    story.prepend(menu);
    links.forEach(link => link.removeAttribute('aria-current'));
    stage.remove();
    stage = null;
    current = -1;
    story.classList.remove('pinned');
    delete story.dataset.show;
  }
}
story.classList.add('interactive');
configureTour();
for (const query of [tallScreen, legibleScreen, reducedMotion]) query.addEventListener('change', configureTour);
window.addEventListener('pageshow', () => { if (stage) syncChapter(); });
story.addEventListener('click', event => {
  const link = event.target.closest('a[href^="#"]');
  if (!stage || !link || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
  const index = chapters.findIndex(chapter => '#' + chapter.id === link.hash);
  if (index < 0) return;
  // Move keyboard focus out of an outgoing screen before it becomes inert.
  if (!menu.contains(link)) links[index].focus({preventScroll:true});
  // A repeated link to the current hash must scroll back to that chapter as well.
  chapters[index].scrollIntoView({block:'start', behavior:'instant'});
  setChapter(index);
});

const email = document.querySelector('#sample-email');
const emailAction = document.querySelector('#email-action');
emailAction.addEventListener('click', () => {
  email.hidden = !email.hidden;
  emailAction.setAttribute('aria-expanded', String(!email.hidden));
  emailAction.firstChild.textContent = email.hidden ? 'View the shipping email ' : 'See the matched parcel ';
  feedback.textContent = email.hidden ? 'Morrowfold Studio’s matching order is in Deliveries.' : 'The sample shipping email is open.';
});

const viewer = story.querySelector('dialog');
for (const link of story.querySelectorAll('[data-open-photo]')) {
  link.addEventListener('click', event => {
    if (!viewer.showModal || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    viewer.showModal();
  });
}
viewer.addEventListener('click', event => { if (event.target === viewer) viewer.close(); });

const lock = document.querySelector('#lock-screen');
const initialScan = {src:lock.getAttribute('src'), alt:lock.alt};
for (const button of story.querySelectorAll('[data-scan]')) {
  button.addEventListener('click', () => {
    const delivered = lock.getAttribute('src') === initialScan.src;
    lock.src = delivered ? 'assets/lock-delivered.webp' : initialScan.src;
    lock.alt = delivered ? 'Sample iPhone Lock Screen. Morrowfold Studio’s parcel was delivered at 14:08.' : initialScan.alt;
    document.querySelector('#scan-action').firstChild.textContent = delivered ? 'Replay the scan ' : 'Play the delivery scan ';
    feedback.textContent = lock.alt;
  });
}
