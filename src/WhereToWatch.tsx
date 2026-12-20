import { ExternalLink, MonitorPlay } from "lucide-react";
import { getBroadcastAvailability } from "./domain/broadcasts.js";
import "./where-to-watch.css";

const manualDestinations = [
  { label: "ESPN", url: "https://www.espn.com/" },
  { label: "DAZN", url: "https://www.dazn.com/pt-PT/home" },
  { label: "Sport TV", url: "https://www.sporttv.pt/" },
  { label: "Futemax", url: "https://futemax.consulting/" },
  { label: "HesGoal", url: "https://hes-goal.watch/" },
];
function BroadcastStatus({ fixture }: { fixture?: unknown }) {
  const availability = getBroadcastAvailability(fixture);
  const label =
    availability.status === "confirmed"
      ? "CONFIRMADO PELA FONTE"
      : availability.status === "not_indicated"
        ? "NÃO INDICADO"
        : "INDISPONÍVEL NA FONTE";
  return (
    <div className={`broadcast-availability ${availability.status}`}>
      <span className="broadcast-status-label">{label}</span>
      <p>{availability.message}</p>
      {availability.stations.length > 0 && (
        <ul>
          {availability.stations.map((station, index) => (
            <li key={`${station.name}-${index}`}>
              {station.url ? (
                <a href={station.url} target="_blank" rel="noopener noreferrer">
                  {station.name}
                  <ExternalLink size={12} />
                </a>
              ) : (
                station.name
              )}
              {station.country && <small>{station.country}</small>}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
function ManualSearch() {
  return (
    <details className="manual-broadcast-search">
      <summary>Pesquisar manualmente em serviços externos</summary>
      <p>
        Estes links não confirmam que o jogo esteja a ser transmitido. A
        disponibilidade e os direitos variam por país.
      </p>
      <div className="where-to-watch-links">
        {manualDestinations.map((destination) => (
          <a
            key={destination.label}
            href={destination.url}
            target="_blank"
            rel="noopener noreferrer"
          >
            {destination.label}
            <ExternalLink size={13} />
          </a>
        ))}
      </div>
    </details>
  );
}
function WatchContent({ fixture }: { fixture?: unknown }) {
  return (
    <>
      <BroadcastStatus fixture={fixture} />
      <ManualSearch />
    </>
  );
}
export default function WhereToWatch({
  expanded = false,
  fixture,
}: {
  expanded?: boolean;
  fixture?: unknown;
}) {
  if (expanded)
    return (
      <section
        className="where-to-watch-expanded"
        aria-labelledby="where-to-watch-title"
      >
        <h3 id="where-to-watch-title">
          <MonitorPlay size={16} /> Onde ver · Portugal
        </h3>
        <WatchContent fixture={fixture} />
      </section>
    );
  return (
    <details className="where-to-watch">
      <summary>
        <MonitorPlay size={15} />
        <span>Onde ver</span>
      </summary>
      <div className="where-to-watch-panel">
        <WatchContent fixture={fixture} />
      </div>
    </details>
  );
}
