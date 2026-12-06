// =========================
// MOTION HELPERS
// =========================
// Small movements that answer the person. Nothing moves when they have turned motion off.

const reduced = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

// After a failed "Next" or "Send": bring the first problem into view and give every wrong
// field a small "no" shake. Runs after the error text has been drawn.
export function showProblems() {
  requestAnimationFrame(() => {
    const problems = document.querySelectorAll<HTMLElement>('[aria-invalid="true"], [role="alert"]');
    if (problems.length === 0) return;
    problems[0].scrollIntoView({ block: "center", behavior: reduced() ? "auto" : "smooth" });
    if (reduced()) return;
    for (const el of problems) {
      // the outlined box around an input, or the message itself
      const target = el.matches("input, textarea, select") ? (el.parentElement ?? el) : el;
      target.animate(
        [{ transform: "none" }, { transform: "translateX(-5px)" }, { transform: "translateX(5px)" }, { transform: "translateX(-5px)" }, { transform: "translateX(5px)" }, { transform: "none" }],
        { duration: 320, easing: "ease-in-out" },
      );
    }
  });
}

// A small bounce on the thing just tapped
export function pop(el: HTMLElement) {
  if (reduced()) return;
  el.animate([{ transform: "scale(1)" }, { transform: "scale(1.06)" }, { transform: "scale(1)" }], { duration: 220, easing: "ease-out" });
}
