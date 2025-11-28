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

// === Generador de contraseñas ===
document.addEventListener("DOMContentLoaded", () => {
  const output = document.getElementById("output");
  const generateBtn = document.getElementById("generate");
  const lengthInput = document.getElementById("numeritos");
  const inputPersonalizado = document.getElementById("inputPersonalizado");

  const mayus = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
  const minus = "abcdefghijklmnopqrstuvwxyz";
  const numeros = "0123456789";
  const simbolos = "!@#$%^&*()_+[]{}|;:,.<>?";

  generateBtn.addEventListener("click", () => {
    const length = parseInt(lengthInput.value);
    let chars = "";
    if (document.querySelector(".boton1").checked) chars += mayus;
    if (document.querySelector(".boton2").checked) chars += minus;
    if (document.querySelector(".boton3").checked) chars += numeros;
    if (document.querySelector(".boton4").checked) chars += simbolos;

    const personalizada = inputPersonalizado.value || "";

    if (chars.length === 0 && personalizada === "") {
      output.value = "⚠️ Seleccioná opciones o escribí algo.";
      return;
    }

    let password = personalizada;
    const restantes = length - password.length;

    for (let i = 0; i < restantes; i++) {
      password += chars.charAt(Math.floor(Math.random() * chars.length));
    }

    output.value = password;
  });
});
