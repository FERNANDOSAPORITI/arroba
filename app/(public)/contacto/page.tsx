import type { Metadata } from "next";
import { MapPin, Clock, Mail } from "lucide-react";
import { Reveal } from "@/components/reveal";
import { InstagramIcon, WhatsappIcon } from "@/components/brand-icons";
import { site, whatsappGreetingUrl } from "@/lib/site";

export const metadata: Metadata = {
  title: "Contacto",
  description: "Dónde encontrarnos, horarios y cómo pedir. Escribinos por WhatsApp.",
};

export default function ContactoPage() {
  const mapEmbed = `https://www.google.com/maps?q=${encodeURIComponent(
    site.location.mapQuery,
  )}&output=embed`;

  return (
    <div className="container-x py-12 md:py-16">
      <Reveal>
        <h1 className="text-4xl font-semibold tracking-tight text-ink md:text-5xl">Contacto</h1>
        <p className="mt-3 max-w-xl text-lg text-body">
          Estamos para ayudarte con tu pedido. La forma más rápida es por WhatsApp.
        </p>
      </Reveal>

      <div className="mt-10 grid gap-10 lg:grid-cols-2">
        {/* Datos */}
        <Reveal>
          <div className="flex flex-col gap-6">
            <a
              href={whatsappGreetingUrl()}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-4 rounded-2xl border border-hairline bg-surface p-5 transition-shadow hover:shadow-md"
            >
              <span className="grid h-12 w-12 shrink-0 place-items-center rounded-xl bg-forest text-cream">
                <WhatsappIcon size={22} />
              </span>
              <span>
                <span className="block font-medium text-ink">WhatsApp</span>
                <span className="block text-body">{site.whatsapp.display}</span>
              </span>
            </a>

            <div className="flex items-center gap-4 rounded-2xl border border-hairline bg-surface p-5">
              <span className="grid h-12 w-12 shrink-0 place-items-center rounded-xl bg-mist text-forest">
                <MapPin size={22} />
              </span>
              <span>
                <span className="block font-medium text-ink">Dónde estamos</span>
                <a
                  href={site.location.mapsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="block text-body hover:text-forest"
                >
                  {site.location.address}
                </a>
              </span>
            </div>

            <div className="flex items-start gap-4 rounded-2xl border border-hairline bg-surface p-5">
              <span className="grid h-12 w-12 shrink-0 place-items-center rounded-xl bg-mist text-forest">
                <Clock size={22} />
              </span>
              <span className="flex-1">
                <span className="block font-medium text-ink">Horarios</span>
                <ul className="mt-1 flex flex-col gap-1 text-body">
                  {site.hours.map((h) => (
                    <li key={h.days} className="flex justify-between gap-4">
                      <span>{h.days}</span>
                      <span className="text-right">{h.time}</span>
                    </li>
                  ))}
                </ul>
              </span>
            </div>

            <div className="flex flex-col gap-4 sm:flex-row">
              <a
                href={site.instagram}
                target="_blank"
                rel="noopener noreferrer"
                className="flex flex-1 items-center gap-3 rounded-2xl border border-hairline bg-surface p-5 transition-shadow hover:shadow-md"
              >
                <InstagramIcon size={20} className="text-forest" />
                <span className="text-body">{site.instagramHandle}</span>
              </a>
              <a
                href={`mailto:${site.email}`}
                className="flex flex-1 items-center gap-3 rounded-2xl border border-hairline bg-surface p-5 transition-shadow hover:shadow-md"
              >
                <Mail size={20} className="text-forest" />
                <span className="truncate text-body">{site.email}</span>
              </a>
            </div>
          </div>
        </Reveal>

        {/* Mapa */}
        <Reveal delay={0.1}>
          <div className="h-full min-h-80 overflow-hidden rounded-2xl border border-hairline">
            <iframe
              title="Ubicación de Arroba"
              src={mapEmbed}
              className="h-full min-h-80 w-full"
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
            />
          </div>
        </Reveal>
      </div>
    </div>
  );
}
