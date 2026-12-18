interface TitleScreenProps {
  onStart: () => void;
}

/**
 * Tela Inicial Cinematográfica usando a Key Art pintada do Ato 1 (`title_bg.jpg`).
 */
export function TitleScreen({ onStart }: TitleScreenProps) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center overflow-hidden bg-[#06090e]">
      {/* Key Art em tela cheia com zoom suave lento */}
      <img
        src="/assets/art/act1/processed/title_bg.jpg"
        alt="VEREDITO"
        className="absolute inset-0 h-full w-full scale-[1.03] object-cover object-center opacity-90"
      />

      {/* Gradiente cinematográfico para legibilidade perfeita da tipografia */}
      <div className="absolute inset-0 bg-gradient-to-t from-[#05080d]/92 via-[#070d14]/35 to-[#05080d]/70" />
      <div className="absolute inset-0 bg-gradient-to-r from-[#05080d]/75 via-transparent to-[#05080d]/45" />

      {/* Conteúdo editorial minimalista */}
      <div className="relative z-10 flex flex-col items-center px-6 text-center">
        <p className="text-[11px] tracking-[0.42em] text-cyan-200/80 uppercase">
          Ato I · Cinzas do Amanhã
        </p>
        <h1 className="font-editorial mt-2 text-6xl font-normal tracking-[0.18em] text-slate-50 drop-shadow-[0_4px_30px_rgba(0,0,0,0.85)] sm:text-7xl">
          VEREDITO
        </h1>
        <div className="mt-4 h-[1px] w-24 bg-gradient-to-r from-transparent via-amber-200/70 to-transparent" />
        <p className="font-editorial mt-4 max-w-md text-lg italic text-slate-200/85 sm:text-xl">
          “A Terra observa em silêncio o que restou de nós.”
        </p>

        <button
          type="button"
          onClick={onStart}
          className="mt-8 rounded-full border border-amber-200/55 bg-slate-950/65 px-9 py-3 text-xs font-medium tracking-[0.28em] text-amber-100 uppercase shadow-[0_0_32px_rgba(126,232,250,0.22)] backdrop-blur-md transition hover:scale-105 hover:border-cyan-200/80 hover:bg-cyan-950/55 active:scale-95"
        >
          Iniciar Jornada
        </button>
      </div>
    </div>
  );
}

