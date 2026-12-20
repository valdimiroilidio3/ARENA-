import { useEffect, useState } from "react";
import CompetitionModule from "./CompetitionModule";
import SportsDataPanel from "./SportsDataPanel";
import LiveScoresPage from "./LiveScoresPage";
import CalendarPage from "./CalendarPage";
import SettingsPage from "./SettingsPage";
import NetworkStatus from "./NetworkStatus";
import "./home-matches.css";
import {
  Activity,
  ArrowDownRight,
  ArrowRight,
  ArrowUpRight,
  Bell,
  CalendarDays,
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  CircleHelp,
  ClipboardList,
  Clock3,
  Command,
  Compass,
  Filter,
  Flag,
  LayoutDashboard,
  LifeBuoy,
  Menu,
  MoreHorizontal,
  Plus,
  Search,
  Settings2,
  ShieldCheck,
  Star,
  SlidersHorizontal,
  Sparkles,
  Swords,
  Trophy,
  Users,
  X,
  Zap,
} from "lucide-react";

const matches = [
  {
    league: "LIGA ARENA · JORNADA 08",
    home: "Académica",
    away: "União de Coimbra",
    time: "Hoje, 18:30",
    state: "EM BREVE",
    a: "AC",
    b: "UC",
    color: "#b9ff00",
  },
  {
    league: "TAÇA UNIVERSITÁRIA · MEIA-FINAL",
    home: "AAC Futsal",
    away: "ISEC United",
    time: "Hoje, 20:00",
    state: "EM BREVE",
    a: "AA",
    b: "IS",
    color: "#b9ff00",
  },
  {
    league: "LIGA ARENA · JORNADA 08",
    home: "Lousã FC",
    away: "Ribeira United",
    time: "Amanhã, 19:15",
    state: "AMANHÃ",
    a: "LF",
    b: "RU",
    color: "#87918a",
  },
];
const initialCompetitions = [
  {
    name: "Liga Arena Coimbra",
    sport: "FUTEBOL · 7×7",
    teams: 12,
    date: "12 Mai — 28 Jun, 2026",
    status: "A decorrer",
    tone: "live",
    icon: "⚽",
  },
  {
    name: "Taça Universitária",
    sport: "FUTSAL",
    teams: 8,
    date: "18 Mai — 14 Jun, 2026",
    status: "Inscrições abertas",
    tone: "open",
    icon: "◉",
  },
  {
    name: "Circuito de Padel — Etapa 02",
    sport: "PADEL",
    teams: 16,
    date: "06 — 08 Jun, 2026",
    status: "Rascunho",
    tone: "draft",
    icon: "⌁",
  },
];
const nav = [
  {
    label: "WORKSPACE",
    items: [
      { name: "Visão geral", icon: LayoutDashboard },
      { name: "ARENA Live", icon: Activity },
      { name: "Resultados live", icon: Zap },
      { name: "Competições", icon: Trophy },
      { name: "Calendário", icon: CalendarDays },
      { name: "Equipas", icon: Users },
      { name: "Atletas", icon: Activity },
    ],
  },
  {
    label: "GESTÃO",
    items: [
      { name: "Resultados", icon: ClipboardList },
      { name: "Estatísticas", icon: Activity },
      { name: "Comunidade", icon: Compass },
      { name: "Patrocínios", icon: Sparkles },
    ],
  },
];
function App() {
  const [path, setPath] = useState(window.location.pathname);
  const go = (next: string) => {
    window.history.pushState({ arena: true }, "", next);
    const pathname = next.split("?")[0];
    setPath(pathname);
    if (pathname.startsWith("/app/competitions")) setActive("Competições");
    else if (pathname === "/app/live-scores") setActive("Resultados live");
    else if (pathname === "/app/calendar") setActive("Calendário");
    else if (pathname === "/app/live") setActive("ARENA Live");
  };
  useEffect(() => {
    const pop = () => {
      const pathname = window.location.pathname;
      setPath(pathname);
      if (pathname.startsWith("/app/competitions")) setActive("Competições");
      else if (pathname === "/app/live-scores") setActive("Resultados live");
      else if (pathname === "/app/calendar") setActive("Calendário");
      else if (pathname === "/app/live") setActive("ARENA Live");
      else if (pathname === "/app") setActive("Visão geral");
    };
    window.addEventListener("popstate", pop);
    return () => window.removeEventListener("popstate", pop);
  }, []);
  const [active, setActive] = useState("Visão geral");
  const [mobileOpen, setMobileOpen] = useState(false);
  const [createOpen, setCreateOpen] = useState(false);
  const [created, setCreated] = useState(false);
  const [query, setQuery] = useState("");
  const [toast, setToast] = useState("");
  const [tab, setTab] = useState("Todas");
  const [matchFilter, setMatchFilter] = useState("Todos");
  const [favoriteMatches, setFavoriteMatches] = useState<string[]>([]);
  const [notif, setNotif] = useState(false);
  const notify = (msg: string) => {
    setToast(msg);
    window.setTimeout(() => setToast(""), 3000);
  };
  useEffect(() => {
    const androidBack = (event: Event) => {
      if (mobileOpen || createOpen || notif) {
        event.preventDefault();
        if (mobileOpen) setMobileOpen(false);
        else if (createOpen) setCreateOpen(false);
        else setNotif(false);
        return;
      }
      if (window.history.length > 1) {
        event.preventDefault();
        window.history.back();
      }
    };
    document.addEventListener("backbutton", androidBack);
    return () => document.removeEventListener("backbutton", androidBack);
  }, [mobileOpen, createOpen, notif]);
  const visibleMatches = matches.filter((match) => {
    if (matchFilter === "Em direto") return match.state === "EM DIRETO";
    if (matchFilter === "Hoje") return match.time.startsWith("Hoje");
    if (matchFilter === "Favoritos")
      return favoriteMatches.includes(match.home);
    return true;
  });
  const competitions = initialCompetitions.filter(
    (c) =>
      (tab === "Todas" || c.status === tab) &&
      (c.name.toLowerCase().includes(query.toLowerCase()) ||
        c.sport.toLowerCase().includes(query.toLowerCase())),
  );
  const title = active === "Visão geral" ? "Bom dia, Alex." : active;
  return (
    <div className="app-shell">
      <aside className={`sidebar ${mobileOpen ? "mobile-open" : ""}`}>
        <div className="brand">
          <div className="brand-mark">
            <span />
            <span />
            <span />
          </div>
          <span className="brand-name">
            ARENA<span className="reg">®</span>
          </span>
          <button
            className="icon-button close-mobile"
            onClick={() => setMobileOpen(false)}
          >
            <X size={17} />
          </button>
        </div>
        <button className="org-switch">
          <span className="org-logo">A</span>
          <span className="org-copy">
            <b>ARENA Coimbra</b>
            <small>Organização</small>
          </span>
          <ChevronDown size={15} />
        </button>
        <div className="side-scroll">
          {nav.map((group) => (
            <div className="nav-group" key={group.label}>
              <div className="nav-label">{group.label}</div>
              {group.items.map((item) => (
                <button
                  key={item.name}
                  onClick={() => {
                    if (item.name === "Competições") go("/app/competitions");
                    else if (item.name === "Calendário") go("/app/calendar");
                    else if (item.name === "ARENA Live") go("/app/live");
                    else if (item.name === "Resultados live")
                      go("/app/live-scores");
                    else {
                      setActive(item.name);
                      go("/app");
                    }
                    setMobileOpen(false);
                  }}
                  className={`nav-item ${active === item.name ? "selected" : ""}`}
                >
                  <item.icon size={17} strokeWidth={1.8} />
                  <span>{item.name}</span>
                  {item.name === "Competições" && (
                    <span className="nav-count">3</span>
                  )}
                </button>
              ))}
            </div>
          ))}
          <div className="nav-group">
            <div className="nav-label">PREFERÊNCIAS</div>
            <button
              className={`nav-item ${active === "Definições" ? "selected" : ""}`}
              onClick={() => setActive("Definições")}
            >
              <Settings2 size={17} />
              <span>Definições</span>
            </button>
            <a className="nav-item privacy-nav-link" href="/privacy.html">
              <ShieldCheck size={17} />
              <span>Privacidade</span>
            </a>
            <button
              className="nav-item"
              onClick={() => notify("Centro de ajuda em preparação.")}
            >
              <LifeBuoy size={17} />
              <span>Ajuda e suporte</span>
            </button>
          </div>
          <div className="upgrade-card">
            <div className="upgrade-icon">
              <Sparkles size={16} />
            </div>
            <strong>Mais jogo. Menos gestão.</strong>
            <p>Descobre o que a ARENA pode fazer pela tua competição.</p>
            <button
              onClick={() => notify("Vamos entrar em contacto em breve.")}
            >
              Conhecer a ARENA Pro <ArrowRight size={13} />
            </button>
          </div>
        </div>
        <div className="profile">
          <div className="avatar">AM</div>
          <div className="profile-text">
            <b>Alex Morgan</b>
            <span>Administrador</span>
          </div>
          <button
            className="icon-button profile-more"
            onClick={() => notify("Definições de conta")}
          >
            <MoreHorizontal size={18} />
          </button>
        </div>
      </aside>
      {mobileOpen && (
        <div className="scrim" onClick={() => setMobileOpen(false)} />
      )}
      <main className="main-area">
        <header className="topbar">
          <button
            className="icon-button mobile-menu"
            onClick={() => setMobileOpen(true)}
          >
            <Menu size={20} />
          </button>
          <div className="breadcrumbs">
            <span>ARENA Coimbra</span>
            <ChevronRight size={14} />
            <b>{active}</b>
          </div>
          <div className="top-actions">
            <button
              className="search-trigger"
              onClick={() =>
                document.getElementById("competition-search")?.focus()
              }
            >
              <Search size={15} />
              <span>Pesquisar...</span>
              <kbd>⌘ K</kbd>
            </button>
            <div className="notification-wrap">
              <button
                className="icon-button notification"
                onClick={() => setNotif(!notif)}
              >
                <Bell size={18} />
                <i />
              </button>
              {notif && (
                <div className="notif-pop">
                  <b>Notificações</b>
                  <p>
                    <span className="dot lime" /> 2 inscrições aguardam
                    aprovação.
                  </p>
                  <p>
                    <span className="dot" /> Liga Arena começa hoje às 18:30.
                  </p>
                </div>
              )}
            </div>
            <div className="top-avatar">AM</div>
          </div>
        </header>
        <div className="content">
          <NetworkStatus />
          {path.startsWith("/app/competitions") ? (
            <CompetitionModule path={path} go={go} notify={notify} />
          ) : path === "/app/calendar" ? (
            <CalendarPage />
          ) : path === "/app/live" ? (
            <SportsDataPanel />
          ) : path === "/app/live-scores" ? (
            <LiveScoresPage />
          ) : active === "Definições" ? (
            <SettingsPage />
          ) : active === "Equipas" ? (
            <TeamsHub notify={notify} />
          ) : (
            <>
              <section className="welcome-row">
                <div>
                  <div className="eyebrow">
                    <span className="live-dot" /> DEMO · DADOS ILUSTRATIVOS ·
                    TERÇA-FEIRA, 2 DE JUNHO DE 2026
                  </div>
                  <h1>
                    {active === "Visão geral" ? "ARENA Championship" : active}
                    <span className="title-period">.</span>
                  </h1>
                  <p className="welcome-sub">
                    Resumo da organização · tudo o que se passa na tua arena.
                  </p>
                </div>
                <button
                  className="primary-button"
                  onClick={() => go("/app/competitions/new")}
                >
                  <Plus size={17} /> Nova competição
                </button>
              </section>
              <section className="hero-feature">
                <img
                  src="/images/stadium.jpg"
                  alt="Jogo de futebol num estádio cheio"
                />
                <div className="hero-shade" />
                <div className="hero-copy">
                  <span className="hero-kicker">
                    <i /> A TUA PRÓXIMA GRANDE COMPETIÇÃO
                  </span>
                  <h2>
                    O jogo começa
                    <br />
                    aqui.
                  </h2>
                  <p>Cria momentos. Junta equipas. Faz história.</p>
                  <button onClick={() => go("/app/competitions/new")}>
                    Criar competição <ArrowRight size={15} />
                  </button>
                </div>
                <div className="hero-score">
                  <span className="score-live">
                    <i /> EM DESTAQUE
                  </span>
                  <div className="score-teams">
                    <b>AC</b>
                    <span>VS</span>
                    <b>UC</b>
                  </div>
                  <small>
                    Académica <i>—</i> União de Coimbra
                  </small>
                  <div className="hero-league">LIGA ARENA · COIMBRA</div>
                </div>
                <div className="hero-index">
                  01 <span>/ 03</span>
                </div>
              </section>
              <section className="stats-grid">
                <Stat
                  label="Competições ativas"
                  value="04"
                  meta="2 modalidades"
                  icon={Trophy}
                  delta="+1 este mês"
                />
                <Stat
                  label="Equipas inscritas"
                  value="36"
                  meta="em 3 competições"
                  icon={Users}
                  delta="+12%"
                />
                <Stat
                  label="Jogos esta semana"
                  value="12"
                  meta="próximo em 2h 14m"
                  icon={CalendarDays}
                  delta="Ver calendário"
                />
                <Stat
                  label="Por validar"
                  value="02"
                  meta="resultados pendentes"
                  icon={ShieldCheck}
                  delta="Requer atenção"
                  alert
                />
              </section>

              <section className="panel competition-panel">
                <div className="panel-heading comp-heading">
                  <div>
                    <div className="eyebrow">GERIR E ACOMPANHAR</div>
                    <h2>
                      As tuas competições{" "}
                      <span className="small-count">03</span>
                    </h2>
                  </div>
                  <div className="comp-actions">
                    <div className="filter-tabs">
                      {[
                        "Todas",
                        "A decorrer",
                        "Inscrições abertas",
                        "Rascunho",
                      ].map((t) => (
                        <button
                          key={t}
                          className={tab === t ? "tab-active" : ""}
                          onClick={() => setTab(t)}
                        >
                          {t}
                        </button>
                      ))}
                    </div>
                    <button
                      className="icon-button filter-icon"
                      onClick={() => notify("Filtros de competição")}
                    >
                      <SlidersHorizontal size={16} />
                    </button>
                  </div>
                </div>
                <div className="table-wrap">
                  <table>
                    <thead>
                      <tr>
                        <th>COMPETIÇÃO</th>
                        <th>ESTADO</th>
                        <th>EQUIPAS</th>
                        <th>DATAS</th>
                        <th></th>
                      </tr>
                    </thead>
                    <tbody>
                      {competitions.map((c) => (
                        <tr key={c.name}>
                          <td>
                            <div className="competition-cell">
                              <div className="sport-icon">{c.icon}</div>
                              <div>
                                <b>{c.name}</b>
                                <span>{c.sport}</span>
                              </div>
                            </div>
                          </td>
                          <td>
                            <span className={`status-pill ${c.tone}`}>
                              <i />
                              {c.status}
                            </span>
                          </td>
                          <td>
                            <span className="teams-cell">
                              <Users size={14} />
                              {c.teams} equipas
                            </span>
                          </td>
                          <td className="date-cell">{c.date}</td>
                          <td>
                            <button
                              className="icon-button row-arrow"
                              onClick={() => notify(`A abrir ${c.name}`)}
                            >
                              <ArrowRight size={16} />
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                  {competitions.length === 0 && (
                    <div className="empty-search">
                      Não encontrámos competições com estes filtros.
                    </div>
                  )}
                </div>
                <button
                  className="all-competitions"
                  onClick={() => setActive("Competições")}
                >
                  Ver todas as competições <ArrowRight size={14} />
                </button>
              </section>
              <section className="bottom-grid">
                <div className="panel week-panel">
                  <div className="panel-heading">
                    <div>
                      <div className="eyebrow">2 — 8 JUNHO, 2026</div>
                      <h2>Esta semana</h2>
                    </div>
                    <div className="week-nav">
                      <button
                        className="icon-button"
                        onClick={() => notify("Semana anterior")}
                      >
                        <ChevronLeft size={16} />
                      </button>
                      <button
                        className="icon-button"
                        onClick={() => notify("Próxima semana")}
                      >
                        <ChevronRight size={16} />
                      </button>
                    </div>
                  </div>
                  <div className="week-strip">
                    {[
                      ["SEG", "01"],
                      ["TER", "02"],
                      ["QUA", "03"],
                      ["QUI", "04"],
                      ["SEX", "05"],
                      ["SÁB", "06"],
                      ["DOM", "07"],
                    ].map(([d, n], i) => (
                      <button
                        key={n}
                        className={`day-cell ${i === 1 ? "today" : ""}`}
                        onClick={() => notify(`${d}, ${n} de junho`)}
                      >
                        <span>{d}</span>
                        <b>{n}</b>
                        {[1, 3, 5].includes(i) && <i />}
                      </button>
                    ))}
                  </div>
                  <div className="week-agenda">
                    <span className="agenda-time">HOJE · 18:30</span>
                    <div className="agenda-mark" />
                    <div>
                      <b>
                        Académica <em>vs</em> União de Coimbra
                      </b>
                      <span>Campo Municipal · Liga Arena</span>
                    </div>
                    <ArrowRight size={15} />
                  </div>
                </div>
                <div className="panel insight-panel">
                  <div className="insight-top">
                    <div>
                      <div className="eyebrow">O TEU IMPACTO</div>
                      <h2>Uma comunidade em movimento.</h2>
                    </div>
                    <div className="spark-chart">
                      <svg viewBox="0 0 180 56" preserveAspectRatio="none">
                        <path
                          d="M0,45 C18,40 20,44 33,30 S54,38 67,26 S86,33 101,17 S119,29 135,13 S156,22 180,3"
                          fill="none"
                          stroke="#b9ff00"
                          strokeWidth="2"
                        />
                        <path
                          d="M0,45 C18,40 20,44 33,30 S54,38 67,26 S86,33 101,17 S119,29 135,13 S156,22 180,3 L180,56 L0,56Z"
                          fill="url(#fade)"
                        />
                        <defs>
                          <linearGradient id="fade" x1="0" x2="0" y1="0" y2="1">
                            <stop stopColor="#b9ff00" stopOpacity=".16" />
                            <stop
                              offset="1"
                              stopColor="#b9ff00"
                              stopOpacity="0"
                            />
                          </linearGradient>
                        </defs>
                      </svg>
                    </div>
                  </div>
                  <div className="insight-metric">
                    <b>+18%</b>
                    <span>mais participantes este mês</span>
                    <span className="metric-note">
                      <ArrowUpRight size={13} /> vs. mês anterior
                    </span>
                  </div>
                </div>
              </section>
              <section className="feature-grid">
                <div className="panel match-panel">
                  <div className="panel-heading">
                    <div>
                      <div className="eyebrow">EM CAMPO ESTA SEMANA</div>
                      <h2>Próximos jogos</h2>
                    </div>
                    <button
                      className="text-link"
                      onClick={() => go("/app/calendar")}
                    >
                      Ver calendário <ArrowRight size={14} />
                    </button>
                  </div>
                  <div
                    className="home-match-filters"
                    role="group"
                    aria-label="Filtrar jogos"
                  >
                    {["Todos", "Em direto", "Hoje", "Favoritos"].map(
                      (filter) => (
                        <button
                          key={filter}
                          className={matchFilter === filter ? "selected" : ""}
                          onClick={() => setMatchFilter(filter)}
                        >
                          {filter}
                        </button>
                      ),
                    )}
                  </div>
                  <div className="match-list">
                    {visibleMatches.map((m, i) => (
                      <div className="match-row" key={m.home}>
                        <div className="match-league">
                          <span
                            className={i === 0 ? "live-dot" : "muted-dot"}
                          />
                          {m.league}
                        </div>
                        <div className="match-core">
                          <div className="team">
                            <div className={`team-badge badge-${i}`}>{m.a}</div>
                            <span>{m.home}</span>
                          </div>
                          <div className="match-score">
                            <b>—</b>
                            <span>{m.time}</span>
                          </div>
                          <div className="team away">
                            <span>{m.away}</span>
                            <div className={`team-badge badge-${i + 1}`}>
                              {m.b}
                            </div>
                          </div>
                        </div>
                        <div className="match-footer">
                          <span
                            className={`status ${i === 0 ? "status-live" : ""}`}
                          >
                            {i === 0 && <i />}
                            {m.state}
                          </span>
                          <button
                            className={`icon-button home-match-star ${favoriteMatches.includes(m.home) ? "is-favorite" : ""}`}
                            aria-label={`${favoriteMatches.includes(m.home) ? "Remover" : "Adicionar"} ${m.home} aos favoritos`}
                            aria-pressed={favoriteMatches.includes(m.home)}
                            onClick={() =>
                              setFavoriteMatches((current) =>
                                current.includes(m.home)
                                  ? current.filter((name) => name !== m.home)
                                  : [...current, m.home],
                              )
                            }
                          >
                            <Star
                              size={16}
                              fill={
                                favoriteMatches.includes(m.home)
                                  ? "currentColor"
                                  : "none"
                              }
                            />
                          </button>
                        </div>
                      </div>
                    ))}
                    {visibleMatches.length === 0 && (
                      <div className="home-match-empty">
                        {matchFilter === "Favoritos"
                          ? "Ainda não guardaste jogos favoritos."
                          : matchFilter === "Em direto"
                            ? "Não há jogos em direto neste momento."
                            : "Não há jogos para este filtro."}
                      </div>
                    )}
                  </div>
                </div>
                <div className="panel activity-panel">
                  <div className="panel-heading">
                    <div>
                      <div className="eyebrow">TUDO SOB CONTROLO</div>
                      <h2>Atividade recente</h2>
                    </div>
                    <button
                      className="icon-button"
                      onClick={() => notify("Atividade atualizada")}
                    >
                      <MoreHorizontal size={19} />
                    </button>
                  </div>
                  <div className="activity-list">
                    <ActivityItem
                      icon="✓"
                      tone="green"
                      title="Nova equipa inscrita"
                      text="União de Coimbra · Liga Arena"
                      time="Há 18 min"
                    />
                    <ActivityItem
                      icon="↗"
                      tone="purple"
                      title="Resultado submetido"
                      text="Académica 3 — 1 Lousã FC"
                      time="Há 1 hora"
                    />
                    <ActivityItem
                      icon="＋"
                      tone="orange"
                      title="Inscrição pendente"
                      text="Ribeira United · Taça Universitária"
                      time="Há 3 horas"
                    />
                    <ActivityItem
                      icon="◷"
                      tone="blue"
                      title="Jogo atualizado"
                      text="AAC Futsal vs ISEC United"
                      time="Ontem"
                    />
                  </div>
                  <button
                    className="activity-all"
                    onClick={() =>
                      notify("Estás a ver as atividades recentes.")
                    }
                  >
                    Ver toda a atividade <ArrowRight size={14} />
                  </button>
                </div>
              </section>
            </>
          )}
          <footer>
            <span>© 2026 ARENA®</span>
            <span>FEITO PARA QUEM FAZ O JOGO.</span>
            <a className="privacy-footer-link" href="/privacy.html">
              Privacidade
            </a>
            <button onClick={() => notify("Ajuda e suporte")}>
              Ajuda <CircleHelp size={13} />
            </button>
          </footer>
        </div>
      </main>
      {createOpen && (
        <div className="modal-backdrop" onClick={() => setCreateOpen(false)}>
          <div className="create-modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-top">
              <div className="modal-icon">
                <Trophy size={19} />
              </div>
              <button
                className="icon-button"
                onClick={() => setCreateOpen(false)}
              >
                <X size={18} />
              </button>
            </div>
            {created ? (
              <div className="success-state">
                <div className="success-icon">
                  <Check size={24} />
                </div>
                <h2>Rascunho criado.</h2>
                <p>
                  A tua competição está pronta para configurar. Podes completar
                  os detalhes quando quiseres.
                </p>
                <button
                  className="primary-button full-button"
                  onClick={() => {
                    setCreateOpen(false);
                    notify("Rascunho guardado com sucesso.");
                  }}
                >
                  Continuar para configuração <ArrowRight size={15} />
                </button>
              </div>
            ) : (
              <>
                <div className="eyebrow">NOVA COMPETIÇÃO · PASSO 1 DE 3</div>
                <h2>Vamos dar o pontapé de saída.</h2>
                <p className="modal-desc">
                  Começa pelo essencial. Podes configurar todos os detalhes
                  antes de publicar.
                </p>
                <label className="field-label">
                  Nome da competição
                  <input
                    type="text"
                    enterKeyHint="next"
                    placeholder="Ex.: Liga de Verão 2026"
                  />
                </label>
                <label className="field-label">
                  Modalidade
                  <select defaultValue="">
                    <option value="" disabled>
                      Selecionar modalidade
                    </option>
                    <option>Futebol</option>
                    <option>Futsal</option>
                    <option>Basquetebol</option>
                    <option>Voleibol</option>
                    <option>Padel</option>
                    <option>Outra modalidade</option>
                  </select>
                </label>
                <div className="modal-footer">
                  <span>
                    <ShieldCheck size={14} /> Guardado como rascunho
                  </span>
                  <button
                    className="primary-button"
                    onClick={() => setCreated(true)}
                  >
                    Continuar <ArrowRight size={15} />
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      )}
      {toast && (
        <div className="toast">
          <span className="toast-check">
            <Check size={14} />
          </span>
          {toast}
          <button onClick={() => setToast("")}>
            <X size={14} />
          </button>
        </div>
      )}
    </div>
  );
}
type TeamProfile = {
  id: string;
  name: string;
  sport: string;
  city: string;
  crest: string;
  kind?: string;
};
const sampleTeams: TeamProfile[] = [
  {
    id: "aac",
    name: "Académica de Coimbra",
    sport: "Futebol",
    city: "Coimbra",
    crest: "/images/academica.png",
    kind: "Emblema oficial · clube de exemplo",
  },
  {
    id: "fcp",
    name: "FC Porto",
    sport: "Futebol",
    city: "Porto",
    crest: "/images/porto.png",
    kind: "Emblema oficial · clube de exemplo",
  },
  {
    id: "scp",
    name: "Sporting CP",
    sport: "Futebol",
    city: "Lisboa",
    crest: "/images/sporting.png",
    kind: "Emblema oficial · clube de exemplo",
  },
  {
    id: "slb",
    name: "SL Benfica",
    sport: "Futebol",
    city: "Lisboa",
    crest: "/images/benfica.png",
    kind: "Emblema oficial · clube de exemplo",
  },
  {
    id: "scb",
    name: "SC Braga",
    sport: "Futebol",
    city: "Braga",
    crest: "/images/braga.png",
    kind: "Emblema oficial · clube de exemplo",
  },
  {
    id: "vsc",
    name: "Vitória SC",
    sport: "Futebol",
    city: "Guimarães",
    crest: "/images/vitoria.webp",
    kind: "Emblema oficial · clube de exemplo",
  },
];
function TeamsHub({ notify }: { notify: (s: string) => void }) {
  const [teams, setTeams] = useState<TeamProfile[]>(() => {
    try {
      return JSON.parse(localStorage.getItem("arena-teams") || "[]");
    } catch {
      return [];
    }
  });
  const [modal, setModal] = useState(false);
  const [name, setName] = useState("");
  const [sport, setSport] = useState("Futebol");
  const [city, setCity] = useState("");
  const [crest, setCrest] = useState("");
  const [filter, setFilter] = useState("");
  const list = [...teams, ...sampleTeams].filter((t) =>
    `${t.name} ${t.sport} ${t.city}`
      .toLowerCase()
      .includes(filter.toLowerCase()),
  );
  function save() {
    if (!name.trim() || !crest) {
      notify("Adiciona o nome da equipa e um emblema para continuar.");
      return;
    }
    const next = [
      {
        id: crypto.randomUUID(),
        name: name.trim(),
        sport,
        city: city.trim() || "—",
        crest,
        kind: "Equipa da organização",
      },
      ...teams,
    ];
    setTeams(next);
    localStorage.setItem("arena-teams", JSON.stringify(next));
    setName("");
    setCity("");
    setCrest("");
    setModal(false);
    notify("Equipa criada e emblema guardado neste dispositivo.");
  }
  return (
    <>
      <div className="teams-page-head">
        <div>
          <div className="eyebrow">
            <span className="live-dot" /> DIRETÓRIO DA ORGANIZAÇÃO
          </div>
          <h1>
            Equipas<span className="title-period">.</span>
          </h1>
          <p className="welcome-sub">
            Gere os clubes, os seus emblemas e a modalidade.
          </p>
        </div>
        <button className="primary-button" onClick={() => setModal(true)}>
          <Plus size={16} /> Adicionar equipa
        </button>
      </div>
      <div className="teams-toolbar">
        <label>
          <Search size={16} />
          <input
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
            placeholder="Pesquisar equipas..."
          />
        </label>
        <span>
          {teams.length} criadas · {sampleTeams.length} emblemas de referência
        </span>
      </div>
      <div className="team-directory">
        {list.map((t, i) => (
          <article className="team-profile-card" key={t.id}>
            <div className="crest-wrap">
              <img
                src={t.crest}
                alt={`Emblema de ${t.name}`}
                onError={(e) => {
                  (e.currentTarget as HTMLImageElement).style.visibility =
                    "hidden";
                }}
              />
            </div>
            <div className="team-info">
              <b>{t.name}</b>
              <span>
                {t.sport} <i /> {t.city}
              </span>
              <small>{t.kind || "Equipa da organização"}</small>
            </div>
            <button
              className="team-view"
              onClick={() => notify(`Perfil de ${t.name}`)}
            >
              <ArrowRight size={16} />
            </button>
          </article>
        ))}
        {list.length === 0 && (
          <div className="team-empty">
            <Users size={25} />
            <b>Nenhuma equipa encontrada</b>
            <span>Experimenta outro termo ou adiciona uma nova equipa.</span>
          </div>
        )}
      </div>
      <div className="crest-note">
        <ShieldCheck size={16} />
        <span>
          <b>Emblemas próprios, sem complicações.</b> Carrega PNG, JPG ou WebP.
          Os emblemas das tuas equipas ficam guardados neste dispositivo. Os
          clubes de referência são apenas exemplos, não indicam participação
          numa competição.
        </span>
      </div>
      {modal && (
        <div className="modal-backdrop" onClick={() => setModal(false)}>
          <div
            className="create-modal team-modal"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="modal-top">
              <div className="modal-icon">
                <Users size={18} />
              </div>
              <button className="icon-button" onClick={() => setModal(false)}>
                <X size={18} />
              </button>
            </div>
            <div className="eyebrow">NOVA EQUIPA</div>
            <h2>Identifica a tua equipa.</h2>
            <p className="modal-desc">
              Adiciona o nome, modalidade e emblema para criar o perfil.
            </p>
            <label className="field-label">
              Nome da equipa
              <input
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Ex.: União Desportiva"
              />
            </label>
            <div className="form-pair">
              <label className="field-label">
                Modalidade
                <select
                  value={sport}
                  onChange={(e) => setSport(e.target.value)}
                >
                  <option>Futebol</option>
                  <option>Futsal</option>
                  <option>Basquetebol</option>
                  <option>Voleibol</option>
                  <option>Padel</option>
                  <option>Outra</option>
                </select>
              </label>
              <label className="field-label">
                Cidade
                <input
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  placeholder="Ex.: Coimbra"
                />
              </label>
            </div>
            <label className="crest-upload">
              {crest ? (
                <img src={crest} alt="Pré-visualização do emblema" />
              ) : (
                <span className="upload-mark">
                  <Plus size={18} />
                </span>
              )}
              <span>
                <b>{crest ? "Emblema pronto" : "Carregar emblema"}</b>
                <small>PNG, JPG ou WebP · até 2 MB</small>
              </span>
              <input
                type="file"
                accept="image/png,image/jpeg,image/webp"
                onChange={(e) => {
                  const f = e.target.files?.[0];
                  if (!f) return;
                  if (f.size > 2 * 1024 * 1024) {
                    notify("O emblema deve ter no máximo 2 MB.");
                    e.currentTarget.value = "";
                    return;
                  }
                  const reader = new FileReader();
                  reader.onload = () => setCrest(String(reader.result));
                  reader.readAsDataURL(f);
                }}
              />
            </label>
            <div className="modal-footer">
              <span>
                <ShieldCheck size={14} /> Emblema guardado localmente
              </span>
              <button className="primary-button" onClick={save}>
                Criar equipa <ArrowRight size={15} />
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
function Stat({
  label,
  value,
  meta,
  icon: Icon,
  delta,
  alert = false,
}: {
  label: string;
  value: string;
  meta: string;
  icon: any;
  delta: string;
  alert?: boolean;
}) {
  return (
    <div className={`stat-card ${alert ? "stat-alert" : ""}`}>
      <div className="stat-top">
        <span>{label}</span>
        <div className="stat-icon">
          <Icon size={17} />
        </div>
      </div>
      <div className="stat-value-row">
        <strong>{value}</strong>
        <span className={alert ? "delta-alert" : ""}>
          {alert && <span className="alert-dot" />}
          {delta}
        </span>
      </div>
      <div className="stat-meta">{meta}</div>
    </div>
  );
}
function ActivityItem({
  icon,
  tone,
  title,
  text,
  time,
}: {
  icon: string;
  tone: string;
  title: string;
  text: string;
  time: string;
}) {
  return (
    <div className="activity-item">
      <div className={`activity-icon ${tone}`}>{icon}</div>
      <div className="activity-copy">
        <b>{title}</b>
        <span>{text}</span>
      </div>
      <time>{time}</time>
    </div>
  );
}
export default App;
