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
          <path
            d={TRACES}
            fill="none"
            stroke={c.info}
            strokeWidth={5}
            strokeLinecap="round"
            strokeDasharray="26 620"
            strokeDashoffset={-frame * 9}
            style={{ filter: `drop-shadow(0 0 8px ${c.info})` }}
            opacity={0.7}
          />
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

/** Light film grain: one noise filter whose seed changes each frame. */
function Grain() {
  const frame = useCurrentFrame();
  return (
    <svg width={width} height={height} style={{ position: 'absolute', opacity: 0.06 }}>
      <filter id="c2-grain">
        <feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves={2} seed={frame % 12} />
      </filter>
      <rect width={width} height={height} filter="url(#c2-grain)" />
    </svg>
  );
}
