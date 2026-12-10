import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";

type Ticker = {
  visible?: boolean;
  text?: string;
  /** Date de fin au format AAAA-MM-JJ : le message disparaît tout seul après ce jour. */
  until?: string;
};

// Message affiché tant que rien n'a été enregistré dans l'espace admin
// (Admin → Contenu → « Message défilant »).
const DEFAULT_TICKER: Ticker = {
  visible: true,
  text: "Joyeux Noël ✦ Bonne et heureuse année 2027",
  until: "2027-01-15",
};

function isExpired(until?: string) {
  if (!until) return false;
  const end = new Date(`${until}T23:59:59`);
  if (Number.isNaN(end.getTime())) return false;
  return new Date() > end;
}

export default function SeasonTicker() {
  const { data } = useQuery({
    queryKey: ["ticker_banner"],
    queryFn: async (): Promise<Ticker | null> => {
      try {
        const { data } = await supabase
          .from("site_content")
          .select("value")
          .eq("key", "ticker_banner")
          .maybeSingle();
        return (data?.value as Ticker) ?? null;
      } catch {
        return null;
      }
    },
    staleTime: 5 * 60 * 1000,
  });

  // Si rien n'est enregistré (ou si la base est injoignable), on garde le message par défaut.
  const conf: Ticker = { ...DEFAULT_TICKER, ...(data ?? {}) };
  const text = (conf.text ?? "").trim();

  if (conf.visible === false || !text || isExpired(conf.until)) return null;

  // Le texte est répété pour remplir les très grands écrans sans « trou ».
  const items = Array.from({ length: 4 });
  const group = (hidden: boolean) => (
    <div className="season-ticker__group" aria-hidden={hidden || undefined}>
      {items.map((_, i) => (
        <span key={i} className="inline-flex items-center">
          <span className="season-ticker__item">{text}</span>
          <span className="season-ticker__sep">✦</span>
        </span>
      ))}
    </div>
  );

  return (
    <div className="season-ticker" role="region" aria-label="Message de saison">
      <div className="season-ticker__track">
        {group(false)}
        {group(true)}
      </div>
    </div>
  );
}
