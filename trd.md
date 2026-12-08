# Documento de Requisitos Tecnicos (TRD) - ArkSystems

## 1. Objetivo

Este documento define los requisitos tecnicos, la arquitectura, las integraciones, las restricciones y los criterios de aceptacion del portal web ArkSystems. La documentacion aplica exclusivamente al contenido activo del proyecto y excluye las carpetas `old` y `old_web`.

## 2. Alcance activo

Componentes incluidos:

- `index.html`: pagina principal y presentacion de servicios.
- `soporte.html`: registro de solicitudes y generacion de fichas tecnicas.
- `calculadora.html`: calculadora de consumo energetico y exportacion de resumen.
- `garantia.html`: emision y verificacion de certificados de garantia.
- `css/styles.css`: sistema visual compartido.
- `js/config.js`: configuracion publica de WhatsApp y Google Apps Script.
- `google_apps_script.gs`: backend desplegado en Google Apps Script.

Componentes excluidos:

- `old/`
- `old_web/`

## 3. Arquitectura

### 3.1 Arquitectura general

```text
Navegador
   |
   |-- Paginas HTML/CSS/JavaScript
   |-- localStorage
   |-- WhatsApp Web/API
   |-- CDN html2canvas
   |
   +--> Google Apps Script Web App
           |
           +--> Google Sheets
                   +--> pestaña Leads
                   +--> pestaña Garantias
```

### 3.2 Patron

La aplicacion usa una arquitectura stateless en el navegador con paginas independientes. El estado persistente se limita a:

- historial de cargas en `localStorage`;
- datos de leads y certificados en Google Sheets;
- configuracion fija en `js/config.js`.

No existe base de datos local propia ni servidor de aplicaciones permanente.

## 4. Tecnologias

| Componente | Tecnologia |
|---|---|
| Maquetacion | HTML5 semantico |
| Presentacion | CSS3 y variables CSS |
| Logica cliente | JavaScript ES6 |
| Persistencia local | `localStorage` |
| Backend | Google Apps Script |
| Datos compartidos | Google Sheets |
| Mensajeria | WhatsApp mediante `wa.me` |
| Captura de imagen | html2canvas desde CDN |

## 5. Estructura de navegacion

Todas las paginas contienen una barra de navegacion compartida visualmente:

- Inicio: `index.html`
- Validacion y cotizacion: `soporte.html`
- Calculadora: `calculadora.html`
- Verificacion de garantia: `garantia.html`

Se deben conservar las rutas relativas:

- `css/styles.css`
- `js/config.js`

## 6. Configuracion

`js/config.js` expone un objeto `ARKSYSTEMS_CONFIG` con:

- `telefonoWhatsApp`: numero internacional sin signos ni espacios.
- `googleSheetsWebhook`: URL HTTPS `/exec` del despliegue de Apps Script.

No debe alojar claves maestras, secretos criptograficos ni credenciales.

Google Apps Script debe configurar como constantes privadas del servidor:

- `CLAVE_MAESTRA_TECNICO`
- `SECRETO_CRIPTOGRAFICO`

Ambos valores deben sustituirse por valores propios antes del despliegue y administrarse fuera del repositorio.

## 7. Requisitos funcionales tecnicos

### 7.1 Pagina principal

- Debe cargar sin JavaScript.
- Debe presentar las areas: bombas solares, inversores, CCTV y POS.
- Debe permitir navegar a `soporte.html` con el parametro `servicio=bomba`, `inversor`, `cctv` o `pos`.
- Debe mostrar datos de contacto y ubicacion.

### 7.2 Portal tecnico

- Debe permitir seleccionar bomba, inversor, CCTV o POS.
- Debe cambiar las secciones visibles segun el servicio.
- Debe validar los campos HTML requeridos.
- Debe exigir factura para bomba e inversor.
- Debe serializar los datos como un mensaje URL-safe.
- Debe abrir WhatsApp con el numero definido en configuracion.
- Debe enviar silenciosamente una copia del lead a Google Apps Script cuando el webhook sea HTTPS.
- Debe operar aun si el registro de Sheets falla, mostrando el fallo solo por consola.
- Debe admitir los parametros `?servicio=` y `?consumo=` al cargar.
- La calculadora de pozo debe calcular:
  - manguera PEAD: profundidad + 2 metros;
  - guaya: profundidad + 3 metros;
  - tirraps: redondeo hacia arriba de profundidad / 1.5.

### 7.3 Calculadora Watts Reales

Debe admitir cinco modos:

1. Watts y horas diarias.
2. Amperios, voltaje y horas diarias.
3. kWh mensuales.
4. kWh anuales.
5. kWh por 24 horas.

Calculos:

```text
Wh/dia = Watts * horas
Wh/dia = Amperios * Voltios * horas
Wh/dia = kWh/mes * 1000 / 30
Wh/dia = kWh/anio * 1000 / 365
Wh/dia = kWh/dia * 1000
```

- Debe rechazar valores vacios, invalidos o menores o iguales a cero.
- Debe acumular elementos en `ark_wattsReales_historial`.
- Debe conservar el historial en `localStorage`.
- Debe permitir eliminar un elemento o purgar la lista.
- Debe presentar un estimado de pico de arranque multiplicado por tres.
- Debe enviar el consumo acumulado a `soporte.html?servicio=inversor&consumo=...`.
- Debe generar un resumen PNG con html2canvas.

### 7.4 Garantias

