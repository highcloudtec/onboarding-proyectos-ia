/* ============================================================
   Screens 4–5 : AI Roadmap · Program Principles
   ============================================================ */
const { useState, useMemo } = React;

const PHASES = ["MVP", "Industrialización", "Producción", "Escalamiento"];

const WAVES = [
  {
    id: "ola1",
    tag: "OLA 1 · 0–6 meses",
    title: "Fundamentos & Quick Wins",
    blurb: "Primero generamos tracción: foco, adopción y resultados reales antes de escalar.",
    accent: "var(--lime)",
    projects: [
      { n: "01", name: "ARIA", icon: "rocket", color: "var(--lime)", desc: "Emisión automática desde Gestión Operativa.",
        team: [{ name: "Octavio Lozano", role: "Líder" }, { name: "Fabian Bonanno", role: "Gestor de Cambio" }] },
      { n: "02", name: "AuditorIA", icon: "doc", color: "var(--lime)", desc: "Auditoría inteligente de invoices.",
        team: [{ name: "Paola Lozano", role: "Líder" }, { name: "Carolina Gomez", role: "Gestor de Cambio" }] },
      { n: "03", name: "Coris Mind", icon: "chart", color: "var(--amber)", desc: "App comercial inteligente.",
        team: [{ name: "Federico Bies", role: "Líder" }, { name: "Kelly Scarpetta", role: "Coordinadora de Proyecto" }] },
      { n: "04", name: "Coris Smart Flow 360°", icon: "flow", color: "var(--amber)", desc: "Automatización inteligente de procesos.",
        team: [{ name: "Constanza Escudero", role: "Líder" }, { name: "Mariela Lio", role: "Gestor de Cambio" }] },
    ],
  },
  {
    id: "ola2",
    tag: "OLA 2 · 6–12 meses",
    title: "Escalamiento IA Corporativo",
    blurb: "Luego escalamos la transformación: expansión inteligente sobre capacidades ya construidas.",
    accent: "var(--cyan)",
    projects: [
      { n: "05", name: "Doctor IA", icon: "heart", color: "var(--violet)", desc: "Asistente IA para análisis médico y cost containment.",
        team: [{ name: "Sandra Filaretto", role: "Líder" }, { name: "Joaquin Gongora", role: "Gestor de Cambio" }] },
      { n: "06", name: "Coris Match", icon: "users", color: "var(--amber)", desc: "Conciliación inteligente de pagos.",
        team: [{ name: "Sergio Nieto", role: "Líder" }, { name: "Rocio de Oña", role: "Gestor de Cambio" }, { name: "Florencia Torchelli", role: "Gestor de Cambio" }] },
      { n: "07", name: "Claudio", icon: "brain", color: "var(--cyan)", desc: "Copiloto IA corporativo.",
        team: [{ name: "Ximena Sanchez", role: "Líder" }, { name: "Juanita Sabogal", role: "Gestor de Cambio" }] },
      { n: "08", name: "GAPP", icon: "shield", color: "var(--lime)", desc: "Automatización y control operativo IA.",
        team: [{ name: "Yonier Arango", role: "Líder" }, { name: "Ivan Blanco", role: "Gestor de Cambio" }] },
    ],
  },
];

const LEADERSHIP = [
  { icon: "user", role: "Coordinadora de Proyectos", name: "Kelly Scarpetta" },
  { icon: "handshake", role: "Consultor", name: "Oscar Ocampo · High Cloud Tec" },
];

const ALL_PROJECTS = WAVES.flatMap(w => w.projects.map(p => `${p.n} · ${p.name}`));

function TeamMember({ m, color }) {
  return (
    <div className="tm">
      <span className="tm-av" style={{ borderColor: color }}><Icon name="user" size={15} color={color} /></span>
      <span className="tm-info">
        <b>{m.name}</b>
        <i style={{ color }}>{m.role}</i>
      </span>
    </div>
  );
}

