import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Plus, Minus } from 'lucide-react';

const sans = "'Geist', system-ui, sans-serif";
const serif = "'Instrument Serif', Georgia, serif";
const mono = "'JetBrains Mono', ui-monospace, monospace";

const PHASES = [
  {
    n: '01',
    range: '0 – 12H',
    name: 'Postabsorptive',
    accent: '#c4b5fd',
    pull: 'Insulin falls. The liver opens its glycogen pantry.',
    body: 'Nothing dramatic happens in the first twelve hours. Insulin drifts down, glucagon climbs, and the liver starts breaking down its 80–100 grams of stored glycogen to keep blood glucose stable. You feel mostly normal. Hunger pangs come in waves, last about fifteen minutes, and pass. The work being done is metabolic plumbing, not transformation.',
    marginalia: 'RER drifts from 0.85 toward 0.80. Fat oxidation is already creeping up.',
  },
  {
    n: '02',
    range: '12 – 24H',
    name: 'Glycogen depletion',
    accent: '#fbbf24',
    pull: 'Hour twenty-four is the wall. Most people quit here.',
    body: 'Hepatic glycogen runs out. The body switches to gluconeogenesis — synthesising glucose from lactate, glycerol, and amino acids drawn from muscle. The natriuresis of fasting kicks in: with insulin low, the kidneys stop holding onto sodium and you lose meaningful volume in your urine. This is when most people get the headache, the lightheadedness, the irritability. They blame the fast. It is almost always the salt.',
    marginalia: 'Lose 500mg of sodium per litre of urine. Replace it or pay for it.',
  },
  {
    n: '03',
    range: '24 – 48H',
    name: 'Ketogenesis ramping',
    accent: '#fb923c',
    pull: 'The brain accepts a new fuel. Hunger starts to lose.',
    body: 'β-hydroxybutyrate climbs from baseline 0.5 to 2–3 mmol/L. The liver is now exporting ketones faster than the rest of the body can clear them, and the brain — which had been the holdout, demanding glucose — starts taking them up. Around 30 to 40 percent of cerebral fuel shifts to ketones by 48 hours. Once that happens, the demand for gluconeogenic amino acids drops, and muscle breakdown slows. Hunger flattens, often noticeably.',
    marginalia: 'mTOR suppressed. AMPK active. Autophagy upregulating.',
  },
  {
    n: '04',
    range: '48 – 72H',
    name: 'Established ketosis',
    accent: '#a3e635',
    pull: 'This is the payoff zone. Cognition often sharpens.',
    body: 'BHB usually settles between 2 and 5 mmol/L. Leptin has dropped sharply, which is part of why hunger feels distant. Insulin is at floor. Lipolysis is steady. There is evidence of stem cell turnover, immune cell shifts, and metabolic flexibility recovery — though much of this is studied in longer fasts. What you notice subjectively is clarity, a strange evenness of mood, and a reduced sense of urgency around food.',
    marginalia: 'Refeed risk now real. The work after the fast is the work.',
  },
];

const FEELINGS = [
  { t: '06:00', d: 'Hour 6. Normal. Mild stomach noise. No real hunger yet.' },
  { t: '14:00', d: 'Hour 14. First proper hunger wave. Passes in twelve minutes.' },
  { t: '22:00', d: 'Hour 22. Tired. Headache starting. Drank a litre of water with 1g salt.' },
  { t: '28:00', d: 'Hour 28. Slept badly. Cold hands. Took magnesium. Headache gone.' },
  { t: '36:00', d: 'Hour 36. Something shifts. Hunger flat. Mind sharper than expected.' },
  { t: '52:00', d: 'Hour 52. Wide awake at 5am. Wrote for two hours. Not performative — actually clear.' },
  { t: '70:00', d: 'Hour 70. Almost reluctant to break it.' },
];

