document.querySelectorAll('.hero-mobile-menu').forEach((menu) => {
  document.addEventListener('keydown', (event) => {
    if (event.key !== 'Escape' || !menu.open) return;
    event.preventDefault();
    menu.open = false;
    menu.querySelector('summary').focus();
  });
  menu.querySelectorAll('nav a[href]').forEach((link) => {
    link.addEventListener('click', () => {
      // Close synchronously, before the link's native anchor navigation runs.
      menu.open = false;
    });
  });
});
