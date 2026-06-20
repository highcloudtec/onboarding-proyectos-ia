/* ============================================================
   Screens 1–3 : Access · Countdown · Welcome video
   ============================================================ */
const { useState, useEffect, useMemo } = React;

/* ---------- 1. ACCESO RESTRINGIDO ---------- */
const API_BASE = "https://01yf4c3ijk.execute-api.us-east-1.amazonaws.com";
const LAMBDA_SEND_CODE = API_BASE + "/send-code";
const LAMBDA_VERIFY_CODE = API_BASE + "/verify-code";

function AccessScreen({ onUnlock }) {
  const [code, setCode] = useState("");
  const [err, setErr] = useState(false);
  const [errMsg, setErrMsg] = useState("");
  const [scanning, setScanning] = useState(false);

  async function sendCode(e) {
    e && e.preventDefault();
    const cleanEmail = email.trim().toLowerCase();
    if (!cleanEmail) {
      setErr(true);
      setErrMsg("Email requerido");
      return;
    }

    setSending(true);
    setErr(false);

    try {
      const response = await fetch(LAMBDA_SEND_CODE, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: cleanEmail,
          name: cleanEmail.split('@')[0]
        })
      });

      const result = await response.json();
      const data = typeof result.body === 'string' ? JSON.parse(result.body) : result;

      if (data.success && data.codeId) {
        setCodeId(data.codeId);
        setStep("code");
      } else {
        setErr(true);
        setErrMsg(data.error || "Error al enviar código");
      }
    } catch (error) {
      console.error('Error sending code:', error);
      setErr(true);
      setErrMsg("Error de conexión. Intenta de nuevo.");
    } finally {
      setSending(false);
    }
  }

  async function submit(e) {
    e && e.preventDefault();
    const clean = code.trim();

    if (!clean || clean.length !== 6) {
      setErr(true);
      setErrMsg("Código de 6 dígitos requerido");
      return;
    }

    setScanning(true);
    setErr(false);

    try {
      const metadata = {
        ip: null, // Se captura en backend desde headers
        userAgent: navigator.userAgent,
        timezone: Intl.DateTimeFormat().resolvedOptions().timeZone,
        language: navigator.language
      };

      const response = await fetch(LAMBDA_VERIFY_CODE, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          codeId,
          code: clean,
          metadata
        })
      });

      const result = await response.json();
      const data = typeof result.body === 'string' ? JSON.parse(result.body) : result;

      if (data.success && data.sessionToken) {
        // Guardar sesión
        localStorage.setItem('coris-session', JSON.stringify({
          sessionToken: data.sessionToken,
          user: data.user,
          expiresAt: data.expiresAt
        }));

        setTimeout(() => onUnlock({
          user: data.user,
          hasCompletedProgram: data.hasCompletedProgram || false,
          acceptance: data.acceptance || null
        }), 1400);
      } else {
        setErr(true);
        setErrMsg(data.error || "Código incorrecto");
        setScanning(false);
      }
    } catch (error) {
      console.error('Error verifying code:', error);
      setErr(true);
      setErrMsg("Error de conexión. Intenta de nuevo.");
      setScanning(false);
    }
  }

  return (
    <div className="screen center pad anim-screen">
      <div className="appbar"><Logo /><span className="step-counter">ACCESO · CONFIDENCIAL</span></div>

      <div className="mxw-s stack center gap-l" style={{ position: "relative" }}>
        <div className="fu" style={{ animationDelay: ".05s" }}>
          <div className="access-seal">
            <Icon name="lock" size={30} color="var(--lime)" stroke={1.6} />
            <span className="seal-ring" />
            <span className="seal-ring r2" />
          </div>
        </div>

        <div className="eyebrow fu" style={{ animationDelay: ".15s" }}>
          <span className="dot" /> Acceso Restringido · Solo invitados
        </div>

        <h1 className="h-xl fu" style={{ animationDelay: ".25s" }}>
          Programa de <br /><span className="grad-lime">Construcción IA</span>
        </h1>
        <p className="lead fu" style={{ animationDelay: ".35s", textAlign: "center" }}>
          Has sido <b style={{ color: "var(--text)" }}>seleccionado</b> para participar en los proyectos
          estratégicos de inteligencia artificial de Coris LATAM.
          {step === "email" && " Ingresa tu email para recibir tu código de acceso."}
          {step === "code" && " Ingresa el código que recibiste por email."}
        </p>

        {step === "email" && (
          <form onSubmit={sendCode} className="stack gap-m fu" style={{ width: "100%", maxWidth: 420, animationDelay: ".45s" }}>
            <input
              className={`input ${err ? "err" : ""}`}
              type="email"
              value={email}
              onChange={(e) => { setEmail(e.target.value); setErr(false); }}
              placeholder="tu.email@empresa.com"
              autoFocus
              spellCheck={false}
              disabled={sending}
              style={{ fontFamily: "var(--font-body)", fontSize: "1rem", textAlign: "left", letterSpacing: "normal" }}
            />
            {err && <div className="errline" style={{ textAlign: "center" }}>{errMsg}</div>}
            <NeonButton type="submit" disabled={sending || !email.trim()} icon="mail" arrow={!sending}>
              {sending ? "Enviando código..." : "Enviar código de acceso"}
            </NeonButton>
          </form>
        )}

        {step === "code" && (
          <form onSubmit={submit} className="stack gap-m fu" style={{ width: "100%", maxWidth: 420, animationDelay: ".45s" }}>
            <input
              className={`code-input ${err ? "err" : ""}`}
              value={code}
              onChange={(e) => { setCode(e.target.value.replace(/\D/g, '')); setErr(false); }}
              placeholder="••••••"
              maxLength={6}
              autoFocus
              spellCheck={false}
              disabled={scanning}
            />
            {err && <div className="errline" style={{ textAlign: "center" }}>{errMsg}</div>}
            <NeonButton type="submit" disabled={scanning || code.length !== 6} icon={scanning ? undefined : "shield"} arrow={!scanning}>
              {scanning ? "Verificando identidad…" : "Ingresar al programa"}
            </NeonButton>
          </form>
        )}

        {step === "code" && (
          <div className="access-hint fu" style={{ animationDelay: ".6s" }}>
            <Icon name="spark" size={13} color="var(--cyan)" /> Código enviado a <b>{email}</b>
          </div>
        )}

        {scanning && (
          <div className="scanline-wrap"><div className="scanline" /></div>
        )}
      </div>

      <style>{`
        .access-seal { position: relative; width: 86px; height: 86px; display: grid; place-items: center;
          border-radius: 50%; border: 1px solid rgba(190,234,26,.4); background: radial-gradient(circle, rgba(190,234,26,.12), transparent 70%); }
        .seal-ring { position: absolute; inset: -10px; border-radius: 50%; border: 1px solid rgba(190,234,26,.25); animation: pulse 2.6s var(--ease) infinite; }
        .seal-ring.r2 { inset: -22px; border-color: rgba(43,227,222,.18); animation-delay: .8s; }
        @keyframes pulse { 0%{transform:scale(.85);opacity:.8} 100%{transform:scale(1.25);opacity:0} }
        .access-hint { font-family: var(--font-mono); font-size: .72rem; letter-spacing: .08em; color: var(--text-3);
          display: inline-flex; gap: .5rem; align-items: center; }
        .access-hint b { color: var(--lime); }
        .scanline-wrap { position: fixed; inset: 0; pointer-events: none; overflow: hidden; z-index: 5; }
        .scanline { position: absolute; left: 0; right: 0; height: 180px; top: -180px;
          background: linear-gradient(180deg, transparent, rgba(190,234,26,.10), transparent);
          animation: scanDown 1.4s var(--ease) forwards; }
        @keyframes scanDown { to { top: 100%; } }
      `}</style>
    </div>
  );
}

