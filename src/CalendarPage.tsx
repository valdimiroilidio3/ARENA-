import { useEffect, useMemo, useRef, useState } from "react";
import {
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  Clock3,
  RefreshCw,
} from "lucide-react";
import "./calendar.css";
import WhereToWatch from "./WhereToWatch";

type Team = {
  id?: number | string;
  name?: string;
  image_path?: string;
  meta?: { location?: string };
};
type Score = {
  description?: string;
  participant_id?: number | string;
  score?: { goals?: number | null; participant?: string };
};
type RelationItem = {
  name?: string;
  image_path?: string;
  country?: { name?: string } | string;
};
type Relation = RelationItem | RelationItem[] | null;
type Fixture = {
  id?: number | string;
  starting_at?: string | null;
  participants?: Team[] | null;
  scores?: Score[] | null;
  state?: string | { name?: string; state?: string } | null;
  league?: Relation;
  round?: Relation;
  stage?: Relation;
  venue?: Relation;
};
type CachedDay = { data: Fixture[]; fetched_at: string; cached_at: string };
const iso = (d: Date) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
const cacheKey = (date: string) => `arena-calendar-v1:${date}`;
function readCache(date: string): CachedDay | null {
  try {
    const cached = JSON.parse(localStorage.getItem(cacheKey(date)) || "null");
    return Array.isArray(cached?.data) ? cached : null;
  } catch {
    return null;
  }
}
const first = (value: Relation): RelationItem | undefined =>
  Array.isArray(value) ? value[0] : value || undefined;
