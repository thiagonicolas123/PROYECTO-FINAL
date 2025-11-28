import string
import itertools
import time
import math

def contar_combinaciones(charset_len, max_longitud, exacto=False):
    if exacto:
        return charset_len ** max_longitud
    # suma de charset_len^1 + ... + charset_len^max_longitud
    return (charset_len * (charset_len ** max_longitud - 1)) // (charset_len - 1) if charset_len > 1 else max_longitud

def fuerza_bruta(contraseña_objetivo,
                 max_longitud=None,
                 caracteres=None,
                 exacto=False,
                 time_limit=10,
                 intentos_por_mensaje=100000):
    """
    Fuerza bruta con control de tiempo y progreso.
    - contraseña_objetivo: string a encontrar.
    - max_longitud: si None, se pone automáticamente a len(contraseña_objetivo).
    - caracteres: string con el conjunto de caracteres a usar (si None, usa letters+digits).
    - exacto: si True, prueba sólo con cadenas de longitud EXACTA max_longitud; si False, prueba desde 1 hasta max_longitud.
    - time_limit: segundos máximos que se dejarán correr las pruebas.
    - intentos_por_mensaje: cada cuántos intentos se muestra progreso.
    """
    if caracteres is None:
        caracteres = string.ascii_letters + string.digits  # por defecto más razonable
    if max_longitud is None:
        max_longitud = len(contraseña_objetivo)

    charset_len = len(caracteres)
    total_estimado = contar_combinaciones(charset_len, max_longitud, exacto=exacto)
    print(f"Conjunto de caracteres: {charset_len} símbolos.")
    print(f"Máx longitud: {max_longitud} (exacto={exacto}).")
    print(f"Combinaciones estimadas: {total_estimado:,}")

    # alerta si el espacio es muy grande
    if total_estimado > 5_000_000:
        print("AVISO: El espacio de búsqueda es grande (>5M combinaciones). Esto puede tardar mucho.")
        print("Sugiero reducir el conjunto de caracteres o la longitud, o aumentar time_limit si estás seguro.")
    
    intentos = 0
    start = time.perf_counter()

    try:
        longitudes = [max_longitud] if exacto else range(1, max_longitud + 1)
        for longitud in longitudes:
            # iterador generador de intentos para no crear listas enormes
            for intento in ("".join(p) for p in itertools.product(caracteres, repeat=longitud)):
                intentos += 1

                # comprobación de tiempo (evita que se "trabe" indefinidamente)
                if time.perf_counter() - start > time_limit:
                    print(f"Tiempo máximo ({time_limit}s) alcanzado. Intentos realizados: {intentos:,}. Abortando.")
                    return False

                if intento == contraseña_objetivo:
                    elapsed = time.perf_counter() - start
                    print(f"Contraseña encontrada: {intento}")
                    print(f"Intentos: {intentos:,} — Tiempo: {elapsed:.2f}s")
                    return True

                # progreso periódico
                if intentos % intentos_por_mensaje == 0:
                    elapsed = time.perf_counter() - start
                    tasa = intentos / elapsed if elapsed > 0 else 0
                    restante = (total_estimado - intentos) / tasa if tasa > 0 else float('inf')
                    print(f"Intentos: {intentos:,} — elapsed: {elapsed:.1f}s — tasa aprox: {tasa:.0f}/s — est. tiempo restante: {format_seconds(restante)}")

    except KeyboardInterrupt:
        print("Interrumpido por el usuario (KeyboardInterrupt).")
        return False

    print("No se encontró la contraseña en el espacio probado.")
    return False

def format_seconds(s):
    if s == float('inf'):
        return "∞"
    s = max(0, int(s))
    h = s // 3600; m = (s % 3600) // 60; sec = s % 60
    if h: return f"{h}h{m}m{sec}s"
    if m: return f"{m}m{sec}s"
    return f"{sec}s"

if __name__ == "__main__":
    contraseña = input("Ingresa la contraseña a adivinar (ej: a1B o P@ss9): ").strip()
    # auto max_len a la longitud de la contraseña
    max_len_auto = len(contraseña)
    print(f"La contraseña tiene {max_len_auto} caracteres. Usaré eso como longitud máxima por defecto.")

    # opciones rápidas: puedes cambiar aquí si querés más caracteres
    print("Opciones de charset: 1) letras+digitos (por defecto)  2) todo (letras+digitos+punct)  3) solo dígitos  4) personalizar")
    choice = input("Elige 1/2/3/4 (enter=1): ").strip() or "1"

    if choice == "2":
        charset = string.ascii_letters + string.digits + string.punctuation
    elif choice == "3":
        charset = string.digits
    elif choice == "4":
        charset = input("Pega el conjunto de caracteres que querés usar: ")
    else:
        charset = string.ascii_letters + string.digits

    # tiempo máximo de ejecución (segundos)
    time_limit = input("Tiempo límite en segundos (enter=10): ").strip()
    time_limit = float(time_limit) if time_limit else 10.0

    # exacto o hasta la longitud
    exacto_ans = input("Buscar solo contraseñas de la longitud exacta? (s/n, enter=n): ").strip().lower()
    exacto = exacto_ans == "s"

    # intentos_por_mensaje para no imprimir tan seguido
    intentos_por_mensaje = input("Mostrar progreso cada cuántos intentos? (enter=100000): ").strip()
    intentos_por_mensaje = int(intentos_por_mensaje) if intentos_por_mensaje else 100000

    fuerza_bruta(contraseña_objetivo=contraseña,
                 max_longitud=max_len_auto,
                 caracteres=charset,
                 exacto=exacto,
                 time_limit=time_limit,
                 intentos_por_mensaje=intentos_por_mensaje)
