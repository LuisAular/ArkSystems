# Documentacion del Proyecto ArkSystems

## 1. Resumen

ArkSystems es un portal web estático orientado a soporte técnico y cotización de:

- bombas solares Roccia;
- inversores solares;
- videovigilancia CCTV;
- sistemas web de ventas e inventario (POS);
- emisión y verificación de garantías técnicas.

La documentación considera únicamente los archivos activos del proyecto. Las carpetas `old` y `old_web` quedan fuera del alcance.

## 2. Archivos activos

| Archivo | Funcion |
|---|---|
| `index.html` | Presentación de servicios y navegación principal |
| `soporte.html` | Formulario técnico y registro de solicitudes |
| `calculadora.html` | Dimensionamiento de consumo eléctrico |
| `garantia.html` | Emisión y consulta de certificados |
| `css/styles.css` | Estilos, variables, componentes y responsive |
| `js/config.js` | Número de WhatsApp y URL del backend |
| `google_apps_script.gs` | API de Google Sheets y garantías |
| `README.txt` | Instrucciones originales de activación |

## 3. Flujo funcional

### 3.1 Cotización técnica

```text
Usuario -> soporte.html -> selección de servicio
                         -> datos comunes y técnicos
                         -> registro en Sheets
                         -> apertura de WhatsApp
```

### 3.2 Dimensionamiento

```text
Usuario -> calculadora.html -> calcula cargas
                            -> guarda historial local
                            -> cotiza inversor
                            -> soporte.html
```

### 3.3 Garantía

```text
Técnico -> garantia.html -> clave maestra
                          -> Apps Script
                          -> Google Sheets
                          -> código firmado
 
Cliente -> garantia.html -> código
                         -> Apps Script
                         -> validación + vigencia
```

## 4. Detalle de páginas

### 4.1 index.html

Pagina principal:

- marca ArkSystems;
- descripción de áreas de ingeniería;
- enlaces a los servicios;
- datos de contacto;
- navegación responsive.

Secciones incluidas:

- Bombeo Solar Roccia;
- inversores 3 kW / 6 kW;
- CCTV;
- app POS.

### 4.2 soporte.html

Portal técnico con:

- cuatro tipos de servicio;
- datos comunes del cliente;
- factura para servicios solares;
- secciones específicas;
- listas de materiales;
- venta cruzada;
- envío a WhatsApp;
- registro silencioso en Sheets.

Servicios:

#### Bomba solar

- modalidad remota o presencial;
- modelo y profundidad;
- calculadora de consumibles;
- checklist de preparación.

#### Inversor

- capacidad;
- baterías;
- paneles;
- techo;
- cargas.

#### CCTV

- cantidad y tipo;
- estado de equipos;
- detalles del área;
- materiales.

#### POS

- infraestructura;
- estaciones;
- acceso móvil;
- impresora;
- módulos.

### 4.3 calculadora.html

Herramienta de dimensionamiento con cinco entradas:

1. Watts + horas;
2. amperios + voltaje;
3. kWh por mes;
4. kWh por año;
5. kWh por 24 horas.

Funciones:

- historial persistente;
- eliminación individual;
- eliminación total;
- pico estimado;
- equivalencia en Ah;
- envío a cotización;
- exportación PNG.

### 4.4 garantia.html

Incluye dos vistas:

#### Verificación pública

- formato de código;
- consulta remota;
- estado vigente, vencido, revocado o inválido.

#### Emisión técnica

- clave maestra;
- tipo BOM o INV;
- factura;
- cliente;
- equipo;
- resultado y enlace WhatsApp.

## 5. Estilos

`css/styles.css` define variables para:

- fondo;
- tarjetas;
- bordes;
- colores principales y de acento;
- estados de éxito y error;
- formularios;
- botones;
- cuadrículas;
- navegación;
- listas desplegables;
- diseño responsive.

Los colores principales son naranja para acciones principales y verde para WhatsApp y estados positivos.

## 6. Configuración

Ejemplo conceptual de `js/config.js`:

```javascript
const ARKSYSTEMS_CONFIG = {
  telefonoWhatsApp: "584129792271",
  googleSheetsWebhook: "https://script.google.com/macros/s/.../exec"
};
```

Antes de publicar:

1. Reemplazar el teléfono si corresponde.
2. Sustituir el webhook por el de la implementación real.
3. Mantener fuera del frontend cualquier clave o secreto.

