"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { CheckCircle2, MapPin, Store, Bike, Clock } from "lucide-react";
import { WhatsappIcon } from "@/components/brand-icons";
import { Button } from "@/components/button";
import { whatsappGreetingUrl } from "@/lib/site";
import { formatARS } from "@/lib/utils";
import { buildWhatsAppUrl, loadLastOrder, type OrderDraft } from "@/lib/order";

export default function OrderConfirmationPage() {
  const params = useParams<{ id: string }>();
  const id = params?.id;
  const [order, setOrder] = useState<OrderDraft | null>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const last = loadLastOrder();
    if (last && last.id === id) setOrder(last);
    setReady(true);
  }, [id]);

  return (
    <div className="container-x flex min-h-[60vh] flex-col items-center py-16 text-center">
      <div className="grid h-20 w-20 place-items-center rounded-full bg-mist text-forest">
        <CheckCircle2 size={40} />
      </div>

      <h1 className="mt-6 text-3xl font-semibold tracking-tight text-ink md:text-4xl">
        ¡Pedido #{id} enviado!
      </h1>
      <p className="mt-3 max-w-md text-body">
        Te abrimos WhatsApp con tu pedido listo. Si por algún motivo no se envió,
        tocá el botón de abajo para reenviarlo. Te confirmamos todo por ese medio.
      </p>

      {ready && order && (
        <div className="mt-10 w-full max-w-md rounded-2xl border border-hairline bg-surface p-6 text-left">
          <h2 className="font-display text-lg font-semibold text-ink">Resumen</h2>

          <ul className="mt-4 flex flex-col gap-2 text-sm">
            {order.lines.map((l) => (
              <li key={l.key} className="flex justify-between gap-3 text-body">
                <span>
                  {l.qty}× {l.name}
                </span>
                <span className="font-medium text-ink">
                  {formatARS(l.unitPrice * l.qty)}
                </span>
              </li>
            ))}
          </ul>

          <div className="mt-4 space-y-1.5 border-t border-hairline pt-4 text-sm">
            <div className="flex justify-between text-body">
              <span>Subtotal</span>
              <span className="text-ink">{formatARS(order.subtotal)}</span>
            </div>
            {order.fulfillment === "delivery" && (
              <div className="flex justify-between text-body">
                <span>Envío</span>
                <span className="text-ink">{formatARS(order.shipping)}</span>
              </div>
            )}
            <div className="flex justify-between pt-1">
              <span className="font-display text-base font-semibold text-ink">Total</span>
              <span className="font-display text-base font-semibold text-ink">
                {formatARS(order.total)}
              </span>
            </div>
          </div>

          <div className="mt-4 space-y-2 border-t border-hairline pt-4 text-sm text-body">
            <p className="flex items-center gap-2">
              {order.fulfillment === "delivery" ? <Bike size={16} className="text-basil" /> : <Store size={16} className="text-basil" />}
              {order.fulfillment === "delivery"
                ? `Delivery${order.zoneName ? ` — ${order.zoneName}` : ""}`
                : "Retiro en el local"}
            </p>
            {order.fulfillment === "delivery" && order.address && (
              <p className="flex items-center gap-2">
                <MapPin size={16} className="text-basil" />
                {order.address.street}
              </p>
            )}
            {order.schedule && (
              <p className="flex items-center gap-2">
                <Clock size={16} className="text-basil" />
                {order.schedule}
              </p>
            )}
          </div>
        </div>
      )}

      <div className="mt-8 flex w-full max-w-md flex-col gap-3 sm:flex-row sm:justify-center">
        {ready && order ? (
          <a
            href={buildWhatsAppUrl(order)}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex h-12 w-full items-center justify-center gap-2 rounded-full bg-forest px-7 text-base font-medium text-cream transition-colors hover:bg-pine sm:w-auto"
          >
            <WhatsappIcon size={18} /> Reenviar por WhatsApp
          </a>
        ) : (
          <a
            href={whatsappGreetingUrl()}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex h-12 w-full items-center justify-center gap-2 rounded-full bg-forest px-7 text-base font-medium text-cream transition-colors hover:bg-pine sm:w-auto"
          >
            <WhatsappIcon size={18} /> Escribinos por WhatsApp
          </a>
        )}
        <Button href="/menu" variant="secondary" size="lg" className="w-full sm:w-auto">
          Volver al menú
        </Button>
      </div>
    </div>
  );
}
