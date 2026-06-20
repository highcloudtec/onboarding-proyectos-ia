/* ============================================================
   Screens 6–8 : Confidentiality · Acceptance form · Success
   ============================================================ */
const { useState, useEffect, useMemo, useRef } = React;

const AREAS = [
  "Gestión Operativa", "Finanzas", "Comercial", "Tecnología / TI",
  "Datos & Analítica", "Recursos Humanos", "Salud y Bienestar",
  "Auditoría", "Legal", "Innovación", "Operaciones", "Marketing",
];

const CLAUSES = [
  { t: "1 · Confidencialidad", b: "Toda información del Programa de Construcción IA — proyectos, datos, modelos, prototipos, métricas y decisiones — es estrictamente confidencial y propiedad de Grupo Coris LATAM. No podrá compartirse fuera de los canales autorizados." },
  { t: "2 · Propiedad Intelectual", b: "Los desarrollos, algoritmos, componentes, prompts, documentación y resultados generados en el marco del programa son propiedad exclusiva de Coris LATAM, incluyendo trabajos derivados y mejoras." },
  { t: "3 · Uso de Datos", b: "El participante se compromete a tratar los datos corporativos y de clientes conforme a las políticas de seguridad, privacidad y cumplimiento vigentes, sin extraer, copiar ni reutilizar información fuera del programa." },
  { t: "4 · Uso Ético de la IA", b: "Las soluciones se construirán bajo principios de gobierno, calidad y ética desde el inicio, evitando sesgos, garantizando supervisión humana y respetando la regulación aplicable en cada país." },
  { t: "5 · No Divulgación", b: "La obligación de confidencialidad permanece vigente durante la participación y tras su finalización. La divulgación no autorizada podrá dar lugar a las acciones disciplinarias y legales correspondientes." },
];