## 7. Backend

Google Apps Script acepta solicitudes POST y consultas GET.

Acciones POST:

| Action | Funcion |
|---|---|
| `lead` | Registrar solicitud en `Leads` |
| `emitir` | Crear certificado en `Garantias` |
| `verificar` | Validar código y estado |

Acción GET:

| Parámetro | Funcion |
|---|---|
| ninguno | Confirmar que el servicio está disponible |
| `code` | Verificar un certificado |

## 8. Hojas de Google Sheets

### Leads

Campos registrados:

- fecha y hora;
- nombre;
- teléfono;
- ubicación;
- tipo de lugar;
- factura;
- servicio;
- detalle técnico;
- interés adicional.

### Garantias

Campos registrados:

- código;
- estado;
- tipo;
- factura;
- cliente;
- equipo;
- fecha de emisión;
- fecha de vencimiento;
- timestamp.

El certificado mantiene validez por 30 días desde su emisión.

## 9. Certificados

Formato:

```text
ARK-TIPO-HUELLA-FECHAYYYYMMDD-FIRMA
```

Ejemplo descriptivo:

```text
ARK-BOM-XXXX-20261207-ZZZZZZ
```

Tipos:

- `BOM`: bomba solar Roccia;
- `INV`: sistema inversor.

La firma depende del secreto privado del backend. La hoja oficial se consulta además para asegurar que el código existe y que su estado es activo.

## 10. Seguridad y operación

Recomendaciones obligatorias:

- Cambiar y mantener privados los secretos antes de publicar.
- Rotar las credenciales si alguna se expuso históricamente.
- No usar la clave maestra en el navegador.
- Configurar el despliegue con el usuario propietario previsto.
- Limitar el acceso administrativo a Google Sheets.
- Mantener HTTPS en el webhook.
- Revisar periódicamente certificados y registros.
- Añadir validaciones adicionales antes de admitir pagos, si el portal crece.

Nota: los datos de clientes y facturas deben administrarse conforme a las políticas aplicables de privacidad y protección de datos.

## 11. Instalación local

Con XAMPP:

1. Ubicar el proyecto en `C:\xampp\htdocs\Arksystem`.
2. Iniciar Apache.
3. Abrir `http://localhost/Arksystem/`.
4. Configurar `js/config.js`.
5. Publicar e integrar Google Apps Script.

No se requiere instalación de paquetes para el frontend.

## 12. Despliegue estático

Publicar estos elementos:

```text
index.html
soporte.html
calculadora.html
garantia.html
css/
js/
google_apps_script.gs (según correspondencia administrativa)
```

No publicar:

```text
old/
old_web/
```

El archivo `google_apps_script.gs` contiene configuración administrativa y no debe colocarse como recurso público si el entorno permite acceso directo a archivos.

## 13. Pruebas manuales

### Inicio

- abrir la página;
- verificar navegación;
- verificar enlaces de servicios.

### Portal técnico

- probar los cuatro servicios;
- dejar obligatorios vacíos;
- enviar una solicitud de prueba;
- revisar WhatsApp;
- revisar hoja `Leads`.

### Calculadora

- probar watts;
- probar amperios;
- probar kWh mensual;
- probar kWh anual;
- probar kWh diario;
- recargar y comprobar persistencia;
- descargar PNG.

### Garantías

- emitir con clave inválida;
- emitir con datos válidos;
- verificar el código emitido;
- comprobar vencimiento;
- comprobar formato alterado;
- comprobar revocación.

## 14. Diagnóstico

| Problema | Comprobación |
|---|---|
| WhatsApp no abre | Revisar número y bloqueo de ventanas emergentes |
| Lead no aparece | Revisar webhook, hoja `Leads` y permisos |
| Garantía no emite | Revisar clave maestra y despliegue |
| Código no verifica | Revisar formato, hoja `Garantias` y secreto |
| Historial perdido | Revisar almacenamiento o modo privado |
| Imagen no genera | Revisar carga del CDN y permisos del navegador |

## 15. Mantenimiento

- Actualizar textos y servicios en las páginas HTML.
- Mantener las opciones de servicio sincronizadas con JavaScript.
- Actualizar `README.txt` si cambia el proceso de despliegue.
- Hacer copias de Google Sheets.
- Revisar límites y políticas de Apps Script.
- Mantener la compatibilidad responsive.
- Evitar volver a incorporar archivos o rutas de `old` y `old_web`.