function ProjectCard({ p, delay }) {
  const [shown, setShown] = useState(false);
  return (
    <div className="glass proj-card fu" style={{ animationDelay: `${delay}s`, "--accent": p.color }}>
      <div className="proj-top">
        <div className="proj-ic" style={{ borderColor: p.color }}>
          <Icon name={p.icon} size={22} color={p.color} />
        </div>
        <span className="proj-n" style={{ color: p.color }}>{p.n}</span>
      </div>
      <h3 className="proj-name">{p.name}</h3>
      <p className="proj-desc">{p.desc}</p>

      <div className={`team ${shown ? "shown" : ""}`}
        onClick={() => setShown(s => !s)}>
        <div className="team-label" style={{ "--accent": p.color }}>
          <span>Equipo de Proyecto</span>
          <span className="team-count" style={{ color: p.color }}>{p.team.length}</span>
        </div>
        <div className="team-list" style={{ opacity: shown ? 1 : 0, transition: 'opacity 0.6s ease' }}>
          {p.team.map((m) => <TeamMember key={m.name} m={m} color={p.color} />)}
        </div>
        {!shown && (
          <div className="team-veil" style={{ transition: 'opacity 0.4s ease' }}>
            <Icon name="lock" size={15} color={p.color} />
            <span>Revelar equipo</span>
          </div>
        )}
      </div>
    </div>
  );
}

