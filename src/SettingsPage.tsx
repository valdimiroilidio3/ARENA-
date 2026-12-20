import { useEffect, useState } from "react";
import {
  Bell,
  Check,
  ChevronRight,
  CircleHelp,
  Globe2,
  Monitor,
  Moon,
  Palette,
  ShieldCheck,
  Smartphone,
  UserRound,
  Users,
  Zap,
} from "lucide-react";
import "./settings.css";

type Settings = {
  name: string;
  email: string;
  organization: string;
  timezone: string;
  density: string;
  accent: string;
  notifications: boolean;
  matchAlerts: boolean;
  weeklySummary: boolean;
  twoFactor: boolean;
};
const initial: Settings = {
  name: "Alex Morgan",
  email: "alex@arenacoimbra.pt",
  organization: "ARENA Coimbra",
  timezone: "Europe/Lisbon",
  density: "Confortável",
  accent: "Volt lime",
  notifications: true,
  matchAlerts: true,
  weeklySummary: false,
  twoFactor: false,
};
const storageKey = "arena-preferences-v1";
const sections = [
  { id: "geral", label: "Geral", icon: Monitor },
  { id: "conta", label: "Conta", icon: UserRound },
  { id: "organizacao", label: "Organização", icon: Users },
  { id: "notificacoes", label: "Notificações", icon: Bell },
  { id: "privacidade", label: "Privacidade e segurança", icon: ShieldCheck },
];
export default function SettingsPage() {
  const [prefs, setPrefs] = useState<Settings>(() => {
    try {
      return {
        ...initial,
        ...JSON.parse(localStorage.getItem(storageKey) || "{}"),
      };
    } catch {
      return initial;
    }
  });
  const [section, setSection] = useState("geral");
  const [saved, setSaved] = useState(false);
  useEffect(() => {
    localStorage.setItem(storageKey, JSON.stringify(prefs));
    setSaved(true);
    const id = window.setTimeout(() => setSaved(false), 1600);
    return () => window.clearTimeout(id);
  }, [prefs]);
  const update = <K extends keyof Settings>(key: K, value: Settings[K]) =>
    setPrefs((current) => ({ ...current, [key]: value }));
  const toggle = (
    key: "notifications" | "matchAlerts" | "weeklySummary" | "twoFactor",
    title: string,
    description: string,
  ) => (
    <div className="settings-row">
      <div className="settings-row-icon">
        <Bell size={16} />
      </div>
      <div className="settings-row-copy">
        <b>{title}</b>
        <span>{description}</span>
      </div>
      <button
        className={`apple-switch ${prefs[key] ? "on" : ""}`}
        role="switch"
        aria-checked={prefs[key]}
        aria-label={title}
        onClick={() => update(key, !prefs[key])}
      >
        <i />
      </button>
    </div>
  );
  return (
    <div
      className={`settings-page ${prefs.accent === "Azul" ? "accent-blue" : prefs.accent === "Violeta" ? "accent-violet" : ""}`}
    >
      <header className="settings-hero">
        <div>
          <div className="settings-eyebrow">
            <span /> WORKSPACE · PREFERÊNCIAS
          </div>
          <h1>
            Definições<span>.</span>
          </h1>
          <p>
            O teu espaço, ao teu ritmo. Ajusta a ARENA à forma como geres o
            jogo.
          </p>
        </div>
        <div className="settings-save">
          <span className={saved ? "save-pulse" : ""}>
            <Check size={13} />
          </span>
          {saved ? "Guardado" : "Atualizado"}
        </div>
      </header>
      <div className="settings-layout">
        <nav className="settings-nav" aria-label="Secções de definições">
          {sections.map((item) => (
            <button
              key={item.id}
              className={section === item.id ? "active" : ""}
              onClick={() => setSection(item.id)}
            >
              <item.icon size={16} />
              <span>{item.label}</span>
              <ChevronRight size={14} />
            </button>
          ))}
          <div className="settings-nav-note">
            <Zap size={15} />
            <span>As preferências são guardadas neste dispositivo.</span>
          </div>
        </nav>
        <main className="settings-content">
          {section === "geral" && (
            <>
              <div className="settings-section-head">
                <div>
                  <span className="settings-eyebrow">A TUA EXPERIÊNCIA</span>
                  <h2>Geral</h2>
                </div>
                <p>Pequenos ajustes. Um espaço que sabe a teu.</p>
              </div>
              <section className="settings-card">
                <div className="settings-card-heading">
                  <div className="settings-card-icon">
                    <Globe2 size={17} />
                  </div>
                  <div>
                    <b>Região e formato</b>
                    <span>Datas e horas adaptadas à tua localização.</span>
                  </div>
                </div>
                <div className="settings-form-grid">
                  <label>
                    Fuso horário
                    <select
                      value={prefs.timezone}
                      onChange={(e) => update("timezone", e.target.value)}
                    >
                      <option>Europe/Lisbon</option>
                      <option>Atlantic/Azores</option>
                      <option>Europe/London</option>
                      <option>Europe/Madrid</option>
                      <option>UTC</option>
                    </select>
                  </label>
                  <label>
                    Idioma
                    <select defaultValue="Português (Portugal)">
                      <option>Português (Portugal)</option>
                      <option>English</option>
                      <option>Español</option>
                    </select>
                  </label>
                </div>
                <div className="settings-divider" />
                <div className="settings-inline">
                  <div>
                    <b>Densidade da interface</b>
                    <span>Escolhe o espaço entre elementos.</span>
                  </div>
                  <div className="settings-segment">
                    {["Confortável", "Compacta"].map((v) => (
                      <button
                        key={v}
                        className={prefs.density === v ? "selected" : ""}
                        onClick={() => update("density", v)}
                      >
                        {v}
                      </button>
                    ))}
                  </div>
                </div>
              </section>
              <section className="settings-card appearance-card">
                <div className="settings-card-heading">
                  <div className="settings-card-icon">
                    <Palette size={17} />
                  </div>
                  <div>
                    <b>Aparência</b>
                    <span>O tema escuro ARENA, com o teu toque.</span>
                  </div>
                </div>
                <div className="appearance-options">
                  <button className="appearance-option selected">
                    <span className="appearance-preview dark-preview">
                      <i />
                      <i />
                      <i />
                    </span>
                    <b>Escuro</b>
                    <small>Atual</small>
                  </button>
                  <button className="appearance-option" onClick={() => {}}>
                    <span className="appearance-preview system-preview">
                      <i />
                      <i />
                      <i />
                    </span>
                    <b>Sistema</b>
                    <small>Em breve</small>
                  </button>
                  <button className="appearance-option" onClick={() => {}}>
                    <span className="appearance-preview light-preview">
                      <i />
                      <i />
                      <i />
                    </span>
                    <b>Claro</b>
                    <small>Em breve</small>
                  </button>
                </div>
                <div className="settings-inline accent-row">
                  <div>
                    <b>Cor de destaque</b>
                    <span>A identidade ARENA fica. Escolhe o brilho.</span>
                  </div>
                  <div className="accent-choice">
                    <button
                      className="accent-dot lime selected"
                      aria-label="Volt lime"
                      onClick={() => update("accent", "Volt lime")}
                    />
                    <button
                      className="accent-dot blue"
                      aria-label="Azul"
                      onClick={() => update("accent", "Azul")}
                    />
                    <button
                      className="accent-dot violet"
                      aria-label="Violeta"
                      onClick={() => update("accent", "Violeta")}
                    />
                    <small>{prefs.accent}</small>
                  </div>
                </div>
              </section>
            </>
          )}
          {section === "conta" && (
            <>
              <div className="settings-section-head">
                <div>
                  <span className="settings-eyebrow">IDENTIDADE</span>
                  <h2>A tua conta</h2>
                </div>
                <p>Informações de perfil e contacto.</p>
              </div>
              <section className="settings-card">
                <div className="account-banner">
                  <div className="account-avatar">AM</div>
                  <div>
                    <b>Perfil de administrador</b>
                    <span>Conta pessoal · ARENA</span>
                  </div>
                  <span className="account-badge">ATIVA</span>
                </div>
                <label className="settings-field">
                  Nome
                  <input
                    value={prefs.name}
                    onChange={(e) => update("name", e.target.value)}
                  />
                </label>
                <label className="settings-field">
                  Email
                  <input
                    type="email"
                    value={prefs.email}
                    onChange={(e) => update("email", e.target.value)}
                  />
                </label>
                <p className="settings-footnote">
                  A edição do email e sincronização de conta estarão disponíveis
                  quando a autenticação estiver ligada.
                </p>
              </section>
            </>
          )}
          {section === "organizacao" && (
            <>
              <div className="settings-section-head">
                <div>
                  <span className="settings-eyebrow">WORKSPACE</span>
                  <h2>Organização</h2>
                </div>
                <p>Define o contexto da tua arena.</p>
              </div>
              <section className="settings-card">
                <div className="settings-card-heading">
                  <div className="org-settings-mark">A</div>
                  <div>
                    <b>Detalhes da organização</b>
                    <span>Identidade visível na navegação e competições.</span>
                  </div>
                </div>
                <label className="settings-field">
                  Nome da organização
                  <input
                    value={prefs.organization}
                    onChange={(e) => update("organization", e.target.value)}
                  />
                </label>
                <div className="settings-readonly">
                  <span>Plano</span>
                  <b>
                    ARENA Workspace <i>DEMO</i>
                  </b>
                </div>
                <div className="settings-readonly">
                  <span>Membros</span>
                  <b>1 administrador</b>
                </div>
                <p className="settings-footnote">
                  Gestão de membros e permissões será ativada com a
                  sincronização da organização.
                </p>
              </section>
            </>
          )}
          {section === "notificacoes" && (
            <>
              <div className="settings-section-head">
                <div>
                  <span className="settings-eyebrow">MANTÉM-TE A PAR</span>
                  <h2>Notificações</h2>
                </div>
                <p>Só o que é importante para a tua competição.</p>
              </div>
              <section className="settings-card">
                <div className="settings-card-heading">
                  <div className="settings-card-icon">
                    <Bell size={17} />
                  </div>
                  <div>
                    <b>Preferências de alertas</b>
                    <span>Controla o que aparece neste dispositivo.</span>
                  </div>
                </div>
                {toggle(
                  "notifications",
                  "Notificações da ARENA",
                  "Atividade e atualizações importantes.",
                )}
                {toggle(
                  "matchAlerts",
                  "Alertas de jogos",
                  "Inícios, alterações de horário e resultados.",
                )}
                {toggle(
                  "weeklySummary",
                  "Resumo semanal",
                  "Uma vista geral da atividade da semana.",
                )}
              </section>
            </>
          )}
          {section === "privacidade" && (
            <>
              <div className="settings-section-head">
                <div>
                  <span className="settings-eyebrow">PROTEÇÃO DA CONTA</span>
                  <h2>Privacidade e segurança</h2>
                </div>
                <p>Tu controlas os teus dados.</p>
              </div>
              <section className="settings-card">
                <div className="security-callout">
                  <ShieldCheck size={18} />
                  <div>
                    <b>Os teus dados permanecem no dispositivo</b>
                    <span>
                      Esta versão guarda as preferências localmente neste
                      navegador.
                    </span>
                  </div>
                </div>
                {toggle(
                  "twoFactor",
                  "Autenticação de dois fatores",
                  "Disponível quando a autenticação estiver configurada.",
                )}
              </section>
              <a className="privacy-settings-link" href="/privacy.html">
                <ShieldCheck size={16} /> Ler a política de privacidade{" "}
                <ChevronRight size={15} />
              </a>
            </>
          )}
          <div className="settings-bottom-note">
            <Moon size={14} /> ARENA · feita para quem faz o jogo.
          </div>
        </main>
      </div>
    </div>
  );
}