const FAQS = [
  {
    q: 'Why 72 hours and not 24 or 36?',
    a: 'Because the metabolic transition that matters — the brain switching to ketones, autophagy upregulation, hunger blunting — mostly happens after hour 36. A 24-hour fast is a workout. A 72-hour fast is a different protocol.',
  },
  {
    q: 'Why electrolytes and not just water?',
    a: 'The natriuresis of fasting starts around hour 16. You lose sodium in your urine and the symptoms most people attribute to fasting — headache, fatigue, orthostasis — are usually a salt and volume problem. Replace 3–5g of sodium per day, 200–400mg of magnesium, and some potassium. This is the single highest-leverage intervention.',
  },
  {
    q: 'Will I lose muscle?',
    a: 'Some, but less than people fear. Proteolysis is real in the first 24 hours, then slows substantially once ketones become available to the brain. Growth hormone surges during fasting and is part of the protein-sparing signal. If you train, you will likely lose some performance and recover it within a week of refeeding.',
  },
  {
    q: 'What\'s the right way to break it?',
    a: 'Slowly, and not with carbohydrate. Start with bone broth and electrolytes. After thirty minutes, a small protein-and-fat meal. No sugar, no rice, no bread for the first day. The refeed is where refeeding syndrome lives — it is the part of the protocol most people get wrong.',
  },
  {
    q: 'Who should not do this?',
    a: 'Anyone with type 1 diabetes, pregnancy, an eating disorder history, advanced kidney or liver disease, or anyone taking SGLT2 inhibitors, sulfonylureas, or insulin. Anyone under 18, BMI under 20, or with a history of arrhythmia should not do this without clinical supervision.',
  },
  {
    q: 'Is this medical advice?',
    a: 'No. Inflect is a protocol, not a prescription. It was built by clinicians and it encodes what the evidence supports, but it is not a substitute for your own physician. If you have any of the contraindications listed, do not start.',
  },
];

