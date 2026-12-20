import { Loader2 } from "lucide-react";

export default function LoadingSpinner({ fullScreen = false, label = "Loading..." }) {
  return (
    <div className={fullScreen ? "spinner-screen" : "spinner-inline"}>
      <Loader2 size={28} className="spin" />
      <span>{label}</span>
    </div>
  );
}