function RoadmapScreen({ onNext, onBack }) {
  return (
    <div className="screen pad anim-screen screen-scroll">
      {onBack && <BackButton onClick={onBack} />}
      <div className="mxw stack gap-xl" style={{ paddingTop: "3.6rem", paddingBottom: "2.2rem" }}>
        <div className="stack gap-m">
          <div className="eyebrow fu"><span className="dot" /> Ruta de Proyectos de IA</div>
          <div className="row jcb wrap aic gap-l">
            <h1 className="h-lg fu" style={{ animationDelay: ".08s", maxWidth: "18ch" }}>
              La ruta de la <span className="grad-lime">transformación</span>
            </h1>
            <div className="row gap-l wrap fu" style={{ animationDelay: ".16s" }}>
              <Stat k="08" l="proyectos IA" />
              <Stat k="17" l="personas en equipos" />
              <Stat k="02" l="olas de ejecución" />
            </div>
          </div>
        </div>

        {WAVES.map((w, wi) => (
          <div key={w.id} className="wave fu" style={{ animationDelay: `${.24 + wi * .12}s` }}>
            <div className="wave-head" style={{ "--accent": w.accent }}>
              <span className="wave-tag" style={{ color: w.accent, borderColor: w.accent }}>{w.tag}</span>
              <div className="stack" style={{ gap: ".25rem" }}>
                <h2 className="h-md">{w.title}</h2>
                <p className="txt-2" style={{ fontSize: ".92rem", maxWidth: "62ch" }}>{w.blurb}</p>
              </div>
            </div>
            <div className="proj-grid">
              {w.projects.map((p, i) => <ProjectCard key={p.n} p={p} delay={.3 + wi * .12 + i * .06} />)}
            </div>
          </div>
        ))}

        <div className="lead-bar fu glass">
          {LEADERSHIP.map((l) => (
            <div className="lead-item" key={l.role}>
              <span className="lead-ic"><Icon name={l.icon} size={24} color="var(--lime)" /></span>
              <div className="stack" style={{ gap: ".15rem" }}>
                <span className="lead-role">{l.role}</span>
                <b className="lead-name">{l.name}</b>
              </div>
            </div>
          ))}
        </div>

        <div className="track-quote fu glass">
          <Icon name="bolt" size={20} color="var(--lime)" />
          <p><b className="txt-lime">Equipos comprometidos con resultados reales</b>, adopción sostenible y generación de valor medible.</p>
        </div>

        <div className="row jcc fu" style={{ paddingBottom: ".5rem" }}>
          <NeonButton onClick={onNext} arrow>Conoce los principios</NeonButton>
        </div>
      </div>

      <style>{`
        .wave { display: flex; flex-direction: column; gap: 1.4rem; }
        .wave-head { display: flex; gap: 1.2rem; align-items: flex-start; padding-left: 1rem;
          border-left: 2px solid var(--accent); }
        .wave-tag { font-family: var(--font-mono); font-size: .66rem; letter-spacing: .16em; text-transform: uppercase;
          padding: .35rem .7rem; border: 1px solid; border-radius: 99px; white-space: nowrap; margin-top: .3rem; }
        .proj-grid { display: grid; grid-template-columns: repeat(4, 1fr); gap: 1rem; }
        .proj-card { padding: 1.3rem; display: flex; flex-direction: column; gap: .9rem; border-radius: 18px;
          transition: transform .35s var(--ease), border-color .35s; }
        .proj-card:hover { transform: translateY(-5px); }
        .proj-card:hover::before { opacity: 1; }
        .proj-top { display: flex; align-items: center; justify-content: space-between; }
        .proj-ic { width: 46px; height: 46px; border-radius: 12px; display: grid; place-items: center;
          border: 1px solid; background: rgba(255,255,255,.02); }
        .proj-n { font-family: var(--font-mono); font-size: 1.1rem; font-weight: 700; opacity: .7; }
        .proj-name { font-family: var(--font-display); font-weight: 600; font-size: 1.12rem; margin: 0; color: #fff; line-height: 1.1; }
        .proj-desc { font-size: .86rem; color: var(--text-2); line-height: 1.45; margin: 0; }

        /* team reveal */
        .team { position: relative; margin-top: auto; padding-top: .85rem; border-top: 1px solid var(--hair-soft); cursor: pointer; min-height: 132px; }
        .team-label { display: flex; align-items: center; gap: .5rem; font-family: var(--font-mono); font-size: .6rem;
          letter-spacing: .16em; text-transform: uppercase; color: var(--text-3); margin-bottom: .7rem; }
        .team-count { margin-left: auto; font-weight: 700; }
        .team-list { display: flex; flex-direction: column; gap: .6rem; }
        /* Members are always visible; the suspense is the frosted veil lifting
           (unmounted by React on reveal — no timeline/transition dependency, so
           names can never freeze hidden in screenshots, print, or frozen tabs). */
        .tm { display: flex; align-items: center; gap: .55rem; }
        .tm-av { width: 26px; height: 26px; border-radius: 50%; border: 1px solid; display: grid; place-items: center; flex: 0 0 auto;
          background: rgba(255,255,255,.02); }
        .tm-info { display: flex; flex-direction: column; gap: 2px; flex: 1; min-width: 0; }
        .tm-info b { font-family: var(--font-body); font-weight: 600; font-size: .85rem; color: #fff; line-height: 1.15; }
        .tm-info i { font-family: var(--font-mono); font-style: normal; font-size: .56rem; letter-spacing: .08em; text-transform: uppercase; line-height: 1.1; }
        .team-veil { position: absolute; left: 0; right: 0; top: calc(.85rem + 1px); bottom: 0;
          display: flex; align-items: center; justify-content: center; gap: .5rem;
          background: linear-gradient(180deg, rgba(11,17,24,.55), rgba(11,17,24,.78)); backdrop-filter: blur(7px);
          border-radius: 12px; font-family: var(--font-mono); font-size: .68rem; letter-spacing: .14em; text-transform: uppercase;
          color: var(--text-2); transition: opacity .45s var(--ease); }
        .team:hover .team-veil { color: #fff; }

        /* leadership bar */
        .lead-bar { display: grid; grid-template-columns: 1fr 1fr; gap: 1rem; padding: 1.2rem 1.6rem; border-radius: 16px; }
        .lead-item { display: flex; align-items: center; gap: 1rem; }
        .lead-item + .lead-item { border-left: 1px solid var(--hair-soft); padding-left: 1.6rem; }
        .lead-ic { width: 52px; height: 52px; border-radius: 50%; border: 1px solid rgba(190,234,26,.35); display: grid; place-items: center; flex: 0 0 auto;
          background: radial-gradient(circle, rgba(190,234,26,.1), transparent 70%); }
        .lead-role { font-family: var(--font-mono); font-size: .62rem; letter-spacing: .16em; text-transform: uppercase; color: var(--text-3); }
        .lead-name { font-family: var(--font-display); font-weight: 600; font-size: 1.08rem; color: #fff; }

        .track-quote { display: flex; gap: 1rem; align-items: center; padding: 1.3rem 1.6rem; border-radius: 16px; }
        .track-quote p { margin: 0; font-size: 1.02rem; color: var(--text); line-height: 1.5; }
        @media (max-width: 980px) { .proj-grid { grid-template-columns: repeat(2, 1fr); } }
        @media (max-width: 640px) { .lead-bar { grid-template-columns: 1fr; } .lead-item + .lead-item { border-left: none; padding-left: 0; border-top: 1px solid var(--hair-soft); padding-top: 1rem; } }
        @media (max-width: 560px) { .proj-grid { grid-template-columns: 1fr; } .wave-head { flex-direction: column; gap: .6rem; } }
      `}</style>
    </div>
  );
}

