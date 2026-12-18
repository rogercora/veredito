interface LetterboxProps {
  amount: number; // 0 to 1
}

export function Letterbox({ amount }: LetterboxProps) {
  const heightVh = Math.max(0, Math.min(1, amount)) * 6.5;
  return (
    <>
      <div
        className="pointer-events-none fixed inset-x-0 top-0 z-20 bg-[#030508] transition-[height] duration-300 ease-out"
        style={{ height: `${heightVh}vh` }}
      />
      <div
        className="pointer-events-none fixed inset-x-0 bottom-0 z-20 bg-[#030508] transition-[height] duration-300 ease-out"
        style={{ height: `${heightVh}vh` }}
      />
    </>
  );
}