- Debe permitir emitir certificados solo desde el panel tecnico.
- Debe solicitar clave maestra, tipo, factura y cliente.
- Los tipos admitidos son `BOM` y `INV`.
- Debe enviar los datos mediante POST a Google Apps Script.
- Debe mostrar el codigo emitido y un enlace WhatsApp.
- Debe verificar el formato `ARK-TIPO-HUELLA-FECHAYYYYMMDD-FIRMA`.
- Debe aceptar verificacion por entrada manual y por `?code=`.
- Debe clasificar la respuesta como valida, vencida, revocada o invalida.

## 8. Contrato del backend

### 8.1 Entrada por POST

#### Registrar lead

```json
{
  "nombre": "Texto",
  "telefono": "Texto",
  "ubicacion": "Texto",
  "tipoLugar": "Texto",
  "factura": "Texto",
  "servicio": "Texto",
  "detalle": "Texto",
  "ventaCruzada": "Texto"
}
```

#### Emitir garantia

```json
{
  "action": "emitir",
  "claveMaestra": "Texto",
  "tipo": "BOM|INV",
  "factura": "Texto",
  "cliente": "Texto",
  "equipo": "Texto"
}
```

#### Verificar garantia

```json
{
  "action": "verificar",
  "codigo": "ARK-TIPO-HUELLA-FECHAYYYYMMDD-FIRMA"
}
```

### 8.2 Respuestas

Estados admitidos:

- `success`: operacion completada.
- `error`: fallo de entrada o autenticacion.
- `invalid`: codigo o registro inexistente.
- `valid`: certificado autentico y vigente.
- `expired`: certificado autentico vencido.
- `revoked`: certificado anulado.
- `ok`: servicio disponible.

Las respuestas deben ser JSON con `ContentService.MimeType.JSON`.

### 8.3 Acceso GET

- Sin parametros: retorna identificacion del servicio.
- Con `code`: ejecuta la verificacion de garantia.

## 9. Modelo de datos

### 9.1 Hoja Leads

| Columna |
|---|
| Fecha y Hora |
| Nombre |
| Telefono |
| Ubicacion |
| Tipo de Lugar |
| Factura |
| Servicio |
| Detalle Tecnico |
| Interes Adicional |

### 9.2 Hoja Garantias

| Columna |
|---|
| Codigo Certificado |
| Estado |
| Tipo |
| Factura |
| Cliente |
| Equipo / Detalle |
| Fecha Emision |
| Fecha Vencimiento |
| Timestamp Emision |

Estados previstos: `ACTIVO` y estados revocados definidos por la operacion tecnica.

### 9.3 Historial del navegador

Clave de almacenamiento: `ark_wattsReales_historial`.

Objeto representado:

```text
id
equipo
whDia
potenciaW
fecha
```

## 10. Seguridad

Requisitos obligatorios:

- Las claves maestras no pueden publicarse en archivos HTML o JavaScript.
- El secreto criptografico debe permanecer en Apps Script.
- Debe ejecutarse como usuario autorizado y compartirse segun la politica del proyecto.
- Las entradas textuales mostradas en HTML deben evitar la ejecucion insegura de contenido externo.
- Las solicitudes de garantia deben revalidarse contra la hoja `Garantias`.
- Los certificados vencidos deben calcularse a partir del timestamp almacenado mas 30 dias.
- Debe revocarse de inmediato una garantia cuya hoja tenga estado distinto de `ACTIVO`.
- El webhook y las URL externas deben usar HTTPS.
- La clave maestra y el secreto usados en una version previa deben rotarse si quedaron expuestos.

## 11. Requisitos no funcionales

- Diseño responsive para celulares y escritorio.
- Compatible con navegadores modernos.
- Navegacion sin recarga completa entre las cuatro paginas.
- Interfaz en espanol.
- Acciones largas deben mostrar estados de carga y desactivar botones temporalmente.
- Los errores deben ser comprensibles para el usuario.
- El sitio debe continuar util si falla el CDN de html2canvas.
- Los mensajes WhatsApp deben codificarse con `encodeURIComponent`.
- Los datos locales no deben contener secretos.

## 12. Dependencias externas

- Google Apps Script.
- Google Sheets.
- WhatsApp.
- CDN jsDelivr para html2canvas.

## 13. Instalacion y despliegue

1. Configurar las constantes secretas en Apps Script.
2. Crear las hojas `Leads` y `Garantias`.
3. Implementar el script como Aplicacion web.
4. Ejecutar como propietario autorizado.
5. Permitir acceso publico segun el modelo operativo.
6. Copiar la URL `/exec` en `js/config.js`.
7. Publicar los archivos activos en hosting estatico.
8. Verificar las cuatro rutas y el registro de prueba.

## 14. Criterios de aceptacion

- Todas las paginas cargan sin errores de recursos locales.
- Cada servicio seleccionable despliega sus campos especificos.
- Los formularios obligatorios impiden solicitudes incompletas.
- Los leads llegan a la hoja correcta.
- WhatsApp abre con un mensaje completo y legible.
- La calculadora genera resultados correctos en los cinco modos.
- El historial persiste despues de recargar.
- La exportacion genera un PNG cuando existe al menos una carga.
- Un certificado emitido puede verificarse.
- Un certificado vencido o alterado se rechaza.
- Un codigo revocado no puede considerarse vigente.
- Las carpetas `old` y `old_web` no forman parte del despliegue.

