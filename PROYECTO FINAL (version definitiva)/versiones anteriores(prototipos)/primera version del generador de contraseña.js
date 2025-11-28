// === Generador de contraseñas ===
const output        = document.getElementById('output');      // aquí el usuario puede escribir su "semilla"
const lengthInput   = document.getElementById('numeritos');   // longitud deseada
const generateBtn   = document.getElementById('generate');

// checkboxes (usan clases del HTML)
const cbUpper   = document.querySelector('.boton1'); // mayúsculas
const cbLower   = document.querySelector('.boton2'); // minúsculas
const cbDigits  = document.querySelector('.boton3'); // números
const cbSymbols = document.querySelector('.boton4'); // símbolos

generateBtn?.addEventListener('click', () => {
  // 1) Leemos la semilla EXACTA escrita por el usuario en #output
  const seed = output.value ?? '';

  // 2) Leemos y “clamp” de longitud
  let targetLen = parseInt(lengthInput.value, 10);
  if (Number.isNaN(targetLen)) targetLen = 12;
  targetLen = Math.max(4, Math.min(targetLen, 128)); // seguridad por si cambian min/max

  // 3) Si la semilla ya supera la longitud, recortamos y salimos (se respeta “tal cual”)
  if (seed.length >= targetLen) {
    output.value = seed.slice(0, targetLen);
    return;
  }

  // 4) Armamos el pool de caracteres según opciones
  let pool = '';
  if (cbUpper?.checked)   pool += 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
  if (cbLower?.checked)   pool += 'abcdefghijklmnopqrstuvwxyz';
  if (cbDigits?.checked)  pool += '0123456789';
  if (cbSymbols?.checked) pool += '!@#$%^&*()-_=+[]{};:,.<>/?|~';

  // Si falta pool y necesitamos rellenar, avisamos y dejamos la semilla sola
  const remaining = targetLen - seed.length;
  if (remaining > 0 && pool.length === 0) {
    alert('Seleccioná al menos una opción (mayúsculas, minúsculas, números o símbolos) para completar la contraseña.');
    output.value = seed;
    return;
  }

  // 5) Generamos el relleno aleatorio
  let filler = '';
  for (let i = 0; i < remaining; i++) {
    const idx = Math.floor(Math.random() * pool.length);
    filler += pool[idx];
  }

  // 6) La contraseña final mantiene la semilla “tal cual” y agrega el relleno a continuación
  const finalPassword = seed + filler;
  output.value = finalPassword;
});