/* ---------- 6. AGREEMENT — Convenio legal real ---------- */
function AgreementScreen({ onNext, onBack }) {
  const [readEnd, setReadEnd] = useState(false);
  const [agree, setAgree] = useState(false);
  const [expandedSections, setExpandedSections] = useState({});
  const [convenioReady, setConvenioReady] = useState(false);

  // Esperar a que CONVENIO esté disponible
  useEffect(() => {
    const checkConvenio = () => {
      if (typeof CONVENIO !== 'undefined' && CONVENIO && CONVENIO.title) {
        setConvenioReady(true);
      } else {
        setTimeout(checkConvenio, 100);
      }
    };
    checkConvenio();
  }, []);

  function onScroll(e) {
    const el = e.target;
    if (el.scrollTop + el.clientHeight >= el.scrollHeight - 24) setReadEnd(true);
  }

  function toggleSection(id) {
    setExpandedSections(prev => ({ ...prev, [id]: !prev[id] }));
  }

  // Mostrar loading mientras CONVENIO se carga
  if (!convenioReady) {
    return (
      <div className="screen center pad">
        <div className="stack center gap-m">
          <div className="eyebrow"><span className="dot" /> Cargando documento legal...</div>
          <p className="lead" style={{textAlign: "center"}}>Preparando convenio completo.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="screen pad anim-screen screen-scroll vc">
      {onBack && <BackButton onClick={onBack} />}
      <div className="mxw stack gap-l" style={{ paddingTop: "4rem", paddingBottom: "2rem", maxWidth: 900 }}>
        <div className="stack center gap-m">
          <div className="eyebrow fu"><span className="dot" /> Confidencialidad & Propiedad Intelectual</div>
          <h1 className="h-lg fu center" style={{ animationDelay: ".08s", maxWidth: "24ch" }}>
            El compromiso de <span className="grad-lime">quienes construyen</span>
          </h1>
        </div>

        <div className="glass agr fu" style={{ animationDelay: ".16s" }}>
          <div className="agr-doc-head">
            <Icon name="doc" size={18} color="var(--lime)" />
            <div className="stack" style={{ gap: ".15rem" }}>
              <b>{CONVENIO.title}</b>
              <span>{CONVENIO.subtitle}</span>
              <span style={{fontSize: ".7rem", color: "var(--text-3)", marginTop: ".15rem"}}>{CONVENIO.subsubtitle}</span>
            </div>
          </div>

          <div className="agr-body" onScroll={onScroll}>
            {/* Resumen Ejecutivo */}
            <div className="agr-summary">
              <div className="agr-summary-head">
                <Icon name="spark" size={14} color="var(--lime)" />
                <b>{CONVENIO.summary.title}</b>
              </div>
              <ul className="agr-summary-list">
                {CONVENIO.summary.points.map((point, i) => (
                  <li key={i}>{point}</li>
                ))}
              </ul>
              <div style={{ marginTop: "1rem", padding: ".8rem", background: "var(--glass)", borderRadius: "8px", border: "1px solid var(--hair)" }}>
                <div style={{ display: "flex", alignItems: "center", gap: ".5rem", fontSize: ".85rem", color: "var(--text-2)" }}>
                  <Icon name="doc" size={14} color="var(--cyan)" />
                  <span>A continuación se presenta el convenio resumido. Para consultar el documento legal completo:</span>
                </div>
                <div style={{ marginTop: ".6rem" }}>
                  <a href="https://coris.agentiabox.com/convenio-completo-coris-ia-2026.pdf" download="Convenio-Completo-Coris-IA-2026.pdf" target="_blank"
                     style={{ display: "inline-flex", alignItems: "center", gap: ".4rem", padding: ".5rem .9rem", background: "var(--cyan)", color: "#0B1118", borderRadius: "6px", fontSize: ".8rem", fontWeight: "600", textDecoration: "none", transition: "transform .2s" }}
                     onMouseOver={e => e.target.style.transform = "translateY(-2px)"}
                     onMouseOut={e => e.target.style.transform = "none"}>
                    <Icon name="download" size={12} color="#0B1118" />
                    Descargar convenio completo (PDF)
                  </a>
                  <div style={{ marginTop: ".75rem", padding: ".6rem .9rem", background: "rgba(190, 234, 26, 0.1)", border: "1px solid rgba(190, 234, 26, 0.3)", borderRadius: "6px", display: "flex", alignItems: "center", gap: ".5rem" }}>
                    <Icon name="info" size={16} color="var(--lime)" />
                    <span style={{ fontSize: ".85rem", color: "#fff", fontWeight: "500", lineHeight: "1.4" }}>
                      Imprimir y enviar firmado al mail de RH
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {/* Encabezado y Preámbulo */}
            <p className="agr-intro">{CONVENIO.preamble}</p>
            <div className="agr-grupo"><Icon name="globe" size={14} color="var(--cyan)" /> <span>{CONVENIO.grupo}</span></div>

            {/* Secciones del convenio con collapse */}
            {CONVENIO.sections.map((s) => (
              <div className="clause" key={s.id}>
                <h4 className="clause-header" onClick={() => toggleSection(s.id)}>
                  <span>{s.h}</span>
                  <Icon name={expandedSections[s.id] ? "chevron-up" : "chevron-down"} size={16} color="var(--lime)" />
                </h4>

                {expandedSections[s.id] && (
                  <div className="clause-content">
                    {s.items && s.items.map((it, i) => <p key={i}>{it}</p>)}
                    {s.subsections && s.subsections.map((sub, idx) => (
                      <div key={idx} className="subsection">
                        <h5>{sub.title}</h5>
                        {sub.text && <p>{sub.text}</p>}
                        {sub.items && sub.items.map((item, j) => <p key={j}>{item}</p>)}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            ))}

            <div className="agr-end">
              <Icon name="shield" size={16} color="var(--lime)" /> Has llegado al final del convenio.
            </div>
          </div>
          {!readEnd && <div className="agr-fade"><span>↓ Desplázate para leer todo el convenio</span></div>}
        </div>

        <div className="agr-foot fu" style={{ animationDelay: ".24s" }}>
          <div className={`check ${agree ? "on" : ""} ${!readEnd ? "locked" : ""}`} onClick={() => readEnd && setAgree(a => !a)}>
            <span className="box"><Icon name="check" size={15} color="#08110A" stroke={3} /></span>
            <span className="txt">He leído y <b>acepto</b> el Convenio Complementario al Contrato de Trabajo sobre Propiedad Intelectual, Confidencialidad, Uso de Herramientas de IA y Ciberseguridad del Grupo Coris LATAM.</span>
          </div>
          <NeonButton onClick={onNext} disabled={!agree} arrow>Continuar a la aceptación</NeonButton>
        </div>
      </div>

      <style>{`
        .agr { padding: 0; overflow: hidden; position: relative; }
        .agr-doc-head { display: flex; align-items: center; gap: .8rem; padding: 1.1rem 1.8rem; border-bottom: 1px solid var(--hair-soft);
          background: rgba(190,234,26,.03); }
        .agr-doc-head b { font-family: var(--font-display); font-size: .98rem; color: #fff; }
        .agr-doc-head span { font-size: .76rem; color: var(--text-2); }
        .agr-body { max-height: min(50vh, 500px); overflow-y: auto; padding: 1.6rem 1.8rem; display: flex; flex-direction: column; gap: 1.2rem; }
        .agr-body::-webkit-scrollbar { width: 7px; }
        .agr-body::-webkit-scrollbar-thumb { background: rgba(190,234,26,.3); border-radius: 99px; }

        /* Resumen ejecutivo */
        .agr-summary { background: rgba(190,234,26,.06); border: 1px solid rgba(190,234,26,.2); border-radius: 12px; padding: 1.1rem 1.3rem; margin-bottom: .5rem; }
        .agr-summary-head { display: flex; align-items: center; gap: .5rem; margin-bottom: .7rem; }
        .agr-summary-head b { font-family: var(--font-display); font-size: .92rem; color: var(--lime); letter-spacing: .02em; }
        .agr-summary-list { margin: 0; padding-left: 1.5rem; display: flex; flex-direction: column; gap: .5rem; }
        .agr-summary-list li { font-size: .85rem; color: var(--text); line-height: 1.5; }

        .agr-intro { margin: 0; font-size: .9rem; color: var(--text); line-height: 1.55; }
        .agr-grupo { display: flex; gap: .55rem; align-items: flex-start; padding: .9rem 1rem; border-radius: 12px;
          background: rgba(43,227,222,.04); border: 1px solid rgba(43,227,222,.15); }
        .agr-grupo span { font-size: .79rem; color: var(--text-2); line-height: 1.5; }

        /* Cláusulas colapsables */
        .clause { border: 1px solid var(--hair); border-radius: 10px; overflow: hidden; background: rgba(255,255,255,.015); }
        .clause-header { font-family: var(--font-display); font-size: .95rem; color: var(--lime); margin: 0; letter-spacing: .01em;
          padding: .9rem 1.1rem; cursor: pointer; display: flex; justify-content: space-between; align-items: center;
          transition: background .2s ease; user-select: none; }
        .clause-header:hover { background: rgba(190,234,26,.04); }
        .clause-content { padding: 0 1.1rem 1.1rem; display: flex; flex-direction: column; gap: .8rem; }
        .clause-content p { margin: 0; font-size: .84rem; color: var(--text-2); line-height: 1.65; }
        .subsection { padding-left: .6rem; border-left: 2px solid rgba(190,234,26,.2); margin-top: .4rem; }
        .subsection h5 { font-family: var(--font-display); font-size: .88rem; color: #D8FF45; margin: 0 0 .4rem; font-weight: 600; }
        .subsection p { font-size: .82rem; color: var(--text-2); line-height: 1.6; margin-bottom: .5rem; }
        .subsection p:last-child { margin-bottom: 0; }

        .agr-end { display: flex; align-items: center; gap: .55rem; font-family: var(--font-mono); font-size: .74rem; letter-spacing: .1em;
          text-transform: uppercase; color: var(--text-3); padding-top: .4rem; }
        .agr-fade { position: absolute; left: 0; right: 7px; bottom: 0; height: 64px; pointer-events: none;
          background: linear-gradient(transparent, rgba(7,11,16,.96)); display: grid; place-items: end center; padding-bottom: .7rem; }
        .agr-fade span { font-family: var(--font-mono); font-size: .7rem; letter-spacing: .1em; color: var(--lime); animation: blink 1.8s infinite; }
        .agr-foot { display: flex; align-items: center; justify-content: space-between; gap: 1.4rem; flex-wrap: wrap; }
        .check.locked { opacity: .4; cursor: not-allowed; }
        @media (max-width: 640px){ .agr-foot{ flex-direction: column; align-items: stretch; } .agr-foot .btn{ width: 100%; } .agr-doc-head{ padding: 1rem 1.2rem; } .agr-body{ padding: 1.2rem; } }
      `}</style>
    </div>
  );
}

/* ---------- 7. ACCEPTANCE FORM ---------- */
function fmtDate(d) {
  const meses = ["enero","febrero","marzo","abril","mayo","junio","julio","agosto","septiembre","octubre","noviembre","diciembre"];
  return `${d.getDate()} de ${meses[d.getMonth()]} de ${d.getFullYear()}`;
}

/* Firma trazada — funciona con dedo (táctil) o mouse, sin cámara ni biometría */
function SignaturePad({ value, onChange, error }) {
  const ref = useRef(null);
  const drawing = useRef(false);
  const last = useRef(null);
  const hasInk = useRef(false);

  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas.getContext("2d");
    function resize() {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const r = canvas.getBoundingClientRect();
      canvas.width = r.width * dpr; canvas.height = r.height * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.lineWidth = 2.6; ctx.lineCap = "round"; ctx.lineJoin = "round";
      ctx.strokeStyle = "#D8FF45"; ctx.shadowColor = "rgba(190,234,26,.7)"; ctx.shadowBlur = 6;
    }
    resize();
    window.addEventListener("resize", resize);
    return () => window.removeEventListener("resize", resize);
  }, []);

  function pos(e) {
    const r = ref.current.getBoundingClientRect();
    const p = e.touches ? e.touches[0] : e;
    return { x: p.clientX - r.left, y: p.clientY - r.top };
  }
  function start(e) {
    e.preventDefault();
    drawing.current = true; last.current = pos(e);
  }
  function move(e) {
    if (!drawing.current) return;
    e.preventDefault();
    const ctx = ref.current.getContext("2d");
    const p = pos(e);
    ctx.beginPath(); ctx.moveTo(last.current.x, last.current.y); ctx.lineTo(p.x, p.y); ctx.stroke();
    last.current = p; hasInk.current = true;
  }
  function end() {
    if (!drawing.current) return;
    drawing.current = false;
    if (hasInk.current) onChange(ref.current.toDataURL("image/png"));
  }
  function clear() {
    const c = ref.current; const ctx = c.getContext("2d");
    ctx.clearRect(0, 0, c.width, c.height);
    hasInk.current = false; onChange("");
  }

  return (
    <div className="field" style={{ gridColumn: "1 / -1" }}>
      <div className="row jcb aic">
        <label>Firma digital <span className="req">*</span></label>
        {value && <button type="button" className="sig-clear" onClick={clear}><Icon name="spark" size={12} color="var(--cyan)" /> Limpiar</button>}
      </div>
      <div className={`sig-pad ${error ? "err" : ""}`}>
        <canvas ref={ref}
          onMouseDown={start} onMouseMove={move} onMouseUp={end} onMouseLeave={end}
          onTouchStart={start} onTouchMove={move} onTouchEnd={end} />
        {!value && <div className="sig-hint"><Icon name="compass" size={15} color="var(--text-3)" /> Traza tu firma con el dedo o el mouse</div>}
        <div className="sig-base"><span>×</span> Firma de conformidad</div>
      </div>
      {error && <span className="errline">{error}</span>}
    </div>
  );
}

function AcceptanceForm({ onSubmit, initial, onBack }) {
  const today = useMemo(() => new Date(), []);
  const [f, setF] = useState(initial || { name: "", dni: "", email: "", area: "", project: "", place: "", signature: "", confirm: false });
  const [errs, setErrs] = useState({});
  const set = (k, v) => setF(s => ({ ...s, [k]: v }));

  function validate() {
    const e = {};
    if (!f.name.trim() || f.name.trim().split(" ").length < 2) e.name = "Ingresa tu nombre completo.";
    if (!f.dni || !/^[\d.\-]{6,}$/.test(f.dni.trim())) e.dni = "Ingresa un documento válido.";
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(f.email)) e.email = "Correo electrónico no válido.";
    if (!f.area) e.area = "Selecciona tu área.";
    if (!f.place || !f.place.trim()) e.place = "Indica la ciudad y país.";
    if (!f.signature) e.signature = "Traza tu firma para continuar.";
    if (!f.project) e.project = "Selecciona tu proyecto asignado.";
    if (!f.confirm) e.confirm = "Debes confirmar la aceptación digital.";
    setErrs(e);
    return Object.keys(e).length === 0;
  }
  function submit(e) {
    e.preventDefault();
    if (validate()) onSubmit({ ...f, date: fmtDate(today) });
  }

  return (
    <div className="screen pad anim-screen vc screen-scroll">
      {onBack && <BackButton onClick={onBack} />}
      <div className="mxw stack gap-l acceptance-container" style={{ paddingTop: "4rem", paddingBottom: "2rem", maxWidth: 760 }}>
        <div className="stack center gap-m acceptance-header">
          <div className="eyebrow fu"><span className="dot" /> Aceptación Digital</div>
          <h1 className="h-lg fu center" style={{ animationDelay: ".08s", maxWidth: "20ch" }}>
            Confirma tu lugar en el <span className="grad-lime">programa</span>
          </h1>
          <p className="lead fu center" style={{ animationDelay: ".16s" }}>
            Completa tus datos para formalizar tu participación. Tu aceptación queda registrada digitalmente.
          </p>
        </div>

        <form className="glass form fu" style={{ animationDelay: ".22s" }} onSubmit={submit} noValidate>
          <div className="form-grid">
            <div className="field" style={{ gridColumn: "1 / -1" }}>
              <label>Nombre completo <span className="req">*</span></label>
              <input className={`input ${errs.name ? "err" : ""}`} value={f.name} onChange={e => set("name", e.target.value)} placeholder="Ej. María Fernanda Rojas" />
              {errs.name && <span className="errline">{errs.name}</span>}
            </div>
            <div className="field">
              <label>Documento de identidad (DNI) <span className="req">*</span></label>
              <input className={`input ${errs.dni ? "err" : ""}`} value={f.dni} onChange={e => set("dni", e.target.value)} placeholder="Ej. 30.123.456" inputMode="numeric" />
              {errs.dni && <span className="errline">{errs.dni}</span>}
            </div>
            <div className="field">
              <label>Email corporativo <span className="req">*</span></label>
              <input className={`input readonly ${errs.email ? "err" : ""}`} value={f.email} readOnly placeholder="nombre@coris.com" />
              {errs.email && <span className="errline">{errs.email}</span>}
            </div>
            <div className="field">
              <label>Área de negocio <span className="req">*</span></label>
              <select className={`select ${errs.area ? "err" : ""}`} value={f.area} onChange={e => set("area", e.target.value)}>
                <option value="">Selecciona tu área…</option>
                {AREAS.map(a => <option key={a} value={a}>{a}</option>)}
              </select>
              {errs.area && <span className="errline">{errs.area}</span>}
            </div>
            <div className="field">
              <label>Proyecto asignado <span className="req">*</span></label>
              <select className={`select ${errs.project ? "err" : ""}`} value={f.project} onChange={e => set("project", e.target.value)}>
                <option value="">Selecciona tu proyecto…</option>
                {ALL_PROJECTS.map(p => <option key={p} value={p}>{p}</option>)}
              </select>
              {errs.project && <span className="errline">{errs.project}</span>}
            </div>
            <div className="field">
              <label>Lugar de aceptación <span className="req">*</span></label>
              <input className={`input ${errs.place ? "err" : ""}`} value={f.place} onChange={e => set("place", e.target.value)} placeholder="Ej. Buenos Aires, Argentina" />
              {errs.place && <span className="errline">{errs.place}</span>}
            </div>
            <div className="field">
              <label>Fecha de aceptación</label>
              <div className="input readonly"><Icon name="spark" size={14} color="var(--lime)" /> {fmtDate(today)}</div>
            </div>
            <SignaturePad value={f.signature} onChange={(v) => set("signature", v)} error={errs.signature} />
          </div>

          <div className={`check confirm ${f.confirm ? "on" : ""} ${errs.confirm ? "err" : ""}`} onClick={() => set("confirm", !f.confirm)}>
            <span className="box"><Icon name="check" size={15} color="#08110A" stroke={3} /></span>
            <span className="txt">Acepto digitalmente mi participación en el <b>Programa de Construcción IA de Coris LATAM</b> y confirmo haber leído y aceptado el Convenio Complementario sobre Propiedad Intelectual, Confidencialidad, Uso de Herramientas de IA y Ciberseguridad.</span>
          </div>
          {errs.confirm && <span className="errline" style={{ marginTop: "-.4rem" }}>{errs.confirm}</span>}

          <div className="row jcc" style={{ marginTop: ".4rem" }}>
            <NeonButton type="submit" icon="shield" arrow>Firmar y unirme al programa</NeonButton>
          </div>
        </form>
      </div>

      <style>{`
        .form { padding: 1.8rem; display: flex; flex-direction: column; gap: 1.4rem; }
        .form-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 1.1rem 1.2rem; }
        .input.readonly { display: flex; align-items: center; gap: .5rem; color: var(--text-2); font-family: var(--font-mono); font-size: .9rem; cursor: default; }
        .sig-clear { background: none; border: none; cursor: pointer; font-family: var(--font-mono); font-size: .64rem; letter-spacing: .1em;
          text-transform: uppercase; color: var(--cyan); display: inline-flex; align-items: center; gap: .35rem; padding: 0; }
        .sig-clear:hover { color: var(--cyan-bright); }
        .sig-pad { position: relative; height: 150px; border-radius: 12px; border: 1px solid var(--glass-brd);
          background: rgba(190,234,26,.025); overflow: hidden; touch-action: none; }
        .sig-pad.err { border-color: #ff5c6a; box-shadow: 0 0 0 3px rgba(255,92,106,.12); }
        .sig-pad canvas { position: absolute; inset: 0; width: 100%; height: 100%; cursor: crosshair; display: block; }
        .sig-hint { position: absolute; inset: 0; display: flex; align-items: center; justify-content: center; gap: .5rem;
          font-family: var(--font-mono); font-size: .78rem; color: var(--text-3); pointer-events: none; }
        .sig-base { position: absolute; left: 1rem; right: 1rem; bottom: .9rem; border-top: 1px solid var(--hair-soft);
          padding-top: .35rem; font-family: var(--font-mono); font-size: .62rem; letter-spacing: .12em; text-transform: uppercase;
          color: var(--text-3); pointer-events: none; display: flex; align-items: center; gap: .4rem; }
        .sig-base span { color: var(--lime); font-size: 1rem; line-height: 0; }
        .check.confirm { padding: 1rem 1.1rem; border: 1px solid var(--glass-brd); border-radius: 13px; background: rgba(255,255,255,.02); }
        .check.confirm.err { border-color: #ff5c6a; }
        @media (max-width: 600px){
          .form-grid{ grid-template-columns: 1fr; }
          .acceptance-container { padding-top: 2rem !important; gap: 1rem !important; }
          .acceptance-header { gap: 0.5rem !important; }
          .acceptance-header .lead { font-size: 0.9rem; margin-top: 0; }
          .form { padding: 1.2rem; gap: 1rem; }
          .form-grid { gap: 0.8rem; }
          .sig-pad { height: 120px; }
          .check.confirm { padding: 0.8rem 0.9rem; }
          .check.confirm .txt { font-size: 0.85rem; line-height: 1.4; }
        }
      `}</style>
    </div>
  );
}

/* ---------- 8. SUCCESS ---------- */
function SuccessScreen({ data, onRestart }) {
  const credId = useMemo(() => "CORIS-IA-" + Math.random().toString(36).slice(2, 7).toUpperCase(), []);
  useEffect(() => { window.__fireConfetti && window.__fireConfetti(); }, []);

  function download() {
    const W = 1400, H = 980;
    const c = document.createElement("canvas"); c.width = W; c.height = H;
    const x = c.getContext("2d");
    // bg
    x.fillStyle = "#04060A"; x.fillRect(0, 0, W, H);
    const g = x.createRadialGradient(W/2, 120, 60, W/2, 120, 900);
    g.addColorStop(0, "rgba(190,234,26,.10)"); g.addColorStop(1, "rgba(4,6,10,0)");
    x.fillStyle = g; x.fillRect(0, 0, W, H);
    // grid
    x.strokeStyle = "rgba(190,234,26,.06)"; x.lineWidth = 1;
    for (let i = 0; i < W; i += 56) { x.beginPath(); x.moveTo(i, 0); x.lineTo(i, H); x.stroke(); }
    for (let i = 0; i < H; i += 56) { x.beginPath(); x.moveTo(0, i); x.lineTo(W, i); x.stroke(); }
    // border
    x.strokeStyle = "rgba(190,234,26,.55)"; x.lineWidth = 2;
    x.strokeRect(40, 40, W-80, H-80);
    x.strokeStyle = "rgba(43,227,222,.3)"; x.strokeRect(54, 54, W-108, H-108);
    // header
    x.fillStyle = "#6B756C"; x.font = "600 22px 'Manrope', sans-serif"; x.textBaseline = "alphabetic";
    x.fillText("GRUPO CORIS LATAM", 100, 140);
    x.fillStyle = "#BEEA1A"; x.font = "700 20px 'JetBrains Mono', monospace";
    x.fillText("PROGRAMA DE CONSTRUCCIÓN IA", 100, 172);
    // title
    x.fillStyle = "#fff"; x.font = "700 64px 'Space Grotesk', sans-serif";
    x.fillText("Certificado de", 100, 290);
    x.fillStyle = "#BEEA1A"; x.fillText("Participación", 100, 362);
    // name
    x.fillStyle = "#6B756C"; x.font = "600 18px 'JetBrains Mono', monospace";
    x.fillText("PARTICIPANTE", 100, 450);
    x.fillStyle = "#fff"; x.font = "700 46px 'Space Grotesk', sans-serif";
    x.fillText(data.name || "—", 100, 502);
    // details grid
    const rows = [["DOCUMENTO (DNI)", data.dni], ["ÁREA DE NEGOCIO", data.area], ["PROYECTO ASIGNADO", data.project], ["LUGAR Y FECHA", [data.place, data.date].filter(Boolean).join(" · ")], ["ID DE CREDENCIAL", credId]];
    let yy = 580;
    rows.forEach(([k, v]) => {
      x.fillStyle = "#6B756C"; x.font = "600 15px 'JetBrains Mono', monospace"; x.fillText(k, 100, yy);
      x.fillStyle = "#EEF4EA"; x.font = "600 24px 'Manrope', sans-serif"; x.fillText(v || "—", 100, yy + 32);
      yy += 62;
    });
    // seal
    x.beginPath(); x.arc(W-230, 340, 110, 0, Math.PI*2); x.strokeStyle = "rgba(190,234,26,.5)"; x.lineWidth = 2; x.stroke();
    x.beginPath(); x.arc(W-230, 340, 92, 0, Math.PI*2); x.strokeStyle = "rgba(43,227,222,.35)"; x.stroke();
    x.fillStyle = "#BEEA1A"; x.font = "700 40px 'Space Grotesk', sans-serif"; x.textAlign = "center";
    x.fillText("IA", W-230, 330); x.font = "600 14px 'JetBrains Mono', monospace"; x.fillStyle = "#2BE3DE";
    x.fillText("CORIS · 2026", W-230, 362); x.textAlign = "left";
    // signature (under the seal)
    function finishCert() {
      x.strokeStyle = "rgba(255,255,255,.2)"; x.lineWidth = 1;
      x.beginPath(); x.moveTo(W-360, H-180); x.lineTo(W-100, H-180); x.stroke();
      x.fillStyle = "#6B756C"; x.font = "600 13px 'JetBrains Mono', monospace"; x.textAlign = "center";
      x.fillText("FIRMA DE CONFORMIDAD", W-230, H-156);
      x.textAlign = "left";
      // footer
      x.fillStyle = "#6B756C"; x.font = "500 17px 'Manrope', sans-serif";
      x.fillText("Aceptación digital registrada · Documento confidencial", 100, H-100);
      c.toBlob((blob) => {
        const url = URL.createObjectURL(blob);
        const a = document.createElement("a"); a.href = url;
        a.download = `Credencial-IA-Coris-${(data.name||"participante").replace(/\s+/g,"-")}.png`;
        a.click(); URL.revokeObjectURL(url);
      });
    }
    if (data.signatureUrl) {
      const sig = new Image();
      sig.crossOrigin = "anonymous"; // Permitir CORS para S3
      sig.onload = () => {
        const sw = 240, sh = sw * (sig.height / sig.width || 0.4);
        x.drawImage(sig, W-350, H-200 - sh, sw, sh);
        finishCert();
      };
      sig.onerror = finishCert;
      sig.src = data.signatureUrl;
    } else {
      finishCert();
    }
  }

  return (
    <div className="screen pad anim-screen screen-scroll vc">
      <canvas id="confetti" className="confetti-canvas"></canvas>
      <div className="mxw stack center gap-l" style={{ maxWidth: 720, position: "relative", zIndex: 3, paddingBlock: "3.5rem" }}>
        <div className="success-seal fu">
          <Icon name="check" size={42} color="#08110A" stroke={3} />
          <span className="seal-ring" /><span className="seal-ring r2" />
        </div>
        <div className="eyebrow fu" style={{ animationDelay: ".1s" }}><span className="dot" /> Aceptación confirmada</div>
        <h1 className="h-xl fu center" style={{ animationDelay: ".2s" }}>
          Fuiste <span className="grad-lime">seleccionado</span> para construir el futuro de Coris
        </h1>
        <p className="lead fu center" style={{ animationDelay: ".3s" }}>
          Bienvenido al Programa de Construcción IA, {(data.name || "").split(" ")[0]}. Tu lugar está confirmado y tu participación quedó registrada digitalmente.
        </p>

        <div className="glass cred fu" style={{ animationDelay: ".4s" }}>
          <div className="cred-head">
            <Logo />
            <span className="cred-id">{credId}</span>
          </div>
          <div className="cred-grid">
            <CredRow k="Participante" v={data.name} />
            <CredRow k="Documento (DNI)" v={data.dni} />
            <CredRow k="Área de negocio" v={data.area} />
            <CredRow k="Proyecto asignado" v={data.project} />
            <CredRow k="Lugar de aceptación" v={data.place} />
            <CredRow k="Fecha de aceptación" v={data.date} />
          </div>
          {data.signatureUrl && (
            <div className="cred-sig">
              <img src={data.signatureUrl} alt="Firma" />
              <span className="ck">Firma de conformidad</span>
            </div>
          )}
        </div>

        <div className="row gap-m wrap jcc fu" style={{ animationDelay: ".5s" }}>
          <NeonButton icon="download" onClick={download}>Descargar credencial</NeonButton>
          <NeonButton variant="ghost" onClick={onRestart}>Volver al inicio</NeonButton>
        </div>
      </div>

      <style>{`
        .confetti-canvas { position: fixed; inset: 0; z-index: 2; pointer-events: none; }
        .success-seal { position: relative; width: 96px; height: 96px; border-radius: 50%; display: grid; place-items: center;
          background: linear-gradient(120deg, var(--lime), var(--lime-deep)); box-shadow: var(--glow-lime); }
        .success-seal .seal-ring { position: absolute; inset: -12px; border-radius: 50%; border: 1px solid rgba(190,234,26,.4); animation: pulse 2.6s var(--ease) infinite; }
        .success-seal .seal-ring.r2 { inset: -26px; border-color: rgba(43,227,222,.25); animation-delay: .9s; }
        .cred { width: 100%; padding: 1.5rem 1.7rem; display: flex; flex-direction: column; gap: 1.3rem; text-align: left; }
        .cred-head { display: flex; align-items: center; justify-content: space-between; padding-bottom: 1rem; border-bottom: 1px solid var(--hair-soft); }
        .cred-id { font-family: var(--font-mono); font-size: .74rem; letter-spacing: .12em; color: var(--cyan); }
        .cred-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 1.1rem 1.4rem; }
        .cred-sig { display: flex; flex-direction: column; gap: .3rem; padding-top: 1rem; border-top: 1px solid var(--hair-soft); }
        .cred-sig img { height: 56px; width: auto; max-width: 240px; object-fit: contain; align-self: flex-start;
          filter: drop-shadow(0 0 8px rgba(190,234,26,.35)); }
        .cred-row .ck { font-family: var(--font-mono); font-size: .62rem; letter-spacing: .14em; text-transform: uppercase; color: var(--text-3); display: block; margin-bottom: .25rem; }
        .cred-row .cv { font-family: var(--font-display); font-weight: 600; font-size: 1.02rem; color: #fff; }
        @media (max-width: 520px){ .cred-grid{ grid-template-columns: 1fr; } }
      `}</style>
    </div>
  );
}

function CredRow({ k, v }) {
  return <div className="cred-row"><span className="ck">{k}</span><span className="cv">{v || "—"}</span></div>;
}

Object.assign(window, { AgreementScreen, AcceptanceForm, SuccessScreen, AREAS });
