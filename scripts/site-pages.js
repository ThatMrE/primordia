document.querySelectorAll('.copy').forEach(button => {
  button.addEventListener('click', async () => {
    const text = document.getElementById(button.dataset.target).textContent.trim();
    try {
      await navigator.clipboard.writeText(text);
      button.textContent = 'Copied';
      setTimeout(() => { button.textContent = 'Copy'; }, 1600);
    } catch {
      button.textContent = 'Select address to copy';
    }
  });
});

const menuToggle = document.querySelector('.menu-toggle');
if (menuToggle) {
  const navigation = document.getElementById(menuToggle.getAttribute('aria-controls'));
  const mobileNavigation = window.matchMedia('(max-width: 899px)');
  function setMenuOpen(open) {
    menuToggle.setAttribute('aria-expanded', String(open));
    menuToggle.setAttribute('aria-label', open ? 'Close navigation' : 'Open navigation');
    navigation.dataset.collapsed = String(mobileNavigation.matches && !open);
  }
  menuToggle.hidden = false;
  setMenuOpen(false);
  menuToggle.addEventListener('click', () => setMenuOpen(menuToggle.getAttribute('aria-expanded') !== 'true'));
  navigation.addEventListener('click', event => {
    if (event.target.closest('a')) setMenuOpen(false);
  });
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && menuToggle.getAttribute('aria-expanded') === 'true') {
      setMenuOpen(false);
      menuToggle.focus();
    }
  });
  mobileNavigation.addEventListener('change', () => setMenuOpen(false));
}

// Native popover supports tap, keyboard activation and Escape; hover is an enhancement.
const labNoteTrigger = document.querySelector('.lab-note-trigger');
const labNote = document.getElementById('home-lab-note');
if (labNoteTrigger && labNote && typeof labNote.showPopover === 'function') {
  let closeTimer;
  const cancelClose = () => clearTimeout(closeTimer);
  const placeNote = () => {
    const rect = labNoteTrigger.getBoundingClientRect();
    labNote.style.margin = '0';
    labNote.style.left = `${Math.max(20, Math.min(rect.left, innerWidth - labNote.offsetWidth - 20))}px`;
    labNote.style.top = `${Math.max(20, Math.min(rect.bottom + 4, innerHeight - labNote.offsetHeight - 20))}px`;
  };
  labNote.addEventListener('toggle', () => { if (labNote.matches(':popover-open')) placeNote(); });
  labNoteTrigger.addEventListener('pointerenter', event => {
    if (event.pointerType !== 'mouse') return;
    cancelClose();
    labNote.showPopover();
    placeNote();
  });
  const scheduleClose = () => {
    closeTimer = setTimeout(() => {
      if (!labNote.contains(document.activeElement) && document.activeElement !== labNoteTrigger) labNote.hidePopover();
    }, 180);
  };
  labNoteTrigger.addEventListener('pointerleave', scheduleClose);
  labNote.addEventListener('pointerenter', cancelClose);
  labNote.addEventListener('pointerleave', scheduleClose);
}