/* ---------- 2. COUNTDOWN ---------- */
function CountdownScreen({ onDone }) {
  const [n, setN] = useState(5);
  const [go, setGo] = useState(false);
  useEffect(() => {
    if (n <= 0) { setGo(true); const t = setTimeout(onDone, 1300); return () => clearTimeout(t); }
    const t = setTimeout(() => setN(n - 1), 1000);
    return () => clearTimeout(t);
  }, [n]);

  const pct = ((6 - Math.max(n, 0)) / 6) * 100;
  return (
    <div className="screen center pad anim-screen">
      <div className="appbar"><Logo /><span className="step-counter">INICIANDO EXPERIENCIA</span></div>
      <div className="stack center gap-l">
        <div className="eyebrow"><span className="dot" /> {go ? "Acceso concedido" : "Preparando entorno seguro"}</div>
        {!go ? (
          <div className="cd-wrap">
            <svg viewBox="0 0 220 220" className="cd-ring">
              <circle cx="110" cy="110" r="100" fill="none" stroke="rgba(255,255,255,.06)" strokeWidth="2" />
              <circle cx="110" cy="110" r="100" fill="none" stroke="url(#cdg)" strokeWidth="3"
                strokeLinecap="round" strokeDasharray={2 * Math.PI * 100}
                strokeDashoffset={2 * Math.PI * 100 * (1 - pct / 100)}
                transform="rotate(-90 110 110)" style={{ transition: "stroke-dashoffset 1s linear" }} />
              <defs><linearGradient id="cdg" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0" stopColor="#BEEA1A" /><stop offset="1" stopColor="#2BE3DE" />
              </linearGradient></defs>
            </svg>
            <div key={n} className="cd-num">{n}</div>
          </div>
        ) : (
          <div className="cd-go grad-lime">BIENVENIDO</div>
        )}
        <p className="txt-2" style={{ fontFamily: "var(--font-mono)", fontSize: ".74rem", letterSpacing: ".2em" }}>
          {go ? "INGRESANDO…" : "PROGRAMA DE CONSTRUCCIÓN IA · CORIS LATAM"}
        </p>
      </div>
      <style>{`
        .cd-wrap { position: relative; width: 260px; height: 260px; display: grid; place-items: center; }
        .cd-ring { position: absolute; inset: 0; width: 100%; height: 100%; filter: drop-shadow(0 0 14px rgba(190,234,26,.4)); }
        .cd-num { font-family: var(--font-display); font-weight: 700; font-size: 9rem; line-height: 1; color: #fff;
          text-shadow: 0 0 40px rgba(190,234,26,.6); animation: cdPop 1s var(--ease-dramatic); }
        @keyframes cdPop { 0%{opacity:0;transform:scale(1.8);filter:blur(14px)} 35%{opacity:1;transform:scale(1);filter:blur(0)} 100%{opacity:.55;transform:scale(.92)} }
        .cd-go { font-family: var(--font-display); font-weight: 700; font-size: clamp(2.4rem,7vw,5rem); letter-spacing: .04em;
          animation: cdPop .9s var(--ease-dramatic); }
      `}</style>
    </div>
  );
}

