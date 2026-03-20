/** «Волна» фона при тапе — классы в `globals.css` (`.sidebar-mobile-nav-trigger-sweep`). */
export function runMobileNavSweep(row: HTMLElement) {
  const sweep = row.querySelector<HTMLElement>('.sidebar-mobile-nav-trigger-sweep')
  if (!sweep) return
  sweep.classList.remove('sidebar-mobile-nav-trigger-sweep--active')
  void sweep.offsetWidth
  sweep.classList.add('sidebar-mobile-nav-trigger-sweep--active')
  const onEnd = () => {
    sweep.classList.remove('sidebar-mobile-nav-trigger-sweep--active')
    sweep.removeEventListener('animationend', onEnd)
  }
  sweep.addEventListener('animationend', onEnd)
}