function Stat({ k, l }) {
  return (
    <div className="stat">
      <span className="stat-k">{k}</span>
      <span className="stat-l">{l}</span>
    </div>
  );
}

/* ---------- 5. PRINCIPLES ---------- */
const PRINCIPLES = [
  { n: "01", icon: "rocket", title: "Ejecución Escalonada", desc: "Priorizamos y enfocamos para generar tracción. De prototipo funcional (MVP) a producción con impacto real." },
  { n: "02", icon: "users", title: "Adopción Sostenida", desc: "Proyectos pensados para personas, con uso real y valor medible en el negocio." },
  { n: "03", icon: "gear", title: "Reutilización Inteligente", desc: "Aprendizajes, componentes y capacidades que se acumulan y aceleran cada ola." },
  { n: "04", icon: "chart", title: "Impacto Real", desc: "Resultados visibles que impulsan confianza, decisiones basadas en IA y expansión." },
  { n: "05", icon: "shield", title: "Gobierno y Control", desc: "Seguridad, calidad y ética desde el inicio. Transformación sostenible y responsable." },
];

function PrinciplesScreen({ onNext, onBack }) {
  const [active, setActive] = useState(0);
  return (
    <div className="screen pad anim-screen screen-scroll vc">
      {onBack && <BackButton onClick={onBack} />}
      <div className="mxw stack gap-xl" style={{ paddingTop: "4rem", paddingBottom: "2rem" }}>
        <div className="stack center gap-m">
          <div className="eyebrow fu"><span className="dot" /> Principios del Programa</div>
          <h1 className="h-lg fu center" style={{ animationDelay: ".08s", maxWidth: "20ch" }}>
            Cómo <span className="grad-lime">construimos</span> en Coris LATAM
          </h1>
          <p className="lead fu center" style={{ animationDelay: ".16s" }}>
            Cinco principios guían cada proyecto. No son reglas: son la forma en que convertimos ideas en impacto.
          </p>
        </div>

        <div className="prin-grid">
          {PRINCIPLES.map((p, i) => (
            <div key={p.n}
              className={`glass prin-card fu ${active === i ? "active" : ""}`}
              style={{ animationDelay: `${.22 + i * .08}s` }}
              onMouseEnter={() => setActive(i)}>
              <div className="prin-top">
                <div className="prin-ic"><Icon name={p.icon} size={24} color="var(--lime)" /></div>
                <span className="prin-n">{p.n}</span>
              </div>
              <h3 className="prin-title">{p.title}</h3>
              <p className="prin-desc">{p.desc}</p>
            </div>
          ))}
        </div>

        <div className="row jcc fu">
          <NeonButton onClick={onNext} arrow>Revisar el acuerdo</NeonButton>
        </div>
      </div>

      <style>{`
        .prin-grid { display: grid; grid-template-columns: repeat(5, 1fr); gap: 1rem; }
        .prin-card { padding: 1.5rem 1.3rem; display: flex; flex-direction: column; gap: .8rem; border-radius: 18px;
          min-height: 230px; transition: transform .35s var(--ease); }
        .prin-card.active { transform: translateY(-6px); }
        .prin-card.active::before { opacity: 1; }
        .prin-top { display: flex; align-items: center; justify-content: space-between; }
        .prin-ic { width: 50px; height: 50px; border-radius: 13px; display: grid; place-items: center;
          border: 1px solid rgba(190,234,26,.3); background: radial-gradient(circle, rgba(190,234,26,.1), transparent 70%); }
        .prin-n { font-family: var(--font-mono); font-size: 1.4rem; font-weight: 700; color: rgba(255,255,255,.14); }
        .prin-title { font-family: var(--font-display); font-weight: 600; font-size: 1.08rem; margin: 0; color: #fff; line-height: 1.12; }
        .prin-desc { font-size: .85rem; color: var(--text-2); line-height: 1.5; margin: 0; }
        @media (max-width: 960px) { .prin-grid { grid-template-columns: repeat(2, 1fr); } }
        @media (max-width: 520px) { .prin-grid { grid-template-columns: 1fr; } .prin-card { min-height: 0; } }
      `}</style>
    </div>
  );
}

Object.assign(window, { RoadmapScreen, PrinciplesScreen, ALL_PROJECTS, Stat });
