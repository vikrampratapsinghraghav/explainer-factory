import { AbsoluteFill, random, useCurrentFrame } from 'remotion';
import { Background, TRACES } from '../screen/BaseScreen';
import { circuit2 } from '../theme/circuit2';
import { tokens } from '../theme/tokens';
import type { CameraPose } from './camera';

const { color: c } = tokens;
const { width, height } = tokens.video;

/** Seeded particle layout: same on every frame and every render. */
const PARTICLES = Array.from({ length: circuit2.particles }, (_, i) => ({
  x: random(`px${i}`) * width,
  y: random(`py${i}`) * height,
  r: 2 + random(`pr${i}`) * 4,
  speed: 0.3 + random(`ps${i}`) * 0.9,
  blue: random(`pc${i}`) > 0.5,
}));

/** Three layers that move at different speeds with the camera: traces (far), particles and current (mid). */
export function DepthBackground({ camera }: { camera: CameraPose }) {
  const frame = useCurrentFrame();
  const far = circuit2.parallax.far;
  const mid = circuit2.parallax.mid;
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{ translate: `${camera.x * far}px ${camera.y * far}px`, scale: '1.04' }}>
        <Background />
        <svg width={width} height={height} style={{ position: 'absolute' }}>
          {[
            { width: 18, opacity: 0.18 },
            { width: 5, opacity: 0.75 },
          ].map((layer) => (
            // A wide faint stroke under a thin bright one: a glow without a costly blur filter.
            <path
              key={layer.width}
              d={TRACES}
              fill="none"
              stroke={c.info}
              strokeWidth={layer.width}
              strokeLinecap="round"
              strokeDasharray="26 620"
              strokeDashoffset={-frame * 9}
              opacity={layer.opacity}
            />
          ))}
        </svg>
      </AbsoluteFill>
      <AbsoluteFill style={{ translate: `${camera.x * mid}px ${camera.y * mid}px` }}>
        <svg width={width} height={height} style={{ position: 'absolute' }}>
          {PARTICLES.map((p, i) => {
            const y = (((p.y - frame * p.speed) % height) + height) % height;
            return (
              <circle
                key={i}
                cx={p.x}
                cy={y}
                r={p.r}
                fill={p.blue ? c.info : c.live}
                opacity={0.18 + 0.12 * Math.sin((frame + i * 13) / 20)}
              />
            );
          })}
        </svg>
      </AbsoluteFill>
      <Grain />
    </AbsoluteFill>
  );
}

const GRAIN_TILE = 256;
/** One noise tile, drawn once by the browser and cached as an image. */
const GRAIN_URL = `url("data:image/svg+xml;utf8,${encodeURIComponent(
  `<svg xmlns='http://www.w3.org/2000/svg' width='${GRAIN_TILE}' height='${GRAIN_TILE}'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='2'/></filter><rect width='100%' height='100%' filter='url(#n)'/></svg>`,
)}")`;

/** Light film grain: a cached noise tile, jumped to a new seeded offset each frame. */
function Grain() {
  const frame = useCurrentFrame();
  const dx = Math.floor(random(`gx${frame}`) * GRAIN_TILE);
  const dy = Math.floor(random(`gy${frame}`) * GRAIN_TILE);
  return (
    <AbsoluteFill
      style={{ backgroundImage: GRAIN_URL, backgroundPosition: `${dx}px ${dy}px`, opacity: 0.06 }}
    />
  );
}
