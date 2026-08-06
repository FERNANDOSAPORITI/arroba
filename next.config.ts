import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // En desarrollo, Next.js solo confía en `localhost` y bloquea los recursos de
  // dev (HMR, etc.) pedidos desde otro origen. Para abrir el panel desde otros
  // dispositivos de la red local (la tablet de la cocina, el celu) por la IP de
  // la PC, hay que listar acá esos orígenes. No afecta a producción.
  allowedDevOrigins: ["192.168.1.34", "192.168.1.*", "192.168.190.*"],
};

export default nextConfig;
