import "./operations.css";
import { useMemo, useState } from "react";
import {
  CalendarDays,
  Check,
  Clock3,
  Flag,
  Plus,
  RefreshCw,
  ShieldCheck,
  Users,
  X,
} from "lucide-react";
import {
  assignSchedule,
  buildSchedule,
  validateScheduleConflicts,
} from "./domain/schedule.js";
import { calculateStandings } from "./domain/standings.js";
type Team = { id: string; name: string; crest?: string; sport?: string };
type Match = {
  id: string;
  stage: string;
  group: string | null;
  round: number;
  leg: number;
  homeTeamId: string | null;
  awayTeamId: string | null;
  status: string;
  result: any;
  submittedBy?: string;
  submittedAt?: string;
};
const key = (id: string) => `arena-matches:${id}`;
const read = (id: string): Match[] => {
  try {
    return JSON.parse(localStorage.getItem(key(id)) || "[]");
  } catch {
    return [];
  }
};
export function ScheduleView({
  competition,
  notify,
}: {
  competition: any;
  notify: (m: string) => void;
}) {
  const teams: Team[] = useMemo(() => {
    try {
      return JSON.parse(localStorage.getItem("arena-teams") || "[]");
    } catch {
      return [];
    }
  }, []);
  const [selected, setSelected] = useState<string[]>([]);
  const [matches, setMatches] = useState<Match[]>(() => read(competition.id));
  const [rounds, setRounds] = useState("1");
  const [groups, setGroups] = useState("2");
  const [pending, setPending] = useState<Match | null>(null);
  const [score, setScore] = useState({ home: "", away: "" });
  const [busy, setBusy] = useState(false);
  const [scheduleOptions, setScheduleOptions] = useState({
    startDate: new Date().toISOString().slice(0, 10),
    endDate: "",
    startTime: "10:00",
    lastKickoffTime: "20:00",
    venues: "Recinto 1",
    weekdays: [0, 6],
    matchDurationMinutes: 90,
    minimumGapMinutes: 60,
    timeZone: "Europe/Lisbon",
  });
  const getTeam = (id: string | null) => teams.find((t) => t.id === id);
  function save(rows: Match[]) {
    const old = localStorage.getItem(key(competition.id)) || "[]";
    if (old !== JSON.stringify(rows)) {
      const historyKey = `arena-schedule-history:${competition.id}`;
      const history = JSON.parse(localStorage.getItem(historyKey) || "[]");
      history.push({
        changedAt: new Date().toISOString(),
        matches: JSON.parse(old),
      });
      localStorage.setItem(historyKey, JSON.stringify(history.slice(-50)));
    }
    setMatches(rows);
    localStorage.setItem(key(competition.id), JSON.stringify(rows));
  }
  function toggle(id: string) {
    setSelected((s) =>
      s.includes(id) ? s.filter((x) => x !== id) : [...s, id],
    );
  }
  function generate() {
    if (selected.length < 2) {
      notify("Seleciona pelo menos duas equipas da tua organização.");
      return;
    }
    if (
      matches.length > 0 &&
      !confirm(
        matches.some((m) => m.status === "validated")
          ? "Já existem resultados validados. Substituir o calendário irá remover os jogos e resultados existentes. Continuar?"
          : "Já existe um calendário. Substituí-lo remove os jogos e resultados pendentes. Continuar?",
      )
    )
      return;
    try {
      const format =
        competition.format === "Liga"
          ? "League"
          : competition.format === "Eliminatória"
            ? "Knockout"
            : competition.format === "Fase de grupos"
              ? "Groups"
              : "Groups + knockout";
      const generated = buildSchedule({
        teamIds: selected,
        format,
        legs: Number(rounds),
        groupCount: Number(groups),
      });
      const next = generated.map((m) => ({
        ...m,
        generationVersion: "arena-schedule-v1",
        generatedAt: new Date().toISOString(),
        configSnapshot: {
          format: competition.format,
          participants: [...selected].sort(),
          legs: Number(rounds),
          groupCount: Number(groups),
        },
      }));
      save(next);
      notify(
        `${next.filter((m) => m.status === "scheduled").length} jogos gerados. Horários por definir.`,
      );
    } catch (e) {
      notify(
        e instanceof Error ? e.message : "Não foi possível gerar os jogos.",
      );
    }
  }
  function distribute() {
    try {
      const next = assignSchedule(matches, { ...scheduleOptions, venues: String(scheduleOptions.venues).split(',').map(v => v.trim()).filter(Boolean) });
      const conflicts = validateScheduleConflicts(next, scheduleOptions);
      if (conflicts.length) {
        notify(`A proposta tem ${conflicts.length} conflitos.`);
        return;
      }
      save(next);
      notify("Horários e recintos atribuídos sem conflitos.");
    } catch (e) {
      notify(
        e instanceof Error
          ? e.message
          : "Não foi possível distribuir os jogos.",
      );
    }
  }
  function editSlot(m: Match) {
    const date = prompt(
      "Data local (AAAA-MM-DD)",
      m.scheduledAt
        ? new Intl.DateTimeFormat("en-CA", {
            timeZone: scheduleOptions.timeZone,
          }).format(new Date(m.scheduledAt))
        : scheduleOptions.startDate,
    );
    if (date === null) return;
    const time = prompt(
      "Hora local (HH:MM)",
      m.scheduledAt
        ? new Intl.DateTimeFormat("en-GB", {
            timeZone: scheduleOptions.timeZone,
            hour: "2-digit",
            minute: "2-digit",
            hourCycle: "h23",
          }).format(new Date(m.scheduledAt))
        : "10:00",
    );
    if (time === null) return;
    const venue = prompt("Recinto", m.venue || "Recinto 1");
    if (venue === null) return;
    try {
      const at = new Date(`${date}T${time}:00`);
      if (Number.isNaN(at.getTime())) throw new Error("Data ou hora inválida.");
      const next = matches.map((x) =>
        x.id === m.id
          ? {
              ...x,
              scheduledAt: at.toISOString(),
              venue,
              durationMinutes: scheduleOptions.matchDurationMinutes,
            }
          : x,
      );
      const conflicts = validateScheduleConflicts(next, scheduleOptions);
      if (conflicts.some((c) => c.matchId === m.id)) {
        notify(
          `Não guardado: conflito (${conflicts
            .filter((c) => c.matchId === m.id)
            .map((c) => c.reason)
            .join(", ")}).`,
        );
        return;
      }
      save(next);
    } catch (e) {
      notify(e instanceof Error ? e.message : "Ajuste inválido.");
    }
  }
  function submit() {
    if (!pending) return;
    const h = Number(score.home),
      a = Number(score.away);
    if (!Number.isInteger(h) || !Number.isInteger(a) || h < 0 || a < 0) {
      notify(
        "Indica um resultado válido, com números inteiros iguais ou superiores a zero.",
      );
      return;
    }
    const next = matches.map((m) =>
      m.id === pending.id
        ? {
            ...m,
            status: "pending_validation",
            result: {
              home: h,
              away: a,
              status: "provisional",
              source: "manual",
            },
            submittedBy: "Organizador",
            submittedAt: new Date().toISOString(),
          }
        : m,
    );
    save(next);
    setPending(null);
    setScore({ home: "", away: "" });
    notify("Resultado submetido e aguarda validação do organizador.");
  }
  function validate(id: string) {
    save(
      matches.map((m) =>
        m.id === id
          ? {
              ...m,
              status: "validated",
              result: {
                ...m.result,
                status: "final",
                validatedAt: new Date().toISOString(),
                source: "manual",
              },
            }
          : m,
      ),
    );
    notify("Resultado validado. A classificação foi recalculada.");
  }
  return (
    <div className="ops-layout">
      <section className="cm-detail-panel ops-panel">
        <span className="eyebrow">CALENDÁRIO · MOTOR ARENA</span>
        <h2>Participantes do calendário</h2>
        <p>
          Seleciona equipas já adicionadas pela organização. Não são usados
          participantes demonstrativos.
        </p>
        {teams.filter((t) => !t.sport || t.sport === competition.sport)
          .length === 0 ? (
          <div className="ops-empty">
            <Users size={19} />
            <b>Ainda não existem equipas registadas neste dispositivo.</b>
            <span>
              Adiciona equipas próprias no menu Equipas. Emblemas de clubes de
              referência não são inscritos automaticamente.
            </span>
          </div>
        ) : (
          <div className="ops-team-select">
            {teams
              .filter((t) => !t.sport || t.sport === competition.sport)
              .map((t) => (
                <label key={t.id}>
                  <input
                    type="checkbox"
                    checked={selected.includes(t.id)}
                    onChange={() => toggle(t.id)}
                  />
                  {t.crest ? (
                    <img src={t.crest} alt="" />
                  ) : (
                    <span className="ops-team-placeholder">
                      {t.name.slice(0, 2).toUpperCase()}
                    </span>
                  )}
                  <b>{t.name}</b>
                </label>
              ))}
          </div>
        )}
        <div className="ops-options">
          <label>
            Ida e volta
            <select value={rounds} onChange={(e) => setRounds(e.target.value)}>
              <option value="1">Uma volta</option>
              <option value="2">Duas voltas</option>
            </select>
          </label>
          {competition.format.toLowerCase().includes("grupo") && (
            <label>
              N.º de grupos
              <input
                type="number"
                min="1"
                value={groups}
                onChange={(e) => setGroups(e.target.value)}
              />
            </label>
          )}
        </div>
        <button className="primary-button" disabled={busy} onClick={generate}>
          <RefreshCw size={14} /> Gerar calendário
        </button>
        <div className="ops-options">
          <label>
            Início
            <input
              type="date"
              value={scheduleOptions.startDate}
              onChange={(e) =>
                setScheduleOptions({
                  ...scheduleOptions,
                  startDate: e.target.value,
                })
              }
            />
          </label>
          <label>
            Fim (opcional)
            <input
              type="date"
              value={scheduleOptions.endDate}
              onChange={(e) =>
                setScheduleOptions({
                  ...scheduleOptions,
                  endDate: e.target.value,
                })
              }
            />
          </label>
          <label>
            Recintos (separados por vírgula)
            <input
              value={scheduleOptions.venues}
              onChange={(e) =>
                setScheduleOptions({
                  ...scheduleOptions,
                  venues: e.target.value,
                })
              }
            />
          </label>
          <label>
            Fuso horário IANA
            <input
              value={scheduleOptions.timeZone}
              onChange={(e) =>
                setScheduleOptions({
                  ...scheduleOptions,
                  timeZone: e.target.value,
                })
              }
            />
          </label>
          <label>
            Duração (min)
            <input
              type="number"
              min="1"
              value={scheduleOptions.matchDurationMinutes}
              onChange={(e) =>
                setScheduleOptions({
                  ...scheduleOptions,
                  matchDurationMinutes: Number(e.target.value),
                })
              }
            />
          </label>
          <label>
            Descanso mínimo (min)
            <input
              type="number"
              min="0"
              value={scheduleOptions.minimumGapMinutes}
              onChange={(e) =>
                setScheduleOptions({
                  ...scheduleOptions,
                  minimumGapMinutes: Number(e.target.value),
                })
              }
            />
          </label>
          <label>
            Primeiro início
            <input
              type="time"
              value={scheduleOptions.startTime}
              onChange={(e) =>
                setScheduleOptions({
                  ...scheduleOptions,
                  startTime: e.target.value,
                })
              }
            />
          </label>
          <label>
            Último início
            <input
              type="time"
              value={scheduleOptions.lastKickoffTime}
              onChange={(e) =>
                setScheduleOptions({
                  ...scheduleOptions,
                  lastKickoffTime: e.target.value,
                })
              }
            />
          </label>
        </div>
        <button
          className="primary-button"
          onClick={() => {
            setScheduleOptions({
              ...scheduleOptions,
              venues: scheduleOptions.venues
                .split(",")
                .map((v) => v.trim())
                .filter(Boolean) as any,
            });
            distribute();
          }}
        >
          Distribuir horários
        </button>
        <p className="ops-disclaimer">
          Agenda local · fuso Europe/Lisbon por defeito · disponibilidade
          configurada por dias úteis, janela horária e recintos. Alterações
          anteriores ficam no histórico local (últimas 50).
        </p>
      </section>
      <section className="cm-detail-panel ops-panel">
        <div className="ops-matches-head">
          <div>
            <span className="eyebrow">JOGOS</span>
            <h2>
              {matches.length
                ? `${matches.length} encontros`
                : "Ainda sem jogos"}
            </h2>
          </div>
          {matches.length > 0 && (
            <button
              className="cm-save"
              onClick={() => {
                if (
                  confirm(
                    "Apagar o calendário? Esta ação não pode ser revertida.",
                  )
                )
                  save([]);
              }}
            >
              <X size={13} /> Limpar
            </button>
          )}
        </div>
        {matches.length === 0 ? (
          <div className="ops-empty">
            <CalendarDays size={21} />
            <b>Calendário por gerar</b>
            <span>
              Seleciona participantes reais acima e gera uma proposta de jogos.
            </span>
          </div>
        ) : (
          <div className="ops-match-list">
            {matches
              .filter((m) => m.status !== "awaiting_qualification")
              .map((m) => (
                <article className="ops-match" key={m.id}>
                  <div className="ops-match-meta">
                    {m.stage === "groups"
                      ? `GRUPO ${m.group} · `
                      : m.stage === "knockout"
                        ? "ELIMINATÓRIA · "
                        : ""}
                    RONDA {m.round} · {m.leg === 2 ? "VOLTA" : "IDA"}
                  </div>
                  <div className="ops-match-line">
                    <b>{getTeam(m.homeTeamId)?.name || "A definir"}</b>
                    {m.result ? (
                      <strong>
                        {m.result.home} — {m.result.away}
                      </strong>
                    ) : (
                      <span>vs</span>
                    )}
                    <b>{getTeam(m.awayTeamId)?.name || "A definir"}</b>
                  </div>
                  <div className="ops-match-footer">
                    <span className={`ops-match-status ${m.status}`}>
                      {m.status === "validated"
                        ? "Resultado validado"
                        : m.status === "pending_validation"
                          ? "Aguarda validação"
                          : m.status === "bye"
                            ? "Folga"
                            : "Por agendar"}
                    </span>
                    {m.status === "scheduled" && (
                      <>
                        <button onClick={() => editSlot(m)}>
                          {m.scheduledAt ? "Ajustar horário" : "Agendar"}
                        </button>
                        <button
                          onClick={() => {
                            setPending(m);
                            setScore({ home: "", away: "" });
                          }}
                        >
                          Submeter resultado
                        </button>
                      </>
                    )}
                    {m.status === "pending_validation" && (
                      <button onClick={() => validate(m.id)}>
                        <Check size={12} /> Validar resultado
                      </button>
                    )}
                  </div>
                </article>
              ))}
          </div>
        )}
      </section>
      {pending && (
        <div className="cm-confirm">
          <div>
            <h3>Submeter resultado</h3>
            <p>
              {getTeam(pending.homeTeamId)?.name} vs{" "}
              {getTeam(pending.awayTeamId)?.name}. O resultado fica pendente até
              ser validado.
            </p>
            <div className="ops-score-fields">
              <label>
                Casa
                <input
                  type="number"
                  min="0"
                  value={score.home}
                  onChange={(e) => setScore({ ...score, home: e.target.value })}
                />
              </label>
              <span>—</span>
              <label>
                Fora
                <input
                  type="number"
                  min="0"
                  value={score.away}
                  onChange={(e) => setScore({ ...score, away: e.target.value })}
                />
              </label>
            </div>
            <button onClick={() => setPending(null)}>Cancelar</button>
            <button className="primary-button" onClick={submit}>
              Submeter
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
export function StandingsView({
  competition,
  notify,
}: {
  competition: any;
  notify: (m: string) => void;
}) {
  const matches = read(competition.id);
  const teams: Team[] = (() => {
    try {
      return JSON.parse(localStorage.getItem("arena-teams") || "[]");
    } catch {
      return [];
    }
  })();
  let rows: any[] = [];
  let problem = "";
  try {
    rows = calculateStandings({
      teamIds: teams.map((t) => t.id),
      matches,
      rules: {
        sport: competition.sport.toLowerCase(),
        pointsWin: Number(competition.pointsWin),
        pointsDraw: Number(competition.pointsDraw),
        pointsLoss: Number(competition.pointsLoss),
        tiebreakers: (competition.tiebreakers || "points,difference,scored")
          .split(",")
          .map((x: string) => x.trim()),
        version: "arena-football-v1",
      },
    });
  } catch (e) {
    problem = e instanceof Error ? e.message : "Classificação indisponível";
  }
  return (
    <div className="cm-detail-panel standalone">
      <div className="ops-matches-head">
        <div>
          <span className="eyebrow">CLASSIFICAÇÃO · ARENA CALCULATED</span>
          <h2>{competition.sport}</h2>
        </div>
        <button
          className="cm-save"
          onClick={() =>
            notify("Tabela recalculada com os resultados validados.")
          }
        >
          <RefreshCw size={13} /> Recalcular
        </button>
      </div>
      {problem ? (
        <div className="ops-empty">
          <ShieldCheck size={18} />
          <b>{problem}</b>
          <span>
            A classificação só inclui resultados submetidos e validados pelo
            organizador.
          </span>
        </div>
      ) : rows.length === 0 || !rows.some((r) => r.played) ? (
        <div className="ops-empty">
          <Flag size={20} />
          <b>A classificação aparece após a validação dos resultados.</b>
          <span>
            Não existem ainda resultados finais elegíveis para cálculo.
          </span>
        </div>
      ) : (
        <div className="ops-table-wrap">
          <table>
            <thead>
              <tr>
                <th>#</th>
                <th>Equipa</th>
                <th>J</th>
                <th>V</th>
                <th>E</th>
                <th>D</th>
                <th>GM</th>
                <th>GS</th>
                <th>SG</th>
                <th>PTS</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((r) => (
                <tr key={r.teamId}>
                  <td>{r.position}</td>
                  <td>
                    {teams.find((t) => t.id === r.teamId)?.name || r.teamId}
                  </td>
                  <td>{r.played}</td>
                  <td>{r.won}</td>
                  <td>{r.drawn}</td>
                  <td>{r.lost}</td>
                  <td>{r.scored}</td>
                  <td>{r.conceded}</td>
                  <td>{r.difference}</td>
                  <td>
                    <b>{r.points}</b>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      <p className="ops-disclaimer">
        Calculada pela ARENA a partir de resultados validados · Regras{" "}
        {competition.pointsWin}-{competition.pointsDraw}-
        {competition.pointsLoss} · versão arena-football-v1.
      </p>
    </div>
  );
}
