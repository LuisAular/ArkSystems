====================================================
ARKSYSTEMS - PORTAL WEB v2 (SEGURIDAD HÍBRIDA)
====================================================

Archivos incluidos:
1. google_apps_script.gs -> Código completo para pegar en Google Apps Script (maneja Leads + Emisión con Clave Maestra + Verificación SHA-256).
2. index.html             -> Página principal informativa.
3. soporte.html           -> Embudo técnico (Bombas, Inversores, CCTV, POS) + Listas de materiales.
4. calculadora.html       -> Calculadora de Watts Reales conectada al cotizador.
5. garantia.html          -> Verificador público + Emisor protegido por clave maestra en el servidor de Google.
6. js/config.js           -> Configuración pública (SIN contraseñas ni secretos expuestos).
7. css/styles.css         -> Estilos unificados.

PASOS PARA ACTIVARLO:
1. Abre tu Google Sheets -> Extensiones -> Apps Script.
2. Pega el contenido de 'google_apps_script.gs'.
3. Edita las primeras dos líneas del script con tu propia CLAVE_MAESTRA_TECNICO y SECRETO_CRIPTOGRAFICO.
4. Guarda e Implementa como "Aplicación web" (Ejecutar como: Yo | Acceso: Cualquier persona).
5. Copia la URL /exec y pégala en 'js/config.js'.
6. Sube la carpeta a Cloudflare Pages o Netlify.
