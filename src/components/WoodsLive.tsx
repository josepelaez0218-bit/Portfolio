/**
 * WOODS played by the scroll: a real capture of the app with live layers on
 * top. As the visitor scrolls through its turn, four chords play one after the
 * other: their keys go down on the keyboard, the chord name changes, and the
 * trees of the forest rise from the ground with each chord, as in the app.
 * All positions are fractions of the 2136 × 1064 capture, so it scales freely.
 */

const W = 2136;
const H = 1064;
const KEY = 58.2; // white key width in the capture; C2 starts at x 20
const keyLeft = (i: number) => ((20 + KEY * i) / W) * 100;

// White keys from C2 (0): C D E F G A B → 0…6, next octave +7
const CHORDS = [
  { name: "Am", notes: "A · C · E", keys: [5, 12, 14, 16, 23], flip: false },
  { name: "F", notes: "F · A · C", keys: [3, 10, 12, 14, 19], flip: true },
  { name: "C", notes: "C · E · G", keys: [7, 14, 16, 18, 21], flip: false },
  { name: "G", notes: "G · B · D", keys: [4, 11, 13, 15, 18], flip: true },
];

// The forest in vertical strips; each one rises from the ground with its own delay (ms)
const STRIPS = [60, 220, 0, 140, 320, 90, 260, 30, 180, 380, 110, 240, 10, 300, 160, 70];

const WoodsLive = ({ src, progress }: { src: string; progress: number }) => {
  // progress < 0: not reached yet (silent); 0…1: playing; past the end: holds the last chord
  const idx = progress < 0 ? -1 : Math.min(CHORDS.length - 1, Math.floor(progress * CHORDS.length));
  const chord = idx >= 0 ? CHORDS[idx] : null;

  return (
    <div className="relative w-full h-full" style={{ containerType: "inline-size" }}>
      <style>{`
        @keyframes woods-grow {
          0% { clip-path: inset(100% 0 0 0); filter: brightness(1.8) }
          70% { filter: brightness(1.35) }
          100% { clip-path: inset(0 0 0 0); filter: brightness(1) }
        }
        .woods-strip { animation: woods-grow 1.1s cubic-bezier(.2,.75,.2,1) both }
        @media (prefers-reduced-motion: reduce) { .woods-strip { animation: none } }
      `}</style>
      <img src={src} alt="WOODS" draggable={false} className="absolute inset-0 w-full h-full object-cover" />

      {/* The forest: grows in when the first chord plays, flares on every chord */}
      <div
        className="absolute overflow-hidden transition-opacity duration-700"
        style={{ left: `${(1430 / W) * 100}%`, top: `${(185 / H) * 100}%`, width: `${(682 / W) * 100}%`, height: `${(240 / H) * 100}%`, opacity: chord ? 1 : 0 }}
      >
        {chord && (
          <div key={idx} className="absolute inset-0 flex" style={{ transform: chord.flip ? "scaleX(-1)" : undefined }}>
            {STRIPS.map((delay, j) => (
              <div key={j} className="relative h-full overflow-hidden" style={{ width: `${100 / STRIPS.length}%` }}>
                <img
                  src="/perfil/woods-forest.png"
                  alt=""
                  draggable={false}
                  className="woods-strip absolute top-0 h-full max-w-none"
                  style={{ width: `${STRIPS.length * 100}%`, left: `${-j * 100}%`, animationDelay: `${delay}ms` }}
                />
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Chord name, as the app writes it under the forest */}
      <div
        className="absolute flex items-baseline gap-[0.6cqw] text-[#f2f2f2] transition-opacity duration-500"
        style={{ left: `${(1452 / W) * 100}%`, top: `${(424 / H) * 100}%`, opacity: chord ? 1 : 0 }}
      >
        <span style={{ fontSize: "1.55cqw", lineHeight: 1 }}>{chord?.name ?? ""}</span>
        <span style={{ fontSize: "0.62cqw", letterSpacing: "0.08em", opacity: 0.6 }}>{chord?.notes ?? ""}</span>
      </div>

      {/* Pressed keys: the app's pressed tint, multiplied so the black keys stay black */}
      {CHORDS.flatMap((c, ci) =>
        c.keys.map((k) => (
          <span
            key={`${ci}-${k}`}
            className="absolute transition-opacity duration-150"
            style={{
              left: `${keyLeft(k) + 0.03}%`,
              width: `${(KEY / W) * 100 - 0.12}%`,
              top: `${(836 / H) * 100}%`,
              height: `${((1042 - 836) / H) * 100}%`,
              background: "rgb(169,153,157)",
              mixBlendMode: "multiply",
              opacity: ci === idx ? 1 : 0,
              borderRadius: "0 0 0.25cqw 0.25cqw",
            }}
          />
        )),
      )}
    </div>
  );
};

export default WoodsLive;
