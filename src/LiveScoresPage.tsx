import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  Activity,
  AlertTriangle,
  Clock3,
  RefreshCw,
  X,
  Zap,
} from "lucide-react";
import WhereToWatch from "./WhereToWatch";
import {
  fixtureHasLiverpool,
  getCurrentScore,
  getFixtureSides,
  getLatestGoalAndCards,
  getMatchMinute,
} from "./domain/sportmonks-live.js";
import "./live-scores.css";
const localTime = (value: string | undefined) => {
  if (!value) return "Hora indisponível";
  const text = /([zZ]|[+-]\d{2}:?\d{2})$/.test(value) ? value : `${value}Z`;
  const d = new Date(text);
  return Number.isNaN(d.getTime())
    ? "Hora indisponível"
    : d.toLocaleString(undefined, {
        weekday: "short",
        day: "numeric",
        month: "short",
        hour: "2-digit",
        minute: "2-digit",
      });
};
function fallbackLabel(team: any) {
  return (
    team?.short_code ||
    String(team?.name || "??")
      .split(/\s+/)
      .slice(0, 2)
      .map((x: string) => x[0] || "")
      .join("")
      .toUpperCase() ||
    "??"
  );
}
function Crest({ team }: { team: any }) {
  const [broken, setBroken] = useState(false);
  useEffect(() => setBroken(false), [team?.id, team?.image_path]);
  return (
    <span className="ls-crest">
      {team?.image_path && !broken ? (
        <img src={team.image_path} alt="" onError={() => setBroken(true)} />
      ) : (
        <span>{fallbackLabel(team)}</span>
      )}
    </span>
  );
}
function EventChip({
  event,
  kind,
  teams,
}: {
  event: any;
  kind: "goal" | "yellow" | "red";
  teams: any[];
}) {
  if (!event) return null;
  const player = event.player_name;
  const team = teams.find((x) => String(x.id) === String(event.participant_id));
  const minute = event.minute;
  const added = event.extra_minute;
  const time = minute == null ? "" : `${minute}${added ? `+${added}` : ""}′`;
  const label =
    kind === "goal" ? "Golo" : kind === "yellow" ? "Amarelo" : "Vermelho";
  return (
    <span
      className={`ls-event ${kind}`}
      title={[label, player, team?.name, time].filter(Boolean).join(" · ")}
    >
      <i />
      {label}
      {player ? ` · ${player}` : ""}
      {time ? ` · ${time}` : ""}
    </span>
  );
}
function MatchCard({
  fixture,
  fetchedAt,
  now,
}: {
  fixture: any;
  fetchedAt: string;
  now: number;
}) {
  const [showDetails, setShowDetails] = useState(false);
  const openButton = useRef<HTMLButtonElement>(null);
  const closeButton = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    if (!showDetails) return;
    closeButton.current?.focus();
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") closeDetails();
    };
    const closeOnBack = () => {
      setShowDetails(false);
      window.requestAnimationFrame(() => openButton.current?.focus());
    };
    document.addEventListener("keydown", closeOnEscape);
    window.addEventListener("popstate", closeOnBack);
    return () => {
      document.removeEventListener("keydown", closeOnEscape);
      window.removeEventListener("popstate", closeOnBack);
    };
  }, [showDetails]);
  function openDetails() {
    window.history.pushState(
      { arenaOverlay: "match-details" },
      "",
      window.location.href,
    );
    setShowDetails(true);
  }
  function closeDetails() {
    if (window.history.state?.arenaOverlay === "match-details") {
      window.history.back();
      return;
    }
    setShowDetails(false);
    window.requestAnimationFrame(() => openButton.current?.focus());
  }
  const sides = getFixtureSides(fixture.participants);
  const score = getCurrentScore(
    fixture.scores,
    sides.home && sides.away ? [sides.home, sides.away] : fixture.participants,
  );
  const events = getLatestGoalAndCards(fixture.events || []);
  const minute = getMatchMinute(fixture.periods || [], fetchedAt, now);
  const teams = [sides.home, sides.away].filter(Boolean);
  return (
    <article
      className={`ls-match ${fixtureHasLiverpool(fixture) ? "liverpool" : ""}`}
    >
      <div className="ls-match-head">
        <div className="ls-league">
          <span className="ls-live-dot" />
          {fixture.league?.name || "Liga indisponível"}
          {fixture.league?.country?.name && (
            <span className="ls-country">{fixture.league.country.name}</span>
          )}
        </div>
        {fixtureHasLiverpool(fixture) && (
          <span className="ls-pinned">PINNED</span>
        )}
      </div>
      <div className="ls-score-row">
        <div className="ls-team">
          <Crest team={sides.home} />
          <span>{sides.home?.name || "Equipa indisponível"}</span>
        </div>
        <div className="ls-score">
          <strong>{score.home ?? 0}</strong>
          <span>:</span>
          <strong>{score.away ?? 0}</strong>
          <small>{minute == null ? "—" : `${minute}′`}</small>
        </div>
        <div className="ls-team away">
          <span>{sides.away?.name || "Equipa indisponível"}</span>
          <Crest team={sides.away} />
        </div>
      </div>
      <div className="ls-event-row">
        {events.goal || events.yellow || events.red ? (
          <>
            <EventChip event={events.goal} kind="goal" teams={teams} />
            <EventChip event={events.yellow} kind="yellow" teams={teams} />
            <EventChip event={events.red} kind="red" teams={teams} />
          </>
        ) : (
          <span className="ls-no-events">Sem golos ou cartões registados</span>
        )}
      </div>
      <div className="ls-match-foot">
        <span>
          <Clock3 size={13} />
          {localTime(fixture.starting_at)}
        </span>
        <span className="ls-live-state">
          <i /> EM DIRETO
        </span>
        <button
          className="ls-open-details"
          ref={openButton}
          onClick={openDetails}
          aria-label={`Ver detalhes e opções para ${sides.home?.name || "equipa da casa"} contra ${sides.away?.name || "equipa visitante"}`}
        >
          Ver detalhes
        </button>
      </div>
      {showDetails && (
        <div className="ls-sheet-backdrop" onClick={closeDetails}>
          <section
            className="ls-match-sheet"
            role="dialog"
            aria-modal="true"
            aria-labelledby="ls-sheet-title"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="ls-sheet-handle" />
            <button
              className="ls-sheet-close"
              ref={closeButton}
              onClick={closeDetails}
              aria-label="Fechar detalhes"
            >
              <X size={20} />
            </button>
            <div className="ls-sheet-league">
              {fixture.league?.name || "Competição"}
            </div>
            <h2 id="ls-sheet-title" className="ls-sheet-teams">
              <span>
                <Crest team={sides.home} />
                <b>{sides.home?.name || "Equipa da casa"}</b>
              </span>
              <strong>
                {score.home ?? 0}
                <i>:</i>
                {score.away ?? 0}
              </strong>
              <span>
                <Crest team={sides.away} />
                <b>{sides.away?.name || "Equipa visitante"}</b>
              </span>
            </h2>
            <div className="ls-sheet-live">
              <i /> AO VIVO · {minute == null ? "—" : `${minute}′`}
            </div>
            <p className="ls-sheet-meta">
              {localTime(fixture.starting_at)}
              {fixture.venue?.name ? ` · ${fixture.venue.name}` : ""}
            </p>
            <WhereToWatch expanded fixture={fixture} />
          </section>
        </div>
      )}
    </article>
  );
}
const LIVE_CACHE_KEY = "arena-live-scores-cache-v1";
function readLiveCache(): {
  data: any[];
  fetched_at: string;
  cached_at: string;
} | null {
  try {
    const parsed = JSON.parse(localStorage.getItem(LIVE_CACHE_KEY) || "null");
    return Array.isArray(parsed?.data) ? parsed : null;
  } catch {
    return null;
  }
}
export default function LiveScoresPage() {
  const initialCache = readLiveCache();
  const [fixtures, setFixtures] = useState<any[]>(initialCache?.data || []);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [fetchedAt, setFetchedAt] = useState(initialCache?.fetched_at || "");
  const [now, setNow] = useState(Date.now());
  const [lastUpdated, setLastUpdated] = useState(initialCache?.cached_at || "");
  const [showingCached, setShowingCached] = useState(Boolean(initialCache));
  const refresh = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const response = await fetch("/api/sportmonks/live-scores", {
        headers: { Accept: "application/json" },
      });
      const body = await response.json();
      if (!response.ok)
        throw new Error(
          body?.error?.message ||
            "Não foi possível carregar os resultados live.",
        );
      const data = Array.isArray(body?.data) ? body.data : [];
      setFixtures(data);
      setShowingCached(false);
      const savedAt = new Date().toISOString();
      const snapshot = data.map((fixture: any) => ({
        id: fixture.id,
        starting_at: fixture.starting_at,
        participants: fixture.participants,
        scores: fixture.scores,
        events: fixture.events,
        periods: fixture.periods,
        league: fixture.league,
        venue: fixture.venue,
      }));
      try {
        localStorage.setItem(
          LIVE_CACHE_KEY,
          JSON.stringify({
            data: snapshot,
            fetched_at:
              typeof body?.fetched_at === "string" ? body.fetched_at : savedAt,
            cached_at: savedAt,
          }),
        );
      } catch {
        /* Storage can be unavailable or full; live data still works for this session. */
      }
      setFetchedAt(
        typeof body?.fetched_at === "string"
          ? body.fetched_at
          : new Date().toISOString(),
      );
      setLastUpdated(new Date().toISOString());
    } catch (e) {
      setError(
        e instanceof Error
          ? e.message
          : "Falha ao contactar o serviço de resultados.",
      );
      const cached = readLiveCache();
      if (cached) {
        setFixtures(cached.data);
        setFetchedAt(cached.fetched_at);
        setLastUpdated(cached.cached_at);
      }
      setShowingCached(true);
    } finally {
      setLoading(false);
    }
  }, []);
  useEffect(() => {
    refresh();
    const poll = window.setInterval(refresh, 60000);
    const tick = window.setInterval(() => setNow(Date.now()), 1000);
    const onOnline = () => void refresh();
    window.addEventListener("online", onOnline);
    return () => {
      window.clearInterval(poll);
      window.clearInterval(tick);
      window.removeEventListener("online", onOnline);
    };
  }, [refresh]);
  const ordered = useMemo(
    () =>
      [...fixtures].sort(
        (a, b) =>
          Number(fixtureHasLiverpool(b)) - Number(fixtureHasLiverpool(a)),
      ),
    [fixtures],
  );
  return (
    <section className="live-scores-page">
      <header className="ls-header">
        <div>
          <div className="ls-kicker">
            <span /> ARENA LIVE · SPORTMONKS
          </div>
          <h1>Resultados em direto</h1>
          <p>Jogos em curso nas ligas acompanhadas.</p>
        </div>
        <button className="ls-refresh" onClick={refresh} disabled={loading}>
          <RefreshCw size={15} className={loading ? "spinning" : ""} />
          {loading ? "A atualizar" : "Atualizar"}
        </button>
      </header>
      <div className="ls-meta">
        <span>
          <Zap size={14} /> Atualização automática a cada 60 segundos
        </span>
        {lastUpdated && (
          <span>
            <Clock3 size={13} /> Atualizado{" "}
            {new Date(lastUpdated).toLocaleTimeString(undefined, {
              hour: "2-digit",
              minute: "2-digit",
              second: "2-digit",
            })}
          </span>
        )}
      </div>
      {showingCached && fixtures.length > 0 && (
        <div className="ls-cache-note" role="status">
          A mostrar os últimos resultados guardados
          {lastUpdated ? ` · ${new Date(lastUpdated).toLocaleString()}` : ""}.
          Podem estar desatualizados.
        </div>
      )}
      {error && (
        <div className="ls-state error">
          <AlertTriangle size={18} />
          <div>
            <b>Não foi possível obter resultados</b>
            <span>{error}</span>
          </div>
          <button onClick={refresh}>Tentar novamente</button>
        </div>
      )}
      {loading && !fixtures.length && !error && (
        <div className="ls-state">
          <RefreshCw size={18} className="spinning" />
          <span>A carregar jogos em direto…</span>
        </div>
      )}
      {!loading && !error && fixtures.length === 0 && (
        <div className="ls-state empty">
          <Activity size={22} />
          <b>Não há jogos em direto</b>
          <span>
            Não foram encontrados jogos para as ligas cobertas pela tua
            subscrição.
          </span>
        </div>
      )}
      {ordered.length > 0 && (
        <div className="ls-grid">
          {ordered.map((fixture: any) => (
            <MatchCard
              key={fixture.id}
              fixture={fixture}
              fetchedAt={fetchedAt}
              now={now}
            />
          ))}
        </div>
      )}
      <footer className="ls-footer">
        Data by{" "}
        <a href="https://www.sportmonks.com" target="_blank" rel="noreferrer">
          Sportmonks
        </a>
      </footer>
    </section>
  );
}
