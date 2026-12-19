import { useEffect, useRef, useState } from 'react';
import type { DialogueChoiceDef, DialogueSceneDef } from './engine/MoralitySystem';
import { LEVEL_1_1 } from './levels/act1/level_1_1';
import { mobileBridge } from './mobile/MobileBridge';
import { GameEngine } from './render/GameEngine';
import { DialogueBox } from './ui/DialogueBox';
import { HUD, type JournalItem, type MemoryModalData } from './ui/HUD';
import { Letterbox } from './ui/Letterbox';
import { TitleScreen } from './ui/TitleScreen';
import { TouchOverlay } from './ui/TouchOverlay';

export default function App() {
  const hostRef = useRef<HTMLDivElement>(null);
  const engineRef = useRef<GameEngine | null>(null);

  const [banner, setBanner] = useState({
    actLabel: LEVEL_1_1.actLabel,
    title: LEVEL_1_1.actTitle,
    subtitle: LEVEL_1_1.sceneName,
  });
  const [showBanner, setShowBanner] = useState(true);
  const [letterbox, setLetterbox] = useState(0);
  const [journal, setJournal] = useState<JournalItem[]>([]);
  const [latestToast, setLatestToast] = useState<JournalItem | null>(null);
  const [memoryModal, setMemoryModal] = useState<MemoryModalData | null>(null);
  const [activeDialogue, setActiveDialogue] = useState<DialogueSceneDef | null>(null);
  const [moralitySummary, setMoralitySummary] = useState('O Guardião observa em equilíbrio');
  const [guardianAnchored, setGuardianAnchored] = useState(false);
  const [journalOpen, setJournalOpen] = useState(false);
  const [paused, setPaused] = useState(false);
  const [levelCompleted, setLevelCompleted] = useState(false);
  const [shardsFound, setShardsFound] = useState(0);
  const [prompt, setPrompt] = useState<{ label: string; actionKey: string } | null>(null);
  const [isPortrait, setIsPortrait] = useState(mobileBridge.isPortrait());
  const [showTouchControls, setShowTouchControls] = useState(true);
  const [muted, setMuted] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [engineReady, setEngineReady] = useState(false);
  const [started, setStarted] = useState(false);
  const canFullscreen = typeof document !== 'undefined' && !!document.documentElement.requestFullscreen;

  useEffect(() => {
    const onResize = () => setIsPortrait(mobileBridge.isPortrait());
    const onFullscreenChange = () => setIsFullscreen(!!document.fullscreenElement);
    const preventGesture = (e: Event) => e.preventDefault();

    window.addEventListener('resize', onResize);
    window.visualViewport?.addEventListener('resize', onResize);
    document.addEventListener('fullscreenchange', onFullscreenChange);
    // Bloqueia apenas gesto de pinça de página do Safari iOS (câmera cinematográfica do jogo continua intacta!)
    document.addEventListener('gesturestart', preventGesture, { passive: false });
    document.addEventListener('gesturechange', preventGesture, { passive: false });
    document.addEventListener('gestureend', preventGesture, { passive: false });

    return () => {
      window.removeEventListener('resize', onResize);
      window.visualViewport?.removeEventListener('resize', onResize);
      document.removeEventListener('fullscreenchange', onFullscreenChange);
      document.removeEventListener('gesturestart', preventGesture);
      document.removeEventListener('gesturechange', preventGesture);
      document.removeEventListener('gestureend', preventGesture);
    };
  }, []);

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;

    const engine = new GameEngine();
    engineRef.current = engine;
    setEngineReady(true);

    let toastTimer: number | undefined;
    let bannerTimer: number | undefined;

    const offBanner = engine.events.on('camera:banner', (data) => {
      setBanner(data);
      setShowBanner(true);
      window.clearTimeout(bannerTimer);
      bannerTimer = window.setTimeout(() => setShowBanner(false), 4600);
    });

    const offLetterbox = engine.events.on('camera:letterbox', ({ amount }) => {
      setLetterbox(amount);
    });

    const offJournal = engine.events.on('journal:entry', (entry) => {
      setJournal((prev) => (prev.some((i) => i.id === entry.id) ? prev : [...prev, entry]));
      setLatestToast(entry);
      window.clearTimeout(toastTimer);
      toastTimer = window.setTimeout(() => setLatestToast(null), 5000);
    });

    const offMemory = engine.events.on('memory:discovered', (mem) => {
      setMemoryModal({ title: mem.title, text: mem.text });
      engine.setPaused(true);
    });

    const offShard = engine.events.on('shard:collected', ({ total }) => {
      setShardsFound(total);
    });

    const offPrompt = engine.events.on('prompt:update', (p) => {
      setPrompt(p ? { label: p.label, actionKey: p.actionKey } : null);
    });

    const offComplete = engine.events.on('level:complete', () => {
      setLevelCompleted(true);
      engine.setPaused(true);
    });

    const offDialogueOpen = engine.events.on('dialogue:open', ({ scene }) => {
      setActiveDialogue(scene);
      engine.setPaused(true);
    });

    const offDialogueClose = engine.events.on('dialogue:close', () => {
      setActiveDialogue(null);
    });

    const offMorality = engine.events.on('morality:update', ({ summary }) => {
      setMoralitySummary(summary);
    });

    const offAnchor = engine.events.on('guardian:anchor', ({ anchored }) => {
      setGuardianAnchored(anchored);
    });

    void engine.mount(host).then(() => {
      engine.setPaused(true);
    });

    return () => {
      window.clearTimeout(toastTimer);
      window.clearTimeout(bannerTimer);
      offBanner();
      offLetterbox();
      offJournal();
      offMemory();
      offShard();
      offPrompt();
      offComplete();
      offDialogueOpen();
      offDialogueClose();
      offMorality();
      offAnchor();
      engine.destroy();
      engineRef.current = null;
    };
  }, []);

  const handleCloseMemory = () => {
    setMemoryModal(null);
    engineRef.current?.setPaused(paused || journalOpen || !!activeDialogue);
  };

  const handleToggleJournal = () => {
    setJournalOpen((prev) => {
      const next = !prev;
      engineRef.current?.setPaused(next || paused || !!memoryModal || !!activeDialogue);
      return next;
    });
  };

  const handleTogglePause = () => {
    setPaused((prev) => {
      const next = !prev;
      engineRef.current?.setPaused(next || journalOpen || !!memoryModal || !!activeDialogue);
      return next;
    });
  };

  const handleDialogueChoose = (choice: DialogueChoiceDef) => {
    engineRef.current?.resolveDialogueChoice(choice);
  };

  const handleDialogueComplete = () => {
    setActiveDialogue(null);
    engineRef.current?.closeDialogue();
  };

  const handleRestart = () => {
    setPaused(false);
    setLevelCompleted(false);
    setJournalOpen(false);
    setMemoryModal(null);
    setActiveDialogue(null);
    setMoralitySummary('O Guardião observa em equilíbrio');
    setGuardianAnchored(false);
    setJournal([]);
    setLatestToast(null);
    setShardsFound(0);
    engineRef.current?.setPaused(false);
    engineRef.current?.restartLevel();
  };

  const handleStartGame = () => {
    setStarted(true);
    engineRef.current?.audio.unlock();
    engineRef.current?.setPaused(false);
  };

  const handleToggleFullscreen = () => {
    try {
      if (!document.fullscreenElement) {
        void document.documentElement.requestFullscreen?.();
      } else {
        void document.exitFullscreen?.();
      }
    } catch {
      // Ignore on unsupported browsers
    }
  };

  return (
    <main className="fixed inset-0 h-[100dvh] w-[100dvw] overflow-hidden bg-[#070a0f] select-none touch-none">
      {/* Canvas WebGL2 (PixiJS v8) */}
      <div ref={hostRef} className="h-full w-full" />

      {/* Tela Inicial Cinematográfica com a Key Art */}
      {!started && <TitleScreen onStart={handleStartGame} />}

      {/* Barras cinematográficas de câmera */}
      {started && <Letterbox amount={letterbox} />}

      {/* Controles 100% Mobile (paisagem) */}
      {started && engineReady && showTouchControls && !paused && !journalOpen && !memoryModal && !activeDialogue && !levelCompleted && engineRef.current && (
        <TouchOverlay
          input={engineRef.current.input}
          hasInteractPrompt={!!prompt}
          interactLabel={prompt?.label}
          guardianAnchored={guardianAnchored}
        />
      )}

      {/* Caixa de Diálogo Minimalista & Escolhas Morais (T1.1) */}
      {started && activeDialogue && !paused && !journalOpen && !memoryModal && (
        <DialogueBox
          scene={activeDialogue}
          onChoose={handleDialogueChoose}
          onComplete={handleDialogueComplete}
        />
      )}

      {/* Prompt discreto no desktop quando controles touch estiverem ocultos */}
      {started && !showTouchControls && prompt && !memoryModal && !activeDialogue && !paused && (
        <div className="pointer-events-none fixed bottom-24 left-1/2 z-30 -translate-x-1/2">
          <div className="hud-glass flex items-center gap-2 rounded-full px-4 py-1.5 text-xs tracking-[0.16em] text-cyan-100 uppercase">
            <span className="rounded bg-cyan-200/20 px-1.5 py-0.5 text-[10px] font-semibold">
              {prompt.actionKey}
            </span>
            {prompt.label}
          </div>
        </div>
      )}

      {/* HUD Editorial Ultra-Minimalista */}
      {started && (
        <HUD
        actLabel={banner.actLabel}
        actTitle={banner.title}
        sceneName={banner.subtitle}
        showBanner={showBanner}
        journal={journal}
        latestToast={latestToast}
        moralitySummary={moralitySummary}
        memoryModal={memoryModal}
        onCloseMemory={handleCloseMemory}
        journalOpen={journalOpen}
        onToggleJournal={handleToggleJournal}
        paused={paused}
        onTogglePause={handleTogglePause}
        onRestart={handleRestart}
        levelCompleted={levelCompleted}
        shardsFound={shardsFound}
        shardsTotal={LEVEL_1_1.shards.length}
        isPortrait={isPortrait}
        showTouchControls={showTouchControls}
        onToggleTouchControls={() => setShowTouchControls((v) => !v)}
        guardianAnchored={guardianAnchored}
        muted={muted}
        onToggleMute={() => {
          const next = engineRef.current?.toggleMute() ?? !muted;
          setMuted(next);
        }}
        canFullscreen={canFullscreen}
        isFullscreen={isFullscreen}
        onToggleFullscreen={handleToggleFullscreen}
      />
      )}
    </main>
  );
}
