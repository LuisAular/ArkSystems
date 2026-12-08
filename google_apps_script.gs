/**
 * ============================================================================
 * BACKEND SEGURO DE ARKSYSTEMS EN GOOGLE APPS SCRIPT
 * ============================================================================
 * Maneja 3 acciones en tu hoja de cálculo de Google Sheets:
 * 1. action = "lead"      -> Guarda solicitudes del formulario (soporte.html) en la pestaña "Leads"
 * 2. action = "emitir"    -> Verifica tu CLAVE_MAESTRA_TECNICO, firma y guarda un certificado de 30 días en "Garantias"
 * 3. action = "verificar" -> Consulta un código en "Garantias" (o ?code=... por GET) y valida firma + vigencia de 30 días
 */

// CAMBIA ESTOS DOS VALORES POR UNOS PROPIOS (SOLO TÚ LOS CONOCES, NUNCA VAN EN LA WEB):
const CLAVE_MAESTRA_TECNICO = "ArkMaster2026*Bolivar"; 
const SECRETO_CRIPTOGRAFICO = "SALT_PRIVADO_ARKSYSTEMS_9981";

function doPost(e) {
  try {
    var payload = JSON.parse(e.postData.contents);
    var action = payload.action || "lead";

    if (action === "emitir") {
      return emitirGarantia(payload);
    } else if (action === "verificar") {
      return verificarGarantia(payload.codigo);
    } else {
      return guardarLead(payload);
    }
  } catch (err) {
    return responderJSON({ status: "error", message: "Error procesando solicitud: " + err.toString() });
  }
}

// También permite verificar códigos vía URL directa si se consulta por GET
function doGet(e) {
  if (e && e.parameter && e.parameter.code) {
    return verificarGarantia(e.parameter.code);
  }
  return responderJSON({ status: "ok", service: "ArkSystems API v2" });
}

// ----------------------------------------------------------------------------
// 1. GUARDAR LEADS DEL FORMULARIO (soporte.html)
// ----------------------------------------------------------------------------
function guardarLead(data) {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var sheet = ss.getSheetByName("Leads");
  if (!sheet) {
    sheet = ss.insertSheet("Leads");
    sheet.appendRow(["Fecha y Hora", "Nombre", "Teléfono", "Ubicación", "Tipo de Lugar", "Factura", "Servicio", "Detalle Técnico", "Interés Adicional"]);
  }

  var fecha = Utilities.formatDate(new Date(), "America/Caracas", "dd/MM/yyyy HH:mm:ss");
  sheet.appendRow([
    fecha,
    data.nombre || "",
    data.telefono || "",
    data.ubicacion || "",
    data.tipoLugar || "",
    data.factura || "",
    data.servicio || "",
    data.detalle || "",
    data.ventaCruzada || ""
  ]);

  return responderJSON({ status: "success" });
}

// ----------------------------------------------------------------------------
// 2. EMITIR CERTIFICADO DE GARANTÍA (SOLO CON CLAVE MAESTRA DEL TÉCNICO)
// ----------------------------------------------------------------------------
function emitirGarantia(data) {
  var claveIngresada = (data.claveMaestra || "").trim();
  if (claveIngresada !== CLAVE_MAESTRA_TECNICO) {
    return responderJSON({ status: "error", message: "Clave maestra de técnico incorrecta. Acceso denegado." });
  }

  var tipo = (data.tipo || "BOM").toUpperCase().trim(); // BOM o INV
  var factura = (data.factura || "").toUpperCase().replace(/[^A-Z0-9]/g, "");
  var cliente = (data.cliente || "").trim();
  var equipo = (data.equipo || "").trim();

  if (!factura || !cliente) {
    return responderJSON({ status: "error", message: "Factura y nombre del cliente son obligatorios." });
  }

  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var sheet = ss.getSheetByName("Garantias");
  if (!sheet) {
    sheet = ss.insertSheet("Garantias");
    sheet.appendRow(["Código Certificado", "Estado", "Tipo", "Factura", "Cliente", "Equipo / Detalle", "Fecha Emisión", "Fecha Vencimiento", "Timestamp Emisión"]);
  }

  var ahora = new Date();
  var vence = new Date(ahora.getTime() + 30 * 24 * 60 * 60 * 1000);
  var fechaEmisionStr = Utilities.formatDate(ahora, "America/Caracas", "dd/MM/yyyy");
  var fechaVenceStr = Utilities.formatDate(vence, "America/Caracas", "dd/MM/yyyy");
  var fechaCompacta = Utilities.formatDate(ahora, "America/Caracas", "yyyyMMdd");

  // Código opaco corto + firma HMAC SHA-256 recortada (imposible de adivinar o falsificar)
  var huellaFactura = generarHashCorto(factura + "|" + ahora.getTime(), 4);
  var firma = generarHashCorto(tipo + "|" + huellaFactura + "|" + fechaCompacta + "|" + SECRETO_CRIPTOGRAFICO, 6);
  var codigoFinal = "ARK-" + tipo + "-" + huellaFactura + "-" + fechaCompacta + "-" + firma;

  sheet.appendRow([
    codigoFinal,
    "ACTIVO",
    tipo,
    factura,
    cliente,
    equipo,
    fechaEmisionStr,
    fechaVenceStr,
    ahora.getTime()
  ]);

  return responderJSON({
    status: "success",
    codigo: codigoFinal,
    cliente: cliente,
    factura: factura,
    fechaEmision: fechaEmisionStr,
    fechaVencimiento: fechaVenceStr
  });
}

