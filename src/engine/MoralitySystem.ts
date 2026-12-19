import type { GuardianMood } from '../entities/Guardian';

export type MoralAxis = 'care' | 'selfish' | 'fear' | 'courage';

export interface DialogueChoiceDef {
  id: string;
  label: string;
  sublabel?: string;
  axis: MoralAxis;
  delta?: number;
  guardianMood: GuardianMood;
  journalTitle: string;
  journalQuote: string;
  responseLine: string;
  flagKey?: string;
  flagValue?: string;
}

export interface DialogueSceneDef {
  id: string;
  speaker: string;
  lines: string[];
  choices?: DialogueChoiceDef[];
}

export interface MoralitySnapshot {
  scores: Record<MoralAxis, number>;
  flags: Record<string, string>;
}

const EMPTY_SCORES: Record<MoralAxis, number> = {
  care: 0,
  selfish: 0,
  fear: 0,
  courage: 0,
};

/**
 * Sistema Moral silencioso do Guardião.
 * Não exibe barras nem números crus ao jogador — traduz escolhas em luz,
 * distância emocional e frases poéticas no Diário.
 */
export class MoralitySystem {
  private scores: Record<MoralAxis, number> = { ...EMPTY_SCORES };
  private flags: Record<string, string> = {};

  recordChoice(choice: DialogueChoiceDef): void {
    this.scores[choice.axis] = (this.scores[choice.axis] ?? 0) + (choice.delta ?? 1);
    if (choice.flagKey && choice.flagValue !== undefined) {
      this.flags[choice.flagKey] = choice.flagValue;
    }
  }

  getDominantAxis(): MoralAxis | 'balanced' {
    const entries = (Object.entries(this.scores) as Array<[MoralAxis, number]>).sort(
      (a, b) => b[1] - a[1],
    );
    const [topAxis, topScore] = entries[0];
    const secondScore = entries[1]?.[1] ?? 0;
    if (topScore <= 0 || topScore === secondScore) {
      return 'balanced';
    }
    return topAxis;
  }

  getPoeticSummary(): string {
    switch (this.getDominantAxis()) {
      case 'care':
        return 'A luz se inclina com calor';
      case 'selfish':
        return 'O silêncio criou distância';
      case 'courage':
        return 'A chama avança sem hesitar';
      case 'fear':
        return 'A vigília ainda observa em alerta';
      default:
        return 'O Guardião observa em equilíbrio';
    }
  }

  getFlag(key: string): string | undefined {
    return this.flags[key];
  }

  reset(): void {
    this.scores = { ...EMPTY_SCORES };
    this.flags = {};
  }

  serialize(): MoralitySnapshot {
    return {
      scores: { ...this.scores },
      flags: { ...this.flags },
    };
  }

  deserialize(snap: MoralitySnapshot): void {
    this.scores = {
      care: Number(snap?.scores?.care) || 0,
      selfish: Number(snap?.scores?.selfish) || 0,
      fear: Number(snap?.scores?.fear) || 0,
      courage: Number(snap?.scores?.courage) || 0,
    };
    this.flags = snap?.flags ? { ...snap.flags } : {};
  }
}

