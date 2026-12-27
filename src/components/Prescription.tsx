import { useEffect, useMemo, useRef } from 'react';
import { mulberry32 } from '../game/data';
import {
  DOCTORS,
  type CircleZone, type DocStampShape, type DoctorId, type GeneratedRx, type RxStampKind,
} from '../game/prescriptions';

const INK = '#27348b';
const STAMP = '#3b2f9a';

/* Пиксельная подпись: вектор росчерка растеризуется в 102×42 и режется по порогу — без сглаживания */
export function PixelSig({
  doctorId, variant = 'real', scale = 2, color = INK,
}: { doctorId: DoctorId; variant?: 'real' | 'scrawl' | 'mirror'; scale?: number; color?: string }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const cv = ref.current;
    const ctx = cv?.getContext('2d', { willReadFrequently: true });
    if (!cv || !ctx) return;
    const W = 102, H = 42;
    const doc = DOCTORS[doctorId];
    ctx.clearRect(0, 0, W, H);
    ctx.save();
    if (variant === 'mirror') { ctx.translate(W, 0); ctx.scale(-1, 1); }
    ctx.strokeStyle = '#000'; ctx.fillStyle = '#000';
    ctx.lineWidth = 1.5; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    ctx.stroke(new Path2D(variant === 'scrawl' ? doc.scrawlPath : doc.realPath));
    if (variant !== 'scrawl' && doc.hasDot) ctx.fillRect(doc.hasDot.cx - 1, doc.hasDot.cy - 2, 3, 3);
    ctx.restore();
    const img = ctx.getImageData(0, 0, W, H);
    const n = parseInt(color.slice(1), 16);
    for (let i = 0; i < img.data.length; i += 4) {
      const on = img.data[i + 3] > 92;
      img.data[i] = (n >> 16) & 255; img.data[i + 1] = (n >> 8) & 255; img.data[i + 2] = n & 255;
      img.data[i + 3] = on ? 255 : 0;
    }
    ctx.putImageData(img, 0, 0);
  }, [doctorId, variant, color]);
  return <canvas ref={ref} width={102} height={42} className="pixelated block" style={{ width: 102 * scale, height: 42 * scale }} aria-hidden />;
}

function ringPoints(c: number, r: number): [number, number][] {
  const seen = new Set<string>();
  const pts: [number, number][] = [];
  const add = (x: number, y: number) => { const k = `${x},${y}`; if (!seen.has(k)) { seen.add(k); pts.push([x, y]); } };
  let x = r, y = 0, err = 1 - r;
  while (x >= y) {
    for (const [dx, dy] of [[x, y], [y, x], [-x, y], [-y, x], [x, -y], [y, -x], [-x, -y], [-y, -x]]) add(c + dx, c + dy);
    y++;
    if (err < 0) err += 2 * y + 1; else { x--; err += 2 * (y - x) + 1; }
  }
  return pts;
}

const PX_FONT = "'Press Start 2P', monospace";

/* Личная печать врача: подлинная — КРУГЛАЯ, с монограммой */
export function DoctorStamp({ doctorId, shape = 'round', scale = 2 }: { doctorId: DoctorId; shape?: DocStampShape; scale?: number }) {
  const doc = DOCTORS[doctorId];
  const pts = useMemo(() => {
    const rnd = mulberry32(doctorId.length * 31 + 7);
    const outer = ringPoints(18, 18).filter(() => rnd() > 0.07);
    const inner = ringPoints(18, 15).filter((_, i) => i % 2 === 0);
    return { outer, inner };
  }, [doctorId]);
  const size = 37 * scale;
  if (shape === 'none') {
    return (
      <div className="flex items-center justify-center border-2 border-dashed border-[#6e6346]/60 font-display text-[8px] text-[#6e6346]/80" style={{ width: size, height: size }}>
        М.П.
      </div>
    );
  }
  return (
    <svg viewBox="0 0 37 37" width={size} height={size} shapeRendering="crispEdges" className="block" aria-hidden>
      <g fill={STAMP} opacity=".88">
        {shape === 'round' ? (
          <>
            {pts.outer.map(([x, y], i) => <rect key={`o${i}`} x={x} y={y} width="1" height="1" />)}
            {pts.inner.map(([x, y], i) => <rect key={`i${i}`} x={x} y={y} width="1" height="1" />)}
          </>
        ) : (
          <>
            <rect x="1" y="1" width="35" height="2" /><rect x="1" y="34" width="35" height="2" />
            <rect x="1" y="1" width="2" height="35" /><rect x="34" y="1" width="2" height="35" />
            <rect x="5" y="5" width="27" height="1" /><rect x="5" y="31" width="27" height="1" />
          </>
        )}
        <text x="18.5" y="13" textAnchor="middle" fontFamily={PX_FONT} fontSize="4">ВРАЧ</text>
        <text x="19" y="25" textAnchor="middle" fontFamily={PX_FONT} fontSize="7">{doc.monogram}</text>
        <rect x="18" y="27" width="1" height="5" /><rect x="16" y="29" width="5" height="1" />
      </g>
    </svg>
  );
}

