// === Toggle menú lateral (hamburguesa + overlay) ===
document.addEventListener("DOMContentLoaded", () => {
  const sidebar = document.getElementById("sidebar");
  const hamburger = document.getElementById("hamburger");
  let overlay = document.getElementById("overlay");

  // Crear overlay si no existe
  if (!overlay) {
    overlay = document.createElement("div");
    overlay.id = "overlay";
    document.body.appendChild(overlay);
  }

  function openSidebar() {
    sidebar.classList.add("active");
    overlay.classList.add("show");
  }

  function closeSidebar() {
    sidebar.classList.remove("active");
    overlay.classList.remove("show");
  }

  function toggleSidebar() {
    if (sidebar.classList.contains("active")) closeSidebar();
    else openSidebar();
  }

  // Eventos
  hamburger.addEventListener("click", toggleSidebar);
  overlay.addEventListener("click", closeSidebar);
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") closeSidebar();
  });
});






















document.addEventListener("DOMContentLoaded", () => {
  const questions = document.querySelectorAll(".faq-question");

  questions.forEach(btn => {
    btn.addEventListener("click", () => {
      const answer = btn.nextElementSibling;

      // Cerrar otros FAQ abiertos
      document.querySelectorAll(".faq-answer").forEach(ans => {
        if (ans !== answer) {
          ans.style.maxHeight = null;
          ans.style.padding = "0 1rem";
        }
      });

      // Alternar el actual
      if (answer.style.maxHeight) {
        answer.style.maxHeight = null;
        answer.style.padding = "0 1rem";
      } else {
        answer.style.maxHeight = answer.scrollHeight + "px";
        answer.style.padding = "0 1rem";
      }
    });
  });
});