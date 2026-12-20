import React from "react";
import { RefreshCw, ShieldAlert } from "lucide-react";
import "./runtime.css";

type State = { failed: boolean };
export default class AppErrorBoundary extends React.Component<
  React.PropsWithChildren,
  State
> {
  state: State = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  componentDidCatch(error: Error) {
    console.error("ARENA application render failed", error);
  }
  render() {
    if (this.state.failed)
      return (
        <main className="arena-fatal" role="alert">
          <div className="arena-fatal-mark">A</div>
          <ShieldAlert size={28} />
          <h1>Não foi possível abrir a ARENA</h1>
          <p>
            Ocorreu um erro ao carregar esta página. Tenta novamente; se
            estiveres offline, verifica a ligação à internet.
          </p>
          <button onClick={() => window.location.reload()}>
            <RefreshCw size={16} /> Tentar novamente
          </button>
        </main>
      );
    return this.props.children;
  }
}
