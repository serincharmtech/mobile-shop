import { DEFAULT_BODY, luminance, normalizeLook, shade, type PhoneLookFull } from '@/lib/phone';
import { cn } from '@/lib/utils';

// A studio-style picture of the product drawn in SVG: the back (with its
// camera layout) behind the front (screen). Used until the owner adds real
// photos, so the shop never shows empty boxes. No JavaScript, ~3 KB.

const W = 320;
const H = 400;

function hash(s: string) {
  let h = 0;
  for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) | 0;
  return Math.abs(h).toString(36);
}

export function PhoneArt({
  look: rawLook,
  color = DEFAULT_BODY,
  label,
  className,
}: {
  look: PhoneLookFull | null | undefined;
  color?: string | null;
  label: string;
  className?: string;
}) {
  const look = normalizeLook(rawLook);
  const body = color || DEFAULT_BODY;
  // Same inputs → same ids, so repeated pictures share identical gradients.
  const id = `pa${hash(`${body}${look.kind}${look.camera}${look.screen}${look.ratio}`)}`;

  return (
    <svg
      viewBox={`0 0 ${W} ${H}`}
      role="img"
      aria-label={label}
      className={cn('h-full w-full', className)}
      preserveAspectRatio="xMidYMid meet"
    >
      <defs>
        <linearGradient id={`${id}b`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor={shade(body, 0.22)} />
          <stop offset="0.55" stopColor={body} />
          <stop offset="1" stopColor={shade(body, -0.28)} />
        </linearGradient>
        <linearGradient id={`${id}s`} x1="0" y1="0" x2="1" y2="0.6">
          <stop offset="0" stopColor="#fff" stopOpacity="0.28" />
          <stop offset="0.35" stopColor="#fff" stopOpacity="0" />
          <stop offset="0.8" stopColor="#fff" stopOpacity="0.05" />
          <stop offset="1" stopColor="#fff" stopOpacity="0.14" />
        </linearGradient>
        <radialGradient id={`${id}w1`} cx="0.85" cy="0.2" r="0.75">
          <stop offset="0" stopColor={shade(body, 0.35)} stopOpacity="0.95" />
          <stop offset="1" stopColor={shade(body, 0.35)} stopOpacity="0" />
        </radialGradient>
        <radialGradient id={`${id}w2`} cx="0.1" cy="0.95" r="0.8">
          <stop offset="0" stopColor="#d8b25e" stopOpacity="0.75" />
          <stop offset="1" stopColor="#d8b25e" stopOpacity="0" />
        </radialGradient>
        <radialGradient id={`${id}l`} cx="0.35" cy="0.35" r="0.7">
          <stop offset="0" stopColor="#3d4a6b" />
          <stop offset="0.45" stopColor="#10162a" />
          <stop offset="1" stopColor="#020308" />
        </radialGradient>
        <radialGradient id={`${id}sh`} cx="0.5" cy="0.5" r="0.5">
          <stop offset="0" stopColor="#0b1020" stopOpacity="0.28" />
          <stop offset="1" stopColor="#0b1020" stopOpacity="0" />
        </radialGradient>
      </defs>
      {look.kind === 'earbuds' ? (
        <Earbuds id={id} body={body} />
      ) : look.kind === 'charger' ? (
        <Charger id={id} body={body} />
      ) : look.kind === 'powerbank' ? (
        <PowerBank id={id} body={body} />
      ) : (
        <Phones id={id} body={body} look={look} />
      )}
    </svg>
  );
}

type Look = ReturnType<typeof normalizeLook>;

function Phones({ id, body, look }: { id: string; body: string; look: Look }) {
  const tablet = look.kind === 'tablet';
  let h = 290;
  let w = h * look.ratio;
  if (w > 172) {
    w = 172;
    h = w / look.ratio;
  }
  const total = w * 1.62;
  const bx = (W - total) / 2;
  const fx = bx + w * 0.62;
  const by = (H - h) / 2 - 16;
  const fy = by + 30;
  const r = w * (tablet ? 0.07 : 0.15);
  const frame = shade(body, -0.38);

  return (
    <g>
      <ellipse cx={W / 2} cy={fy + h + 10} rx={total * 0.62} ry={14} fill={`url(#${id}sh)`} />

      {/* Back */}
      <rect x={bx} y={by} width={w} height={h} rx={r} fill={`url(#${id}b)`} stroke={frame} strokeWidth="1.4" />
      <rect x={bx + 1} y={by + 1} width={w - 2} height={h - 2} rx={r - 1} fill={`url(#${id}s)`} />
      <Camera id={id} x={bx + w * 0.07} y={by + w * 0.07} w={w} look={look} body={body} />

      {/* Front */}
      <rect x={fx} y={fy} width={w} height={h} rx={r} fill={frame} />
      <rect x={fx + 2.2} y={fy + 2.2} width={w - 4.4} height={h - 4.4} rx={r - 2} fill="#05070d" />
      <Screen id={id} x={fx} y={fy} w={w} h={h} r={r} look={look} />
      <rect x={fx + w} y={fy + h * 0.2} width="1.8" height={h * 0.1} rx="0.9" fill={frame} />
      <rect x={fx + w} y={fy + h * 0.33} width="1.8" height={h * 0.06} rx="0.9" fill={frame} />
    </g>
  );
}

function Screen({ id, x, y, w, h, r, look }: { id: string; x: number; y: number; w: number; h: number; r: number; look: Look }) {
  const bezel = look.screen === 'bezel';
  const inset = bezel ? w * 0.06 : w * 0.035;
  const sx = x + inset;
  const sy = y + (bezel ? h * 0.06 : inset);
  const sw = w - inset * 2;
  const sh = h - (bezel ? h * 0.12 : inset * 2);
  const sr = Math.max(2, r - inset);
  return (
    <g>
      <rect x={sx} y={sy} width={sw} height={sh} rx={sr} fill="#0d1326" />
      <rect x={sx} y={sy} width={sw} height={sh} rx={sr} fill={`url(#${id}w1)`} />
      <rect x={sx} y={sy} width={sw} height={sh} rx={sr} fill={`url(#${id}w2)`} />
      <text
        x={sx + sw / 2}
        y={sy + sh * 0.3}
        textAnchor="middle"
        fill="#fff"
        fillOpacity="0.92"
        fontFamily="Georgia, serif"
        fontSize={sw * 0.24}
      >
        10:08
      </text>
      <text
        x={sx + sw / 2}
        y={sy + sh * 0.3 + sw * 0.11}
        textAnchor="middle"
        fill="#fff"
        fillOpacity="0.6"
        fontFamily="system-ui, sans-serif"
        fontSize={sw * 0.06}
        letterSpacing="1"
      >
        GAIGHAT · NEPAL
      </text>
      <rect x={sx + sw * 0.35} y={sy + sh - sw * 0.05} width={sw * 0.3} height="2" rx="1" fill="#fff" fillOpacity="0.55" />
      {look.screen === 'island' && (
        <rect x={sx + sw * 0.34} y={sy + sw * 0.04} width={sw * 0.32} height={sw * 0.085} rx={sw * 0.0425} fill="#000" />
      )}
      {look.screen === 'punch' && <circle cx={sx + sw / 2} cy={sy + sw * 0.075} r={sw * 0.035} fill="#000" />}
      {look.screen === 'notch' && (
        <path
          d={`M${sx + sw * 0.27} ${sy} h${sw * 0.46} v${sw * 0.04} q0 ${sw * 0.05} -${sw * 0.05} ${sw * 0.05} h-${sw * 0.36} q-${sw * 0.05} 0 -${sw * 0.05} -${sw * 0.05} z`}
          fill="#000"
        />
      )}
      {look.screen === 'bezel' && <circle cx={x + w / 2} cy={y + h * 0.03} r={w * 0.012} fill="#1b2233" />}
    </g>
  );
}

function Lens({ id, cx, cy, r }: { id: string; cx: number; cy: number; r: number }) {
  return (
    <g>
      <circle cx={cx} cy={cy} r={r} fill="#1a1d24" stroke="#8b93a3" strokeOpacity="0.55" strokeWidth={r * 0.12} />
      <circle cx={cx} cy={cy} r={r * 0.72} fill={`url(#${id}l)`} />
      <circle cx={cx - r * 0.25} cy={cy - r * 0.25} r={r * 0.14} fill="#fff" fillOpacity="0.7" />
    </g>
  );
}

function Camera({ id, x, y, w, look, body }: { id: string; x: number; y: number; w: number; look: Look; body: string }) {
  const m = w * 0.44; // module size
  const plate = luminance(body) > 0.6 ? shade(body, -0.08) : shade(body, 0.1);
  const flash = (cx: number, cy: number, r: number) => <circle cx={cx} cy={cy} r={r} fill="#f4ecd4" stroke="#bfb497" strokeWidth="0.6" />;
  const lr = m * 0.2;

  switch (look.camera) {
    case 'single':
      return (
        <g>
          <rect x={x} y={y} width={m * 0.55} height={m * 0.55} rx={m * 0.16} fill={plate} stroke="#000" strokeOpacity="0.15" />
          <Lens id={id} cx={x + m * 0.275} cy={y + m * 0.275} r={lr} />
          {flash(x + m * 0.75, y + m * 0.15, m * 0.05)}
        </g>
      );
    case 'dual':
      return (
        <g>
          <rect x={x} y={y} width={m * 0.8} height={m * 0.8} rx={m * 0.2} fill={plate} stroke="#000" strokeOpacity="0.15" />
          <Lens id={id} cx={x + m * 0.24} cy={y + m * 0.24} r={lr} />
          <Lens id={id} cx={x + m * 0.56} cy={y + m * 0.56} r={lr} />
          {flash(x + m * 0.6, y + m * 0.2, m * 0.055)}
        </g>
      );
    case 'triple':
      return (
        <g>
          <rect x={x} y={y} width={m} height={m} rx={m * 0.24} fill={plate} stroke="#000" strokeOpacity="0.15" />
          <Lens id={id} cx={x + m * 0.29} cy={y + m * 0.28} r={lr} />
          <Lens id={id} cx={x + m * 0.29} cy={y + m * 0.72} r={lr} />
          <Lens id={id} cx={x + m * 0.71} cy={y + m * 0.5} r={lr} />
          {flash(x + m * 0.74, y + m * 0.18, m * 0.06)}
          <circle cx={x + m * 0.74} cy={y + m * 0.82} r={m * 0.04} fill="#0b0d12" />
        </g>
      );
    case 'quad':
      return (
        <g>
          <rect x={x} y={y} width={m} height={m} rx={m * 0.2} fill={plate} stroke="#000" strokeOpacity="0.15" />
          {[0.28, 0.72].flatMap((fx) => [0.28, 0.72].map((fy) => <Lens key={`${fx}${fy}`} id={id} cx={x + m * fx} cy={y + m * fy} r={lr * 0.9} />))}
          {flash(x + m * 0.5, y + m * 0.5, m * 0.045)}
        </g>
      );
    case 'pill':
      return (
        <g>
          {[0.17, 0.5, 0.83].map((f) => (
            <Lens key={f} id={id} cx={x + m * 0.22} cy={y + m * 1.2 * f} r={lr * 0.95} />
          ))}
          {flash(x + m * 0.55, y + m * 0.2, m * 0.05)}
        </g>
      );
    case 'ring':
      return (
        <g>
          <circle cx={x + m * 0.5} cy={y + m * 0.5} r={m * 0.5} fill={plate} stroke="#000" strokeOpacity="0.2" strokeWidth="1.2" />
          <circle cx={x + m * 0.5} cy={y + m * 0.5} r={m * 0.44} fill="none" stroke="#c9a24f" strokeOpacity="0.5" strokeWidth="0.8" />
          <Lens id={id} cx={x + m * 0.5} cy={y + m * 0.3} r={lr} />
          <Lens id={id} cx={x + m * 0.5} cy={y + m * 0.7} r={lr * 0.8} />
          {flash(x + m * 1.15, y + m * 0.2, m * 0.06)}
        </g>
      );
  }
}

function Earbuds({ id, body }: { id: string; body: string }) {
  return (
    <g>
      <ellipse cx="160" cy="318" rx="120" ry="14" fill={`url(#${id}sh)`} />
      <rect x="60" y="160" width="160" height="150" rx="58" fill={`url(#${id}b)`} stroke={shade(body, -0.3)} />
      <rect x="61" y="161" width="158" height="148" rx="57" fill={`url(#${id}s)`} />
      <path d="M62 214 H218" stroke={shade(body, -0.25)} strokeWidth="1.5" />
      <circle cx="140" cy="252" r="3" fill="#7ee0a3" />
      {[0, 1].map((i) => {
        const x = 190 + i * 52;
        return (
          <g key={i} transform={`rotate(${i ? 12 : -8} ${x} 150)`}>
            <rect x={x - 9} y="132" width="18" height="84" rx="9" fill={`url(#${id}b)`} stroke={shade(body, -0.3)} />
            <ellipse cx={x} cy="128" rx="24" ry="22" fill={`url(#${id}b)`} stroke={shade(body, -0.3)} />
            <ellipse cx={x - 5} cy="124" rx="10" ry="9" fill="#1a1d24" />
          </g>
        );
      })}
    </g>
  );
}

function Charger({ id, body }: { id: string; body: string }) {
  return (
    <g>
      <ellipse cx="160" cy="322" rx="120" ry="14" fill={`url(#${id}sh)`} />
      <path d="M160 300 C 160 350, 290 340, 280 250 S 250 120, 290 90" fill="none" stroke={shade(body, -0.1)} strokeWidth="9" strokeLinecap="round" />
      <rect x="85" y="150" width="130" height="150" rx="22" fill={`url(#${id}b)`} stroke={shade(body, -0.3)} />
      <rect x="86" y="151" width="128" height="148" rx="21" fill={`url(#${id}s)`} />
      <rect x="118" y="118" width="10" height="34" rx="2" fill="#b8bec9" />
      <rect x="172" y="118" width="10" height="34" rx="2" fill="#b8bec9" />
      <rect x="136" y="232" width="28" height="10" rx="5" fill="#0b0d12" />
      <text x="150" y="210" textAnchor="middle" fontFamily="system-ui, sans-serif" fontSize="15" fill={shade(body, -0.5)} letterSpacing="1">
        PD
      </text>
    </g>
  );
}

function PowerBank({ id, body }: { id: string; body: string }) {
  return (
    <g>
      <ellipse cx="160" cy="330" rx="110" ry="13" fill={`url(#${id}sh)`} />
      <rect x="95" y="70" width="130" height="250" rx="22" fill={`url(#${id}b)`} stroke={shade(body, -0.3)} />
      <rect x="96" y="71" width="128" height="248" rx="21" fill={`url(#${id}s)`} />
      {[0, 1, 2, 3].map((i) => (
        <circle key={i} cx={136 + i * 16} cy="290" r="3.2" fill={i < 3 ? '#7ee0a3' : '#000'} fillOpacity={i < 3 ? 1 : 0.25} />
      ))}
      <rect x="146" y="74" width="28" height="7" rx="3.5" fill="#0b0d12" />
    </g>
  );
}
