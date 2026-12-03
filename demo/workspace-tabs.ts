export function initializeWorkspaces(article: HTMLElement) {
  const workspaces = [...article.querySelectorAll<HTMLElement>('[data-workspace]')].map(workspace => {
    const tablist = workspace.querySelector<HTMLElement>('.workspace-tabs')!;
    const tabs = [...tablist.querySelectorAll<HTMLButtonElement>('[role="tab"]')];
    const panels = tabs.map(tab => article.querySelector<HTMLElement>('#' + CSS.escape(tab.getAttribute('aria-controls')!))!);

    function select(active: number) {
      tabs.forEach((tab, index) => {
        const selected = index === active;
        tab.setAttribute('aria-selected', String(selected));
        tab.tabIndex = selected ? 0 : -1;
        panels[index].hidden = !selected;
      });
    }

    tabs.forEach((tab, index) => {
      const panel = panels[index];
      panel.setAttribute('role', 'tabpanel');
      panel.setAttribute('aria-labelledby', tab.id);
      panel.tabIndex = 0;
      tab.addEventListener('click', () => select(index));
      tab.addEventListener('keydown', event => {
        let next: number;
        switch (event.key) {
          case 'ArrowRight': next = (index + 1) % tabs.length; break;
          case 'ArrowLeft': next = (index + tabs.length - 1) % tabs.length; break;
          case 'Home': next = 0; break;
          case 'End': next = tabs.length - 1; break;
          default: return;
        }
        event.preventDefault();
        select(next);
        tabs[next].focus();
      });
    });

    select(0);
    tablist.hidden = false;
    return { select, panels };
  });

  return function revealFragment(hash: string) {
    if (!hash) return;
    const target = article.querySelector<HTMLElement>('#' + CSS.escape(hash.slice(1)));
    if (!target) return;
    for (const { select, panels } of workspaces) {
      const index = panels.findIndex(panel => panel.contains(target));
      if (index === -1) continue;
      select(index);
      return target;
    }
  };
}
