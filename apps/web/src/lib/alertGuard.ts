// A SweetAlert popup opens outside any sheet or dialog. Tapping its OK, pressing Escape on it, or
// its focus moving should not close the sheet or dialog under it (the person would lose their form).
const alertOpen = () => !!document.querySelector(".swal2-container");

type Guardable = { preventDefault: () => void };

export function underAlert<E extends Guardable>(own?: (e: E) => void) {
  return (e: E) => {
    if (alertOpen()) return e.preventDefault();
    own?.(e);
  };
}
