/**
 * The footer's language select. Choosing a language opens the same page in it, at the section on screen: a
 * section's `id` is the same in every language. Without JavaScript the footer keeps its plain links.
 */
export function initLanguageSelect(): void {
  const wrapper = document.querySelector<HTMLElement>("[data-language-select]");
  const select = wrapper?.querySelector("select");
  const links = document.querySelector<HTMLElement>("[data-language-links]");
  if (!wrapper || !select || !links) {
    return;
  }
  const initial = select.value;
  select.addEventListener("change", () => {
    // Only a page of this site: an option's value is a path the build wrote, never another origin.
    const target = new URL(select.value, location.href);
    // Put the select back, so returning with the back button does not show the other language as chosen.
    select.value = initial;
    if (target.origin !== location.origin) {
      return;
    }
    location.assign(target.pathname + sectionHash());
  });
  links.hidden = true;
  wrapper.hidden = false;
}

/** The anchor of the section on screen, or "" at the top of the page or on a page without sections. */
function sectionHash(): string {
  // The last section whose top has passed the upper third of the screen.
  const line = innerHeight / 3;
  const current = [...document.querySelectorAll<HTMLElement>("main section[id]")]
    .filter((section) => section.getBoundingClientRect().top <= line)
    .at(-1);
  return current ? `#${current.id}` : "";
}
