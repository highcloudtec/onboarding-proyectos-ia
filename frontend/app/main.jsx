/* ============================================================
   App shell — step orchestration, transitions, persistence
   ============================================================ */
const { useState, useEffect } = React;

const STORE = "coris-ia-program-v2-20260603"; // Versión nueva para invalidar cache viejo
const STEPS = ["access", "countdown", "agreement", "welcome", "roadmap", "principles", "form", "success"];

/* confetti burst on success */
window.__fireConfetti = function () {
  const c = document.getElementById("confetti");
  if (!c) return;
  const ctx = c.getContext("2d");
  let w = c.width = window.innerWidth, h = c.height = window.innerHeight;
  const colors = ["#BEEA1A", "#2BE3DE", "#D8FF45", "#6FF7F1", "#ffffff"];
  const parts = Array.from({ length: 160 }, () => ({
    x: w / 2 + (Math.random() - .5) * 200, y: h / 2 - 40,
    vx: (Math.random() - .5) * 14, vy: Math.random() * -16 - 4,
    g: .32 + Math.random() * .2, s: Math.random() * 6 + 3,
    c: colors[(Math.random() * colors.length) | 0], rot: Math.random() * 6, vr: (Math.random() - .5) * .4,
    life: 1,
  }));
  let frame = 0;
  function tick() {
    ctx.clearRect(0, 0, w, h);
    parts.forEach(p => {
      p.vy += p.g; p.x += p.vx; p.y += p.vy; p.rot += p.vr; p.life -= .006;
      ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.rot); ctx.globalAlpha = Math.max(p.life, 0);
      ctx.fillStyle = p.c; ctx.fillRect(-p.s / 2, -p.s / 2, p.s, p.s * .6); ctx.restore();
    });
    frame++;
    if (frame < 200) requestAnimationFrame(tick); else ctx.clearRect(0, 0, w, h);
  }
  tick();
};

