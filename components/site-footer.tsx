import Link from "next/link";
import { MapPin, Clock } from "lucide-react";
import { BrandMark } from "@/components/brand-mark";
import { InstagramIcon, WhatsappIcon } from "@/components/brand-icons";
import { site, whatsappGreetingUrl } from "@/lib/site";

export function SiteFooter() {
  return (
    <footer className="mt-24 bg-forest text-cream/80">
      <div className="container-x grid gap-10 py-14 md:grid-cols-4">
        <div className="md:col-span-1">
          <BrandMark withText={false} badgeClassName="h-20 w-20 rounded-2xl" />
          <p className="mt-4 max-w-xs text-sm leading-relaxed text-cream/70">
            {site.tagline} Hechas a mano, todos los días.
          </p>
        </div>

        <div>
          <h3 className="font-display text-base font-semibold text-cream">Menú</h3>
          <ul className="mt-4 flex flex-col gap-2.5 text-sm">
            <li>
              <Link href="/menu" className="text-cream/70 transition-colors hover:text-cream">
                Ver el menú
              </Link>
            </li>
            <li>
              <Link href="/nosotros" className="text-cream/70 transition-colors hover:text-cream">
                Nosotros
              </Link>
            </li>
            <li>
              <Link href="/contacto" className="text-cream/70 transition-colors hover:text-cream">
                Contacto
              </Link>
            </li>
          </ul>
        </div>

        <div>
          <h3 className="font-display text-base font-semibold text-cream">Dónde y cuándo</h3>
          <ul className="mt-4 flex flex-col gap-3 text-sm">
            <li className="flex items-start gap-2.5">
              <MapPin size={16} className="mt-0.5 shrink-0 text-basil" />
              <a
                href={site.location.mapsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="text-cream/70 transition-colors hover:text-cream"
              >
                {site.location.address}
              </a>
            </li>
            {site.hours.map((h) => (
              <li key={h.days} className="flex items-start gap-2.5">
                <Clock size={16} className="mt-0.5 shrink-0 text-basil" />
                <span className="text-cream/70">
                  <span className="text-cream">{h.days}:</span> {h.time}
                </span>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h3 className="font-display text-base font-semibold text-cream">Seguinos</h3>
          <ul className="mt-4 flex flex-col gap-3 text-sm">
            <li className="flex items-center gap-2.5">
              <WhatsappIcon size={16} className="shrink-0 text-basil" />
              <a
                href={whatsappGreetingUrl()}
                target="_blank"
                rel="noopener noreferrer"
                className="text-cream/70 transition-colors hover:text-cream"
              >
                {site.whatsapp.display}
              </a>
            </li>
            <li className="flex items-center gap-2.5">
              <InstagramIcon size={16} className="shrink-0 text-basil" />
              <a
                href={site.instagram}
                target="_blank"
                rel="noopener noreferrer"
                className="text-cream/70 transition-colors hover:text-cream"
              >
                {site.instagramHandle}
              </a>
            </li>
          </ul>
        </div>
      </div>

      <div className="border-t border-cream/10">
        <div className="container-x flex flex-col items-center justify-between gap-2 py-6 text-xs text-cream/50 sm:flex-row">
          <p>
            © {new Date().getFullYear()} {site.legalName}. Todos los derechos reservados.
          </p>
          <p className="arroba-watermark">Hecho con @ en Argentina</p>
        </div>
      </div>
    </footer>
  );
}