/* Печать учреждения: подлинная — ТРЕУГОЛЬНАЯ «ДЛЯ РЕЦЕПТОВ»; любая «ДЛЯ СПРАВОК» — подделка */
export function RxStamp({ kind, scale = 2 }: { kind: RxStampKind; scale?: number }) {
  const tri = useMemo(() => {
    const rs: [number, number][] = [];
    for (let y = 1; y <= 41; y++) {
      const half = ((y - 1) * 28) / 40;
      rs.push([Math.round(30 - half - 1), y], [Math.round(30 + half - 1), y]);
    }
    return rs;
  }, []);
  if (kind === 'none') {
    return (
      <div className="flex items-center justify-center border-2 border-dashed border-[#6e6346]/60 font-display text-[8px] text-[#6e6346]/80" style={{ width: 60 * scale, height: 44 * scale }}>
        М.П.
      </div>
    );
  }
  if (kind === 'spravka_rect') {
    return (
      <svg viewBox="0 0 40 24" width={40 * scale} height={24 * scale} shapeRendering="crispEdges" className="block" aria-hidden>
        <g fill={STAMP} opacity=".88">
          <rect x="0" y="0" width="40" height="2" /><rect x="0" y="22" width="40" height="2" />
          <rect x="0" y="0" width="2" height="24" /><rect x="38" y="0" width="2" height="24" />
          <rect x="3" y="3" width="34" height="1" /><rect x="3" y="20" width="34" height="1" />
          <text x="20" y="10.5" textAnchor="middle" fontFamily={PX_FONT} fontSize="4">ДЛЯ</text>
          <text x="20" y="17.5" textAnchor="middle" fontFamily={PX_FONT} fontSize="4">СПРАВОК</text>
        </g>
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 60 44" width={60 * scale} height={44 * scale} shapeRendering="crispEdges" className="block" aria-hidden>
      <g fill={STAMP} opacity=".88">
        {tri.map(([x, y], i) => <rect key={i} x={x} y={y} width="2" height="1" />)}
        <rect x="1" y="41" width="58" height="2" />
        <rect x="29" y="11" width="2" height="7" /><rect x="27" y="13" width="6" height="2" />
        <text x="30" y="27" textAnchor="middle" fontFamily={PX_FONT} fontSize="4">ДЛЯ</text>
        <text x="30" y="37" textAnchor="middle" fontFamily={PX_FONT} fontSize="4">{kind === 'recipe_tri' ? 'РЕЦЕПТОВ' : 'СПРАВОК'}</text>
      </g>
    </svg>
  );
}

/* Красный кружок вокруг места ошибки */
export function RedMarkerCircle({ label }: { label?: string }) {
  return (
    <div className="pointer-events-none absolute -inset-x-2 -inset-y-2 z-20">
      <svg viewBox="0 0 200 90" preserveAspectRatio="none" className="h-full w-full overflow-visible" shapeRendering="crispEdges" aria-hidden>
        <path
          d="M18 46 C12 16, 62 5, 112 7 C166 9, 194 23, 191 48 C188 73, 142 85, 88 83 C36 81, 8 66, 15 39 C21 17, 74 10, 134 14"
          fill="rgba(255, 30, 55, 0.10)" stroke="#e6142b" strokeWidth="5" strokeLinecap="square" pathLength={1}
          vectorEffect="non-scaling-stroke" className="red-circle-stroke"
        />
      </svg>
      {label && (
        <span className="absolute -top-3 right-1 whitespace-nowrap border-2 border-black bg-[#e6142b] px-1.5 py-1 font-display text-[8px] leading-none text-white">
          {label}
        </span>
      )}
    </div>
  );
}

function Cap({ children }: { children: string }) {
  return <div className="mb-1 font-display text-[8px] leading-none tracking-wide text-[#5c4d2e]">{children}</div>;
}

function Field({ label, value, strong, printed }: { label: string; value: string; strong?: boolean; printed?: boolean }) {
  return (
    <div className="flex items-baseline gap-2">
      <span className="w-[64px] shrink-0 font-display text-[8px] leading-none text-[#5c4d2e]">{label}</span>
      <span
        className={`min-w-0 flex-1 border-b-2 border-dotted border-[#6e6346]/50 ${strong ? 'text-[24px] leading-[1.05]' : 'text-[16px] leading-tight'}`}
        style={{ color: printed ? '#2a2012' : INK }}
      >
        {value}
      </span>
    </div>
  );
}

/* Рецептурный бланк: росчерк врача, его круглая личная печать и печать учреждения */
export function Prescription({ rx, highlightZone }: { rx: GeneratedRx; highlightZone?: CircleZone }) {
  const doc = DOCTORS[rx.doctorId];
  return (
    <div className="paper-px relative p-3 text-ink" style={{ border: rx.special ? '3px solid #a8303c' : '2px solid #6e6346', boxShadow: '4px 4px 0 0 rgba(0,0,0,.65)' }}>
      <div className="flex items-start justify-between gap-2 border-b-2 border-[#6e6346] pb-1.5">
        <div>
          <div className="font-display text-[8px] leading-[1.7] text-[#5c4d2e]">МИНЗДРАВ · ГОРБОЛЬНИЦА №13 · ФОРМА 107/у</div>
          <div className="mt-0.5 font-display text-[8px] leading-[1.5] text-[#2a2012]">РЕЦЕПТ № {rx.num}</div>
        </div>
        <svg viewBox="0 0 7 7" className="h-5 w-5 shrink-0" shapeRendering="crispEdges" aria-hidden>
          <rect x="2" y="0" width="3" height="7" fill={rx.special ? '#a8303c' : '#2e6b3a'} />
          <rect x="0" y="2" width="7" height="3" fill={rx.special ? '#a8303c' : '#2e6b3a'} />
        </svg>
      </div>
      {rx.special && (
        <div className="mt-1.5 border-2 border-[#a8303c] px-2 py-1 text-center font-display text-[8px] leading-[1.6] text-[#a8303c]">
          ПО ЖИЗНЕННЫМ ПОКАЗАНИЯМ · КАТ. Х-01
        </div>
      )}

      <div className="mt-2 space-y-1">
        <Field label="ПАЦИЕНТ" value={rx.patient} />
        <div className="relative space-y-1">
          {highlightZone === 'dose' && <RedMarkerCircle label="ОШИБКА: ДОЗИРОВКА" />}
          <Field label="Rp." value={rx.med} strong />
          <Field label="D.S." value={rx.dose} />
        </div>
        <Field label="ВРАЧ" value={doc.shortName} printed />
      </div>

      <div className="relative mt-2.5 flex flex-wrap items-end gap-x-3 gap-y-3 border-t-2 border-dashed border-[#6e6346]/60 pt-2.5">
        {highlightZone === 'valid' && <RedMarkerCircle label="ВСЁ БЫЛО ПОДЛИННЫМ" />}
        <div className="relative">
          {highlightZone === 'signature' && <RedMarkerCircle label="ОШИБКА: ПОДПИСЬ" />}
          <Cap>ПОДПИСЬ ВРАЧА</Cap>
          <PixelSig doctorId={rx.signatureDoctorId} variant={rx.sigVariant} />
        </div>
        <div className="relative">
          {highlightZone === 'docStamp' && <RedMarkerCircle label="ОШИБКА: ПЕЧАТЬ ВРАЧА" />}
          <Cap>ПЕЧАТЬ ВРАЧА</Cap>
          <DoctorStamp doctorId={rx.docStamp.doctorId} shape={rx.docStamp.shape} />
        </div>
        <div className="relative">
          {highlightZone === 'rxStamp' && <RedMarkerCircle label="ОШИБКА: ПЕЧАТЬ" />}
          <Cap>ПЕЧАТЬ ЛПУ</Cap>
          <RxStamp kind={rx.rxStamp} />
        </div>
      </div>
    </div>
  );
}
