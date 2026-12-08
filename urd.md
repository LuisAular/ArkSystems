# Documento de Requisitos de Usuario (URD) - ArkSystems

## 1. Objetivo

Este documento describe las necesidades, funciones y experiencias esperadas por los usuarios del portal ArkSystems. Se excluyen las carpetas `old` y `old_web`.

## 2. Usuarios

### 2.1 Cliente

Personas o empresas que necesitan:

- asesoría técnica;
- cotización de energía solar;
- bombas solares;
- inversores;
- cámaras CCTV;
- sistemas POS;
- verificación de garantía.

### 2.2 Técnico autorizado

Personal que:

- recibe fichas técnicas;
- valida equipos y facturas;
- genera certificados;
- revoca o mantiene certificados.

### 2.3 Administrador

Responsable de:

- configurar el sitio;
- administrar Google Sheets;
- cambiar servicios y precios;
- gestionar secretos y despliegues.

## 3. Requisitos generales

- UR-01: La interfaz debe estar disponible en español.
- UR-02: Las acciones principales deben ser visibles desde el inicio.
- UR-03: El usuario debe identificar claramente el servicio disponible.
- UR-04: El sitio debe adaptarse a teléfonos y computadores.
- UR-05: Los datos ingresados deben conservarse mientras se navega dentro de la calculadora.
- UR-06: Los mensajes enviados a WhatsApp deben incluir suficiente información para atender la solicitud.
- UR-07: Los usuarios no deben necesitar una cuenta para cotizar o verificar garantías.
- UR-08: Las operaciones con datos remotos deben indicar carga o error.

## 4. Requisitos por pagina

### 4.1 Inicio

- UR-10: Presentar los servicios ArkSystems.
- UR-11: Mostrar acceso rápido a la calculadora.
- UR-12: Permitir solicitar instalación o garantía.
- UR-13: Mostrar teléfono, correo y ciudad.
- UR-14: Mostrar cada servicio como una tarjeta navegable.

### 4.2 Portal técnico

- UR-20: Permitir seleccionar bomba solar, inversor, CCTV o POS.
- UR-21: Solicitar nombre, teléfono, ubicación y tipo de propiedad.
- UR-22: Solicitar factura solamente para servicios solares.
- UR-23: Permitir seleccionar modalidad remota o presencial para bombas.
- UR-24: Permitir calcular la manguera, guaya y tirraps necesarios segun profundidad.
- UR-25: Permitir revisar una lista de materiales antes de solicitar la atención.
- UR-26: Mostrar campos específicos para cada servicio.
- UR-27: Permitir incluir una recomendación adicional basada en CCTV o POS.
- UR-28: Generar una ficha técnica legible en WhatsApp.
- UR-29: Registrar la solicitud en Google Sheets sin impedir la apertura de WhatsApp si falla.

Campos de bomba:

- modelo o potencia;
- profundidad;
- disponibilidad de pozo, estructura, cable, guaya y protecciones;
- modalidad.

Campos de inversor:

- capacidad;
- banco de baterías;
- paneles;
- tipo de techo;
- cargas a respaldar.

Campos de CCTV:

- cantidad y tipo de cámaras;
- estado de compra de equipos;
- detalles del área.

Campos de POS:

- infraestructura;
- numero de cajas;
- acceso móvil;
- impresora;
- módulos requeridos.

### 4.3 Calculadora Watts Reales

- UR-30: Permitir ingresar consumo por watts, amperaje, kWh mensual, kWh anual o kWh diario.
- UR-31: Mostrar consumo diario en Wh/día y kWh/día.
- UR-32: Mostrar potencia continua y pico estimado de arranque.
- UR-33: Mostrar consumo equivalente en Ah a 24 V y 48 V.
- UR-34: Permitir acumular varios equipos.
- UR-35: Mantener la lista despues de recargar el navegador.
- UR-36: Permitir eliminar equipos y vaciar la lista.
- UR-37: Permitir enviar el consumo acumulado a la cotización de inversores.
- UR-38: Permitir descargar o compartir una imagen del resumen.
- UR-39: Mostrar mensajes de validacion ante datos incompletos.

