"use client";

import { useCallback, useEffect, useState } from "react";
import {
  CalendarPlus,
  ChevronDown,
  Copy,
  Download,
  Link2,
  RefreshCw,
  Smartphone,
} from "lucide-react";
import QRCode from "qrcode";

import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

interface SubscriptionInfo {
  feedUrl: string;
  webcalUrl: string;
  lastSyncAt: string | null;
  lastSyncUserAgent: string | null;
}

function detectCalendarClient(userAgent: string | null) {
  if (!userAgent) return null;
  const ua = userAgent.toLowerCase();
  if (ua.includes("googlecalendar") || ua.includes("google-calendar")) {
    return "Google Calendar";
  }
  if (ua.includes("apple") || ua.includes("dataaccessd")) {
    return "Apple Calendar";
  }
  if (ua.includes("outlook") || ua.includes("microsoft")) {
    return "Microsoft Outlook";
  }
  return "Client calendrier externe";
}

export function CalendarSubscribePanel({
  onExportIcs,
  disabled,
}: {
  onExportIcs: () => void;
  disabled?: boolean;
}) {
  const [info, setInfo] = useState<SubscriptionInfo | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const [qrDataUrl, setQrDataUrl] = useState<string | null>(null);
  const [tutorialOpen, setTutorialOpen] = useState(false);
  const [regenerating, setRegenerating] = useState(false);

  const loadInfo = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/calendar/subscription");
      const data = (await res.json()) as SubscriptionInfo & { error?: string };
      if (!res.ok) {
        throw new Error(data.error ?? "Chargement impossible");
      }
      setInfo(data);
      const qr = await QRCode.toDataURL(data.feedUrl, { margin: 1, width: 160 });
      setQrDataUrl(qr);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Erreur inconnue");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadInfo();
  }, [loadInfo]);

  async function handleCopy() {
    if (!info?.feedUrl) return;
    await navigator.clipboard.writeText(info.feedUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  async function handleRegenerate() {
    if (
      !window.confirm(
        "Régénérer l'URL ? L'ancien lien ne fonctionnera plus dans vos calendriers abonnés.",
      )
    ) {
      return;
    }
    setRegenerating(true);
    try {
      const res = await fetch("/api/calendar/subscription", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "regenerate" }),
      });
      const data = (await res.json()) as SubscriptionInfo & { error?: string };
      if (!res.ok) throw new Error(data.error);
      setInfo(data);
      const qr = await QRCode.toDataURL(data.feedUrl, { margin: 1, width: 160 });
      setQrDataUrl(qr);
    } catch {
      setError("Échec de la régénération du lien.");
    } finally {
      setRegenerating(false);
    }
  }

  const googleUrl = info
    ? `https://calendar.google.com/calendar/r?cid=${encodeURIComponent(info.feedUrl)}`
    : "#";
  const outlookUrl = info
    ? `https://outlook.live.com/calendar/0/addfromweb?url=${encodeURIComponent(info.feedUrl)}&name=${encodeURIComponent("FacturaPro")}`
    : "#";

  return (
    <section className="rounded-xl border border-border/80 bg-card p-5 shadow-card">
      <div className="flex items-start gap-3">
        <div className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
          <Download className="size-5" />
        </div>
        <div className="min-w-0 flex-1">
          <h2 className="text-lg font-semibold text-foreground">
            Exporter le calendrier (.ics)
          </h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Téléchargez un fichier <span className="font-mono">.ics</span> contenant toutes
            vos échéances, expirations, dépenses prévues et rappels.
          </p>
        </div>
      </div>

      <div className="mt-5">
        <Button
          type="button"
          className="w-full gap-2"
          onClick={onExportIcs}
          disabled={disabled}
        >
          <Download className="size-4" />
          Exporter le calendrier (.ics)
        </Button>
      </div>
    </section>
  );
}
