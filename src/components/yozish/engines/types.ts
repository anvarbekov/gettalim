import type { PlayResult, Stage } from "@/lib/yozish/stages";

export interface EngineProps {
  stage: Stage;
  units: string[];
  onDone: (r: PlayResult) => void;
  /** Klaviaturada yonadigan keyingi belgi. */
  onNext: (ch: string | null) => void;
}
