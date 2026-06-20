/* ============================================================
   Screens 1–3 : Access · Countdown · Welcome video
   ============================================================ */
const { useState, useEffect, useRef } = React;

/* ---------- 1. ACCESO RESTRINGIDO ---------- */
const API_BASE = "https://01yf4c3ijk.execute-api.us-east-1.amazonaws.com";
const LAMBDA_VERIFY_CODE = API_BASE + "/verify-code";

function AccessScreen({ onUnlock }) {
  const [code, setCode] = useState("");
  const [err, setErr] = useState(false);
  const [errMsg, setErrMsg] = useState("");
  const [scanning, setScanning] = useState(false);

  // Auto-detectar código desde URL y auto-submit
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const urlCode = params.get('code');
    if (urlCode && urlCode.length === 6) {
      console.log('Código detectado en URL:', urlCode);
      setCode(urlCode);
      // Auto-submit después de 4 segundos para leer el mensaje
      setTimeout(() => {
        submit(null, urlCode);
      }, 4000);
    }
  }, []);

  async function submit(e, codeOverride) {
    e && e.preventDefault();
    const clean = (codeOverride || code).trim();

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
          code: clean,
          metadata
        })
      });

      const result = await response.json();
      const data = typeof result.body === 'string' ? JSON.parse(result.body) : result;

      if (data.success && data.sessionToken) {
        localStorage.setItem('coris-session', JSON.stringify({
          sessionToken: data.sessionToken,
          user: data.user,
          expiresAt: data.expiresAt
        }));

        // Limpiar ?code= de la URL para evitar limpieza de sesión al navegar
        if (window.location.search.includes('code=')) {
          window.history.replaceState({}, document.title, window.location.pathname);
        }

        setTimeout(() => onUnlock({
          user: data.user,
          hasCompletedProgram: data.hasCompletedProgram || false,
          acceptance: data.acceptance || null
        }), 1400);
      } else {
        setErr(true);
        setErrMsg(data.error || "Código no encontrado, ya usado, o expirado");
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
          estratégicos de inteligencia artificial de Coris LATAM.<br />
          Ingresa el código de 6 dígitos que recibiste por email.
        </p>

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
function CountdownScreen({ onDone, onBack }) {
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
      {onBack && n > 0 && <BackButton onClick={onBack} />}
      <div className="stack center gap-l">
        <div className="eyebrow"><span className="dot" /> {go ? "Acceso concedido" : "Preparando entorno seguro"}</div>
        {!go ? (
          <div className="cd-wrap">
            <div className="cd-num">{n}</div>
            <svg className="cd-ring" viewBox="0 0 200 200"><circle cx={100} cy={100} r={95} fill="none" stroke="rgba(190,234,26,.3)" strokeWidth={2} /><circle className="cd-arc" cx={100} cy={100} r={95} fill="none" stroke="var(--lime)" strokeWidth={3} strokeDasharray={596.9} strokeDashoffset={596.9 * (1 - pct / 100)} transform="rotate(-90 100 100)" /></svg>
          </div>
        ) : (
          <div className="checkmark fu"><svg width={90} height={90} viewBox="0 0 90 90"><circle cx={45} cy={45} r={42} fill="none" stroke="var(--lime)" strokeWidth={3} /><path d="M28 45 L40 57 L62 33" fill="none" stroke="var(--lime)" strokeWidth={4} strokeLinecap="round" strokeLinejoin="round" /></svg></div>
        )}
        <div className="lead" style={{ color: go ? "var(--lime)" : "var(--text-2)" }}>{go ? "Sistema listo" : "Cargando experiencia..."}</div>
      </div>
      <style>{`
        .cd-wrap { position: relative; width: 200px; height: 200px; display: grid; place-items: center; }
        .cd-num { font-family: var(--font-display); font-size: 4.5rem; font-weight: 700; color: var(--lime); }
        .cd-ring { position: absolute; inset: 0; }
        .cd-arc { transition: stroke-dashoffset .95s var(--ease); }
      `}</style>
    </div>
  );
}

/* ---------- 3. VIDEO WELCOME ---------- */
function WelcomeVideo({ onNext, onBack }) {
  const videoRef = useRef(null);
  const canSkip = true;

  useEffect(() => {
    // Autoplay + Fullscreen cuando el componente se monta
    if (videoRef.current) {
      const video = videoRef.current;

      // Intentar reproducir
      video.play().then(() => {
        // Si play funciona, intentar fullscreen
        if (video.requestFullscreen) {
          video.requestFullscreen().catch(err => console.log('Fullscreen bloqueado:', err));
        } else if (video.webkitRequestFullscreen) {
          video.webkitRequestFullscreen().catch(err => console.log('Fullscreen bloqueado:', err));
        } else if (video.webkitEnterFullscreen) {
          // iOS Safari
          video.webkitEnterFullscreen();
        }
      }).catch(err => {
        console.log('Autoplay bloqueado:', err);
      });
    }
  }, []);

  return (
    <div className="screen pad anim-screen vc welcome-screen">
      {onBack && <BackButton onClick={onBack} />}
      <div className="mxw-m stack center gap-m welcome-header" style={{ marginBottom: "2rem" }}>
        <div className="eyebrow"><span className="dot" /> MENSAJE DE BIENVENIDA</div>
        <h2 className="h-lg">El futuro se construye <span className="grad-cyan">con IA</span></h2>
        <p className="p-m" style={{ textAlign: "center", color: "var(--text-2)" }}>
          Coris LATAM te invita a liderar la transformación con inteligencia artificial.
          Este programa te dará las herramientas para innovar con propósito.
        </p>
      </div>

      <div className="vid-frame">
        <div className="vid-inner">
          <video
            ref={videoRef}
            src="https://coris.agentiabox.com/videos/welcome.mp4"
            controls
            controlsList="nodownload"
            preload="metadata"
            style={{ width: "100%", height: "100%", objectFit: "contain" }}
          >
            <track
              kind="subtitles"
              src="videos/welcome-es.vtt?v=20260610"
              srcLang="es"
              label="Español"
              default
            />
          </video>
        </div>
      </div>

      <div className="mxw-m video-btn-container" style={{ marginTop: "2rem", textAlign: "center" }}>
        {canSkip && <NeonButton onClick={onNext} arrow>Continuar</NeonButton>}
      </div>

      <style>{`
        .vid-frame { max-width: 880px; margin: 0 auto; border-radius: 20px; overflow: hidden;
          border: 1px solid var(--glass-brd); background: var(--ink-2); box-shadow: 0 8px 40px rgba(0,0,0,.3); }
        .vid-inner { position: relative; aspect-ratio: 16/9; background: #000; }
        @media (max-width: 640px) {
          .welcome-screen {
            padding-top: 4rem !important;
            padding-bottom: 2rem !important;
          }
          .welcome-header {
            margin-bottom: 1rem !important;
            padding: 0 1rem;
          }
          .welcome-header .eyebrow {
            font-size: 0.65rem;
            margin-bottom: 0.3rem;
          }
          .welcome-header .h-lg {
            font-size: 1.5rem;
            line-height: 1.3;
            margin-bottom: 0.5rem;
          }
          .welcome-header .p-m {
            font-size: 0.85rem;
            line-height: 1.4;
          }
          .vid-frame {
            border-radius: 12px;
            max-width: 95%;
            margin: 0 auto;
          }
          .vid-inner {
            aspect-ratio: 16/9; /* Mantener proporción original en móvil */
          }
          .video-btn-container {
            margin-top: 1.5rem !important;
            padding: 0 1rem;
          }
        }
      `}</style>
    </div>
  );
}