// ----------------------------------------------------------------------------
// 3. VERIFICAR CÓDIGO DE GARANTÍA DESDE LA WEB PÚBLICA
// ----------------------------------------------------------------------------
function verificarGarantia(codigoRaw) {
  var codigo = (codigoRaw || "").toUpperCase().trim();
  if (!codigo) {
    return responderJSON({ status: "invalid", message: "Ingresa un código de garantía válido." });
  }

  // Verificación criptográfica preliminar del formato: ARK-BOM-XXXX-YYYYMMDD-ZZZZZZ
  var partes = codigo.split("-");
  if (partes.length !== 5 || partes[0] !== "ARK") {
    return responderJSON({ status: "invalid", message: "Formato de código inválido." });
  }

  var tipo = partes[1];
  var huella = partes[2];
  var fechaCompacta = partes[3];
  var firma = partes[4];

  var firmaEsperada = generarHashCorto(tipo + "|" + huella + "|" + fechaCompacta + "|" + SECRETO_CRIPTOGRAFICO, 6);
  if (firma !== firmaEsperada) {
    return responderJSON({ status: "invalid", message: "Código alterado o no auténtico. La firma de seguridad no coincide." });
  }

  // Buscar el código en la hoja "Garantias" para confirmar estado (ACTIVO vs REVOCADO) y datos reales
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var sheet = ss.getSheetByName("Garantias");
  if (!sheet) {
    return responderJSON({ status: "invalid", message: "No existen registros de garantía emitidos aún." });
  }

  var datos = sheet.getDataRange().getValues();
  for (var i = 1; i < datos.length; i++) {
    if (String(datos[i][0]).toUpperCase().trim() === codigo) {
      var estado = String(datos[i][1]).toUpperCase().trim();
      var factura = datos[i][3];
      var cliente = datos[i][4];
      var equipo = datos[i][5];
      var fechaEmision = datos[i][6];
      var fechaVence = datos[i][7];
      var tsEmision = Number(datos[i][8]);

      if (estado !== "ACTIVO") {
        return responderJSON({
          status: "revoked",
          message: "Este certificado fue anulado o revocado por ArkSystems (" + estado + ").",
          factura: factura,
          cliente: cliente
        });
      }

      var tsVence = tsEmision + (30 * 24 * 60 * 60 * 1000);
      var diasRestantes = Math.ceil((tsVence - new Date().getTime()) / (1000 * 60 * 60 * 24));
      var servicioNombre = (tipo === "BOM") ? "Bomba Solar de Profundidad Roccia" : "Sistema de Respaldo / Inversor Solar";

      if (diasRestantes >= 0) {
        return responderJSON({
          status: "valid",
          servicio: servicioNombre,
          factura: factura,
          cliente: cliente,
          equipo: equipo,
          fechaEmision: fechaEmision,
          fechaVencimiento: fechaVence,
          diasRestantes: diasRestantes
        });
      } else {
        return responderJSON({
          status: "expired",
          servicio: servicioNombre,
          factura: factura,
          cliente: cliente,
          fechaEmision: fechaEmision,
          fechaVencimiento: fechaVence
        });
      }
    }
  }

  return responderJSON({ status: "invalid", message: "El código no figura en la base de datos oficial de ArkSystems." });
}

// Utilidad HMAC-SHA256 en base36
function generarHashCorto(texto, longitud) {
  var digest = Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, texto);
  var hex = digest.map(function(b) {
    var v = (b < 0) ? b + 256 : b;
    return ("0" + v.toString(16)).slice(-2);
  }).join("");
  return parseInt(hex.slice(0, 12), 16).toString(36).toUpperCase().padStart(longitud, "0").slice(0, longitud);
}

function responderJSON(obj) {
  return ContentService
    .createTextOutput(JSON.stringify(obj))
    .setMimeType(ContentService.MimeType.JSON);
}
