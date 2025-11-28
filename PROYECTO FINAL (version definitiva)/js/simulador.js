document.addEventListener("DOMContentLoaded", () => {
  // === Sidebar ===
  const sidebar = document.getElementById("sidebar");
  const hamburger = document.getElementById("hamburger");
  const toggleBtn = document.getElementById("toggleBtn");
  let overlay = document.getElementById("overlay");

  if (!overlay) {
    overlay = document.createElement("div");
    overlay.id = "overlay";
    document.body.appendChild(overlay);
  }

  function openSidebar() { sidebar?.classList.add("active"); overlay?.classList.add("show"); }
  function closeSidebar() { sidebar?.classList.remove("active"); overlay?.classList.remove("show"); }
  function toggleSidebar() { sidebar?.classList.contains("active") ? closeSidebar() : openSidebar(); }

  hamburger?.addEventListener("click", toggleSidebar);
  toggleBtn?.addEventListener("click", toggleSidebar);
  overlay.addEventListener("click", closeSidebar);
  document.addEventListener("keydown", (e) => { if (e.key === "Escape") closeSidebar(); });

  // === Simulación de fuerza bruta ===
  const btn = document.querySelector(".btn");
  const input = document.getElementById("passwordObjetivo");
  const resultados = document.getElementById("resultados");

  // Modal elementos: ahora sí declarados correctamente
  const modalOverlay = document.getElementById("modalOverlay");
  const modalBox = document.getElementById("modalBox");       // <- CORRECCIÓN: modalBox declarado
  // NOTA: modalStrength/modalTime/okBtn se crean dinámicamente dentro de mostrarResultados

  // Barra de progreso
  let progressContainer = document.createElement("div");
  progressContainer.classList.add("progress-container");
  let progressBar = document.createElement("div");
  progressBar.classList.add("progress-bar");
  progressContainer.appendChild(progressBar);
  // Sólo añadir si resultados existe
  if (resultados) resultados.appendChild(progressContainer);

  // Habilitar botón solo si hay contraseña (protegemos por si falta input/btn)
  if (input && btn) {
    btn.disabled = true;
    input.addEventListener("input", () => {
      btn.disabled = input.value.trim().length === 0;
    });
  }

  // Simulación con barra
  if (btn) {
    btn.addEventListener("click", () => {
      let password = input?.value.trim() || "";
      if (!password) return;

      // Reiniciar barra
      progressBar.style.width = "0%";

      // Simulación con barra de progreso
      let progress = 0;
      let interval = setInterval(() => {
        // aumentar aleatoriamente, con pequeña posibilidad de salto final
        progress += Math.random() * 15 + 1; // +1 para evitar incrementos demasiado pequeños
        if (progress >= 100) {
          progress = 100;
          clearInterval(interval);
          // Llamada final: envolvemos en try/catch para que cualquier error no rompa la UI
          try {
            mostrarResultados(password);
          } catch (err) {
            console.error("Error en mostrarResultados:", err);
          }
        }
        progressBar.style.width = Math.min(100, progress) + "%";
      }, 400);
    });
  }

  // FUNCIONES AUXILIARES usadas previamente (asegúrate de tenerlas en tu script)
  function escapeHtml(s) { return String(s || "").replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;"); }
  function numberWithCommas(x) { if (!isFinite(x)) return x; return String(Math.round(x)).replace(/\B(?=(\d{3})+(?!\d))/g, ","); }
  function humanTimeCapped(sec) {
    if (!isFinite(sec) || sec <= 0) return "menos de 1 segundo";
    const years = Math.floor(sec / (3600*24*365));
    if (years > 99) return `> 99 años`;
    const d = Math.floor(sec / 86400), h = Math.floor((sec % 86400) / 3600), m = Math.floor((sec % 3600) / 60), s = Math.floor(sec % 60);
    return `${d?d+"d ":""}${h?h+"h ":""}${m?m+"m ":""}${s?s+"s":""}`.trim() || "0 s";
  }

  // ESTA FUNCIÓN ES LA MISMA que estabas usando, pero ahora con manejo seguro de botones/modal
  function mostrarResultados(password) {
    // --- parámetros y cálculos ---
    const charsetApprox = 62; // aproximación común (a-zA-Z0-9)
  // Obtener la velocidad seleccionada por el usuario
  const velocidadSelect = document.getElementById("velocidad");
  const triesPerSec = velocidadSelect ? parseFloat(velocidadSelect.value) : 1e7;    const len = password.length;
    const charsetUsed = Math.max(2, charsetApprox); // simplificación para la demo

    // combinaciones (aprox) y entropía
    const combinations = Math.pow(charsetUsed, len);
    const entropyBits = len * Math.log2(charsetUsed); // bits aproximados
    const entropyRounded = Math.round(entropyBits * 10) / 10;

    // tiempo estimado realista (segundos) y versión legible cap
    const estSeconds = combinations / triesPerSec;
    const human = humanTimeCapped(estSeconds);

    // solidez (basada en entropía)
    const { nivel, color } = (function(bits){
      if (bits < 40) return { nivel: "Débil", color:"#ff4d4d", cls:"strength-weak" };
      if (bits < 60) return { nivel: "Media", color:"#ffcc00", cls:"strength-medium" };
      if (bits < 80) return { nivel: "Fuerte", color:"#66cc66", cls:"strength-strong" };
      return { nivel: "Muy fuerte", color:"#006600", cls:"strength-verystrong" };
    })(entropyBits);

    // recomendaciones automáticas
    const recommendations = [];
    if (len < 8) recommendations.push("Aumentá la longitud: mínimo 12 caracteres recomendados.");
    if (!/[A-Z]/.test(password)) recommendations.push("Incluí mayúsculas.");
    if (!/[a-z]/.test(password)) recommendations.push("Incluí minúsculas.");
    if (!/[0-9]/.test(password)) recommendations.push("Añadí números.");
    if (!/[^A-Za-z0-9]/.test(password)) recommendations.push("Añadí símbolos especiales.");
    if (recommendations.length === 0) recommendations.push("Buena mezcla de caracteres — considerá usar una frase larga para aún más seguridad.");

    // pseudocódigo / ejemplos para la clase
    const jsExample = `// Pseudocódigo JS - fuerza bruta (educativo)\n/*\nfor (let length = 1; length <= MAX_LEN; length++) {\n  generateAll(length, alphabet, (candidate) => {\n    if (candidate === target) { console.log("Found:", candidate); return; }\n  });\n}\n*/`;
    const pyExample = `# Pseudocódigo Python - fuerza bruta (educativo)\n'''\nfor length in range(1, MAX_LEN+1):\n    for candidate in product(alphabet, repeat=length):\n        if ''.join(candidate) == target:\n            print("Found:", ''.join(candidate))\n            break\n'''`;

    // --- Construir el HTML del panel avanzado (resultados abajo) ---
    const combosText = (combinations <= 1e12) ? numberWithCommas(combinations) : combinations.toExponential(3) + " (sist.)";
    const advancedHTML = `
      <h2>Resultados Avanzados</h2>

      <div class="meta-row">
        <div><b>Contraseña:</b></div>
        <div><code>${escapeHtml(password)}</code></div>
      </div>

      <div class="meta-row">
        <div><b>Solidez:</b></div>
        <div class="${entropyBits < 40 ? 'strength-weak' : entropyBits < 60 ? 'strength-medium' : entropyBits < 80 ? 'strength-strong' : 'strength-verystrong'}">${entropyBits < 40 ? 'Débil' : entropyBits < 60 ? 'Media' : entropyBits < 80 ? 'Fuerte' : 'Muy fuerte'} (${entropyRounded} bits)</div>
      </div>

      <div class="meta-row">
        <div><b>Combinaciones estimadas:</b></div>
        <div>${combosText}</div>
      </div>

      <div class="meta-row">
        <div><b>Velocidad asumida:</b></div>
        <div>${numberWithCommas(triesPerSec)} intentos/s (configurable)</div>
      </div>

      <div class="meta-row">
        <div><b>Tiempo estimado probar todas:</b></div>
        <div>${human}</div>
      </div>

      <div class="console-block">
        <div class="console-title">Salida simulada (registro)</div>
        <pre><code>
[INFO] Inicio simulación de fuerza bruta...
[INFO] Entropía estimada: ${entropyRounded} bits
[INFO] Alphabet size (estimado): ${charsetUsed}
[INFO] Combinaciones: ${combosText}
[INFO] Intentos/s: ${numberWithCommas(triesPerSec)}
[INFO] Tiempo estimado (completo): ${human}
[RESULT] Solidez: ${entropyBits < 40 ? 'Débil' : entropyBits < 60 ? 'Media' : entropyBits < 80 ? 'Fuerte' : 'Muy fuerte'}
        </code></pre>
      </div>

      <div class="recommend-block">
        <div class="recommend-title">Recomendaciones</div>
        <ul>
          ${recommendations.map(r => `<li>${escapeHtml(r)}</li>`).join("")}
        </ul>
      </div>

      <div class="code-blocks">
        <div><strong>Ejemplo (JavaScript):</strong></div>
        <pre><code>${escapeHtml(jsExample)}</code></pre>
        <div><strong>Ejemplo (Python):</strong></div>
        <pre><code>${escapeHtml(pyExample)}</code></pre>
      </div>
    `;

    // --- Modal pequeño (preview rápido) ---
    const modalHTML = `
      <h3>Resumen</h3>
      <p><b>Solidez:</b> <span style="color:${color}; font-weight:bold">${entropyBits < 40 ? 'Débil' : entropyBits < 60 ? 'Media' : entropyBits < 80 ? 'Fuerte' : 'Muy fuerte'}</span></p>
      <p><b>Tiempo (aprox):</b> ${human}</p>
      <p style="font-size:.9rem;color:#666">Tocá OK para cerrar (los resultados completos quedan abajo).</p>
    `;

    // mostrar modal (arriba) y panel avanzado abajo
    if (modalBox) {
      modalBox.innerHTML = modalHTML + `<button id="okBtn" class="okBtn">OK</button>`;
      modalOverlay?.classList.add("show");
    } else if (modalOverlay) {
      // fallback si no existe modalBox
      modalOverlay.innerHTML = `<div style="background:#fff;padding:1rem;border-radius:8px;"><div>${modalHTML}</div><button id="okBtn" class="okBtn">OK</button></div>`;
      modalOverlay.classList.add("show");
    }

    // render en el panel grande
    if (resultados) {
      resultados.innerHTML = advancedHTML;
      resultados.appendChild(progressContainer);
    }

    // re-agregar handler OK (si no existe, lo creamos)
    const okModal = document.getElementById("okBtn");
    if (okModal) okModal.addEventListener("click", () => modalOverlay.classList.remove("show"));

    // log adicional en consola devtools (educativo)
    console.log("[SIM] Entropía:", entropyRounded, "bits | combos:", combinations, "| tiempo(s):", estSeconds);
  }

  // Cerrar modal (solo si ya existía un okBtn inicial, protegemos)
  // Eliminamos la llamada directa a okBtn.addEventListener que podía fallar si okBtn era null
  if (modalOverlay) {
    modalOverlay.addEventListener("click", (e) => {
      if (e.target === modalOverlay) modalOverlay.classList.remove("show");
    });
  }
});