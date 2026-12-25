// The Connect page: the chosen subject sets the hint and the email's subject,
// and the drawing starts its exchange again once the message is ready to go.
(() => {
  const form = document.querySelector(".connect-form"),
    drawing = document.querySelector(".connect-drawing"),
    hints = form.querySelectorAll(".connect-hints [data-subject]");
  let ready = false;
  function update() {
    const subject = form.elements.subject.value,
      wasReady = ready;
    form.dataset.mailSubject = subject;
    hints.forEach((hint) => (hint.hidden = hint.dataset.subject !== subject));
    ready = form.checkValidity();
    if (ready && !wasReady) {
      drawing
        .getAnimations({ subtree: true })
        .forEach((animation) => (animation.currentTime = 0));
    }
  }
  form.addEventListener("input", update);
  window.addEventListener("pageshow", update); // after Back, browsers restore the fields
  update();
})();