/* ---------- 3. WELCOME VIDEO ---------- */
function WelcomeVideo({ onNext }) {
  const [playing, setPlaying] = useState(false);
  const [prog, setProg] = useState(0);
  const [ended, setEnded] = useState(false);
  useEffect(() => {
    if (!playing) return;
    const t = setInterval(() => setProg((p) => {
      if (p >= 100) { clearInterval(t); setPlaying(false); setEnded(true); return 100; }
      return p + 0.7;
    }), 60);
    return () => clearInterval(t);
  }, [playing]);

  return (
    <div className="screen pad anim-screen screen-scroll vc">
      <div className="mxw stack gap-l" style={{ paddingTop: "4.4rem", paddingBottom: "2.4rem" }}>
        <div className="stack center gap-m">
          <div className="eyebrow fu"><span className="dot" /> Mensaje del Comité Ejecutivo</div>
          <h1 className="h-lg fu center" style={{ animationDelay: ".1s" }}>
            Un mensaje para quienes <span className="grad-lime">construirán el futuro</span>
          </h1>
          <p className="lead fu center" style={{ animationDelay: ".2s" }}>
            Antes de comenzar, escucha por qué fuiste elegido y qué significa formar parte de esta transformación.
          </p>
        </div>

        <div className="player glass fu" style={{ animationDelay: ".3s" }}>
          <image-slot id="exec-video-poster" className="player-poster"
            placeholder="Arrastra el póster del video ejecutivo" radius="20"></image-slot>
          <div className="player-glow" />
          {!ended && (
            <button className={`play-btn ${playing ? "is-playing" : ""}`} onClick={() => setPlaying(p => !p)} aria-label="Reproducir">
              <Icon name={playing ? "spark" : "play"} size={30} color="#08110A" />
              <span className="play-ring" />
            </button>
          )}
          {ended && (
            <div className="player-ended fu">
              <Icon name="check" size={34} color="var(--lime)" stroke={2} />
              <span>Mensaje finalizado</span>
            </div>
          )}
          <div className="player-meta">
            <div className="stack" style={{ gap: ".15rem" }}>
              <b>Comité Ejecutivo · Coris LATAM</b>
              <span>Visión 2026 — De MVP a Producción con impacto real</span>
            </div>
            <span className="player-time">{playing || ended ? `${Math.round(prog/100*100)}%` : "04:12"}</span>
          </div>
          <div className="player-bar"><i style={{ width: `${prog}%` }} /></div>
        </div>

        <div className="note fu" style={{ animationDelay: ".4s" }}>
          <Icon name="spark" size={13} color="var(--cyan)" /> El video del comité se incorporará aquí. Puedes arrastrar un póster mientras tanto.
        </div>

        <div className="row jcc fu" style={{ animationDelay: ".5s" }}>
          <NeonButton onClick={onNext} arrow>Ver la ruta de proyectos</NeonButton>
        </div>
      </div>

      <style>{`
        .player { width: 100%; max-width: 860px; margin-inline: auto; aspect-ratio: 16/9; border-radius: 22px;
          overflow: hidden; position: relative; display: grid; place-items: center; }
        .player-poster { position: absolute; inset: 0; width: 100%; height: 100%; }
        .player-glow { position: absolute; inset: 0; pointer-events: none;
          background: radial-gradient(70% 60% at 50% 40%, rgba(43,227,222,.12), transparent 70%); }
        .play-btn { position: relative; z-index: 3; width: 86px; height: 86px; border-radius: 50%; border: none; cursor: pointer;
          background: linear-gradient(120deg, var(--lime), var(--lime-deep)); display: grid; place-items: center;
          box-shadow: var(--glow-lime); transition: transform .25s var(--ease); }
        .play-btn:hover { transform: scale(1.06); }
        .play-btn.is-playing { background: rgba(255,255,255,.1); backdrop-filter: blur(8px); box-shadow: none; }
        .play-ring { position: absolute; inset: -12px; border-radius: 50%; border: 1px solid rgba(190,234,26,.4); animation: pulse 2.4s var(--ease) infinite; }
        .player-ended { position: relative; z-index: 3; display: flex; flex-direction: column; align-items: center; gap: .6rem;
          font-family: var(--font-mono); font-size: .78rem; letter-spacing: .18em; text-transform: uppercase; color: var(--text-2); }
        .player-meta { position: absolute; left: 0; right: 0; bottom: 0; z-index: 3; display: flex; align-items: flex-end; justify-content: space-between;
          padding: 1.1rem 1.3rem .9rem; background: linear-gradient(transparent, rgba(0,0,0,.75));
          font-size: .82rem; }
        .player-meta b { font-family: var(--font-display); color: #fff; }
        .player-meta span { color: var(--text-2); font-size: .76rem; }
        .player-time { font-family: var(--font-mono); color: var(--lime) !important; }
        .player-bar { position: absolute; left: 0; right: 0; bottom: 0; z-index: 4; height: 3px; background: rgba(255,255,255,.12); }
        .player-bar i { display: block; height: 100%; background: linear-gradient(90deg, var(--lime), var(--cyan)); box-shadow: var(--glow-lime); }
        .note { text-align: center; font-family: var(--font-mono); font-size: .72rem; color: var(--text-3);
          display: inline-flex; gap: .5rem; align-items: center; justify-content: center; }
      `}</style>
    </div>
  );
}

Object.assign(window, { AccessScreen, CountdownScreen, WelcomeVideo });
