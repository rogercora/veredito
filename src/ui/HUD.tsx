import { BookOpen, Maximize2, Minimize2, Pause, Play, RotateCcw, Smartphone, Volume2, VolumeX } from 'lucide-react';

export interface JournalItem {
  id: string;
  title: string;
  quote: string;
  mood: string;
}

export interface MemoryModalData {
  title: string;
  text: string;
}

interface HUDProps {
  actLabel: string;
  actTitle: string;
  sceneName: string;
  showBanner: boolean;
  journal: JournalItem[];
  latestToast: JournalItem | null;
  moralitySummary?: string;
  memoryModal: MemoryModalData | null;
  onCloseMemory: () => void;
  journalOpen: boolean;
  onToggleJournal: () => void;
  paused: boolean;
  onTogglePause: () => void;
  onRestart: () => void;
  levelCompleted: boolean;
  shardsFound: number;
  shardsTotal: number;
  isPortrait: boolean;
  showTouchControls: boolean;
  onToggleTouchControls: () => void;
  guardianAnchored?: boolean;
  muted: boolean;
  onToggleMute: () => void;
  canFullscreen?: boolean;
  isFullscreen?: boolean;
  onToggleFullscreen?: () => void;
}

export function HUD({
  actLabel,
  actTitle,
  sceneName,
  showBanner,
  journal,
  latestToast,
  moralitySummary,
  memoryModal,
  onCloseMemory,
  journalOpen,
  onToggleJournal,
  paused,
  onTogglePause,
  onRestart,
  levelCompleted,
  shardsFound,
  shardsTotal,
  isPortrait,
  showTouchControls,
  onToggleTouchControls,
  guardianAnchored = false,
  muted,
  onToggleMute,
  canFullscreen,
  isFullscreen,
  onToggleFullscreen,
}: HUDProps) {
  return (
    <div className="pointer-events-none fixed inset-0 z-40 flex flex-col justify-between">
      {/* Barra Superior Minimalista (fiel à arte conceitual do Capítulo 1) */}
      <div
        className="flex items-start justify-between"
        style={{
          paddingTop: 'calc(var(--safe-top) + 18px)',
          paddingLeft: 'calc(var(--safe-left) + 24px)',
          paddingRight: 'calc(var(--safe-right) + 24px)',
        }}
      >
        {/* Título Editorial à Esquerda */}
        <div
          className={`transition-opacity duration-1000 ${
            showBanner ? 'opacity-100' : 'opacity-65'
          }`}
        >
          <p className="text-[10px] tracking-[0.28em] text-cyan-100/75 uppercase">{actLabel}</p>
          <h1 className="font-editorial -mt-1 text-3xl font-normal tracking-wide text-slate-50 sm:text-4xl">
            {actTitle}
          </h1>
          <div className="mt-1.5 h-[1px] w-10 bg-cyan-200/45" />
          <p
            className={`mt-1.5 text-[11px] tracking-[0.16em] text-slate-300/70 transition-opacity duration-700 ${
              showBanner ? 'opacity-100' : 'opacity-0'
            }`}
          >
            1-1 · {sceneName}
          </p>
        </div>

        {/* 5 Bolinhas de Progresso do Ato no Centro (assinatura da arte conceitual) */}
        <div className="mt-2 flex items-center gap-2.5">
          {[0, 1, 2, 3, 4].map((dot) => (
            <span
              key={dot}
              className={`h-2 w-2 rounded-full transition-all ${
                dot === 0
                  ? 'bg-amber-200 shadow-[0_0_10px_rgba(244,201,122,0.85)]'
                  : 'border border-slate-200/45 bg-transparent'
              }`}
            />
          ))}
        </div>

        {/* Botões Circulares Sutis à Direita */}
        <div className="pointer-events-auto flex items-center gap-2.5">
          <button
            type="button"
            onClick={onToggleMute}
            title="Alternar som"
            className="flex h-9 w-9 items-center justify-center rounded-full border border-slate-200/25 bg-slate-950/40 text-slate-200/85 transition hover:border-cyan-200/60"
          >
            {muted ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
          </button>

          {canFullscreen && onToggleFullscreen && (
            <button
              type="button"
              onClick={onToggleFullscreen}
              title={isFullscreen ? 'Sair da tela cheia' : 'Tela cheia'}
              className="flex h-9 w-9 items-center justify-center rounded-full border border-slate-200/25 bg-slate-950/40 text-slate-200/85 transition hover:border-cyan-200/60"
            >
              {isFullscreen ? <Minimize2 className="h-4 w-4" /> : <Maximize2 className="h-4 w-4" />}
            </button>
          )}

          <button
            type="button"
            onClick={onToggleTouchControls}
            title="Alternar controles touch (teste)"
            className={`flex h-9 w-9 items-center justify-center rounded-full border transition ${
              showTouchControls
                ? 'border-cyan-200/50 bg-cyan-950/50 text-cyan-100'
                : 'border-slate-200/25 bg-slate-950/40 text-slate-300/75'
            }`}
          >
            <Smartphone className="h-4 w-4" />
          </button>

          <button
            type="button"
            onClick={onToggleJournal}
            title="Registro do Guardião"
            className="relative flex h-9 w-9 items-center justify-center rounded-full border border-slate-200/30 bg-slate-950/45 text-slate-100 transition hover:border-cyan-200/60"
          >
            <BookOpen className="h-4 w-4" />
            {journal.length > 0 && (
              <span className="absolute -right-0.5 -top-0.5 h-2 w-2 rounded-full bg-amber-300" />
            )}
          </button>

          <button
            type="button"
            onClick={onTogglePause}
            title="Pausar"
            className="flex h-9 w-9 items-center justify-center rounded-full border border-slate-200/30 bg-slate-950/45 text-slate-100 transition hover:border-cyan-200/60"
          >
            {paused ? <Play className="h-4 w-4" /> : <Pause className="h-4 w-4" />}
          </button>
        </div>
      </div>

      {/* Indicador discreto no desktop quando o Guardião está ancorado */}
      {guardianAnchored && !showTouchControls && !journalOpen && !memoryModal && !paused && (
        <div
          className="hud-glass-warm pointer-events-none fixed z-40 rounded-full px-3.5 py-1.5 text-[10px] tracking-[0.18em] text-amber-100/90 uppercase"
          style={{
            left: 'calc(var(--safe-left) + 24px)',
            bottom: 'calc(var(--safe-bottom) + 22px)',
          }}
        >
          Guardião ancorado · [G] Chamar
        </div>
      )}

      {/* Cartão "REGISTRO DO GUARDIÃO" (canto inferior direito, igual à arte conceitual) */}
      {latestToast && !journalOpen && !memoryModal && (
        <div
          className="hud-glass-warm pointer-events-none fixed z-40 max-w-[270px] rounded-xl px-4 py-3 transition-all duration-500"
          style={{
            right: 'calc(var(--safe-right) + 24px)',
            bottom: showTouchControls ? 'calc(var(--safe-bottom) + 128px)' : 'calc(var(--safe-bottom) + 24px)',
          }}
        >
          <p className="text-[9px] tracking-[0.24em] text-amber-200/80 uppercase">
            Registro do Guardião
          </p>
          <p className="font-editorial mt-1 text-base leading-snug text-slate-100">
            {latestToast.quote}
          </p>
        </div>
      )}

      {/* Modal Poético de Eco do Passado */}
      {memoryModal && (
        <div className="pointer-events-auto fixed inset-x-0 bottom-8 z-50 flex justify-center px-4">
          <div className="hud-glass max-w-xl rounded-2xl px-6 py-4 text-left shadow-2xl">
            <p className="text-[10px] tracking-[0.26em] text-cyan-200/80 uppercase">
              {memoryModal.title}
            </p>
            <p className="font-editorial mt-1.5 text-xl leading-relaxed text-slate-100">
              {memoryModal.text}
            </p>
            <div className="mt-3 flex justify-end">
              <button
                type="button"
                onClick={onCloseMemory}
                className="rounded-full border border-cyan-200/35 px-4 py-1 text-xs tracking-[0.16em] text-cyan-100 uppercase hover:bg-cyan-200/10"
              >
                Continuar
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modal do Diário do Guardião */}
      {journalOpen && (
        <div className="pointer-events-auto fixed inset-0 z-50 flex items-center justify-center bg-black/65 p-5 backdrop-blur-sm">
          <div className="hud-glass-warm hud-scrollable max-h-[82vh] w-full max-w-lg overflow-y-auto rounded-2xl p-6">
            <div className="flex items-center justify-between border-b border-amber-200/20 pb-3">
              <div>
                <p className="text-[10px] tracking-[0.26em] text-amber-200/75 uppercase">
                  Observações
                </p>
                <h2 className="font-editorial text-2xl text-slate-50">Diário do Guardião</h2>
              </div>
              <span className="text-xs tracking-widest text-cyan-200/80">
                FRAGMENTOS {shardsFound}/{shardsTotal}
              </span>
            </div>

            <p className="font-editorial mt-3 border-b border-amber-200/10 pb-2.5 text-sm italic text-amber-100/80">
              {moralitySummary || 'O Guardião observa em equilíbrio'}
            </p>

            {journal.length === 0 ? (
              <p className="font-editorial py-8 text-center text-lg text-slate-300/70">
                O Guardião apenas observa seus primeiros passos nas cinzas...
              </p>
            ) : (
              <ul className="mt-4 space-y-3">
                {journal.map((entry) => (
                  <li
                    key={entry.id}
                    className="rounded-xl border border-slate-200/10 bg-slate-950/45 p-3.5"
                  >
                    <p className="text-[10px] tracking-[0.22em] text-cyan-200/75 uppercase">
                      {entry.title}
                    </p>
                    <p className="font-editorial mt-1 text-lg text-slate-100">
                      “{entry.quote}”
                    </p>
                  </li>
                ))}
              </ul>
            )}

            <div className="mt-5 flex justify-end">
              <button
                type="button"
                onClick={onToggleJournal}
                className="rounded-full border border-slate-200/30 px-5 py-1.5 text-xs tracking-[0.2em] text-slate-100 uppercase hover:border-cyan-200/60"
              >
                Fechar
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modal de Pausa ou Conclusão do Vertical Slice (Fase 1-1) */}
      {(paused || levelCompleted) && !journalOpen && (
        <div className="pointer-events-auto fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-5 backdrop-blur-sm">
          <div className="hud-glass w-full max-w-md rounded-2xl p-6 text-center">
            <p className="text-[10px] tracking-[0.28em] text-cyan-200/80 uppercase">
              {levelCompleted ? 'Fase 1-1 Concluída' : 'Pausa'}
            </p>
            <h2 className="font-editorial mt-1 text-3xl text-slate-50">
              {levelCompleted ? 'Despertar nas Cinzas' : 'VEREDITO'}
            </h2>
            {levelCompleted && (
              <p className="font-editorial mt-2 text-lg text-slate-300">
                Ato 1 — Fase 1-1 concluída. Fragmentos coletados: {shardsFound}/{shardsTotal}.
                Suas escolhas e ações ficaram registradas no Diário do Guardião.
              </p>
            )}
            <div className="mt-6 flex items-center justify-center gap-3">
              {!levelCompleted && (
                <button
                  type="button"
                  onClick={onTogglePause}
                  className="rounded-full border border-cyan-200/45 bg-cyan-200/15 px-5 py-2 text-xs tracking-[0.2em] text-cyan-50 uppercase"
                >
                  Retomar
                </button>
              )}
              <button
                type="button"
                onClick={onRestart}
                className="flex items-center gap-2 rounded-full border border-slate-200/30 px-5 py-2 text-xs tracking-[0.2em] text-slate-100 uppercase hover:border-amber-200/60"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                Recomeçar 1-1
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Aviso elegante de modo paisagem quando aberto em pé no celular */}
      {isPortrait && (
        <div className="pointer-events-auto fixed inset-0 z-[60] flex flex-col items-center justify-center bg-[#070a0f]/95 p-8 text-center">
          <Smartphone className="h-12 w-12 rotate-90 text-cyan-200/80" />
          <h2 className="font-editorial mt-4 text-3xl text-slate-50">
            Gire o aparelho para jogar
          </h2>
          <p className="mt-2 max-w-xs text-xs leading-relaxed tracking-wider text-slate-300/75">
            VEREDITO foi desenhado em modo paisagem para oferecer a experiência cinematográfica completa.
          </p>
        </div>
      )}
    </div>
  );
}

