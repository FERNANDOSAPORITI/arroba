# Arroba — Empanadas Gourmet 🥟

Web comercial de **Arroba** con menú online y toma de pedidos por **WhatsApp**.
Diseño minimal foto-protagonista (estética Apple/Fiore) en verde de marca.

> **Fase 1:** sitio público completo + pedidos por WhatsApp.
> **Fase 2:** panel **/admin** con **Comandas en tiempo real** + pedidos guardados en **Supabase** (ver [SUPABASE.md](SUPABASE.md)).
> Próximo: stock, calculadora de precios y financiero (Fase 3) y pago online (Fase 4).

---

## 🚀 Cómo correrlo

Requisitos: **Node 24+** y npm.

```bash
npm install      # solo la primera vez
npm run dev      # entorno de desarrollo → http://localhost:3000
```

Para una versión optimizada (producción):

```bash
npm run build
npm run start
```

---

## ✏️ Qué editar (lo importante, sin tocar código complejo)

### 1) Datos del negocio → [`lib/site.ts`](lib/site.ts)
**⚠️ Antes de usarlo de verdad, completá lo marcado con `TODO`:**
- **`whatsapp.number`** → el WhatsApp real (solo dígitos, con `549`, sin `+`, sin `0`, sin `15`).
  Ejemplo CABA: `5491122334455`.
- Dirección, horarios, Instagram, email, alias de Mercado Pago.
- **Zonas de delivery** (`fulfillment.delivery.zones`): nombre, costo de envío y pedido mínimo de cada una.

### 2) El menú → [`lib/catalog.ts`](lib/catalog.ts)
- Productos (nombre, descripción, precio, categoría, tags).
- Categorías y grupos de opciones (tipo de masa, gustos de la docena, extras).

### 3) Las fotos → carpeta [`public/productos/`](public/productos/)
- Subí la foto y en el producto poné `image: "/productos/mi-foto.jpg"`.
- Si un producto **no tiene foto**, se muestra un placeholder de marca elegante (no se rompe nada).
- Recomendado: fotos cuadradas, buena luz, fondo neutro. Mientras tanto, fotos de celular sirven.

---

## 🧱 Cómo está armado

- **Next.js 16** (App Router) + **TypeScript**
- **Tailwind CSS v4** — tokens de marca (verde) en [`app/globals.css`](app/globals.css)
- **Inter** (texto) + **Fraunces** (títulos) vía `next/font`
- **Zustand** para el carrito (persiste en el navegador)
- **Motion** para animaciones (respeta "reducir movimiento")
- **lucide-react** + iconos propios de WhatsApp/Instagram

```
app/            páginas (landing, menu, carrito, checkout, pedido, nosotros, contacto)
components/     UI (nav, footer, carrito, cards, formulario de pedido, etc.)
lib/            catálogo, config del negocio, carrito y armado del mensaje de WhatsApp
public/         icono de marca y fotos de productos
```

## 🔄 Cómo funciona un pedido (Fase 1)
1. El cliente arma el pedido en la web (masa, gustos, cantidad).
2. En el checkout elige **retiro o delivery** (con zonas y mínimo) y **efectivo o transferencia**.
3. Al confirmar, se abre **WhatsApp** con el pedido ya escrito para enviar al negocio.

## 🛠️ Panel de administración (Fase 2)
En **`/admin`** está el panel: **Resumen** (ventas del día), **Comandas** (pantalla de
cocina en tiempo real con sonido de nuevo pedido) y **Pedidos** (historial con filtros).
Requiere conectar Supabase una sola vez → seguí **[SUPABASE.md](SUPABASE.md)** (~10 min, gratis).
Sin Supabase configurado, el sitio público funciona igual y `/admin` muestra un cartel guía.

## 🗺️ Próximas fases
**Fase 3** — **Stock** (ingredientes/recetas), **Calculadora de precios** (escandallo) y **Financiero**.
**Fase 4** — Pago online con **Mercado Pago** + extras.

> El plan completo está en `~/.claude/plans/mi-pareja-liceth-o-vast-quiche.md`.
