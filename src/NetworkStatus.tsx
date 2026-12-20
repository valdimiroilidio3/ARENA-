import { useEffect, useState } from "react";
import { WifiOff } from "lucide-react";
import "./runtime.css";
export default function NetworkStatus() {
  const [online, setOnline] = useState(() =>
    typeof navigator === "undefined" ? true : navigator.onLine,
  );
  useEffect(() => {
    const onlineHandler = () => setOnline(true);
    const offlineHandler = () => setOnline(false);
    window.addEventListener("online", onlineHandler);
    window.addEventListener("offline", offlineHandler);
    return () => {
      window.removeEventListener("online", onlineHandler);
      window.removeEventListener("offline", offlineHandler);
    };
  }, []);
  return online ? null : (
    <div className="arena-offline-banner" role="status" aria-live="polite">
      <WifiOff size={16} />
      <span>
        Estás offline. Vamos mostrar os últimos dados guardados quando
        existirem.
      </span>
    </div>
  );
}
