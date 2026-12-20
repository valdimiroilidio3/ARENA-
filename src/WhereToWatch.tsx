import { ExternalLink, MonitorPlay } from "lucide-react";
import "./where-to-watch.css";

const destinations = [
  { label: "ESPN", url: "https://www.espn.com/" },
  { label: "DAZN", url: "https://www.dazn.com/pt-PT/home" },
  { label: "Sport TV", url: "https://www.sporttv.pt/" },
  { label: "Futemax", url: "https://futemax.consulting/" },
  { label: "HesGoal", url: "https://hes-goal.watch/" },
];

function DestinationLinks() {
  return (
    <>
      <p>
        Abre um serviço externo para procurar este jogo. A ARENA não confirma
        disponibilidade nem direitos de transmissão.
      </p>
      <div className="where-to-watch-links">
        {destinations.map((destination) => (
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
    </>
  );
}

export default function WhereToWatch({
  expanded = false,
}: {
  expanded?: boolean;
}) {
  if (expanded)
    return (
      <section
        className="where-to-watch-expanded"
        aria-labelledby="where-to-watch-title"
      >
        <h3 id="where-to-watch-title">
          <MonitorPlay size={16} /> Onde ver
        </h3>
        <DestinationLinks />
      </section>
    );
  return (
    <details className="where-to-watch">
      <summary>
        <MonitorPlay size={15} />
        <span>Onde ver</span>
      </summary>
      <div className="where-to-watch-panel">
        <DestinationLinks />
      </div>
    </details>
  );
}
