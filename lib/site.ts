/* ============================================================
   Configuración del negocio "Arroba"
   👉 Lis / Fer: editen estos valores con los datos reales.
   Los marcados con TODO son OBLIGATORIOS antes de salir a producción.
   ============================================================ */

export type DeliveryZone = {
  id: string;
  name: string;
  cost: number; // costo de envío en ARS
  minOrder: number; // pedido mínimo para esa zona en ARS
};

export const site = {
  name: "Arroba",
  legalName: "Arroba — Empanadas Caseras",
  tagline: "¡Date ese gustito patagónico!",
  description:
    "Empanadas caseras en San Carlos de Bariloche. Sabores especiales y clásicos, combos por media docena y docena. Pedí online por WhatsApp. Retiro en el local o delivery.",
  url: "https://arrobaempanadas.com.ar", // TODO: dominio definitivo

  // 📱 WhatsApp del negocio — SOLO dígitos, con código de país 549 (Argentina), sin +, sin 0, sin 15.
  // Ejemplo CABA: 5491122334455
  whatsapp: {
    number: "5491164991701", // TODO: reemplazar por el WhatsApp real de Arroba
    display: "+54 9 11 6499-1701", // TODO
    // Mensaje que aparece pre-escrito al abrir WhatsApp desde los botones de contacto.
    greeting: "Hola, me gustaría realizar un pedido! \u{1F44B}",
  },

  email: "hola@arroba.com.ar", // TODO
  instagram: "https://instagram.com/empanadasarroba",
  instagramHandle: "@empanadasarroba",

  // 📍 Local / punto de retiro
  location: {
    address: "Pinar de Festa - Km 7, San Carlos de Bariloche", // TODO: calle/altura exacta
    // Texto que usa el mapa embebido para ubicar el local (sin aclaraciones):
    mapQuery: "Sauco 65, Bariloche",
    mapsUrl: "https://www.google.com/maps/place/Sauco+65,+R8400+San+Carlos+de+Bariloche,+R%C3%ADo+Negro/@-41.1219933,-71.3923034,17z/data=!4m5!3m4!1s0x961a7098d7c5b431:0x3bf5774a23fad7d7!8m2!3d-41.1219489!4d-71.3902649?entry=ttu&g_ep=EgoyMDI2MDYxNi4wIKXMDSoASAFQAw%3D%3D", // TODO
  },

  // 🕐 Horarios (texto libre, se muestran tal cual)
  hours: [
    { days: "Martes a Domingo", time: "18:00 – 23:00" },
    { days: "Lunes", time: "Cerrado" },
  ],

  // 🚚 Entrega
  fulfillment: {
    pickup: {
      enabled: true,
      etaText: "Listo en ~25 min",
    },
    delivery: {
      enabled: true,
      etaText: "Entrega en ~45–60 min",
      // Pedido mínimo general (además del mínimo por zona)
      generalMinOrder: 8000,
      zones: [
        { id: "centro", name: "Centro / Microcentro", cost: 1500, minOrder: 8000 },
        { id: "norte", name: "Zona Norte", cost: 2200, minOrder: 10000 },
        { id: "sur", name: "Zona Sur", cost: 2200, minOrder: 10000 },
        { id: "oeste", name: "Zona Oeste", cost: 2500, minOrder: 12000 },
      ] as DeliveryZone[],
    },
  },

  // 💳 Medios de pago (Fase 1: coordinados por WhatsApp)
  payments: {
    cash: { enabled: true, label: "Efectivo" },
    transfer: {
      enabled: true,
      label: "Transferencia / Mercado Pago",
      // Datos para la transferencia (se muestran al cliente)
      alias: "arroba.bari", // TODO: alias real de Mercado Pago / banco
      holder: "Liceth Sanchez —", // TODO: titular de la cuenta
    },
  },
} as const;

export type SiteConfig = typeof site;

/** Link de WhatsApp al negocio con un saludo inicial ya escrito. */
export function whatsappGreetingUrl(): string {
  return `https://wa.me/${site.whatsapp.number}?text=${encodeURIComponent(
    site.whatsapp.greeting,
  )}`;
}
