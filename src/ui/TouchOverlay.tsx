import { useRef, useState } from 'react';
import type { InputManager } from '../input/InputManager';

interface TouchOverlayProps {
  input: InputManager;
  hasInteractPrompt: boolean;
  interactLabel?: string;
}

/**
 * Controles 100% Mobile (Paisagem):
 * - Esquerda: Joystick flutuante dinâmico (arrastar para baixo = agachar).
 * - Direita: Arco ergonômico com:
 *   - RAIO (Segure e arraste para mirar em CÂMERA LENTA, ou toque rápido para disparo imediato!)
 *   - PULSO (Revela plataformas espectrais e atordoa drones)
 *   - DASH (Impulso rápido)
 *   - PULAR (Botão principal)
 *   - INTERAGIR (Contextual)
 */
export function TouchOverlay({ input, hasInteractPrompt, interactLabel }: TouchOverlayProps) {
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
    angle: null as number | null,
  });

  const stickPointerId = useRef<number | null>(null);
  const aimPointerId = useRef<number | null>(null);
  const maxRadius = 48;

  // --- Joystick Esquerdo ---
  const onLeftDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (stickPointerId.current !== null) return;
    stickPointerId.current = e.pointerId;
    e.currentTarget.setPointerCapture(e.pointerId);
    setStick({ active: true, originX: e.clientX, originY: e.clientY, knobX: 0, knobY: 0 });
    input.setTouchAxis(0, false);
  };

  const onLeftMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (stickPointerId.current !== e.pointerId) return;
    const dx = e.clientX - stick.originX;
    const dy = e.clientY - stick.originY;
    const dist = Math.hypot(dx, dy);
    const clamped = Math.min(dist, maxRadius);
    const angle = Math.atan2(dy, dx);
    const kx = Math.cos(angle) * clamped;
    const ky = Math.sin(angle) * clamped;
    const normX = Math.abs(kx / maxRadius) < 0.16 ? 0 : kx / maxRadius;
    const crouch = ky / maxRadius > 0.52;
    setStick((prev) => ({ ...prev, knobX: kx, knobY: ky }));
    input.setTouchAxis(normX, crouch);
  };

  const onLeftUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (stickPointerId.current !== e.pointerId) return;
    stickPointerId.current = null;
    setStick((prev) => ({ ...prev, active: false, knobX: 0, knobY: 0 }));
    input.setTouchAxis(0, false);
  };

  // --- Botão RAIO com Mira Tátil em Câmera Lenta ---
  const onBoltDown = (e: React.PointerEvent<HTMLButtonElement>) => {
    e.stopPropagation();
    aimPointerId.current = e.pointerId;
    e.currentTarget.setPointerCapture(e.pointerId);
    setAimStick({ active: true, originX: e.clientX, originY: e.clientY, knobX: 0, knobY: 0, angle: null });
    input.setBoltAim(true, null);
  };

  const onBoltMove = (e: React.PointerEvent<HTMLButtonElement>) => {
    if (aimPointerId.current !== e.pointerId) return;
    const dx = e.clientX - aimStick.originX;
    const dy = e.clientY - aimStick.originY;
    const dist = Math.hypot(dx, dy);
    const clamped = Math.min(dist, 44);
    const angle = dist > 10 ? Math.atan2(dy, dx) : null;
    setAimStick((prev) => ({
      ...prev,
      knobX: angle !== null ? Math.cos(angle) * clamped : 0,
      knobY: angle !== null ? Math.sin(angle) * clamped : 0,
      angle,
    }));
    input.setBoltAim(true, angle);
  };

  const onBoltUp = (e: React.PointerEvent<HTMLButtonElement>) => {
    if (aimPointerId.current !== e.pointerId) return;
    aimPointerId.current = null;
    const finalAngle = aimStick.angle;
    setAimStick((prev) => ({ ...prev, active: false, knobX: 0, knobY: 0, angle: null }));
    input.releaseBoltAim(finalAngle);
  };

  return (
    <div className="pointer-events-none fixed inset-0 z-30">
      {/* Metade esquerda: Joystick flutuante */}
      <div
        className="pointer-events-auto absolute bottom-0 left-0 top-16 w-[42%]"
        onPointerDown={onLeftDown}
        onPointerMove={onLeftMove}
        onPointerUp={onLeftUp}
        onPointerCancel={onLeftUp}
      >
        {!stick.active && (
          <div
            className="pointer-events-none absolute flex h-24 w-24 items-center justify-center rounded-full border border-cyan-200/18 bg-slate-950/25"
            style={{
              left: 'calc(var(--safe-left) + 26px)',
              bottom: 'calc(var(--safe-bottom) + 26px)',
            }}
          >
            <div className="h-9 w-9 rounded-full border border-cyan-100/25 bg-cyan-200/10" />
          </div>
        )}

        {stick.active && (
          <div
            className="pointer-events-none fixed -ml-14 -mt-14 flex h-28 w-28 items-center justify-center rounded-full border border-cyan-200/40 bg-slate-950/40 backdrop-blur-[2px]"
            style={{ left: stick.originX, top: stick.originY }}
          >
            <div
              className="h-11 w-11 rounded-full border border-cyan-100/65 bg-cyan-200/25 shadow-[0_0_18px_rgba(126,232,250,0.35)]"
              style={{ transform: `translate(${stick.knobX}px, ${stick.knobY}px)` }}
            />
          </div>
        )}
      </div>

      {/* Metade direita: Arco Ergonômico Completo (Raio com Mira Lenta, Pulso, Dash, Pular, Interagir) */}
      <div
        className="pointer-events-none absolute flex items-end gap-2.5"
        style={{
          right: 'calc(var(--safe-right) + 22px)',
          bottom: 'calc(var(--safe-bottom) + 22px)',
        }}
      >
        {hasInteractPrompt && (
          <button
            type="button"
            onPointerDown={(e) => {
              e.stopPropagation();
              input.triggerTouchInteract();
            }}
            className="pointer-events-auto mb-3 flex h-12 items-center gap-2 rounded-full border border-amber-200/50 bg-slate-950/70 px-4 text-[11px] tracking-[0.16em] text-amber-100 uppercase shadow-[0_0_20px_rgba(244,201,122,0.25)] backdrop-blur-md active:scale-95"
          >
            <span className="h-2 w-2 rounded-full bg-amber-300" />
            {interactLabel || 'Observar'}
          </button>
        )}

        {/* Coluna Esquerda do Arco: Pulso + Raio (Mira Lenta) */}
        <div className="flex flex-col items-center gap-2.5 pb-1">
          <button
            type="button"
            onPointerDown={(e) => {
              e.stopPropagation();
              input.triggerTouchPulse();
            }}
            className="pointer-events-auto flex h-12 w-12 items-center justify-center rounded-full border border-cyan-200/35 bg-slate-950/50 text-[10px] tracking-[0.14em] text-cyan-100 uppercase backdrop-blur-sm active:scale-90"
          >
            Pulso
          </button>

          <button
            type="button"
            onPointerDown={onBoltDown}
            onPointerMove={onBoltMove}
            onPointerUp={onBoltUp}
            onPointerCancel={onBoltUp}
            className={`pointer-events-auto relative flex h-16 w-16 flex-col items-center justify-center rounded-full border text-[10px] font-medium tracking-[0.14em] uppercase backdrop-blur-sm transition ${
              aimStick.active
                ? 'scale-110 border-amber-200/85 bg-cyan-400/25 text-amber-100 shadow-[0_0_28px_rgba(126,232,250,0.55)]'
                : 'border-cyan-200/50 bg-slate-950/55 text-cyan-100 shadow-[0_0_16px_rgba(126,232,250,0.2)]'
            }`}
          >
            <span>Raio</span>
            <span className="text-[8px] opacity-65">arraste</span>
          </button>
        </div>

        {/* Coluna Direita do Arco: Dash + Pular */}
        <div className="flex flex-col items-center gap-2.5">
          <button
            type="button"
            onPointerDown={(e) => {
              e.stopPropagation();
              input.triggerTouchDash();
            }}
            className="pointer-events-auto flex h-12 w-12 items-center justify-center rounded-full border border-slate-200/35 bg-slate-950/50 text-[10px] tracking-[0.14em] text-slate-100 uppercase backdrop-blur-sm active:scale-90"
          >
            Dash
          </button>

          <button
            type="button"
            onPointerDown={(e) => {
              e.stopPropagation();
              e.currentTarget.setPointerCapture(e.pointerId);
              input.setTouchJump(true);
            }}
            onPointerUp={() => input.setTouchJump(false)}
            onPointerCancel={() => input.setTouchJump(false)}
            className="pointer-events-auto flex h-[74px] w-[74px] items-center justify-center rounded-full border border-cyan-100/45 bg-slate-950/55 text-xs font-medium tracking-[0.18em] text-slate-50 uppercase shadow-[0_0_20px_rgba(126,232,250,0.18)] backdrop-blur-sm active:scale-95 active:bg-cyan-200/20"
          >
            Pular
          </button>
        </div>
      </div>
    </div>
  );
}
