import { useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { Plus, AlertTriangle, ChevronDown, ChevronRight, ArrowLeft } from 'lucide-react';

const sans = "'Geist', system-ui, sans-serif";
const serif = "'Instrument Serif', Georgia, serif";
const mono = "'JetBrains Mono', ui-monospace, monospace";

const SERVINGS = [
  { name: 'LMNT', detail: '1000 / 200 / 60', na: 1000, k: 200, mg: 60 },
  { name: '¼ tsp salt', detail: '580 / 0 / 0', na: 580, k: 0, mg: 0 },
  { name: '¼ tsp lite salt', detail: '290 / 290 / 0', na: 290, k: 290, mg: 0 },
  { name: 'Mg glycinate', detail: '0 / 0 / 200', na: 0, k: 0, mg: 200 },
  { name: 'Bouillon', detail: '800 / 50 / 10', na: 800, k: 50, mg: 10 },
];

const TARGETS = { na: 5000, k: 3500, mg: 400 };

const SYMPTOMS = [
  { id: 'headache', label: 'Headache', flag: false },
  { id: 'fatigue', label: 'Fatigue', flag: false },
  { id: 'orthostasis', label: 'Lightheaded standing', flag: false },
  { id: 'cramps', label: 'Cramps', flag: false },
  { id: 'irritability', label: 'Irritability', flag: false },
  { id: 'nausea', label: 'Nausea', flag: false },
  { id: 'palpitations', label: 'Palpitations', flag: true },
  { id: 'syncope', label: 'Syncope / near-syncope', flag: true },
  { id: 'confusion', label: 'Confusion', flag: true },
  { id: 'chestpain', label: 'Chest pain', flag: true },
];

function computeState(h) {
  const glycogen = Math.max(0, 100 - (h / 24) * 100);
  let bhb;
  if (h < 12) bhb = 0.1 + (h / 12) * 0.1;
  else if (h < 24) bhb = 0.2 + ((h - 12) / 12) * 0.3;
  else if (h < 48) bhb = 0.5 + ((h - 24) / 24) * 2.0;
  else bhb = Math.min(4.5, 2.5 + ((h - 48) / 24) * 1.5);

  let gng;
  if (h < 12) gng = (h / 12) * 30;
  else if (h < 30) gng = 30 + ((h - 12) / 18) * 55;
  else gng = Math.max(55, 85 - ((h - 30) / 42) * 25);

  let keto;
  if (h < 18) keto = (h / 18) * 10;
  else if (h < 48) keto = 10 + ((h - 18) / 30) * 70;
  else keto = Math.min(95, 80 + ((h - 48) / 24) * 15);

  const insulin = Math.max(5, 100 * Math.exp(-h / 18));

  let autophagy;
  if (h < 16) autophagy = 5;
  else if (h < 24) autophagy = 5 + ((h - 16) / 8) * 25;
  else autophagy = Math.min(95, 30 + ((h - 24) / 24) * 50);

  return { glycogen, bhb, gng, keto, insulin, autophagy };
}

function getPhase(h) {
  if (h < 12) return { id: 1, name: 'Postabsorptive', line: 'Insulin falling. Hepatic glycogen burning.', accent: '#c4b5fd' };
  if (h < 24) return { id: 2, name: 'Glycogen depletion', line: 'Gluconeogenesis taking over. Natriuresis active.', accent: '#fbbf24' };
  if (h < 48) return { id: 3, name: 'Ketogenesis ramping', line: 'Brain switching fuel. Proteolysis slowing.', accent: '#fb923c' };
  return { id: 4, name: 'Established ketosis', line: 'Autophagy upregulated. Hunger blunted.', accent: '#a3e635' };
}

function getForecast(h) {
  if (h < 12) return ['Hunger waves every 60–90 min — they pass in 15.', 'Energy stable. Mood normal.', 'Pre-load sodium before bed: 1g.'];
  if (h < 24) return ['Glycogen runs out around hour 24. Expect a wall.', 'Headache likely — 1g sodium + 200mg magnesium.', 'Stand up slowly. Natriuresis is in full swing.'];
  if (h < 36) return ['Worst window. Push through next 4–6 hours.', 'BHB climbing — clarity returns around hour 40.', 'If you feel awful: salt, not sugar.'];
  if (h < 48) return ['Hunger should be dropping. Leptin tanking.', 'Cognition often sharpens here. Trust it.', 'Magnesium before sleep — cramp prevention.'];
  return ["You're in the protocol's payoff zone.", 'Watch for orthostasis when you stand.', 'Plan the refeed now, not at hour 72.'];
}

const PHASES = [
  { start: 0, end: 12, label: 'Postabsorptive' },
  { start: 12, end: 24, label: 'Glycogen depletion' },
  { start: 24, end: 48, label: 'Ketogenesis ramping' },
  { start: 48, end: 72, label: 'Established ketosis' },
];

export default function Protocol() {
  const [hour, setHour] = useState(36);
  const [logs, setLogs] = useState([]);
  const [symptoms, setSymptoms] = useState([]);
  const [showAdd, setShowAdd] = useState(false);
  const [showRefeed, setShowRefeed] = useState(false);
  const [showSafety, setShowSafety] = useState(false);

  const state = useMemo(() => computeState(hour), [hour]);
  const phase = useMemo(() => getPhase(hour), [hour]);
  const forecast = useMemo(() => getForecast(hour), [hour]);

  const totals = useMemo(() => logs.reduce((acc, l) => ({
    na: acc.na + l.na, k: acc.k + l.k, mg: acc.mg + l.mg,
  }), { na: 0, k: 0, mg: 0 }), [logs]);

  const addServing = (s) => { setLogs(l => [...l, { ...s, at: Date.now() }]); setShowAdd(false); };
  const toggleSymptom = (id) => setSymptoms(s => s.includes(id) ? s.filter(x => x !== id) : [...s, id]);
  const hasFlag = symptoms.some(s => SYMPTOMS.find(x => x.id === s)?.flag);
  const pct = Math.min(100, (hour / 72) * 100);

  return (
    <div style={{ fontFamily: sans, background: '#0a0908', color: '#f5f3ef', minHeight: '100vh' }}>
      <div style={{
        position: 'fixed', inset: 0, pointerEvents: 'none', opacity: 0.04, zIndex: 0,
        backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence baseFrequency='0.9' /%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E")`,
      }} />
      <div style={{
        position: 'fixed', inset: 0, pointerEvents: 'none', zIndex: 0,
        background: `radial-gradient(circle at 50% 0%, ${phase.accent}11, transparent 60%)`,
        transition: 'background 600ms ease',
      }} />

      <div style={{ position: 'relative', zIndex: 1, maxWidth: 720, margin: '0 auto', padding: '20px 18px 80px' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 40, paddingBottom: 14, borderBottom: '1px solid #1c1917' }}>
          <Link to="/" style={{ display: 'flex', alignItems: 'center', gap: 10, textDecoration: 'none', color: '#f5f3ef' }}>
            <ArrowLeft size={14} opacity={0.5} />
            <div style={{ display: 'flex', alignItems: 'baseline', gap: 8 }}>
              <span style={{ fontFamily: serif, fontStyle: 'italic', fontSize: 22, letterSpacing: '-0.01em' }}>Rai</span>
              <span style={{ fontFamily: mono, fontSize: 11, opacity: 0.45, letterSpacing: '0.18em' }}>/ INFLECT</span>
            </div>
          </Link>
          <div style={{ fontFamily: mono, fontSize: 10, opacity: 0.45, letterSpacing: '0.14em' }}>72H · v0.1</div>
        </div>

        <div style={{ marginBottom: 44 }}>
          <div style={{ fontFamily: mono, fontSize: 10, opacity: 0.5, letterSpacing: '0.2em', marginBottom: 14 }}>
            PHASE {phase.id} OF 4 · {phase.name.toUpperCase()}
          </div>
          <h1 style={{ fontFamily: serif, fontWeight: 400, fontSize: 56, lineHeight: 0.98, letterSpacing: '-0.02em', margin: 0, marginBottom: 12 }}>
            Hour <span style={{ fontStyle: 'italic', color: phase.accent }}>{Math.floor(hour)}</span> of 72.
          </h1>
          <p style={{ fontFamily: serif, fontSize: 20, fontStyle: 'italic', opacity: 0.65, margin: 0, lineHeight: 1.3 }}>
            {phase.line}
          </p>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 24, marginBottom: 44 }}>
          <div style={{ position: 'relative', width: 140, height: 140, flexShrink: 0 }}>
            <svg width="140" height="140" viewBox="0 0 140 140" style={{ transform: 'rotate(-90deg)' }}>
              <circle cx="70" cy="70" r="62" fill="none" stroke="#1c1917" strokeWidth="2" />
              <circle cx="70" cy="70" r="62" fill="none" stroke={phase.accent} strokeWidth="2" strokeLinecap="round" strokeDasharray={`${(pct / 100) * 389.6} 389.6`} style={{ transition: 'stroke 600ms, stroke-dasharray 400ms' }} />
            </svg>
            <div style={{ position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
              <div style={{ fontFamily: mono, fontSize: 9, opacity: 0.45, letterSpacing: '0.2em', marginBottom: 2 }}>EST · BHB</div>
              <div style={{ fontFamily: serif, fontSize: 34, fontStyle: 'italic', lineHeight: 1 }}>{state.bhb.toFixed(1)}</div>
              <div style={{ fontFamily: mono, fontSize: 9, opacity: 0.45, letterSpacing: '0.1em', marginTop: 4 }}>mmol/L</div>
            </div>
          </div>
          <div style={{ flex: 1, fontSize: 13, lineHeight: 1.55, opacity: 0.7 }}>
            {hour < 24 && "Ketones won't carry the brain yet. Glucose is still the headline fuel."}
            {hour >= 24 && hour < 48 && "You're crossing into nutritional ketosis. Brain ketone uptake is climbing."}
            {hour >= 48 && 'Ketones are now meaningful cerebral fuel. This is the metabolic point of the protocol.'}
          </div>
        </div>

        <Section label="METABOLIC STATE">
          <MetricRow label="Hepatic glycogen" value={state.glycogen} unit="%" accent={phase.accent} />
          <MetricRow label="Gluconeogenesis" value={state.gng} unit="%" accent={phase.accent} />
          <MetricRow label="Ketogenesis" value={state.keto} unit="%" accent={phase.accent} />
          <MetricRow label="Insulin (rel.)" value={state.insulin} unit="%" accent={phase.accent} />
          <MetricRow label="Autophagy index" value={state.autophagy} unit="%" accent={phase.accent} last />
        </Section>

        <Section label="TIMELINE">
          <div style={{ position: 'relative', padding: '20px 0 8px' }}>
            <div style={{ position: 'absolute', left: 0, right: 0, top: 32, height: 1, background: '#1c1917' }} />
            <div style={{ position: 'absolute', left: 0, top: 32, height: 1, width: `${pct}%`, background: phase.accent, transition: 'all 500ms ease' }} />
            <div style={{ position: 'relative', display: 'flex', justifyContent: 'space-between' }}>
              {[0, 12, 24, 48, 72].map(h => {
                const reached = hour >= h;
                return (
                  <div key={h} style={{ textAlign: 'center', flexShrink: 0 }}>
                    <div style={{ fontFamily: mono, fontSize: 9, opacity: reached ? 0.7 : 0.3, marginBottom: 8 }}>{h}H</div>
                    <div style={{ width: 8, height: 8, borderRadius: 4, background: reached ? phase.accent : '#1c1917', margin: '0 auto', border: reached ? 'none' : '1px solid #292524', transition: 'all 400ms' }} />
                  </div>
                );
              })}
            </div>
            <div style={{ marginTop: 18, display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 8, fontSize: 9, fontFamily: mono, opacity: 0.4, letterSpacing: '0.05em' }}>
              {PHASES.map((p, i) => (
                <div key={i} style={{ opacity: phase.id === p.id ? 1 : 0.4 }}>{p.label.split(' ')[0].toUpperCase()}</div>
              ))}
            </div>
          </div>
        </Section>

        <Section label="ELECTROLYTES · TODAY">
          {[
            { key: 'na', label: 'Sodium', unit: 'mg' },
            { key: 'k', label: 'Potassium', unit: 'mg' },
            { key: 'mg', label: 'Magnesium', unit: 'mg' },
          ].map((e, i, arr) => {
            const v = totals[e.key];
            const t = TARGETS[e.key];
            const p = Math.min(100, (v / t) * 100);
            return (
              <div key={e.key} style={{ padding: '14px 0', borderBottom: i === arr.length - 1 ? 'none' : '1px solid #14110f' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', marginBottom: 8 }}>
                  <span style={{ fontSize: 13 }}>{e.label}</span>
                  <span style={{ fontFamily: mono, fontSize: 12, opacity: 0.75 }}>
                    {v.toLocaleString()} <span style={{ opacity: 0.4 }}>/ {t.toLocaleString()} {e.unit}</span>
                  </span>
                </div>
                <div style={{ height: 2, background: '#14110f', borderRadius: 1, overflow: 'hidden' }}>
                  <div style={{ height: '100%', width: `${p}%`, background: v < t * 0.5 ? '#fbbf24' : phase.accent, transition: 'all 400ms' }} />
                </div>
              </div>
            );
          })}
          <button
            onClick={() => setShowAdd(!showAdd)}
            style={{
              marginTop: 16, width: '100%', padding: '12px',
              background: 'transparent', border: '1px solid #292524',
              color: '#f5f3ef', fontFamily: mono, fontSize: 11, letterSpacing: '0.15em',
              cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8,
            }}
          >
            <Plus size={12} /> LOG SERVING
          </button>
          {showAdd && (
            <div style={{ marginTop: 10, display: 'grid', gap: 4 }}>
              <div style={{ fontFamily: mono, fontSize: 9, opacity: 0.4, padding: '6px 4px', letterSpacing: '0.1em' }}>
                NAME · NA/K/MG mg
              </div>
              {SERVINGS.map(s => (
                <button
                  key={s.name}
                  onClick={() => addServing(s)}
                  style={{
                    display: 'flex', justifyContent: 'space-between', alignItems: 'center',
                    padding: '10px 12px', background: '#14110f', border: '1px solid #292524',
                    color: '#f5f3ef', cursor: 'pointer', fontSize: 13, fontFamily: sans,
                  }}
                >
                  <span>{s.name}</span>
                  <span style={{ fontFamily: mono, fontSize: 11, opacity: 0.5 }}>{s.detail}</span>
                </button>
              ))}
            </div>
          )}
        </Section>

        <Section label="NEXT FEW HOURS">
          {forecast.map((f, i) => (
            <div key={i} style={{
              display: 'flex', gap: 12, padding: '10px 0',
              borderBottom: i === forecast.length - 1 ? 'none' : '1px solid #14110f',
              fontSize: 13, lineHeight: 1.45,
            }}>
              <span style={{ fontFamily: mono, fontSize: 11, opacity: 0.35, paddingTop: 2 }}>{String(i + 1).padStart(2, '0')}</span>
              <span style={{ opacity: 0.85 }}>{f}</span>
            </div>
          ))}
        </Section>

        <Section label="SYMPTOMS">
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
            {SYMPTOMS.map(s => {
              const active = symptoms.includes(s.id);
              return (
                <button
                  key={s.id}
                  onClick={() => toggleSymptom(s.id)}
                  style={{
                    padding: '7px 11px', fontSize: 12, fontFamily: sans,
                    background: active ? (s.flag ? '#7f1d1d' : '#292524') : 'transparent',
                    color: active ? '#fef2f2' : '#a8a29e',
                    border: `1px solid ${active ? (s.flag ? '#991b1b' : '#44403c') : '#292524'}`,
                    cursor: 'pointer', transition: 'all 150ms',
                  }}
                >
                  {s.label}
                </button>
              );
            })}
          </div>
          {hasFlag && (
            <div style={{
              marginTop: 14, padding: 12, background: '#1c0a0a',
              border: '1px solid #7f1d1d', display: 'flex', gap: 10, fontSize: 12, lineHeight: 1.5,
            }}>
              <AlertTriangle size={14} style={{ flexShrink: 0, marginTop: 2, color: '#fca5a5' }} />
              <span>You've flagged a red-flag symptom. Stop the fast. Eat carbohydrate + salt. If symptoms persist or worsen — A&E.</span>
            </div>
          )}
        </Section>

        <button
          onClick={() => setShowRefeed(!showRefeed)}
          style={{
            width: '100%', textAlign: 'left', padding: 0, marginBottom: 4,
            background: 'transparent', border: 'none', cursor: 'pointer',
            display: 'flex', alignItems: 'center', justifyContent: 'space-between', color: '#f5f3ef',
          }}
        >
          <span style={{ fontFamily: mono, fontSize: 10, opacity: 0.5, letterSpacing: '0.2em' }}>
            REFEED PROTOCOL {hour < 72 && <span style={{ opacity: 0.5 }}>· UNLOCKS AT 72H</span>}
          </span>
          {showRefeed ? <ChevronDown size={14} opacity={0.5} /> : <ChevronRight size={14} opacity={0.5} />}
        </button>
        {showRefeed && (
          <div style={{ marginBottom: 36, marginTop: 14, fontSize: 13, lineHeight: 1.55, opacity: 0.85 }}>
            <p style={{ fontFamily: serif, fontStyle: 'italic', fontSize: 16, opacity: 0.7, margin: '0 0 16px' }}>
              The risk window is now. Refeeding syndrome is real at 72h.
            </p>
            <RefeedStep n="01" t="0–30 min" body="Bone broth + electrolytes. Nothing else." />
            <RefeedStep n="02" t="30–90 min" body="A small protein-fat meal. Eggs, avocado, smoked salmon. ~300 kcal." />
            <RefeedStep n="03" t="2–6 h" body="Second meal: protein + non-starchy veg. Skip the rice." />
            <RefeedStep n="04" t="Day 1" body="No carb bolus. No sugar. Watch for ankle swelling — phosphate shift." />
            <RefeedStep n="05" t="Pre-refeed" body="If history of malnutrition: 100mg thiamine first. Always." last />
          </div>
        )}

        <button
          onClick={() => setShowSafety(!showSafety)}
          style={{
            width: '100%', textAlign: 'left', padding: 0, marginBottom: 4,
            background: 'transparent', border: 'none', cursor: 'pointer',
            display: 'flex', alignItems: 'center', justifyContent: 'space-between', color: '#f5f3ef',
          }}
        >
          <span style={{ fontFamily: mono, fontSize: 10, opacity: 0.5, letterSpacing: '0.2em' }}>
            CONTRAINDICATIONS
          </span>
          {showSafety ? <ChevronDown size={14} opacity={0.5} /> : <ChevronRight size={14} opacity={0.5} />}
        </button>
        {showSafety && (
          <div style={{ marginTop: 12, marginBottom: 32, display: 'grid', gap: 6, fontSize: 12, opacity: 0.75, lineHeight: 1.5 }}>
            {['Type 1 diabetes', 'Pregnancy or breastfeeding', 'History of eating disorder', 'SGLT2 inhibitors (euDKA risk)', 'Sulfonylureas or insulin', 'Advanced CKD or liver disease', 'BMI under 20', 'Under 18'].map(c => (
              <div key={c} style={{ display: 'flex', gap: 10, alignItems: 'baseline' }}>
                <span style={{ fontFamily: mono, opacity: 0.4, fontSize: 10 }}>—</span>
                <span>{c}</span>
              </div>
            ))}
          </div>
        )}

        <div style={{ marginTop: 60, padding: 16, border: '1px dashed #292524', background: 'transparent' }}>
          <div style={{ fontFamily: mono, fontSize: 9, opacity: 0.4, letterSpacing: '0.2em', marginBottom: 10 }}>
            DEMO · SCRUB PROTOCOL HOUR
          </div>
          <input
            type="range" min="0" max="72" step="0.5" value={hour}
            onChange={e => setHour(parseFloat(e.target.value))}
            style={{ width: '100%', accentColor: phase.accent }}
          />
          <div style={{ display: 'flex', justifyContent: 'space-between', fontFamily: mono, fontSize: 9, opacity: 0.4, marginTop: 4 }}>
            <span>0H</span><span>{hour.toFixed(1)}H</span><span>72H</span>
          </div>
        </div>

        <div style={{ marginTop: 40, fontFamily: mono, fontSize: 9, opacity: 0.3, letterSpacing: '0.15em', textAlign: 'center', lineHeight: 1.8 }}>
          RAI STACK · NOT MEDICAL ADVICE<br/>
          USE UNDER CLINICIAN SUPERVISION IF YOU HAVE ANY OF THE ABOVE
        </div>
      </div>
    </div>
  );
}

function Section({ label, children }) {
  return (
    <div style={{ marginBottom: 36 }}>
      <div style={{ fontFamily: mono, fontSize: 10, opacity: 0.5, letterSpacing: '0.2em', marginBottom: 14 }}>{label}</div>
      {children}
    </div>
  );
}

function MetricRow({ label, value, unit, accent, last }) {
  const pct = Math.max(0, Math.min(100, value));
  return (
    <div style={{ padding: '12px 0', borderBottom: last ? 'none' : '1px solid #14110f' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', marginBottom: 8 }}>
        <span style={{ fontSize: 13 }}>{label}</span>
        <span style={{ fontFamily: mono, fontSize: 12, opacity: 0.85 }}>
          {value.toFixed(0)}<span style={{ opacity: 0.4 }}>{unit}</span>
        </span>
      </div>
      <div style={{ height: 2, background: '#14110f', position: 'relative' }}>
        <div style={{ position: 'absolute', inset: 0, width: `${pct}%`, background: accent, opacity: 0.7, transition: 'all 400ms' }} />
      </div>
    </div>
  );
}

function RefeedStep({ n, t, body, last }) {
  return (
    <div style={{
      display: 'grid', gridTemplateColumns: '40px 1fr', gap: 12,
      padding: '12px 0', borderBottom: last ? 'none' : '1px solid #14110f',
    }}>
      <div style={{ fontFamily: mono, fontSize: 10, opacity: 0.4, paddingTop: 3 }}>{n}</div>
      <div>
        <div style={{ fontFamily: mono, fontSize: 10, opacity: 0.5, letterSpacing: '0.1em', marginBottom: 4 }}>{t.toUpperCase()}</div>
        <div style={{ fontSize: 13, lineHeight: 1.5 }}>{body}</div>
      </div>
    </div>
  );
}
