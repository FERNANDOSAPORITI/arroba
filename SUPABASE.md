# Conectar Supabase (panel admin + comandas)

El panel de administración (comandas en tiempo real, pedidos) guarda los pedidos en
una base de datos. Usamos **Supabase**, que tiene un plan **gratuito** suficiente para
empezar. Son ~10 minutos, una sola vez.

> Mientras no configures esto, el sitio público sigue funcionando perfecto
> (los pedidos se mandan por WhatsApp igual). Solo el `/admin` queda en espera.

---

## 1) Crear el proyecto

1. Entrá a **https://supabase.com** y creá una cuenta (gratis).
2. **New project** → ponele nombre (ej. `arroba`), elegí una contraseña de base de
   datos (guardala) y la región más cercana (ej. *South America (São Paulo)*).
3. Esperá ~2 minutos a que se cree.

## 2) Cargar las tablas

1. En el menú lateral: **SQL Editor** → **New query**.
2. Abrí el archivo [`supabase/schema.sql`](supabase/schema.sql) de este proyecto,
   copiá **todo** el contenido y pegalo en el editor.
3. Tocá **Run**. Debería decir *Success*. (Se puede correr más de una vez sin problema.)

## 3) Copiar las claves al proyecto

1. En Supabase: **Project Settings** (engranaje) → **API**.
2. Copiá:
   - **Project URL** → va en `NEXT_PUBLIC_SUPABASE_URL`
   - **anon public** (o *publishable key*) → va en `NEXT_PUBLIC_SUPABASE_ANON_KEY`
3. Pegalas en el archivo **`.env.local`** del proyecto:

   ```
   NEXT_PUBLIC_SUPABASE_URL=https://xxxxxxxx.supabase.co
   NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJ...
   ```
4. **Reiniciá** el servidor (`Ctrl+C` y de nuevo `npm run dev`) para que tome las variables.

## 4) Crear tu usuario de acceso al panel

1. En Supabase: **Authentication** → **Users** → **Add user** → **Create new user**.
2. Poné un email y contraseña (los que va a usar Lis para entrar).
3. Marcá **Auto Confirm User** (para que quede activo sin verificar el mail).

## 5) Entrar al panel

- Andá a **`/admin`** (ej. `http://localhost:3000/admin`).
- Te va a pedir login: usá el email y contraseña que creaste.
- Ahí están **Resumen**, **Comandas** (pantalla de cocina en vivo) y **Pedidos**.

---

## Cómo probar que anda todo

1. Con Supabase configurado, hacé un pedido de prueba desde el sitio público y confirmá.
2. Abrí `/admin/comandas` en otra pestaña (o en la tablet de la cocina):
   el pedido debería **aparecer solo**, sin recargar.
3. Activá el sonido con el botón **"Activar sonido"** (los navegadores piden un toque
   antes de poder sonar). Los pedidos nuevos van a hacer "campanita".
4. Avanzá los estados: Recibido → En preparación → Listo → Entregado.

## Notas

- **Seguridad:** las tablas tienen *Row Level Security*. El público solo puede **crear**
  pedidos (vía una función segura); ver y modificar requiere estar logueado.
- El `.env.local` **no se sube a git** (tiene tus claves). El `.env.example` sí, como guía.
- Para producción (Cloudflare/Vercel), cargá esas dos variables en el panel del hosting.
