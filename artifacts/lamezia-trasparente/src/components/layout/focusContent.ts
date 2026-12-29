/**
 * Un comando che sparisce, come «Riprova», lascia il fuoco sul documento e chi
 * usa la tastiera o un lettore di schermo riparte dall’intestazione. Il fuoco
 * passa al contenuto, che resta al suo posto durante l’attesa.
 */
export function focusContent() {
  document.getElementById("contenuto-principale")?.focus({ preventScroll: true });
}
