import {ExternalLink,MonitorPlay} from 'lucide-react';
import './where-to-watch.css';

const destinations=[
  {label:'HesGoal',url:'https://hes-goal.watch/'},
  {label:'Futemax',url:'https://futemax.consulting/'},
];

export default function WhereToWatch(){
  return <details className="where-to-watch">
    <summary><MonitorPlay size={15}/><span>Onde ver</span></summary>
    <div className="where-to-watch-panel">
      <p>Abre um serviço externo para procurar este jogo. A ARENA não confirma disponibilidade nem direitos de transmissão.</p>
      <div className="where-to-watch-links">{destinations.map(destination=><a key={destination.label} href={destination.url} target="_blank" rel="noopener noreferrer">{destination.label}<ExternalLink size={13}/></a>)}</div>
    </div>
  </details>;
}
