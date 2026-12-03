const disclosureSelector = 'button[data-nav-toggle]';

function setDisclosure(control: HTMLButtonElement, expanded: boolean) {
  control.setAttribute('aria-expanded', String(expanded));
  document.getElementById(control.getAttribute('aria-controls')!)!.hidden = !expanded;
}

export function initializeSidebar(sidebar: HTMLElement) {
  const controls = () => sidebar.querySelectorAll<HTMLButtonElement>(disclosureSelector);

  window.addEventListener('pageshow', event => {
    if (!event.persisted) return;
    for (const control of controls()) setDisclosure(control, control.hasAttribute('data-nav-active'));
    sidebar.querySelector<HTMLDetailsElement>('.docs-menu')!.open = false;
  });

  sidebar.addEventListener('click', event => {
    if (event.defaultPrevented || event.button !== 0 || !(event.target instanceof Element)) return;
    const control = event.target.closest<HTMLButtonElement>(disclosureSelector);
    if (control) {
      const expanded = control.getAttribute('aria-expanded') === 'false';
      for (const counterpart of controls()) {
        if (counterpart.dataset.navToggle === control.dataset.navToggle) setDisclosure(counterpart, expanded);
      }
      return;
    }

    if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    const link = event.target.closest<HTMLAnchorElement>('a');
    const menu = link?.closest<HTMLDetailsElement>('.docs-menu');
    if (menu && link?.pathname === location.pathname && link.hash) menu.open = false;
  });

  sidebar.addEventListener('keydown', event => {
    if (event.key !== 'Escape') return;
    const menu = (event.target as Element | null)?.closest<HTMLDetailsElement>('.docs-menu[open]');
    if (!menu) return;
    menu.open = false;
    menu.querySelector('summary')?.focus({ preventScroll: true });
  });
}
