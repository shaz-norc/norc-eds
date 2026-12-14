function showSlide(block, index) {
  const count = block.querySelectorAll('.hero-slide').length;
  block.dataset.current = index;
  block.querySelector('.hero-counter').textContent = `${index + 1} / ${count}`;
  block.querySelectorAll('.hero-slide').forEach((slide, i) => {
    const active = i === index;
    slide.hidden = !active;
    const tab = block.querySelectorAll('.hero-tab')[i];
    tab.setAttribute('aria-selected', active);
    tab.tabIndex = active ? 0 : -1;
  });
}

function buildTabs(block, slides) {
  const tabs = document.createElement('div');
  tabs.className = 'hero-tabs';
  tabs.setAttribute('role', 'tablist');

  slides.forEach((slide, i) => {
    const title = slide.querySelector('h1, h2, h3');
    const tab = document.createElement('button');
    tab.type = 'button';
    tab.className = 'hero-tab';
    tab.id = `hero-tab-${i + 1}`;
    tab.setAttribute('role', 'tab');
    tab.setAttribute('aria-controls', `hero-slide-${i + 1}`);
    tab.innerHTML = '<span class="hero-tab-icon" aria-hidden="true"></span><span class="hero-tab-title"></span>';
    tab.querySelector('.hero-tab-title').textContent = title?.textContent.trim() || `Slide ${i + 1}`;
    tab.addEventListener('click', () => showSlide(block, i));
    tab.addEventListener('keydown', (e) => {
      const keys = { ArrowRight: 1, ArrowLeft: -1 };
      if (!keys[e.key]) return;
      e.preventDefault();
      const next = (i + keys[e.key] + slides.length) % slides.length;
      showSlide(block, next);
      block.querySelectorAll('.hero-tab')[next].focus();
    });
    tabs.append(tab);
  });
  return tabs;
}

function buildControls(block, count) {
  const controls = document.createElement('div');
  controls.className = 'hero-controls';
  [['prev', 'Previous slide', -1], ['next', 'Next slide', 1]].forEach(([name, label, step]) => {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = `hero-${name}`;
    button.setAttribute('aria-label', label);
    button.addEventListener('click', () => {
      const current = Number(block.dataset.current);
      showSlide(block, (current + step + count) % count);
    });
    controls.append(button);
  });
  const counter = document.createElement('span');
  counter.className = 'hero-counter';
  counter.setAttribute('aria-live', 'polite');
  controls.children[0].after(counter);
  return controls;
}

export default function decorate(block) {
  const slides = [...block.children];
  slides.forEach((slide, i) => {
    slide.classList.add('hero-slide');
    slide.querySelectorAll('picture').forEach((picture) => {
      const wrapper = picture.parentElement;
      if (wrapper.tagName === 'P' && wrapper.children.length === 1) wrapper.replaceWith(picture);
    });
    if (slides.length > 1) {
      slide.id = `hero-slide-${i + 1}`;
      slide.setAttribute('role', 'tabpanel');
      slide.setAttribute('aria-labelledby', `hero-tab-${i + 1}`);
    }
  });
  if (slides.length < 2) return;

  block.append(buildTabs(block, slides), buildControls(block, slides.length));
  showSlide(block, 0);
}
