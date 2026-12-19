import { useEffect, useState } from 'react';
import type { DialogueChoiceDef, DialogueSceneDef } from '../engine/MoralitySystem';

interface DialogueBoxProps {
  scene: DialogueSceneDef;
  onChoose: (choice: DialogueChoiceDef) => void;
  onComplete: () => void;
}

/**
 * Caixa de Diálogo Minimalista & Escolhas Morais (fiel à estética editorial do Ato 1).
 * Sem barras de karma nem números de RPG — apenas texto curto, respiro e escolhas com peso.
 */
export function DialogueBox({ scene, onChoose, onComplete }: DialogueBoxProps) {
  const [lineIndex, setLineIndex] = useState(0);
  const [selectedChoice, setSelectedChoice] = useState<DialogueChoiceDef | null>(null);

  useEffect(() => {
    setLineIndex(0);
    setSelectedChoice(null);
  }, [scene.id]);

  const isLastLine = lineIndex >= Math.max(0, scene.lines.length - 1);
  const showChoices = !selectedChoice && isLastLine && !!scene.choices?.length;
  const activeText = selectedChoice
    ? selectedChoice.responseLine
    : scene.lines[lineIndex] ?? '';

  const handleAdvance = () => {
    if (selectedChoice) {
      onComplete();
      return;
    }
    if (!isLastLine) {
      setLineIndex((i) => i + 1);
      return;
    }
    if (!scene.choices?.length) {
      onComplete();
    }
  };

  const handleSelectChoice = (choice: DialogueChoiceDef) => {
    if (selectedChoice) return;
    setSelectedChoice(choice);
    onChoose(choice);
  };

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (showChoices && scene.choices) {
        const idx = Number(e.key) - 1;
        if (idx >= 0 && idx < scene.choices.length) {
          e.preventDefault();
          handleSelectChoice(scene.choices[idx]);
          return;
        }
      }
      if (!showChoices && (e.code === 'Enter' || e.code === 'Space' || e.code === 'KeyE')) {
        e.preventDefault();
        handleAdvance();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  });

  return (
    <div
      className="pointer-events-auto fixed inset-x-0 bottom-0 z-50 flex justify-center px-4"
      style={{ paddingBottom: 'calc(var(--safe-bottom) + 22px)' }}
    >
      <div className="hud-glass-warm w-full max-w-2xl rounded-2xl border border-amber-200/25 px-5 py-4 shadow-2xl sm:px-6 sm:py-5">
        <div className="flex items-center justify-between gap-3">
          <p className="text-[10px] tracking-[0.28em] text-amber-200/80 uppercase">
            {scene.speaker}
          </p>
          {scene.lines.length > 1 && !selectedChoice && (
            <span className="text-[10px] tracking-[0.2em] text-slate-400">
              {lineIndex + 1}/{scene.lines.length}
            </span>
          )}
        </div>

        <p className="font-editorial mt-2 text-lg leading-relaxed text-slate-50 sm:text-xl">
          {activeText}
        </p>

        {showChoices && scene.choices && (
          <div className="mt-4 flex flex-col gap-2">
            {scene.choices.map((choice, idx) => (
              <button
                key={choice.id}
                type="button"
                onClick={() => handleSelectChoice(choice)}
                className="group flex w-full items-center gap-3 rounded-xl border border-slate-200/15 bg-slate-950/55 px-4 py-2.5 text-left transition hover:border-amber-200/55 hover:bg-amber-200/10 active:scale-[0.99]"
              >
                <span className="hidden h-5 w-5 shrink-0 items-center justify-center rounded-full border border-amber-200/35 text-[10px] text-amber-200/80 sm:flex">
                  {idx + 1}
                </span>
                <span className="flex flex-col">
                  <span className="text-xs leading-snug tracking-wide text-slate-100 group-hover:text-amber-50 sm:text-sm">
                    {choice.label}
                  </span>
                  {choice.sublabel && (
                    <span className="text-[11px] text-slate-400">{choice.sublabel}</span>
                  )}
                </span>
              </button>
            ))}
          </div>
        )}

        {!showChoices && (
          <div className="mt-4 flex justify-end">
            <button
              type="button"
              onClick={handleAdvance}
              className="rounded-full border border-amber-200/45 bg-amber-200/10 px-5 py-1.5 text-[11px] tracking-[0.22em] text-amber-100 uppercase transition hover:border-cyan-200/60 hover:bg-cyan-200/10 active:scale-95"
            >
              {selectedChoice || isLastLine ? 'Continuar' : 'Avançar'}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
