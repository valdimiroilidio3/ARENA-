import { useEffect, useMemo, useState } from "react";
import {
  Activity,
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  CalendarDays,
  Clock3,
  Globe2,
  MapPin,
  RefreshCw,
  Search,
  ShieldCheck,
  Trophy,
  Users,
  Zap,
} from "lucide-react";
import "./sports.css";
import WhereToWatch from "./WhereToWatch";
type ApiResponse = {
  data: any[];
  provider: string;
  fetched_at: string;
  cache?: { hit: boolean; stale?: boolean; age_seconds?: number };
  error?: { message: string; code: string };
};
type League = {
  id: number;
  name: string;
  country: string;
  logo: string;
  type: string;
  season: number;
  coverage: any;
};
const EXTERNAL_DATA_CACHE = "arena-external-data-v1:";
async function request(path: string): Promise<ApiResponse> {
  const key = EXTERNAL_DATA_CACHE + path;
  try {
    const r = await fetch(path, { headers: { Accept: "application/json" } });
    const body = await r.json();
    if (!r.ok)
      throw new Error(
        body.error?.message || "Não foi possível consultar o fornecedor.",
      );
    try {
      localStorage.setItem(
        key,
        JSON.stringify({ body, cached_at: new Date().toISOString() }),
      );
    } catch {
      /* Cache is optional; a full browser store must not fail the request. */
    }
    return body;
  } catch (error) {
    try {
      const cached = JSON.parse(localStorage.getItem(key) || "null");
      if (cached?.body)
        return {
          ...cached.body,
          cache: {
            ...cached.body.cache,
            hit: true,
            stale: true,
            age_seconds: Math.max(
              0,
              Math.floor((Date.now() - Date.parse(cached.cached_at)) / 1000),
            ),
          },
        };
    } catch {
      /* Ignore malformed or unavailable local cache. */
    }
    throw error;
  }
}
const LIVE_CODES = new Set(["1H", "HT", "2H", "ET", "BT", "P", "LIVE", "INT"]);
export default function SportsDataPanel() {
  const [status, setStatus] = useState<any>(null);
  const [query, setQuery] = useState("");
  const [countryFilter, setCountryFilter] = useState("");
  const [leagues, setLeagues] = useState<League[]>([]);
  const [league, setLeague] = useState<League | null>(null);
  const [tab, setTab] = useState("table");
  const [leagueData, setLeagueData] = useState<any[]>([]);
  const [teams, setTeams] = useState<any[]>([]);
  const [teamQuery, setTeamQuery] = useState("");
  const [team, setTeam] = useState<any>(null);
  const [squad, setSquad] = useState<any[]>([]);
  const [fixtureRows, setFixtureRows] = useState<any[]>([]);
  const [fixture, setFixture] = useState<any>(null);
  const [fixtureTab, setFixtureTab] = useState("h2h");
  const [matchData, setMatchData] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [fetchedAt, setFetchedAt] = useState("");
  const [stale, setStale] = useState(false);
  const [hasSearched, setHasSearched] = useState(false);
  useEffect(() => {
    request("/api/sports/provider/status")
      .then((x) => setStatus(x.data))
      .catch(() =>
        setStatus({
          health: "unavailable",
          note: "O serviço de dados desportivos não está acessível.",
        }),
      );
  }, []);
  const selectedSeason = league?.season;
  function recordProvenance(payload: ApiResponse) {
    setFetchedAt(payload.fetched_at || "");
    setStale(Boolean(payload.cache?.stale));
  }
  async function searchLeagues(e?: React.FormEvent) {
    e?.preventDefault();
    if (!status?.enabled) {
      setError("Integração API-SPORTS não configurada no servidor.");
      return;
    }
    if (!query.trim() && !countryFilter.trim()) {
      setError(
        "Pesquisa por nome ou indica um país para consultar competições.",
      );
      return;
    }
    setLoading(true);
    setError("");
    setHasSearched(true);
    setLeague(null);
    try {
      const params = new URLSearchParams();
      if (query.trim()) params.set("search", query.trim());
      if (countryFilter.trim()) params.set("country", countryFilter.trim());
      const payload = await request(`/api/sports/competitions?${params}`);
      const results = (payload.data || []).flatMap((item: any) => {
        const l = item.league || {},
          c = item.country || {};
        const seasons = item.seasons || [];
        const s = seasons.find((x: any) => x.current) || seasons.at(-1);
        return s
          ? [
              {
                id: l.id,
                name: l.name,
                country: c.name,
                logo: l.logo,
                type: l.type,
                season: s.year,
                coverage: s.coverage,
              },
            ]
          : [];
      });
      setLeagues(results);
      recordProvenance(payload);
      if (!results.length)
        setError("A fonte não devolveu competições com os filtros indicados.");
    } catch (e) {
      setLeagues([]);
      setError(
        e instanceof Error ? e.message : "Erro ao consultar API-SPORTS.",
      );
    } finally {
      setLoading(false);
    }
  }
  async function selectLeague(item: League) {
    setLeague(item);
    setTab("table");
    setLeagueData([]);
    setFixtureRows([]);
    setTeams([]);
    setTeam(null);
    setError("");
    setHasSearched(true);
    await loadLeagueTab(item, "table");
  }
  async function loadLeagueTab(item: League, which: string) {
    if (!item) return;
    setLoading(true);
    setError("");
    setTab(which);
    try {
      const path =
        which === "table"
          ? `/api/sports/standings?league=${item.id}&season=${item.season}`
          : which === "scorers"
            ? `/api/sports/top-scorers?league=${item.id}&season=${item.season}`
            : `/api/sports/fixtures?league=${item.id}&season=${item.season}&timezone=Europe%2FLisbon`;
      const payload = await request(path);
      if (which === "fixtures") setFixtureRows(payload.data || []);
      else setLeagueData(payload.data || []);
      recordProvenance(payload);
      if (!(payload.data || []).length)
        setError(
          "Dados indisponíveis para esta competição e época segundo a fonte.",
        );
    } catch (e) {
      setError(e instanceof Error ? e.message : "Erro ao carregar os dados.");
    } finally {
      setLoading(false);
    }
  }
  async function loadTeams() {
    if (!league) return;
    setLoading(true);
    setError("");
    setTeam(null);
    try {
      const p = await request(
        `/api/sports/teams/by-league?league=${league.id}&season=${league.season}`,
      );
      setTeams(p.data || []);
      recordProvenance(p);
      if (!p.data?.length)
        setError("A fonte não disponibilizou equipas para esta época.");
    } catch (e) {
      setError(
        e instanceof Error ? e.message : "Não foi possível carregar equipas.",
      );
    } finally {
      setLoading(false);
    }
  }
  async function openTeam(item: any) {
    const t = item.team || item;
    setTeam(t);
    setSquad([]);
    setLoading(true);
    setError("");
    try {
      const p = await request(`/api/sports/team-squad?team=${t.id}`);
      const entry =
        p.data?.find((x: any) => x.team?.id === t.id) || p.data?.[0];
      setSquad(entry?.players || []);
      recordProvenance(p);
      if (!entry?.players?.length)
        setError("A fonte não disponibilizou um plantel para esta equipa.");
    } catch (e) {
      setError(e instanceof Error ? e.message : "Plantel indisponível.");
    } finally {
      setLoading(false);
    }
  }
  async function openFixture(item: any) {
    const f = item.fixture || {},
      home = item.teams?.home || {},
      away = item.teams?.away || {};
    setFixture({
      id: f.id,
      date: f.date,
      venue: f.venue,
      league: item.league,
      teams: item.teams,
      goals: item.goals,
      status: f.status,
    });
    setFixtureTab("h2h");
    setMatchData([]);
    setError("");
    await loadFixtureDetails(f.id, home.id, away.id, "h2h");
  }
  async function loadFixtureDetails(
    id: number,
    home: number,
    away: number,
    which: string,
  ) {
    setFixtureTab(which);
    setLoading(true);
    setError("");
    try {
      const path =
        which === "h2h"
          ? `/api/sports/head-to-head?h2h=${home}-${away}&last=10`
          : which === "events"
            ? `/api/sports/events?fixture=${id}`
            : which === "stats"
              ? `/api/sports/statistics?fixture=${id}`
              : `/api/sports/fixture-details?id=${id}`;
      const p = await request(path);
      setMatchData(p.data || []);
      recordProvenance(p);
      if (!p.data?.length)
        setError(
          "Dados indisponíveis para este jogo segundo a cobertura da fonte.",
        );
    } catch (e) {
      setError(e instanceof Error ? e.message : "Detalhes indisponíveis.");
    } finally {
      setLoading(false);
    }
  }
  async function refresh() {
    if (league) await loadLeagueTab(league, tab === "teams" ? "fixtures" : tab);
    else if (status?.enabled) await searchLeagues();
  }
  const standings = leagueData?.[0]?.league?.standings?.[0] || [];
  const scorers = leagueData;
  const selectedLeagueLabel = league
    ? `${league.country} · ${league.name} · ${league.season}`
    : "";
  function goBack() {
    if (fixture) {
      setFixture(null);
      setMatchData([]);
    } else if (team) {
      setTeam(null);
      setSquad([]);
    } else if (league) {
      setLeague(null);
      setLeagueData([]);
      setFixtureRows([]);
    } else setHasSearched(false);
    setError("");
  }
  return (
    <section className="sports-page">
      <div className="eyebrow">
        <span className="live-dot" /> ARENA LIVE · DADOS DE FUTEBOL
      </div>
      <header className="sports-head">
        <div>
          <h1>Arena Live</h1>
          <p>
            Classificações, marcadores, equipas e jogos fornecidos por
            API-SPORTS.
          </p>
        </div>
        <span
          className={`provider-state ${status?.health === "ready" ? "ready" : ""}`}
        >
          <i />
          {status?.health === "ready"
            ? "Fornecedor ligado"
            : "Fornecedor não configurado"}
        </span>
      </header>
      <div className="provider-card">
        <div className="provider-logo">
          <Globe2 size={20} />
        </div>
        <div className="provider-copy">
          <b>API-SPORTS · API-Football</b>
          <span>{status?.note || "A verificar ligação…"}</span>
          <small>Chave guardada no servidor · Não exposta ao browser</small>
          {status?.quota && (
            <small>
              Créditos: {status.quota.remaining} restantes de{" "}
              {status.quota.limit} · {status.quota.used} utilizados
            </small>
          )}
        </div>
        <button
          className="provider-refresh"
          aria-label="Atualizar estado"
          onClick={() =>
            request("/api/sports/provider/status")
              .then((x) => setStatus(x.data))
              .catch(() => setStatus({ health: "unavailable" }))
          }
        >
          <RefreshCw size={15} />
        </button>
      </div>
      {!status?.configured && (
        <div className="sports-notice">
          <AlertTriangle size={17} />
          <div>
            <b>Integração externa não configurada</b>
            <p>
              Define <code>API_SPORTS_KEY</code> no ambiente do servidor e ativa{" "}
              <code>SPORTS_DATA_SYNC_ENABLED=true</code>. A chave não é enviada
              para o browser. Não mostramos tabelas, jogos ou estatísticas
              fictícias.
            </p>
          </div>
        </div>
      )}
      {!league && !team && !fixture && (
        <section className="sports-section">
          <div className="sports-section-heading">
            <div>
              <span className="eyebrow">COMPETIÇÕES DISPONÍVEIS NA FONTE</span>
              <h2>Escolhe uma liga</h2>
            </div>
            <span className="source-chip">
              <ShieldCheck size={13} /> Origem API-SPORTS
            </span>
          </div>
          <form
            className="sports-search league-search"
            onSubmit={searchLeagues}
          >
            <Search size={16} />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Pesquisar liga: Premier League, Primeira Liga…"
            />
            <input
              className="country-input"
              value={countryFilter}
              onChange={(e) => setCountryFilter(e.target.value)}
              placeholder="País"
            />
            <button disabled={!status?.enabled || loading}>
              {loading ? "A pesquisar…" : "Pesquisar ligas"}
            </button>
          </form>
          {error && !league && !team && !fixture && (
            <div className="sports-error">
              <AlertTriangle size={14} />
              {error}
            </div>
          )}
          {loading && !league && (
            <div className="sports-empty">
              <RefreshCw size={19} />
              <span>A consultar ligas na API-SPORTS…</span>
            </div>
          )}
          {hasSearched && leagues.length > 0 && (
            <div className="league-picker">
              {leagues.map((l) => (
                <button
                  key={`${l.id}-${l.season}`}
                  onClick={() => selectLeague(l)}
                >
                  <img
                    src={l.logo || ""}
                    alt=""
                    onError={(e) => {
                      e.currentTarget.style.visibility = "hidden";
                    }}
                  />
                  <span>
                    <b>{l.name}</b>
                    <small>
                      {l.country} · {l.season} · {l.type}
                    </small>
                  </span>
                  <ArrowRight size={15} />
                </button>
              ))}
            </div>
          )}
          {!status?.enabled && (
            <div className="sports-empty data-empty">
              <ShieldCheck size={20} />
              <b>Ligas indisponíveis</b>
              <span>
                Ativa a ligação à API-SPORTS para pesquisar competições e
                consultar os dados cobertos pelo teu plano.
              </span>
            </div>
          )}
        </section>
      )}
      {league && !fixture && !team && (
        <>
          <div className="selected-league-bar">
            <button onClick={goBack}>
              <ArrowLeft size={15} /> Ligas
            </button>
            <img
              src={league.logo || ""}
              alt=""
              onError={(e) => {
                e.currentTarget.style.visibility = "hidden";
              }}
            />
            <div>
              <b>{selectedLeagueLabel}</b>
              <small>
                Dados da fonte · cobertura depende da competição e época
              </small>
            </div>
            <button
              className="provider-refresh"
              aria-label="Atualizar dados"
              onClick={refresh}
            >
              <RefreshCw size={14} />
            </button>
          </div>
          <div className="sports-section league-data-section">
            <div className="sports-tabs">
              {[
                ["table", "Classificação"],
                ["scorers", "Melhores marcadores"],
                ["fixtures", "Jogos"],
                ["teams", "Equipas"],
              ].map(([k, label]) => (
                <button
                  key={k}
                  className={tab === k ? "active" : ""}
                  onClick={() =>
                    k === "teams"
                      ? (setTab("teams"), loadTeams())
                      : loadLeagueTab(league, k)
                  }
                >
                  {label}
                </button>
              ))}
            </div>
            {error && (
              <div className="sports-error">
                <AlertTriangle size={14} />
                {error}
              </div>
            )}
            {loading && (
              <div className="sports-empty">
                <RefreshCw size={18} />
                <span>A atualizar dados da fonte…</span>
              </div>
            )}
            {tab === "table" && !loading && standings.length > 0 && (
              <div className="sports-table-wrap">
                <table className="league-standings">
                  <thead>
                    <tr>
                      <th>#</th>
                      <th>Equipa</th>
                      <th>J</th>
                      <th>V</th>
                      <th>E</th>
                      <th>D</th>
                      <th>GM-GS</th>
                      <th>SG</th>
                      <th>PTS</th>
                    </tr>
                  </thead>
                  <tbody>
                    {standings.map((row: any, i: number) => (
                      <tr key={row.team.id}>
                        <td>
                          <span className={`rank ${i < 4 ? "qualify" : ""}`}>
                            {row.rank}
                          </span>
                        </td>
                        <td>
                          <div className="standing-team">
                            <img
                              src={row.team.logo || ""}
                              alt=""
                              onError={(e) => {
                                e.currentTarget.style.visibility = "hidden";
                              }}
                            />
                            <b>{row.team.name}</b>
                          </div>
                        </td>
                        <td>{row.all?.played ?? "—"}</td>
                        <td>{row.all?.win ?? "—"}</td>
                        <td>{row.all?.draw ?? "—"}</td>
                        <td>{row.all?.lose ?? "—"}</td>
                        <td>
                          {row.all?.goals?.for ?? "—"}–
                          {row.all?.goals?.against ?? "—"}
                        </td>
                        <td>{row.goalsDiff ?? "—"}</td>
                        <td>
                          <b>{row.points ?? "—"}</b>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
            {tab === "scorers" && !loading && leagueData.length > 0 && (
              <div className="scorers-list">
                {scorers.map((entry: any, i: number) => {
                  const p = entry.player || {},
                    stat = entry.statistics?.[0] || {};
                  return (
                    <article key={p.id || i}>
                      <span className="scorer-rank">{i + 1}</span>
                      <img
                        className="player-photo"
                        src={p.photo || ""}
                        alt=""
                        onError={(e) => {
                          e.currentTarget.style.visibility = "hidden";
                        }}
                      />
                      <div className="scorer-info">
                        <b>{p.name || "Nome indisponível"}</b>
                        <small>
                          {stat.team?.name || "Equipa não indicada"} ·{" "}
                          {stat.league?.name || league.name}
                        </small>
                      </div>
                      <span className="scorer-stat">
                        <b>{stat.games?.appearences ?? "—"}</b>
                        <small>JOGOS</small>
                      </span>
                      <span className="scorer-stat goals">
                        <b>{stat.goals?.total ?? "—"}</b>
                        <small>GOLOS</small>
                      </span>
                      <span className="scorer-stat">
                        <b>{stat.goals?.assists ?? "—"}</b>
                        <small>ASSIST.</small>
                      </span>
                    </article>
                  );
                })}
              </div>
            )}
            {tab === "fixtures" && !loading && fixtureRows.length > 0 && (
              <div className="fixture-list">
                {fixtureRows.map((m: any) => {
                  const f = m.fixture || {},
                    h = m.teams?.home || {},
                    a = m.teams?.away || {},
                    live = LIVE_CODES.has(f.status?.short);
                  return (
                    <button
                      className="fixture-card"
                      key={f.id}
                      onClick={() => openFixture(m)}
                    >
                      <div className="fixture-meta">
                        <span>{m.league?.round || league.name}</span>
                        <span className={live ? "live-tag" : ""}>
                          {live && <i />}
                          {m.fixture?.status?.long || "Estado não indicado"}
                        </span>
                      </div>
                      <div className="fixture-teams">
                        <div>
                          <img
                            src={h.logo || ""}
                            alt=""
                            onError={(e) => {
                              e.currentTarget.style.visibility = "hidden";
                            }}
                          />
                          <b>{h.name || "—"}</b>
                        </div>
                        <strong>
                          {m.goals?.home ?? "—"} : {m.goals?.away ?? "—"}
                        </strong>
                        <div>
                          <img
                            src={a.logo || ""}
                            alt=""
                            onError={(e) => {
                              e.currentTarget.style.visibility = "hidden";
                            }}
                          />
                          <b>{a.name || "—"}</b>
                        </div>
                      </div>
                      <div className="fixture-footer">
                        <span>
                          <CalendarDays size={12} />
                          {f.date
                            ? new Date(f.date).toLocaleString("pt-PT", {
                                dateStyle: "medium",
                                timeStyle: "short",
                                timeZone: "Europe/Lisbon",
                              })
                            : "Data indisponível"}
                        </span>
                        <span>
                          <MapPin size={12} />
                          {f.venue?.name || "Recinto não indicado"}
                        </span>
                        <ArrowRight size={14} />
                      </div>
                    </button>
                  );
                })}
              </div>
            )}
            {tab === "teams" && !loading && (
              <>
                <form
                  className="sports-search team-search"
                  onSubmit={(e) => {
                    e.preventDefault();
                    loadTeams();
                  }}
                >
                  <Users size={15} />
                  <input
                    value={teamQuery}
                    onChange={(e) => setTeamQuery(e.target.value)}
                    placeholder="Filtrar equipas desta liga"
                  />
                  <button>Atualizar</button>
                </form>
                {teams.filter((t: any) =>
                  (t.team?.name || "")
                    .toLowerCase()
                    .includes(teamQuery.toLowerCase()),
                ).length > 0 ? (
                  <div className="team-picker">
                    {teams
                      .filter((t: any) =>
                        (t.team?.name || "")
                          .toLowerCase()
                          .includes(teamQuery.toLowerCase()),
                      )
                      .map((t: any) => (
                        <button key={t.team.id} onClick={() => openTeam(t)}>
                          <img
                            src={t.team.logo || ""}
                            alt=""
                            onError={(e) => {
                              e.currentTarget.style.visibility = "hidden";
                            }}
                          />
                          <b>{t.team.name}</b>
                          <span>{t.venue?.name || "Recinto indisponível"}</span>
                          <ArrowRight size={14} />
                        </button>
                      ))}
                  </div>
                ) : (
                  !error && (
                    <div className="sports-empty">
                      Equipas indisponíveis para esta época.
                    </div>
                  )
                )}
              </>
            )}
            {tab === "table" && !loading && !standings.length && !error && (
              <div className="sports-empty">Classificação indisponível.</div>
            )}
            {tab === "scorers" && !loading && !leagueData.length && !error && (
              <div className="sports-empty">
                Dados de marcadores indisponíveis.
              </div>
            )}
            {tab === "fixtures" &&
              !loading &&
              !fixtureRows.length &&
              !error && (
                <div className="sports-empty">Jogos indisponíveis.</div>
              )}
          </div>
        </>
      )}
      {team && !fixture && (
        <section className="sports-section">
          <div className="detail-back">
            <button
              onClick={() => {
                setTeam(null);
                setSquad([]);
              }}
            >
              <ArrowLeft size={14} /> {league?.name || "Voltar"}
            </button>
          </div>
          <div className="team-detail-head">
            <img
              src={team.logo || ""}
              alt=""
              onError={(e) => {
                e.currentTarget.style.visibility = "hidden";
              }}
            />
            <div>
              <span className="eyebrow">EQUIPA · FONTE API-SPORTS</span>
              <h2>{team.name}</h2>
              <p>
                {league?.country} · {league?.season}
              </p>
            </div>
          </div>
          <h3 className="subhead">Plantel disponível</h3>
          {loading ? (
            <div className="sports-empty">A consultar plantel…</div>
          ) : squad.length ? (
            <div className="squad-grid">
              {squad.map((p: any) => (
                <article key={p.id}>
                  <img
                    src={p.photo || ""}
                    alt=""
                    onError={(e) => {
                      e.currentTarget.style.visibility = "hidden";
                    }}
                  />
                  <div>
                    <b>{p.name}</b>
                    <span>
                      {p.position || "Posição não indicada"}
                      {p.number ? ` · #${p.number}` : ""}
                    </span>
                  </div>
                </article>
              ))}
            </div>
          ) : (
            <div className="sports-empty">
              Plantel indisponível nesta fonte/competição.
            </div>
          )}
        </section>
      )}
      {fixture && (
        <section className="sports-section fixture-detail">
          <div className="detail-back">
            <button
              onClick={() => {
                setFixture(null);
                setMatchData([]);
              }}
            >
              <ArrowLeft size={14} /> Jogos
            </button>
            <span className="source-chip">
              <Clock3 size={12} />{" "}
              {fetchedAt
                ? new Date(fetchedAt).toLocaleString("pt-PT")
                : "Atualização não indicada"}
            </span>
          </div>
          <div className="fixture-hero">
            <span>
              {fixture.league?.name || league?.name} ·{" "}
              {fixture.league?.round || "Jogo"}
            </span>
            <div>
              <div>
                <img
                  src={fixture.teams?.home?.logo || ""}
                  alt=""
                  onError={(e) => {
                    e.currentTarget.style.visibility = "hidden";
                  }}
                />
                <b>{fixture.teams?.home?.name}</b>
              </div>
              <strong>
                {fixture.goals?.home ?? "—"} : {fixture.goals?.away ?? "—"}
              </strong>
              <div>
                <img
                  src={fixture.teams?.away?.logo || ""}
                  alt=""
                  onError={(e) => {
                    e.currentTarget.style.visibility = "hidden";
                  }}
                />
                <b>{fixture.teams?.away?.name}</b>
              </div>
            </div>
            <small>
              {fixture.status?.long || "Estado não indicado"} ·{" "}
              {fixture.date
                ? new Date(fixture.date).toLocaleString("pt-PT", {
                    dateStyle: "full",
                    timeStyle: "short",
                    timeZone: "Europe/Lisbon",
                  })
                : "Data indisponível"}{" "}
              · {fixture.venue?.name || "Recinto não indicado"}
            </small>
          </div>
          <WhereToWatch fixture={fixture} />
          <div className="sports-tabs">
            {[
              ["h2h", "Confrontos"],
              ["stats", "Estatísticas"],
              ["events", "Eventos"],
            ].map(([k, label]) => (
              <button
                key={k}
                className={fixtureTab === k ? "active" : ""}
                onClick={() =>
                  loadFixtureDetails(
                    fixture.id,
                    fixture.teams.home.id,
                    fixture.teams.away.id,
                    k,
                  )
                }
              >
                {label}
              </button>
            ))}
          </div>
          {error && (
            <div className="sports-error">
              <AlertTriangle size={14} />
              {error}
            </div>
          )}
          {loading ? (
            <div className="sports-empty">A consultar fonte…</div>
          ) : fixtureTab === "h2h" ? (
            <div className="h2h-list">
              {matchData.map((m: any, i: number) => (
                <div key={m.fixture?.id || i}>
                  <span>
                    {m.fixture?.date
                      ? new Date(m.fixture.date).toLocaleDateString("pt-PT")
                      : "Data indisponível"}
                  </span>
                  <b>
                    {m.teams?.home?.name} {m.goals?.home ?? "—"} :{" "}
                    {m.goals?.away ?? "—"} {m.teams?.away?.name}
                  </b>
                  <small>
                    {m.fixture?.status?.long || "Estado não indicado"}
                  </small>
                </div>
              ))}
            </div>
          ) : fixtureTab === "stats" ? (
            <div className="match-stats">
              {matchData
                .flatMap((entry: any) => entry.statistics || [])
                .map((s: any, i: number) => (
                  <div key={`${s.team?.id}-${i}`}>
                    <b>{s.team?.name}</b>
                    {(s.statistics || []).map((x: any) => (
                      <span key={x.type}>
                        {x.type}
                        <strong>{x.value ?? "—"}</strong>
                      </span>
                    ))}
                  </div>
                ))}
            </div>
          ) : (
            <div className="match-events">
              {matchData.map((ev: any, i: number) => (
                <div key={`${ev.time?.elapsed}-${i}`}>
                  <b>{ev.time?.elapsed ?? "—"}′</b>
                  <span>{ev.team?.name || "Equipa não indicada"}</span>
                  <strong>
                    {ev.type || "Evento"} ·{" "}
                    {ev.detail || "Detalhe indisponível"}
                  </strong>
                  <small>
                    {ev.player?.name || "Participante não indicado"}
                  </small>
                </div>
              ))}
            </div>
          )}
        </section>
      )}
      {fetchedAt && (
        <div className="data-provenance">
          <Clock3 size={13} />
          {stale
            ? "Fonte temporariamente indisponível; última resposta em cache. "
            : "Última resposta consultada: "}
          {new Date(fetchedAt).toLocaleString("pt-PT")} · Dados API-SPORTS. O
          estado LIVE só é mostrado quando a fonte o indica.
        </div>
      )}
      <div className="sports-footer">
        <Trophy size={14} /> API-SPORTS · dados de origem externa · cobertura
        varia por plano, liga e época. ARENA não certifica resultados oficiais.
      </div>
    </section>
  );
}
