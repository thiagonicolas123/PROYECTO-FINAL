# app.py
# Simulador seguro (no hace fuerza bruta real).
from flask import Flask, request, jsonify
from flask_cors import CORS
import math
import time
import random
import string

app = Flask(__name__)
CORS(app)  # permite que tu web (origen distinto) consuma la API durante desarrollo

def contar_combinaciones(charset_len, max_longitud, exacto=False):
    if exacto:
        return charset_len ** max_longitud
    if charset_len <= 1:
        return max_longitud
    # suma de charset_len^1 + ... + charset_len^max_longitud
    return (charset_len * (charset_len ** max_longitud - 1)) // (charset_len - 1)

def format_seconds(s):
    if not math.isfinite(s):
        return "∞"
    s = max(0, int(round(s)))
    h = s // 3600; m = (s % 3600) // 60; sec = s % 60
    if h: return f"{h}h{m}m{sec}s"
    if m: return f"{m}m{sec}s"
    return f"{sec}s"

def random_string_from_charset(charset, length):
    return ''.join(random.choice(charset) for _ in range(length))

def fuerza_bruta_simulada(
    max_longitud,
    caracteres,
    exacto,
    time_limit,
    intentos_por_mensaje,
    intentos_por_segundo,
    simulate_found_mode,
    simulate_found_percent
):
    """
    Simulación segura que devuelve checkpoints en vez de hacer intentos reales.
    - compute total_estimado con la misma fórmula
    - simula progreso por intervalos (cada 'intentos_por_mensaje' o cada 1s)
    - si simulate_found_mode != 'no', se marca un hallazgo simulado en cierto intento
    """
    charset_len = len(caracteres)
    total_estimado = contar_combinaciones(charset_len, max_longitud, exacto)

    # Decide cuántos "intentos" podemos simular en el tiempo permitido
    max_attempts_by_time = int(intentos_por_segundo * time_limit)
    # para seguridad, límite superior (no hacer loops reales)
    MAX_SAFE_ITER = 10_000_000
    total_estimado = min(total_estimado, MAX_SAFE_ITER)

    # Decide en qué intento "encontrar" (simulado)
    if simulate_found_mode == 'no':
        target_attempt = math.inf
    elif simulate_found_mode == 'auto':
        # encuentra aleatoriamente antes de acabar o en el límite temporal estimado
        target_attempt = min(total_estimado, max(1, random.randint(1, max(1, max_attempts_by_time))))
    else:  # 'percent'
        pct = max(1.0, min(100.0, float(simulate_found_percent or 25.0)))
        target_attempt = max(1, int(total_estimado * (pct / 100.0)))

    # Preparar checkpoints: vamos a calcular pasos sin iterar el espacio
    # Cada checkpoint representará intentos avanzados en bloque según intentos_por_segundo y tick (1s)
    checkpoints = []
    attempts = 0
    start = time.time()
    tick_sec = 1.0
    while True:
        elapsed = time.time() - start
        if elapsed >= time_limit:
            # tiempo agotado -> push final estado
            checkpoints.append({
                "attempts": attempts,
                "elapsed": elapsed,
                "rate": attempts / elapsed if elapsed > 0 else 0,
                "progress": min(1.0, attempts / total_estimado) if total_estimado>0 else 1.0,
                "message": f"Tiempo máximo ({time_limit}s) alcanzado. Simulación abortada.",
                "found": False
            })
            break

        # sumar intentos del tick
        add = int(intentos_por_segundo * tick_sec)
        # no superar estimado
        next_attempts = min(total_estimado, attempts + add)
        attempts = next_attempts

        rate = attempts / max(1e-6, elapsed) if elapsed>0 else 0
        remaining_attempts = max(0, total_estimado - attempts)
        est_remaining_sec = remaining_attempts / rate if rate > 0 else math.inf
        progress = min(1.0, attempts / total_estimado) if total_estimado>0 else 1.0

        # construir un mini-preview (cadenas aleatorias) para mostrar en UI
        preview = [ random_string_from_charset(caracteres, random.randint(1, max_longitud)) for _ in range(4) ]

        checkpoints.append({
            "attempts": attempts,
            "elapsed": elapsed,
            "rate": int(rate),
            "progress": progress,
            "est_remaining": format_seconds(est_remaining_sec),
            "preview": preview,
            "found": False
        })

        # comprobar simulación de "found"
        if attempts >= target_attempt and math.isfinite(target_attempt):
            elapsed = time.time() - start
            fake_found = random_string_from_charset(caracteres, max_longitud if exacto else random.randint(1, max_longitud))
            checkpoints.append({
                "attempts": attempts,
                "elapsed": elapsed,
                "rate": int(rate),
                "progress": 1.0,
                "est_remaining": "0s",
                "preview": [fake_found],
                "found": True,
                "found_value": fake_found,
                "message": "Contraseña encontrada (SIMULADA). Nota: esto no verifica ninguna contraseña real."
            })
            break

        # si completamos el espacio
        if attempts >= total_estimado:
            checkpoints.append({
                "attempts": attempts,
                "elapsed": time.time() - start,
                "rate": int(rate),
                "progress": 1.0,
                "est_remaining": "0s",
                "preview": [],
                "found": False,
                "message": "No se encontró la contraseña en el espacio probado (simulado)."
            })
            break

        # Para evitar loop excesivo por seguridad, limite de checkpoints
        if len(checkpoints) > 200:
            break

        # avanzamos el "tiempo" en la simulación (no hacemos sleep real)
        # pero actualizamos elapsed conceptualmente:
        start -= tick_sec  # efecto: time.time()-start crece ~tick_sec cada iteración
        # nota: esto es un truco local para evitar sleeps y seguir generando estadísticas

    return {
        "charset_len": charset_len,
        "max_longitud": max_longitud,
        "exacto": exacto,
        "total_estimado": total_estimado,
        "checkpoints": checkpoints
    }

@app.route('/simulate', methods=['POST'])
def simulate():
    payload = request.json or {}
    # parámetros esperados (se respetan nombres parecidos a tu script original)
    max_longitud = int(payload.get('max_longitud') or payload.get('max_len') or 0)
    if max_longitud <= 0:
        max_longitud = max(1, len(str(payload.get('contraseña_objetivo') or "")))
    caracteres = payload.get('caracteres')
    if not caracteres:
        caracteres = string.ascii_letters + string.digits
    exacto = bool(payload.get('exacto'))
    time_limit = float(payload.get('time_limit') or 10.0)
    intentos_por_mensaje = int(payload.get('intentos_por_mensaje') or 100000)
    intentos_por_segundo = int(payload.get('intentos_por_segundo') or 50000)
    simulate_found_mode = payload.get('simulate_found_mode', 'no')  # 'no'|'auto'|'percent'
    simulate_found_percent = payload.get('simulate_found_percent', 25)

    result = fuerza_bruta_simulada(
        max_longitud=max_longitud,
        caracteres=caracteres,
        exacto=exacto,
        time_limit=time_limit,
        intentos_por_mensaje=intentos_por_mensaje,
        intentos_por_segundo=intentos_por_segundo,
        simulate_found_mode=simulate_found_mode,
        simulate_found_percent=simulate_found_percent
    )
    return jsonify(result)

if __name__ == '__main__':
    app.run(debug=True, port=5000)