const dateLabel = (value: string) =>
  new Intl.DateTimeFormat("pt-PT", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(new Date(`${value}T12:00:00`));
function fixtureStatus(fixture: Fixture): "live" | "finished" | "scheduled" {
  const state =
    typeof fixture.state === "string"
      ? fixture.state
      : fixture.state?.name || fixture.state?.state || "";
  const value = state.toLowerCase();
  if (/live|in.play|1st half|2nd half|half.time|extra.time/.test(value))
    return "live";
  if (/finish|ended|full.time|after.pen/.test(value)) return "finished";
  return "scheduled";
}
function CalendarPage() {
  const [date, setDate] = useState(() => iso(new Date()));
  const [fixtures, setFixtures] = useState<Fixture[]>(
    () => readCache(iso(new Date()))?.data || [],
  );
  const [cachedAt, setCachedAt] = useState(
    () => readCache(iso(new Date()))?.cached_at || "",
  );
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [stale, setStale] = useState(() => Boolean(readCache(iso(new Date()))));
  const requestId = useRef(0);
  async function load(selectedDate = date, signal?: AbortSignal) {
    const id = ++requestId.current;
    setLoading(true);
    setError("");
    try {
      const response = await fetch(
        `/api/sportmonks/calendar?date=${encodeURIComponent(selectedDate)}`,
        { headers: { Accept: "application/json" }, signal },
      );
      let payload: { data?: unknown; error?: { message?: string } };
      try {
        payload = await response.json();
      } catch {
        throw new Error("O serviço devolveu uma resposta inválida.");
      }
      if (!response.ok)
        throw new Error(
          payload.error?.message || "Não foi possível carregar o calendário.",
        );
      const data = Array.isArray(payload.data)
        ? (payload.data as Fixture[])
        : [];
      if (id !== requestId.current) return;
      const fetchedAt = new Date().toISOString();
      setFixtures(data);
      setCachedAt(fetchedAt);
      setStale(false);
      try {
        localStorage.setItem(
          cacheKey(selectedDate),
          JSON.stringify({ data, fetched_at: fetchedAt, cached_at: fetchedAt }),
        );
      } catch {
        /* Keep the online result usable even if browser storage is full or disabled. */
      }
    } catch (e) {
      if (signal?.aborted || id !== requestId.current) return;
      const cached = readCache(selectedDate);
      if (cached) {
        setFixtures(cached.data);
        setCachedAt(cached.cached_at);
        setStale(true);
      }
      setError(e instanceof Error ? e.message : "Erro inesperado.");
    } finally {
      if (id === requestId.current) setLoading(false);
    }
  }
  useEffect(() => {
    const controller = new AbortController();
    void load(date, controller.signal);
    return () => controller.abort();
  }, [date]);
  useEffect(() => {
    const retry = () => void load(date);
    window.addEventListener("online", retry);
    return () => window.removeEventListener("online", retry);
  }, [date]);
  const grouped = useMemo(() => {
    const groups = new Map<string, Fixture[]>();
    for (const fixture of fixtures) {
      const name = first(fixture.league)?.name || "Outras competições";
      groups.set(name, [...(groups.get(name) || []), fixture]);
    }
    return [...groups.entries()];
  }, [fixtures]);
  const shift = (amount: number) => {
    const next = new Date(`${date}T12:00:00`);
    next.setDate(next.getDate() + amount);
    setDate(iso(next));
  };
  const team = (fixture: Fixture, side: "home" | "away") =>
    fixture.participants?.find(
      (participant) => participant.meta?.location === side,
    );
  const score = (fixture: Fixture, participant: Team | undefined) =>
    participant
      ? fixture.scores?.find(
          (item) =>
            item.description === "CURRENT" &&
            (item.participant_id === participant.id ||
              item.score?.participant === participant.meta?.location),
        )?.score?.goals
      : null;
  const time = (fixture: Fixture) => {
    if (!fixture.starting_at) return "Hora por confirmar";
    const value = /([zZ]|[+-]\d{2}:?\d{2})$/.test(fixture.starting_at)
      ? fixture.starting_at
      : `${fixture.starting_at.replace(" ", "T")}Z`;
    return new Intl.DateTimeFormat("pt-PT", {
      hour: "2-digit",
      minute: "2-digit",
      timeZone: "Europe/Lisbon",
    }).format(new Date(value));
  };
  return (
    <section className="calendar-page" aria-labelledby="calendar-title">
      <header className="calendar-heading">
        <div>
          <div className="eyebrow">AGENDA DESPORTIVA</div>
          <h1 id="calendar-title">
            Calendário<span className="title-period">.</span>
          </h1>
          <p className="welcome-sub">
            Acompanha os jogos agendados, em direto e concluídos.
          </p>
        </div>
        <button
          className="calendar-today"
          onClick={() => setDate(iso(new Date()))}
        >
          <CalendarDays size={16} /> Hoje
        </button>
      </header>
      <div className="calendar-toolbar">
        <button
          className="icon-button"
          aria-label="Dia anterior"
          onClick={() => shift(-1)}
        >
          <ChevronLeft size={19} />
        </button>
        <div>
          <b>{dateLabel(date)}</b>
          <span>
            {fixtures.length} {fixtures.length === 1 ? "jogo" : "jogos"}
          </span>
        </div>
        <button
          className="icon-button"
          aria-label="Próximo dia"
          onClick={() => shift(1)}
        >
          <ChevronRight size={19} />
        </button>
        <label className="calendar-date-label">
          <span className="sr-only">Escolher data</span>
          <input
            type="date"
            value={date}
            onChange={(event) =>
              event.target.value && setDate(event.target.value)
            }
          />
        </label>
        <button
          className="icon-button"
          aria-label="Atualizar calendário"
          onClick={() => void load()}
        >
          <RefreshCw size={16} />
        </button>
      </div>
      <div aria-live="polite" aria-busy={loading}>
        {stale && fixtures.length > 0 && (
          <div className="calendar-cache-note" role="status">
            A mostrar os últimos jogos guardados
            {cachedAt ? ` · ${new Date(cachedAt).toLocaleString("pt-PT")}` : ""}
            . Podem estar desatualizados.
          </div>
        )}
        {error && (
          <div className="calendar-message calendar-error" role="alert">
            <b>Não foi possível atualizar o calendário.</b>
            <span>{error}</span>
            <button className="calendar-today" onClick={() => void load()}>
              Tentar novamente
            </button>
          </div>
        )}
        {loading && fixtures.length === 0 ? (
          <div className="calendar-message">
            <span className="calendar-spinner" />A carregar jogos…
          </div>
        ) : !loading && !error && fixtures.length === 0 ? (
          <div className="calendar-message">
            <CalendarDays size={25} />
            <b>Sem jogos para esta data</b>
            <span>Escolhe outro dia para consultar o calendário.</span>
          </div>
        ) : (
          fixtures.length > 0 && (
            <div className="calendar-groups">
              {grouped.map(([leagueName, items]) => {
                const league = first(items[0]?.league);
                const country = league?.country;
                return (
                  <section className="calendar-league" key={leagueName}>
                    <header>
                      {league?.image_path && (
                        <img
                          src={league.image_path}
                          alt=""
                          onError={(event) => {
                            event.currentTarget.style.display = "none";
                          }}
                        />
                      )}
                      <div>
                        <b>{leagueName}</b>
                        <span>
                          {typeof country === "string"
                            ? country
                            : country?.name || "Competição"}
                        </span>
                      </div>
                      <small>
                        {items.length} {items.length === 1 ? "JOGO" : "JOGOS"}
                      </small>
                    </header>
                    {items.map((fixture, index) => {
                      const home = team(fixture, "home"),
                        away = team(fixture, "away"),
                        status = fixtureStatus(fixture);
                      const details = [
                        first(fixture.round)?.name,
                        first(fixture.stage)?.name,
                        first(fixture.venue)?.name,
                      ]
                        .filter(Boolean)
                        .join(" · ");
                      return (
                        <article
                          className="calendar-match"
                          key={fixture.id ?? `${leagueName}-${index}`}
                        >
                          <div className="calendar-match-time">
                            <Clock3 size={14} />
                            <b>{time(fixture)}</b>
                            <span className={`fixture-status ${status}`}>
                              {status === "live"
                                ? "EM DIRETO"
                                : status === "finished"
                                  ? "TERMINADO"
                                  : "AGENDADO"}
                            </span>
                          </div>
                          <div className="calendar-team">
                            {home?.image_path && (
                              <img
                                src={home.image_path}
                                alt=""
                                onError={(event) => {
                                  event.currentTarget.style.display = "none";
                                }}
                              />
                            )}
                            <b>
                              {home?.name || "Equipa da casa por confirmar"}
                            </b>
                            <span>{score(fixture, home) ?? "—"}</span>
                          </div>
                          <div className="calendar-team">
                            {away?.image_path && (
                              <img
                                src={away.image_path}
                                alt=""
                                onError={(event) => {
                                  event.currentTarget.style.display = "none";
                                }}
                              />
                            )}
                            <b>
                              {away?.name || "Equipa visitante por confirmar"}
                            </b>
                            <span>{score(fixture, away) ?? "—"}</span>
                          </div>
                          <div className="calendar-detail">
                            {details || "Detalhes da partida indisponíveis"}
                          </div>
                          <WhereToWatch fixture={fixture} />
                        </article>
                      );
                    })}
                  </section>
                );
              })}
            </div>
          )
        )}
      </div>
    </section>
  );
}
export default CalendarPage;