function App() {
  // Limpiar localStorage viejo (migración v2)
  localStorage.removeItem("coris-ia-program-v1");

  // CRÍTICO: Si hay ?code= en URL, SIEMPRE limpiar TODO (nuevo acceso)
  const urlParams = new URLSearchParams(window.location.search);
  const hasCodeInUrl = urlParams.has('code');

  if (hasCodeInUrl) {
    console.log('Código en URL detectado - limpiando sesión anterior');
    localStorage.removeItem('coris-session');
    localStorage.removeItem(STORE);
  }

  // Verificar sesión válida al cargar
  const hasValidSession = (() => {
    if (hasCodeInUrl) return false; // Si viene con código, forzar nueva sesión
    try {
      const session = JSON.parse(localStorage.getItem('coris-session'));
      if (!session || !session.sessionToken) return false;
      // Verificar que no haya expirado
      if (session.expiresAt && Date.now() > session.expiresAt) {
        localStorage.removeItem('coris-session');
        localStorage.removeItem(STORE);
        return false;
      }
      return true;
    } catch {
      return false;
    }
  })();

  const saved = (() => {
    // Si no hay sesión válida, IGNORAR cualquier progreso guardado y empezar desde cero
    if (!hasValidSession) {
      localStorage.removeItem(STORE);
      return {};
    }
    try { return JSON.parse(localStorage.getItem(STORE)) || {}; } catch { return {}; }
  })();

  // Si no hay sesión válida, SIEMPRE step 0 (pantalla de acceso)
  const [step, setStep] = useState(hasValidSession ? (saved.step ?? 0) : 0);
  const [form, setForm] = useState(saved.form || { name: "", email: "", area: "", project: "", confirm: false });
  const [result, setResult] = useState(saved.result || null);

  useEffect(() => {
    // Solo guardar progreso si hay sesión válida
    if (hasValidSession) {
      localStorage.setItem(STORE, JSON.stringify({ step, form, result }));
    }
  }, [step, form, result, hasValidSession]);

  const go = (s) => setStep(s);
  const next = () => setStep(s => Math.min(s + 1, STEPS.length - 1));
  const back = () => setStep(s => Math.max(s - 1, 0));

  function reset() {
    setForm({ name: "", email: "", area: "", project: "", confirm: false });
    setResult(null); setStep(0);
    localStorage.removeItem(STORE);
  }

  async function handleFormSubmit(formData) {
    console.log('Guardando aceptación en backend...', formData);

    try {
      // Obtener sessionToken
      const session = JSON.parse(localStorage.getItem('coris-session') || '{}');
      if (!session.sessionToken) {
        console.error('No hay sesión activa');
        alert('Sesión expirada. Por favor ingresa de nuevo con tu código.');
        return;
      }

      // Llamar a API save-acceptance
      const response = await fetch('https://01yf4c3ijk.execute-api.us-east-1.amazonaws.com/acceptance', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          sessionToken: session.sessionToken,
          formData,
          signature: formData.signature
        })
      });

      const result = await response.json();
      const data = typeof result.body === 'string' ? JSON.parse(result.body) : result;

      if (data.success) {
        console.log('✓ Aceptación guardada:', data.acceptanceId);
        setForm(formData);
        setResult({ ...formData, acceptanceId: data.acceptanceId, signatureUrl: data.signatureUrl });
        next();
      } else {
        console.error('Error guardando aceptación:', data.error);
        alert('Error al guardar tu aceptación. Por favor intenta de nuevo.');
      }
    } catch (error) {
      console.error('Error de red:', error);
      alert('Error de conexión. Por favor verifica tu internet e intenta de nuevo.');
    }
  }

  // background hue shifts subtly with journey
  const hue = step >= 4 && step <= 5 ? "mix" : step === 1 ? "lime" : "mix";
  const showChrome = step >= 2 && step <= 6; // Desde agreement hasta form
  const pct = (step / (STEPS.length - 1)) * 100;

  function handleUnlock(userData) {
    console.log('handleUnlock userData:', userData);

    // SIEMPRE limpiar localStorage al hacer login para empezar experiencia fresca
    localStorage.removeItem(STORE);

    // Pre-llenar formulario solo con email (readonly), nombre VACÍO
    setForm({ name: "", email: userData.user.email, area: "", project: "", confirm: false });
    setResult(null);

    // Si el usuario ya completó el programa (basado SOLO en la respuesta del backend)
    if (userData.hasCompletedProgram === true && userData.acceptance) {
      console.log('Usuario ya completó, ir a success');
      setResult(userData.acceptance.formData || { name: userData.user.name, email: userData.user.email });
      setStep(STEPS.length - 1); // Ir a "success"
    } else {
      console.log('Usuario nuevo, continuar desde countdown');
      setStep(1); // Ir a countdown (paso 1)
    }
  }

  let screen;
  switch (STEPS[step]) {
    case "access": screen = <AccessScreen onUnlock={handleUnlock} />; break;
    case "countdown": screen = <CountdownScreen onDone={next} onBack={back} />; break;
    case "welcome": screen = <WelcomeVideo onNext={next} onBack={back} />; break;
    case "roadmap": screen = <RoadmapScreen onNext={next} onBack={back} />; break;
    case "principles": screen = <PrinciplesScreen onNext={next} onBack={back} />; break;
    case "agreement": screen = <AgreementScreen onNext={next} onBack={back} />; break;
    case "form": screen = <AcceptanceForm initial={form} onSubmit={handleFormSubmit} onBack={back} />; break;
    case "success": screen = <SuccessScreen data={result || form} onRestart={reset} />; break;
    default: screen = <AccessScreen onUnlock={handleUnlock} />;
  }

  return (
    <React.Fragment>
      <CinematicBG intensity={step === 0 ? .8 : 1} hue={hue} />
      {showChrome && <Rail pct={pct} />}
      {showChrome && (
        <div className="appbar">
          <Logo />
          <span className="step-counter">PASO <b>{String(step - 1).padStart(2, "0")}</b> / 05</span>
        </div>
      )}
      <div key={step} className="screen-host">{screen}</div>
      <style>{`
        .screen-host { position: relative; z-index: 2; }
        .logo-btn { background: none; border: none; padding: 0; cursor: pointer; }
      `}</style>
    </React.Fragment>
  );
}

function confirmReset() { return true; }

ReactDOM.createRoot(document.getElementById("root")).render(<App />);