### 4.4 Garantía

- UR-40: Permitir consultar un codigo publico sin autenticación.
- UR-41: Mostrar si el certificado es autentico y vigente.
- UR-42: Mostrar cliente, factura, equipo, servicio y fechas cuando corresponda.
- UR-43: Mostrar vencimiento o revocacion cuando el certificado no sea vigente.
- UR-44: Permitir que un enlace verificador abra directamente el resultado.
- UR-45: Permitir que el técnico emita un certificado mediante clave maestra.
- UR-46: Mostrar el codigo emitido en un formato fácil de copiar.
- UR-47: Permitir compartir el certificado por WhatsApp.

## 5. Casos de uso principales

### CU-01: Solicitar instalación de bomba

1. El cliente selecciona Bomba Roccia.
2. Completa datos personales y ubicación.
3. Ingresa factura y modelo.
4. Selecciona modalidad remota o presencial.
5. Opcionalmente revisa los materiales.
6. Envía la ficha por WhatsApp.
7. La ficha tambien se registra en Google Sheets.

### CU-02: Cotizar sistema inversor

1. El cliente selecciona Inversor.
2. Puede calcular primero las cargas en Watts Reales.
3. Completa capacidad, baterías, paneles y cargas.
4. Añade la factura.
5. Envía la cotización por WhatsApp.

### CU-03: Cotizar CCTV

1. El cliente selecciona CCTV.
2. Selecciona cantidad y estado de los equipos.
3. Describe las áreas de instalación.
4. Revisa los consumibles sugeridos.
5. Envía la solicitud.

### CU-04: Cotizar POS

1. El cliente selecciona POS.
2. Define infraestructura, cajas, acceso móvil e impresora.
3. Selecciona módulos.
4. Envía la solicitud.

### CU-05: Calcular consumo

1. El cliente selecciona el tipo de dato disponible.
2. Ingresa las variables requeridas.
3. Agrega un nombre al equipo.
4. Revisa el resultado.
5. Repite para cada equipo.
6. Exporta o envía el consumo acumulado.

### CU-06: Emitir garantía

1. El técnico abre la pestaña de emisión.
2. Ingresa su clave maestra.
3. Selecciona BOM o INV.
4. Ingresa factura y cliente.
5. Emite el certificado.
6. Comparte el código y el enlace.

### CU-07: Verificar garantía

1. El usuario ingresa el código.
2. El sistema consulta el registro oficial.
3. El usuario recibe el estado, datos asociados y vigencia.

## 6. Datos y validación

- Nombre, teléfono y ubicación son obligatorios.
- Factura es obligatoria para bomba e inversor.
- Los números deben ser positivos.
- Los campos de WhatsApp deben formar URLs válidas.
- La clave maestra no debe mostrarse en la interfaz despues de enviarse.
- Los códigos de garantía se normalizan en mayúsculas.
- Los certificados tienen una vigencia técnica de 30 días.

## 7. Experiencia de usuario

- La navegacion principal debe mantenerse visible.
- Los pasos deben identificarse con titulos y números.
- Los campos deben tener etiquetas explicativas.
- Los estados de carga deben evitar doble envío.
- Los errores deben indicarse cerca de la accion realizada.
- Los paneles de materiales deben poder abrirse y cerrarse.
- Los resultados de consumo deben destacarse visualmente.
- Los estados valido, vencido y revocado deben diferenciarse por color y texto.

## 8. Criterios de aceptación

| Codigo | Criterio |
|---|---|
| UR-01 | Todas las paginas usan español y presentación consistente |
| UR-20 | Los cuatro servicios están disponibles |
| UR-21 | Los datos comunes son obligatorios |
| UR-28 | WhatsApp contiene el detalle técnico completo |
| UR-30 | Los cinco tipos de cálculo producen Wh/día |
| UR-35 | El historial sobrevive una recarga |
| UR-38 | Se puede descargar una imagen con el resumen |
| UR-41 | Un código valido muestra estado y vigencia |
| UR-45 | La emisión rechaza una clave incorrecta |
| UR-47 | El certificado puede enviarse por WhatsApp |

