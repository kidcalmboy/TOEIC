/** Shared, code-native title treatment for the ident and episode menu. */
export function brandMarkup() {
  return `<div class="mentalist-brand"><span class="brand-the">THE</span><span class="brand-name">${[..."MENTALIST"].map((c) => `<span class="brand-letter">${c}</span>`).join("")}</span><span class="brand-square" aria-hidden="true"></span><i class="brand-rule" aria-hidden="true"></i></div>`;
}