export default function Landing() {
  const [open, setOpen] = useState(0);

  return (
    <div style={{ fontFamily: sans, background: '#0a0908', color: '#f5f3ef', minHeight: '100vh' }}>
      <div style={{
        position: 'fixed', inset: 0, pointerEvents: 'none', opacity: 0.05, zIndex: 0,
        backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence baseFrequency='0.9' /%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E")`,
      }} />
      <div style={{
        position: 'fixed', inset: 0, pointerEvents: 'none', zIndex: 0,
        background: 'radial-gradient(circle at 50% -10%, #fb923c14, transparent 50%)',
      }} />

      <nav style={{
        position: 'sticky', top: 0, zIndex: 10,
        background: 'rgba(10, 9, 8, 0.85)', backdropFilter: 'blur(12px)',
        borderBottom: '1px solid #1c1917',
      }}>
        <div style={{ maxWidth: 1100, margin: '0 auto', padding: '16px 24px', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <Link to="/" style={{ textDecoration: 'none', color: '#f5f3ef', display: 'flex', alignItems: 'baseline', gap: 8 }}>
            <span style={{ fontFamily: serif, fontStyle: 'italic', fontSize: 22, letterSpacing: '-0.01em' }}>Rai</span>
            <span style={{ fontFamily: mono, fontSize: 11, opacity: 0.45, letterSpacing: '0.18em' }}>/ INFLECT</span>
          </Link>
          <div style={{ display: 'flex', alignItems: 'center', gap: 24 }}>
            <a href="#protocol" style={{ fontFamily: mono, fontSize: 11, letterSpacing: '0.15em', opacity: 0.6, color: '#f5f3ef', textDecoration: 'none' }} className="hide-mobile">PROTOCOL</a>
            <a href="#feel" style={{ fontFamily: mono, fontSize: 11, letterSpacing: '0.15em', opacity: 0.6, color: '#f5f3ef', textDecoration: 'none' }} className="hide-mobile">EXPERIENCE</a>
            <a href="#faq" style={{ fontFamily: mono, fontSize: 11, letterSpacing: '0.15em', opacity: 0.6, color: '#f5f3ef', textDecoration: 'none' }} className="hide-mobile">FAQ</a>
            <Link to="/protocol" style={{ textDecoration: 'none' }}>
              <button style={{
                padding: '8px 14px', background: '#f5f3ef', color: '#0a0908',
                border: 'none', fontFamily: mono, fontSize: 10, letterSpacing: '0.15em',
                cursor: 'pointer',
              }}>
                BEGIN →
              </button>
            </Link>
          </div>
        </div>
      </nav>

      <div style={{ position: 'relative', zIndex: 1 }}>
        <section style={{ maxWidth: 1100, margin: '0 auto', padding: '80px 24px 60px' }}>
          <div style={{ fontFamily: mono, fontSize: 10, opacity: 0.45, letterSpacing: '0.2em', marginBottom: 32 }}>
            A 72-HOUR PROTOCOL — BUILT BY CLINICIANS
          </div>
          <h1 style={{
            fontFamily: serif, fontWeight: 400, fontSize: 'clamp(48px, 9vw, 116px)',
            lineHeight: 0.95, letterSpacing: '-0.025em', margin: 0, marginBottom: 32,
          }}>
            A protocol,<br/>
            <span style={{ fontStyle: 'italic', opacity: 0.55 }}>not a tracker.</span>
          </h1>
          <p style={{
            fontFamily: serif, fontSize: 'clamp(20px, 2.4vw, 28px)', fontStyle: 'italic',
            opacity: 0.7, maxWidth: 720, lineHeight: 1.35, margin: '0 0 40px',
          }}>
            Most fasting apps count down a timer. Inflect models the metabolism underneath — what's actually happening, hour by hour, and exactly what to do about it.
          </p>
          <div style={{ display: 'flex', gap: 14, alignItems: 'center', flexWrap: 'wrap' }}>
            <Link to="/protocol" style={{ textDecoration: 'none' }}>
              <button style={{
                padding: '14px 22px', background: '#f5f3ef', color: '#0a0908',
                border: 'none', fontFamily: mono, fontSize: 11, letterSpacing: '0.18em',
                cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 10,
              }}>
                START THE PROTOCOL <ArrowRight size={14} />
              </button>
            </Link>
            <a href="#protocol" style={{ textDecoration: 'none' }}>
              <button style={{
                padding: '14px 22px', background: 'transparent', color: '#f5f3ef',
                border: '1px solid #44403c', fontFamily: mono, fontSize: 11, letterSpacing: '0.18em',
                cursor: 'pointer',
              }}>
                READ THE SCIENCE
              </button>
            </a>
          </div>
        </section>

        <section style={{ maxWidth: 1100, margin: '0 auto', padding: '60px 24px' }}>
          <div style={{
            border: '1px solid #1c1917', padding: '32px 24px',
            background: 'linear-gradient(180deg, #0d0c0b 0%, #0a0908 100%)',
          }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', marginBottom: 24, flexWrap: 'wrap', gap: 16 }}>
              <div>
                <div style={{ fontFamily: mono, fontSize: 10, opacity: 0.45, letterSpacing: '0.2em', marginBottom: 6 }}>
                  ESTIMATED BHB CURVE · 72 HOURS
                </div>
                <div style={{ fontFamily: serif, fontStyle: 'italic', fontSize: 24, opacity: 0.8 }}>
                  Where the metabolism actually shifts.
                </div>
              </div>
              <div style={{ display: 'flex', gap: 16, fontFamily: mono, fontSize: 10, opacity: 0.55 }}>
                <span>0.5 ▸ MILD</span>
                <span>1.5 ▸ NUTRITIONAL</span>
                <span>3.0 ▸ DEEP</span>
              </div>
            </div>
            <BHBChart />
          </div>
        </section>

        <section id="protocol" style={{ maxWidth: 1100, margin: '0 auto', padding: '80px 24px' }}>
          <div style={{ marginBottom: 60, maxWidth: 600 }}>
            <div style={{ fontFamily: mono, fontSize: 10, opacity: 0.45, letterSpacing: '0.2em', marginBottom: 16 }}>
              THE FOUR PHASES
            </div>
            <h2 style={{ fontFamily: serif, fontSize: 'clamp(36px, 5vw, 56px)', fontWeight: 400, letterSpacing: '-0.02em', lineHeight: 1, margin: 0 }}>
              Seventy-two hours,<br/><span style={{ fontStyle: 'italic', opacity: 0.55 }}>four metabolic states.</span>
            </h2>
          </div>

          {PHASES.map((p, i) => (
            <div key={p.n} style={{
              display: 'grid', gridTemplateColumns: 'minmax(0, 80px) minmax(0, 1fr) minmax(0, 240px)', gap: 32,
              padding: '40px 0', borderTop: '1px solid #1c1917',
              borderBottom: i === PHASES.length - 1 ? '1px solid #1c1917' : 'none',
            }} className="phase-row">
              <div>
                <div style={{ fontFamily: mono, fontSize: 11, opacity: 0.45, marginBottom: 8 }}>{p.n}</div>
                <div style={{ fontFamily: mono, fontSize: 10, color: p.accent, letterSpacing: '0.15em' }}>{p.range}</div>
              </div>
              <div>
                <div style={{ fontFamily: mono, fontSize: 10, opacity: 0.45, letterSpacing: '0.2em', marginBottom: 12 }}>
                  {p.name.toUpperCase()}
                </div>
                <h3 style={{ fontFamily: serif, fontStyle: 'italic', fontSize: 'clamp(26px, 3.5vw, 36px)', fontWeight: 400, lineHeight: 1.1, margin: '0 0 20px', letterSpacing: '-0.01em', color: p.accent, opacity: 0.95 }}>
                  {p.pull}
                </h3>
                <p style={{ fontSize: 15, lineHeight: 1.65, opacity: 0.78, margin: 0, maxWidth: 560 }}>
                  {p.body}
                </p>
              </div>
              <div style={{ paddingTop: 30 }} className="marginalia">
                <div style={{
                  fontFamily: mono, fontSize: 11, opacity: 0.5, lineHeight: 1.6,
                  paddingLeft: 16, borderLeft: `2px solid ${p.accent}`,
                }}>
                  {p.marginalia}
                </div>
              </div>
            </div>
          ))}
        </section>

        <section style={{ maxWidth: 900, margin: '0 auto', padding: '100px 24px' }}>
          <div style={{ fontFamily: mono, fontSize: 10, opacity: 0.45, letterSpacing: '0.2em', marginBottom: 24 }}>
            THE MANIFESTO
          </div>
          <p style={{
            fontFamily: serif, fontSize: 'clamp(26px, 3.8vw, 42px)', lineHeight: 1.25,
            letterSpacing: '-0.015em', fontStyle: 'italic', opacity: 0.85, margin: 0,
          }}>
            Most people who quit a 72-hour fast quit at hour 24, with a headache they think is the fast, and which is almost always <span style={{ fontStyle: 'normal', color: '#fbbf24' }}>the salt.</span> Most people who finish a 72-hour fast then break it with toast, sending a phosphate-shifting insulin spike through a system that no longer has the minerals to absorb it. <span style={{ fontStyle: 'normal', opacity: 1 }}>The work is not the fast.</span> The work is knowing what to do <span style={{ color: '#a3e635' }}>around it.</span>
          </p>
        </section>

        <section id="feel" style={{ background: '#0d0c0b', borderTop: '1px solid #1c1917', borderBottom: '1px solid #1c1917' }}>
          <div style={{ maxWidth: 1100, margin: '0 auto', padding: '80px 24px' }}>
            <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1fr) minmax(0, 2fr)', gap: 60 }} className="feelings-grid">
              <div>
                <div style={{ fontFamily: mono, fontSize: 10, opacity: 0.45, letterSpacing: '0.2em', marginBottom: 16 }}>
                  EXPERIENCE
                </div>
                <h2 style={{ fontFamily: serif, fontSize: 'clamp(32px, 4.5vw, 48px)', fontWeight: 400, letterSpacing: '-0.02em', lineHeight: 1.05, margin: '0 0 20px' }}>
                  What it<br/><span style={{ fontStyle: 'italic', opacity: 0.55 }}>actually feels like.</span>
                </h2>
                <p style={{ fontSize: 14, lineHeight: 1.65, opacity: 0.65, margin: 0, maxWidth: 320 }}>
                  An annotated log from a 72-hour fast under the Inflect protocol. Composite — not a single subject.
                </p>
              </div>
              <div style={{ display: 'grid', gap: 0 }}>
                {FEELINGS.map((f, i) => (
                  <div key={i} style={{
                    display: 'grid', gridTemplateColumns: '80px 1fr', gap: 24,
                    padding: '18px 0', borderBottom: i === FEELINGS.length - 1 ? 'none' : '1px solid #1c1917',
                  }}>
                    <div style={{ fontFamily: mono, fontSize: 11, opacity: 0.5, paddingTop: 2 }}>{f.t}</div>
                    <div style={{ fontFamily: serif, fontSize: 18, fontStyle: 'italic', opacity: 0.85, lineHeight: 1.45 }}>
                      {f.d}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        <section style={{ maxWidth: 1100, margin: '0 auto', padding: '100px 24px' }}>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 60, alignItems: 'center' }} className="electrolyte-grid">
            <div>
              <div style={{ fontFamily: mono, fontSize: 10, opacity: 0.45, letterSpacing: '0.2em', marginBottom: 16 }}>
                THE SODIUM ARGUMENT
              </div>
              <h2 style={{ fontFamily: serif, fontSize: 'clamp(36px, 5vw, 56px)', fontWeight: 400, letterSpacing: '-0.02em', lineHeight: 1, margin: '0 0 24px' }}>
                Salt is<br/><span style={{ fontStyle: 'italic', color: '#fbbf24' }}>the protocol.</span>
              </h2>
              <p style={{ fontSize: 15, lineHeight: 1.65, opacity: 0.78, margin: '0 0 18px', maxWidth: 480 }}>
                When insulin falls, your kidneys stop reabsorbing sodium. You lose a litre or more of fluid in the first 36 hours, and with it 3–5 grams of sodium. The headache, the orthostasis, the irritability — these are not the fast. They are mineral loss.
              </p>
              <p style={{ fontSize: 15, lineHeight: 1.65, opacity: 0.78, margin: 0, maxWidth: 480 }}>
                Inflect tracks your replacement in real time. Sodium, potassium, magnesium — against targets that scale with your protocol hour.
              </p>
            </div>
            <div style={{ border: '1px solid #1c1917', padding: 32, background: '#0d0c0b' }}>
              <div style={{ fontFamily: mono, fontSize: 10, opacity: 0.45, letterSpacing: '0.2em', marginBottom: 24 }}>
                DAILY TARGETS
              </div>
              {[
                { l: 'Sodium', v: '3 – 5g', c: '#fbbf24' },
                { l: 'Potassium', v: '2 – 3.5g', c: '#a3e635' },
                { l: 'Magnesium', v: '300 – 400mg', c: '#c4b5fd' },
              ].map((e, i) => (
                <div key={e.l} style={{
                  display: 'flex', justifyContent: 'space-between', alignItems: 'baseline',
                  padding: '18px 0', borderBottom: i === 2 ? 'none' : '1px solid #1c1917',
                }}>
                  <span style={{ fontSize: 16 }}>{e.l}</span>
                  <span style={{ fontFamily: mono, fontSize: 18, color: e.c, letterSpacing: '-0.01em' }}>{e.v}</span>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section style={{ background: '#0d0c0b', borderTop: '1px solid #1c1917', borderBottom: '1px solid #1c1917' }}>
          <div style={{ maxWidth: 900, margin: '0 auto', padding: '80px 24px' }}>
            <div style={{ fontFamily: mono, fontSize: 10, opacity: 0.45, letterSpacing: '0.2em', marginBottom: 16 }}>
              THE REFEED
            </div>
            <h2 style={{ fontFamily: serif, fontSize: 'clamp(36px, 5vw, 56px)', fontWeight: 400, letterSpacing: '-0.02em', lineHeight: 1, margin: '0 0 32px' }}>
              Hour 72 is<br/><span style={{ fontStyle: 'italic', color: '#fb923c' }}>where it gets risky.</span>
            </h2>
            <p style={{ fontFamily: serif, fontStyle: 'italic', fontSize: 20, opacity: 0.75, lineHeight: 1.45, margin: '0 0 32px', maxWidth: 680 }}>
              Refeeding syndrome is real at 72 hours. A carbohydrate bolus drives an insulin spike that pulls phosphate, potassium, and magnesium into cells faster than they can be replaced — and in the wrong patient that means arrhythmia.
            </p>
            <p style={{ fontSize: 15, lineHeight: 1.65, opacity: 0.78, margin: 0, maxWidth: 680 }}>
              Inflect's refeed protocol is built into the app and unlocks at hour 72. Bone broth first. Protein and fat second. No carb bolus for 24 hours. Thiamine pre-emptively if you're a candidate. The end of the fast is the start of the work.
            </p>
          </div>
        </section>

        <section id="faq" style={{ maxWidth: 900, margin: '0 auto', padding: '100px 24px' }}>
          <div style={{ marginBottom: 40 }}>
            <div style={{ fontFamily: mono, fontSize: 10, opacity: 0.45, letterSpacing: '0.2em', marginBottom: 16 }}>
              QUESTIONS
            </div>
            <h2 style={{ fontFamily: serif, fontSize: 'clamp(36px, 5vw, 56px)', fontWeight: 400, letterSpacing: '-0.02em', lineHeight: 1, margin: 0 }}>
              The honest<br/><span style={{ fontStyle: 'italic', opacity: 0.55 }}>answers.</span>
            </h2>
          </div>
          {FAQS.map((f, i) => (
            <div key={i} style={{ borderBottom: '1px solid #1c1917' }}>
              <button
                onClick={() => setOpen(open === i ? -1 : i)}
                style={{
                  width: '100%', textAlign: 'left', padding: '24px 0',
                  background: 'transparent', border: 'none', color: '#f5f3ef',
                  cursor: 'pointer', display: 'flex', justifyContent: 'space-between',
                  alignItems: 'center', gap: 24,
                }}
              >
                <span style={{ fontFamily: serif, fontSize: 'clamp(20px, 2.4vw, 26px)', fontStyle: open === i ? 'italic' : 'normal', opacity: open === i ? 1 : 0.85, lineHeight: 1.3 }}>
                  {f.q}
                </span>
                {open === i ? <Minus size={16} opacity={0.5} /> : <Plus size={16} opacity={0.5} />}
              </button>
              {open === i && (
                <div style={{ paddingBottom: 28, fontSize: 15, lineHeight: 1.65, opacity: 0.75, maxWidth: 680 }}>
                  {f.a}
                </div>
              )}
            </div>
          ))}
        </section>

        <section style={{ maxWidth: 1100, margin: '0 auto', padding: '60px 24px 100px' }}>
          <div style={{
            border: '1px solid #1c1917', padding: 'clamp(40px, 6vw, 80px) clamp(24px, 5vw, 60px)',
            background: 'radial-gradient(circle at 0% 0%, #fb923c12, transparent 50%), #0d0c0b',
          }}>
            <div style={{ fontFamily: mono, fontSize: 10, opacity: 0.45, letterSpacing: '0.2em', marginBottom: 24 }}>
              BEGIN
            </div>
            <h2 style={{ fontFamily: serif, fontSize: 'clamp(40px, 6vw, 72px)', fontWeight: 400, letterSpacing: '-0.02em', lineHeight: 1, margin: '0 0 28px', maxWidth: 800 }}>
              Seventy-two hours.<br/><span style={{ fontStyle: 'italic', opacity: 0.55 }}>Done properly.</span>
            </h2>
            <p style={{ fontSize: 17, lineHeight: 1.55, opacity: 0.75, margin: '0 0 36px', maxWidth: 560 }}>
              Free during beta. Built by clinicians. Not medical advice. Read the contraindications before you start.
            </p>
            <Link to="/protocol" style={{ textDecoration: 'none' }}>
              <button style={{
                padding: '16px 28px', background: '#f5f3ef', color: '#0a0908',
                border: 'none', fontFamily: mono, fontSize: 12, letterSpacing: '0.18em',
                cursor: 'pointer', display: 'inline-flex', alignItems: 'center', gap: 12,
              }}>
                START THE PROTOCOL <ArrowRight size={14} />
              </button>
            </Link>
          </div>
        </section>

        <footer style={{ borderTop: '1px solid #1c1917', padding: '40px 24px' }}>
          <div style={{ maxWidth: 1100, margin: '0 auto', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 20 }}>
            <div style={{ display: 'flex', alignItems: 'baseline', gap: 8 }}>
              <span style={{ fontFamily: serif, fontStyle: 'italic', fontSize: 20 }}>Rai</span>
              <span style={{ fontFamily: mono, fontSize: 10, opacity: 0.4, letterSpacing: '0.18em' }}>/ INFLECT · 2026</span>
            </div>
            <div style={{ fontFamily: mono, fontSize: 10, opacity: 0.4, letterSpacing: '0.15em', textAlign: 'right' }}>
              NOT MEDICAL ADVICE<br/>BUILT IN LONDON
            </div>
          </div>
        </footer>
      </div>

      <style>{`
        @media (max-width: 720px) {
          .hide-mobile { display: none !important; }
          .phase-row { grid-template-columns: 1fr !important; gap: 16px !important; }
          .marginalia { padding-top: 0 !important; }
          .feelings-grid { grid-template-columns: 1fr !important; gap: 32px !important; }
          .electrolyte-grid { grid-template-columns: 1fr !important; gap: 32px !important; }
        }
      `}</style>
    </div>
  );
}

function BHBChart() {
  const points = [];
  for (let h = 0; h <= 72; h += 0.5) {
    let bhb;
    if (h < 12) bhb = 0.1 + (h / 12) * 0.1;
    else if (h < 24) bhb = 0.2 + ((h - 12) / 12) * 0.3;
    else if (h < 48) bhb = 0.5 + ((h - 24) / 24) * 2.0;
    else bhb = Math.min(4.5, 2.5 + ((h - 48) / 24) * 1.5);
    points.push({ h, bhb });
  }

  const W = 1000, H = 280, PAD = 30;
  const xScale = (h) => PAD + (h / 72) * (W - PAD * 2);
  const yScale = (b) => H - PAD - (b / 4.5) * (H - PAD * 2);

  const path = points.map((p, i) => `${i === 0 ? 'M' : 'L'}${xScale(p.h).toFixed(1)},${yScale(p.bhb).toFixed(1)}`).join(' ');
  const area = path + ` L${xScale(72)},${H - PAD} L${PAD},${H - PAD} Z`;

  const phaseBands = [
    { from: 0, to: 12, c: '#c4b5fd' },
    { from: 12, to: 24, c: '#fbbf24' },
    { from: 24, to: 48, c: '#fb923c' },
    { from: 48, to: 72, c: '#a3e635' },
  ];

  return (
    <svg viewBox={`0 0 ${W} ${H}`} style={{ width: '100%', height: 'auto', display: 'block' }}>
      <defs>
        <linearGradient id="bhbgrad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#fb923c" stopOpacity="0.4" />
          <stop offset="100%" stopColor="#fb923c" stopOpacity="0" />
        </linearGradient>
      </defs>
      {phaseBands.map(b => (
        <rect key={b.from} x={xScale(b.from)} y={H - PAD + 4} width={xScale(b.to) - xScale(b.from)} height={3} fill={b.c} opacity="0.7" />
      ))}
      {[1, 2, 3, 4].map(y => (
        <line key={y} x1={PAD} x2={W - PAD} y1={yScale(y)} y2={yScale(y)} stroke="#1c1917" strokeWidth="1" strokeDasharray="2 4" />
      ))}
      {[12, 24, 48].map(h => (
        <line key={h} x1={xScale(h)} x2={xScale(h)} y1={PAD} y2={H - PAD} stroke="#1c1917" strokeWidth="1" />
      ))}
      <path d={area} fill="url(#bhbgrad)" />
      <path d={path} fill="none" stroke="#fb923c" strokeWidth="2" />
      {[0, 12, 24, 48, 72].map(h => (
        <text key={h} x={xScale(h)} y={H - 8} textAnchor="middle" fill="#a8a29e" fontSize="11" fontFamily="JetBrains Mono">
          {h}H
        </text>
      ))}
      {[1, 2, 3, 4].map(y => (
        <text key={y} x={PAD - 8} y={yScale(y) + 4} textAnchor="end" fill="#a8a29e" fontSize="10" fontFamily="JetBrains Mono" opacity="0.6">
          {y}.0
        </text>
      ))}
    </svg>
  );
}
