/**
 * Smoothly scrolls to the #lead-form section.
 * On desktop (>= 768px and fine pointer), moves focus to the first input field for keyboard/screen-reader users.
 * On mobile (< 768px or coarse pointer), scrolls without focusing to avoid forcefully triggering the on-screen keyboard.
 */
export function scrollToLeadForm() {
  const el = document.getElementById("lead-form");
  if (!el) return;

  const navOffset = 72;
  const elementPosition = el.getBoundingClientRect().top;
  const offsetPosition = elementPosition + window.pageYOffset - navOffset;

  window.scrollTo({
    top: offsetPosition,
    behavior: "smooth",
  });

  const isMobile =
    typeof window !== "undefined" &&
    (window.innerWidth < 768 || window.matchMedia("(pointer: coarse)").matches);

  if (!isMobile) {
    setTimeout(() => {
      const firstInput = el.querySelector<HTMLInputElement>(
        'input[name="fullName"], input[type="text"]'
      );
      if (firstInput) {
        firstInput.focus({ preventScroll: true });
      }
    }, 600);
  }
}

/**
 * Smoothly scrolls to an anchor section with a 72px offset for the fixed navbar,
 * and programmatically shifts focus to the section's heading for accessibility.
 */
export function scrollToSection(sectionId: string) {
  const element = document.getElementById(sectionId);
  if (!element) return;

  const navOffset = 72;
  const elementPosition = element.getBoundingClientRect().top;
  const offsetPosition = elementPosition + window.pageYOffset - navOffset;

  window.scrollTo({
    top: offsetPosition,
    behavior: "smooth",
  });

  // Move focus to section heading for keyboard & screen reader accessibility
  const heading = element.querySelector("h2") || element;
  if (heading) {
    heading.setAttribute("tabindex", "-1");
    setTimeout(() => {
      heading.focus({ preventScroll: true });
    }, 500);
  }

  history.pushState(null, "", `#${sectionId}`);
}
