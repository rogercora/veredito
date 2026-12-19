import { useEffect, useRef, useState } from 'react';
import type { InputManager } from '../input/InputManager';

interface TouchOverlayProps {
  input: InputManager;
  hasInteractPrompt: boolean;
  interactLabel?: string;
  guardianAnchored?: boolean;
}

/**
 * Controles 100% Mobile (Paisagem) com Multi-Touch isolado:
 * - Esquerda: Joystick FLUTUANTE estilo PUBG Mobile (nasce onde o polegar tocar,
 *   rastreamento síncrono via useRef sem lag/pulo de coordenada, volta ao guia sutil ao soltar).
 * - Direita: Arco ergonômico compacto com:
 *   - RAIO (Segure e arraste para mirar em CÂMERA LENTA, ou toque rápido para disparo imediato!)
 *   - PULSO (Revela plataformas espectrais e atordoa drones)
 *   - DASH (Impulso rápido)
 *   - PULAR (Botão principal isolado por pointerId)
 *   - INTERAGIR (Contextual)
 */
export function TouchOverlay({
  input,
  hasInteractPrompt,
  interactLabel,
  guardianAnchored = false,
}: TouchOverlayProps) {
  const [stick, setStick] = useState({
    active: false,
    originX: 0,
    originY: 0,
    knobX: 0,
    knobY: 0,
  });

  const [aimStick, setAimStick] = useState({
    active: false,
    originX: 0,
    originY: 0,
    knobX: 0,
    knobY: 0,
  });

  // Refs síncronas: eliminam atraso de render do React e saltos no joystick/mira
  const stickPointerId = useRef<number | null>(null);
  const stickOriginRef = useRef({ x: 0, y: 0 });
  const aimPointerId = useRef<number | null>(null);
  const aimOriginRef = useRef({ x: 0, y: 0 });
  const aimAngleRef = useRef<number | null>(null);
  const jumpPointerId = useRef<number | null>(null);

  const maxRadius = 46;

  // Garante liberação limpa se a aba perder foco ou app for minimizado
  useEffect(() => {
    const resetAll = () => {
      stickPointerId.current = null;
      aimPointerId.current = null;
      aimAngleRef.current = null;
      jumpPointerId.current = null;
      setStick({ active: false, originX: 0, originY: 0, knobX: 0, knobY: 0 });
      setAimStick({ active: false, originX: 0, originY: 0, knobX: 0, knobY: 0 });
      input.setTouchAxis(0, false);
      input.setTouchJump(false);
    };
    const onVisibility = () => {
      if (document.hidden) resetAll();
    };
    window.addEventListener('blur', resetAll);
    document.addEventListener('visibilitychange', onVisibility);
    return () => {
      window.removeEventListener('blur', resetAll);
      document.removeEventListener('visibilitychange', onVisibility);
      resetAll();
    };
  }, [input]);

  // --- Joystick Esquerdo Flutuante (estilo PUBG Mobile) ---
  const onLeftDown = (e: React.PointerEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    if (stickPointerId.current !== null) return;
    stickPointerId.current = e.pointerId;
    try {
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch {
      // Ignore capture errors on synthetic pointers
    }
    const vw = window.innerWidth || 800;
    const vh = window.innerHeight || 400;
    const ox = Math.max(58, Math.min(vw * 0.44, e.clientX));
    const oy = Math.max(80, Math.min(vh - 58, e.clientY));
    stickOriginRef.current = { x: ox, y: oy };
    setStick({ active: true, originX: ox, originY: oy, knobX: 0, knobY: 0 });
    input.setTouchAxis(0, false);
  };

  const onLeftMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (stickPointerId.current !== e.pointerId) return;
    e.preventDefault();
    const dx = e.clientX - stickOriginRef.current.x;
    const dy = e.clientY - stickOriginRef.current.y;
    const dist = Math.hypot(dx, dy);
    const clamped = Math.min(dist, maxRadius);
    const angle = Math.atan2(dy, dx);
    const kx = dist > 0.5 ? Math.cos(angle) * clamped : 0;
    const ky = dist > 0.5 ? Math.sin(angle) * clamped : 0;
    const normX = Math.abs(kx / maxRadius) < 0.16 ? 0 : kx / maxRadius;
    const crouch = ky / maxRadius > 0.52;
    setStick((prev) => ({ ...prev, knobX: kx, knobY: ky }));
    input.setTouchAxis(normX, crouch);
  };

  const onLeftEnd = (e: React.PointerEvent<HTMLDivElement>) => {
    if (stickPointerId.current !== e.pointerId) return;
    stickPointerId.current = null;
    setStick((prev) => ({ ...prev, active: false, knobX: 0, knobY: 0 }));
    input.setTouchAxis(0, false);
  };

  // --- Botão RAIO com Mira Tátil em Câmera Lenta ---
  const onBoltDown = (e: React.PointerEvent<HTMLButtonElement>) => {
    e.preventDefault();
    e.stopPropagation();
    if (aimPointerId.current !== null) return;
    aimPointerId.current = e.pointerId;
    try {
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch {
      // Ignore capture errors
    }
    aimOriginRef.current = { x: e.clientX, y: e.clientY };
    aimAngleRef.current = null;
    setAimStick({ active: true, originX: e.clientX, originY: e.clientY, knobX: 0, knobY: 0 });
    input.setBoltAim(true, null);
  };

  const onBoltMove = (e: React.PointerEvent<HTMLButtonElement>) => {
    if (aimPointerId.current !== e.pointerId) return;
    e.preventDefault();
    const dx = e.clientX - aimOriginRef.current.x;
    const dy = e.clientY - aimOriginRef.current.y;
    const dist = Math.hypot(dx, dy);
    const clamped = Math.min(dist, 44);
    const angle = dist > 10 ? Math.atan2(dy, dx) : null;
    aimAngleRef.current = angle;
    setAimStick((prev) => ({
      ...prev,
      knobX: angle !== null ? Math.cos(angle) * clamped : 0,
      knobY: angle !== null ? Math.sin(angle) * clamped : 0,
    }));
    input.setBoltAim(true, angle);
  };

  const onBoltEnd = (e: React.PointerEvent<HTMLButtonElement>) => {
    if (aimPointerId.current !== e.pointerId) return;
    aimPointerId.current = null;
    const finalAngle = aimAngleRef.current;
    aimAngleRef.current = null;
    setAimStick((prev) => ({ ...prev, active: false, knobX: 0, knobY: 0 }));
    input.releaseBoltAim(finalAngle);
  };

  // --- Botão PULAR isolado por pointerId ---
  const onJumpDown = (e: React.PointerEvent<HTMLButtonElement>) => {
    e.preventDefault();
    e.stopPropagation();
    if (jumpPointerId.current !== null) return;
    jumpPointerId.current = e.pointerId;
    try {
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch {
      // Ignore capture errors
    }
    input.setTouchJump(true);
  };

  const onJumpEnd = (e: React.PointerEvent<HTMLButtonElement>) => {
    if (jumpPointerId.current !== e.pointerId) return;
    jumpPointerId.current = null;
    input.setTouchJump(false);
  };

  const preventMenu = (e: React.MouseEvent) => e.preventDefault();

  return (
    <div
      className="game-touch-layer pointer-events-none fixed inset-0 z-30 select-none touch-none"
      onContextMenu={preventMenu}
    >
      {/* Metade esquerda: Joystick flutuante (nasce em qualquer toque nessa área!) */}
      <div
        className="pointer-events-auto absolute bottom-0 left-0 top-14 w-[46%] touch-none"
        onPointerDown={onLeftDown}
        onPointerMove={onLeftMove}
        onPointerUp={onLeftEnd}
        onPointerCancel={onLeftEnd}
        onLostPointerCapture={onLeftEnd}
        onContextMenu={preventMenu}
      >
        {!stick.active && (
          <div
            className="pointer-events-none absolute flex h-20 w-20 items-center justify-center rounded-full border border-cyan-200/20 bg-slate-950/25 sm:h-24 sm:w-24"
            style={{
              left: 'calc(var(--safe-left) + 22px)',
              bottom: 'calc(var(--safe-bottom) + 22px)',
            }}
          >
            <div className="h-8 w-8 rounded-full border border-cyan-100/25 bg-cyan-200/10 sm:h-9 sm:w-9" />
          </div>
        )}

        {stick.active && (
          <div
            className="pointer-events-none fixed -ml-14 -mt-14 flex h-28 w-28 items-center justify-center rounded-full border border-cyan-200/45 bg-slate-950/42 backdrop-blur-[2px]"
            style={{ left: stick.originX, top: stick.originY }}
          >
            <div
              className="h-11 w-11 rounded-full border border-cyan-100/70 bg-cyan-200/28 shadow-[0_0_18px_rgba(126,232,250,0.4)]"
              style={{ transform: `translate(${stick.knobX}px, ${stick.knobY}px)` }}
            />
          </div>
        )}
      </div>

      {/* Metade direita: Botão Ancorar/Chamar + Arco Ergonômico Compacto */}
      <div
        className="pointer-events-none fixed flex flex-col items-end gap-2 sm:gap-2.5"
        style={{
          right: 'calc(var(--safe-right) + 18px)',
          bottom: 'calc(var(--safe-bottom) + 18px)',
        }}
      >
        <button
          type="button"
          onContextMenu={preventMenu}
          onPointerDown={(e) => {
            e.preventDefault();
            e.stopPropagation();
            input.triggerTouchAnchor();
          }}
          className={`pointer-events-auto flex h-9 items-center gap-1.5 rounded-full border px-3.5 text-[9px] font-medium tracking-[0.16em] uppercase backdrop-blur-sm transition active:scale-95 touch-none sm:h-10 sm:text-[10px] ${
            guardianAnchored
              ? 'border-amber-200/75 bg-amber-300/20 text-amber-100 shadow-[0_0_20px_rgba(244,201,122,0.38)]'
              : 'border-cyan-200/35 bg-slate-950/55 text-cyan-100/90'
          }`}
        >
          <span
            className={`h-1.5 w-1.5 rounded-full ${
              guardianAnchored ? 'bg-amber-200 shadow-[0_0_8px_rgba(253,230,138,0.9)]' : 'bg-cyan-200/80'
            }`}
          />
          {guardianAnchored ? 'Chamar' : 'Ancorar'}
        </button>

        <div className="pointer-events-none flex items-end gap-2 sm:gap-2.5">
        {hasInteractPrompt && (
          <button
            type="button"
            onContextMenu={preventMenu}
            onPointerDown={(e) => {
              e.preventDefault();
              e.stopPropagation();
              input.triggerTouchInteract();
            }}
            className="pointer-events-auto mb-2.5 flex h-11 items-center gap-2 rounded-full border border-amber-200/55 bg-slate-950/75 px-3.5 text-[10px] tracking-[0.16em] text-amber-100 uppercase shadow-[0_0_20px_rgba(244,201,122,0.28)] backdrop-blur-md active:scale-95 touch-none sm:mb-3 sm:h-12 sm:px-4 sm:text-[11px]"
          >
            <span className="h-2 w-2 rounded-full bg-amber-300" />
            {interactLabel || 'Observar'}
          </button>
        )}

        {/* Coluna Esquerda do Arco: Pulso + Raio (Mira Lenta) */}
        <div className="flex flex-col items-center gap-2 pb-1 sm:gap-2.5">
          <button
            type="button"
            onContextMenu={preventMenu}
            onPointerDown={(e) => {
              e.preventDefault();
              e.stopPropagation();
              input.triggerTouchPulse();
            }}
            className="pointer-events-auto flex h-11 w-11 items-center justify-center rounded-full border border-cyan-200/35 bg-slate-950/55 text-[9px] tracking-[0.12em] text-cyan-100 uppercase backdrop-blur-sm active:scale-90 touch-none sm:h-12 sm:w-12 sm:text-[10px]"
          >
            Pulso
          </button>

          <button
            type="button"
            onContextMenu={preventMenu}
            onPointerDown={onBoltDown}
            onPointerMove={onBoltMove}
            onPointerUp={onBoltEnd}
            onPointerCancel={onBoltEnd}
            onLostPointerCapture={onBoltEnd}
            className={`pointer-events-auto relative flex h-[58px] w-[58px] flex-col items-center justify-center rounded-full border text-[9px] font-medium tracking-[0.12em] uppercase backdrop-blur-sm transition touch-none sm:h-16 sm:w-16 sm:text-[10px] ${
              aimStick.active
                ? 'scale-110 border-amber-200/85 bg-cyan-400/25 text-amber-100 shadow-[0_0_28px_rgba(126,232,250,0.55)]'
                : 'border-cyan-200/50 bg-slate-950/55 text-cyan-100 shadow-[0_0_16px_rgba(126,232,250,0.2)]'
            }`}
          >
            <span>Raio</span>
            <span className="text-[7px] opacity-65 sm:text-[8px]">arraste</span>
            {aimStick.active && (
              <span
                className="pointer-events-none absolute h-3.5 w-3.5 rounded-full border border-amber-100/80 bg-cyan-200/60"
                style={{ transform: `translate(${aimStick.knobX * 0.65}px, ${aimStick.knobY * 0.65}px)` }}
              />
            )}
          </button>
        </div>

        {/* Coluna Direita do Arco: Dash + Pular */}
        <div className="flex flex-col items-center gap-2 sm:gap-2.5">
          <button
            type="button"
            onContextMenu={preventMenu}
            onPointerDown={(e) => {
              e.preventDefault();
              e.stopPropagation();
              input.triggerTouchDash();
            }}
            className="pointer-events-auto flex h-11 w-11 items-center justify-center rounded-full border border-slate-200/35 bg-slate-950/55 text-[9px] tracking-[0.12em] text-slate-100 uppercase backdrop-blur-sm active:scale-90 touch-none sm:h-12 sm:w-12 sm:text-[10px]"
          >
            Dash
          </button>

          <button
            type="button"
            onContextMenu={preventMenu}
            onPointerDown={onJumpDown}
            onPointerUp={onJumpEnd}
            onPointerCancel={onJumpEnd}
            onLostPointerCapture={onJumpEnd}
            className="pointer-events-auto flex h-[66px] w-[66px] items-center justify-center rounded-full border border-cyan-100/45 bg-slate-950/55 text-[11px] font-medium tracking-[0.16em] text-slate-50 uppercase shadow-[0_0_20px_rgba(126,232,250,0.18)] backdrop-blur-sm active:scale-95 active:bg-cyan-200/20 touch-none sm:h-[74px] sm:w-[74px] sm:text-xs"
          >
            Pular
          </button>
        </div>
        </div>
      </div>
    </div>
  );
}
