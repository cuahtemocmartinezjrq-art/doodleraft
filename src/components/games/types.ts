import type { AdventureGameConfig } from '@/lib/goalToPlay';

export type TrialOutcome = 'independent' | 'prompted' | 'incorrect';

export interface PlayableGameProps {
  config: AdventureGameConfig;
  variant?: string;
  onTrial: (outcome: TrialOutcome, responseMs?: number, cue?: string) => void;
  onComplete: (note?: string) => void;
  onPromptMessage?: (text: string) => void;
}
