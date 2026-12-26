import { useEffect, useId, useRef, useState } from "react";
import { Eye, EyeOff, Mail, Package, ShieldCheck } from "lucide-react";
import { Link } from "react-router-dom";
import { useShop } from "../../context/ShopContext";
import { isSupabaseConfigured, supabase } from "../../utils/supabase";
import accountPoster from "../../assets/cuenta-video.webp";
import accountVideo from "../../assets/cuenta-video.mp4";
import LoopVideo from "../../components/LoopVideo";
import AccountPanel from "./AccountPanel";
import "./MiCuenta.css";

// Supabase responde en inglés: se traducen los avisos más frecuentes.
const AUTH_MESSAGES = {
  invalid_credentials: "El correo o la contraseña no son correctos.",
  email_not_confirmed: "Confirma tu cuenta con el enlace que enviamos a tu correo.",
  user_already_exists: "Ya existe una cuenta con ese correo. Entra o recupera tu contraseña.",
  weak_password: "Elige una contraseña más segura.",
  over_email_send_rate_limit: "Hiciste varios intentos seguidos. Espera unos minutos y vuelve a probar.",
};
const authMessage = (error, fallback) => AUTH_MESSAGES[error.code] || error.message || fallback;

function GoogleMark() {
  return (
    <svg width="18" height="18" viewBox="0 0 48 48" aria-hidden="true">
      <path fill="#4285F4" d="M45 24.5c0-1.6-.1-3.1-.4-4.500H24v8.500h11.800a10 10 0 0 1-4.400 6.600v5.500h7.100C42.700 36.800 45 31.200 45 24.500z" />
      <path fill="#34A853" d="M24 46c6 0 11-2 14.500-5.400l-7.100-5.500c-2 1.300-4.500 2.100-7.400 2.100-5.700 0-10.500-3.800-12.200-9H4.500v5.700A22 22 0 0 0 24 46z" />
      <path fill="#FBBC05" d="M11.800 28.200a13 13 0 0 1 0-8.400v-5.700H4.500a22 22 0 0 0 0 19.800z" />
      <path fill="#EA4335" d="M24 10.800c3.200 0 6.100 1.100 8.400 3.300l6.300-6.300A22 22 0 0 0 4.500 14.100l7.300 5.700c1.700-5.200 6.500-9 12.200-9z" />
    </svg>
  );
}

function AccessField({ label, hint, children, ...input }) {
  const id = useId();
  return (
    <div className="access-field">
      <span><label htmlFor={id}>{label}</label>{hint && <small id={`${id}-hint`}>{hint}</small>}</span>
      <span className="access-box">
        <input id={id} aria-describedby={hint ? `${id}-hint` : undefined} {...input} />
        {children}
      </span>
    </div>
  );
}

function MiCuenta() {
  const [mostrarPassword, setMostrarPassword] = useState(false);
  const [isGoogleLoading, setIsGoogleLoading] = useState(false);
  const [isRegistering, setIsRegistering] = useState(false);
  const [isEmailLoading, setIsEmailLoading] = useState(false);
  const [isResetLoading, setIsResetLoading] = useState(false);
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [passwordConfirmation, setPasswordConfirmation] = useState("");
  const [isRecoveryMode, setIsRecoveryMode] = useState(false);
  const [recoveryPassword, setRecoveryPassword] = useState("");
  const [recoveryConfirmation, setRecoveryConfirmation] = useState("");
  const [isRecoverySaving, setIsRecoverySaving] = useState(false);
  const [session, setSession] = useState(null);
  const [isSessionReady, setIsSessionReady] = useState(!supabase);
  const [isSigningOut, setIsSigningOut] = useState(false);
  const { showToast } = useShop();
  const knownUserRef = useRef(null);

  useEffect(() => {
    if (!supabase) return undefined;

    let isMounted = true;

    supabase.auth.getSession().then(({ data }) => {
      if (isMounted) setSession(data.session);
    }).finally(() => {
      if (isMounted) setIsSessionReady(true);
    });

    const { data: authListener } = supabase.auth.onAuthStateChange((event, nextSession) => {
      if (!isMounted) return;

       setSession(nextSession);

       if (event === "PASSWORD_RECOVERY") {
         setIsRecoveryMode(true);
       }

       // Supabase repite este evento al volver a la pestaña: solo se avisa al entrar.
       const isNewUser = nextSession?.user?.id !== knownUserRef.current;
       knownUserRef.current = nextSession?.user?.id ?? null;

       if (event === "SIGNED_IN" && isNewUser) {
         showToast({
           title: "Inicio de sesión exitoso",
           message: "Tu cuenta se vinculó correctamente.",
           type: "success",
         });
      }
    });

    return () => {
      isMounted = false;
      authListener.subscription.unsubscribe();
    };
  }, []);

  const handleGoogleLogin = async () => {
    if (!isSupabaseConfigured || !supabase) {
      showToast({
        title: "Acceso con Google",
        message: "Configura Supabase para habilitar el inicio de sesión con Google.",
        type: "info",
      });
      return;
    }

    try {
      setIsGoogleLoading(true);

      const { error } = await supabase.auth.signInWithOAuth({
        provider: "google",
        options: {
          redirectTo: `${window.location.origin}/mi-cuenta`,
        },
      });

      if (error) {
        throw error;
      }
    } catch (error) {
      console.error("Error iniciando sesión con Google:", error);
      const isProviderDisabled =
        error?.code === "validation_failed" &&
        /provider is not enabled/i.test(error?.message || "");

      showToast({
        title: "No se pudo iniciar sesión",
        message: isProviderDisabled
          ? "Google aún no está habilitado en Supabase. Actívalo desde Authentication > Providers > Google."
          : error.message || "Inténtalo nuevamente en unos segundos.",
        type: "error",
      });
      setIsGoogleLoading(false);
    }
  };

  const handleSignOut = async () => {
    if (!supabase) return;

    try {
      setIsSigningOut(true);
      const { error } = await supabase.auth.signOut();

      if (error) throw error;

      setSession(null);
      showToast({
        title: "Sesión cerrada",
        message: "Has salido de tu cuenta correctamente.",
        type: "info",
      });
    } catch (error) {
      showToast({
        title: "No se pudo cerrar sesión",
        message: error.message || "Inténtalo nuevamente.",
        type: "error",
      });
    } finally {
      setIsSigningOut(false);
    }
  };

  const handleEmailAuth = async (event) => {
    event.preventDefault();

    if (!isSupabaseConfigured || !supabase) {
      showToast({
        title: "Cuenta por correo",
        message: "Configura Supabase para habilitar el acceso con correo y contraseña.",
        type: "info",
      });
      return;
    }

    if (isRegistering && password !== passwordConfirmation) {
      showToast({
        title: "Las contraseñas no coinciden",
        message: "Revisa ambos campos e inténtalo nuevamente.",
        type: "error",
      });
      return;
    }

    if (isRegistering && password.length < 12) {
      showToast({
        title: "Contraseña demasiado corta",
        message: "Usa al menos 12 caracteres para proteger tu cuenta.",
        type: "error",
      });
      return;
    }

    try {
      setIsEmailLoading(true);

      if (isRegistering) {
        const { data, error } = await supabase.auth.signUp({
          email: email.trim(),
          password,
          options: {
            data: {
              full_name: fullName.trim(),
              privacy_accepted_at: new Date().toISOString(),
            },
            emailRedirectTo: `${window.location.origin}/mi-cuenta`,
          },
        });

        if (error) throw error;

        if (data.session) {
          showToast({
            title: "Cuenta creada",
            message: "Tu cuenta ya está activa. Bienvenido a Osadía.",
            type: "success",
          });
        } else {
          showToast({
            title: "Revisa tu correo",
            message: "Te enviamos un enlace para confirmar tu cuenta antes de ingresar.",
            type: "info",
            icon: "mail",
          });
        }
      } else {
        const { error } = await supabase.auth.signInWithPassword({
          email: email.trim(),
          password,
        });

        if (error) throw error;
      }
    } catch (error) {
      console.error("Error en autenticación por correo:", error);
      showToast({
        title: isRegistering ? "No se pudo crear la cuenta" : "No se pudo iniciar sesión",
        message: authMessage(error, "Verifica tus datos e inténtalo nuevamente."),
        type: "error",
      });
    } finally {
      setIsEmailLoading(false);
    }
  };

  const handleForgotPassword = async (address) => {
    if (!address) {
      showToast({
        title: "Ingresa tu correo",
        message: "Escribe tu correo electrónico para enviarte el enlace de recuperación.",
        type: "info",
      });
      return;
    }

    if (!isSupabaseConfigured || !supabase) {
      showToast({
        title: "Recuperación de contraseña",
        message: "Configura Supabase para habilitar la recuperación de acceso.",
        type: "info",
      });
      return;
    }

    try {
      setIsResetLoading(true);
      const { error } = await supabase.auth.resetPasswordForEmail(address, {
        redirectTo: `${window.location.origin}/mi-cuenta`,
      });

      if (error) throw error;

      showToast({
        title: "Revisa tu correo",
        message: "Te enviamos un enlace para crear una nueva contraseña.",
        type: "success",
        icon: "mail",
      });
    } catch (error) {
      showToast({
        title: "No se pudo enviar el enlace",
        message: authMessage(error, "Inténtalo nuevamente."),
        type: "error",
      });
    } finally {
      setIsResetLoading(false);
    }
  };

  const handleUpdatePassword = async (event) => {
    event.preventDefault();

    if (recoveryPassword.length < 12) {
      showToast({
        title: "Contraseña demasiado corta",
        message: "Usa al menos 12 caracteres.",
        type: "error",
      });
      return;
    }

    if (recoveryPassword !== recoveryConfirmation) {
      showToast({
        title: "Las contraseñas no coinciden",
        message: "Revisa ambos campos e inténtalo nuevamente.",
        type: "error",
      });
      return;
    }

    try {
      setIsRecoverySaving(true);
      const { error } = await supabase.auth.updateUser({
        password: recoveryPassword,
      });

      if (error) throw error;

      setIsRecoveryMode(false);
      setRecoveryPassword("");
      setRecoveryConfirmation("");
      showToast({
        title: "Contraseña actualizada",
        message: "Ya puedes ingresar con tu nueva contraseña.",
        type: "success",
      });
    } catch (error) {
      showToast({
        title: "No se pudo actualizar",
        message: error.message || "Solicita un nuevo enlace e inténtalo nuevamente.",
        type: "error",
      });
    } finally {
      setIsRecoverySaving(false);
    }
  };

  // Al comprar sin cuenta se crea una sesión anónima: no cuenta como haber entrado.
  const account = session?.user?.is_anonymous ? null : session;
  const profileName =
    session?.user?.user_metadata?.full_name ||
    session?.user?.user_metadata?.name ||
    session?.user?.email?.split("@")[0] ||
    "bienvenido";

  const isAccountOpen = Boolean(account) && !isRecoveryMode;
  const showsAccess = !account && !isRecoveryMode;
  const switchMode = () => setIsRegistering((current) => !current);
  const passwordType = mostrarPassword ? "text" : "password";
  const passwordToggle = (
    <button
      type="button"
      onClick={() => setMostrarPassword(!mostrarPassword)}
      aria-label={mostrarPassword ? "Ocultar contraseña" : "Mostrar contraseña"}
    >
      {mostrarPassword ? <EyeOff size={19} /> : <Eye size={19} />}
    </button>
  );
  const privacyLink = <Link to="/privacidad-y-seguridad" target="_blank" rel="noreferrer">Política de privacidad</Link>;

  if (!isSessionReady && !isRecoveryMode) return <section className="acc acc-waiting" aria-busy="true" />;

  if (isAccountOpen) {
    return (
      <AccountPanel
        key={account.user.id}
        user={account.user}
        name={profileName}
        onSignOut={handleSignOut}
        isSigningOut={isSigningOut}
        onSendPasswordLink={() => handleForgotPassword(account.user.email)}
        isSendingLink={isResetLoading}
      />
    );
  }

  return (
    <section className="access">
      <div className="access-card" data-register={showsAccess && isRegistering}>
        <div className="access-main">
          {isRecoveryMode ? (
            <form className="access-form" onSubmit={handleUpdatePassword}>
              <h1>Restablece tu contraseña</h1>
              <p className="access-lead">El enlace es válido. Elige una contraseña nueva de al menos 12 caracteres.</p>
              <AccessField
                label="Nueva contraseña"
                type={passwordType}
                value={recoveryPassword}
                onChange={(event) => setRecoveryPassword(event.target.value)}
                autoComplete="new-password"
                required
              >
                {passwordToggle}
              </AccessField>
              <AccessField
                label="Repite la contraseña"
                type={passwordType}
                value={recoveryConfirmation}
                onChange={(event) => setRecoveryConfirmation(event.target.value)}
                autoComplete="new-password"
                required
              />
              <button type="submit" className="access-submit" disabled={isRecoverySaving}>
                {isRecoverySaving ? "Guardando..." : "Guardar nueva contraseña"}
              </button>
            </form>
          ) : (
            <form className="access-form" onSubmit={handleEmailAuth}>
              <h1>{isRegistering ? "Crea tu cuenta" : "Bienvenido de nuevo"}</h1>
              <button
                type="button"
                className="access-secondary"
                onClick={handleGoogleLogin}
                disabled={isGoogleLoading}
                aria-busy={isGoogleLoading}
              >
                <GoogleMark />
                {isGoogleLoading ? "Conectando con Google..." : "Continuar con Google"}
              </button>
              <p className="access-note">Al continuar con Google aceptas nuestra {privacyLink}.</p>
              <div className="access-divider">o con tu correo</div>

              {isRegistering && (
                <AccessField
                  label="Nombre completo"
                  type="text"
                  value={fullName}
                  onChange={(event) => setFullName(event.target.value)}
                  autoComplete="name"
                  required
                />
              )}
              <AccessField
                label="Correo electrónico"
                type="email"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                autoComplete="email"
                required
              />
              <AccessField
                label="Contraseña"
                hint={isRegistering ? "Mínimo 12 caracteres" : undefined}
                type={passwordType}
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                autoComplete={isRegistering ? "new-password" : "current-password"}
                required
              >
                {passwordToggle}
              </AccessField>

              {isRegistering ? (
                <>
                  <AccessField
                    label="Repite la contraseña"
                    type={passwordType}
                    value={passwordConfirmation}
                    onChange={(event) => setPasswordConfirmation(event.target.value)}
                    autoComplete="new-password"
                    required
                  />
                  <label className="access-consent">
                    <input type="checkbox" required />
                    <span>He leído y acepto la {privacyLink}.</span>
                  </label>
                </>
              ) : (
                <button type="button" className="access-forgot" onClick={() => handleForgotPassword(email.trim())} disabled={isResetLoading}>
                  {isResetLoading ? "Enviando enlace..." : "¿Olvidaste tu contraseña?"}
                </button>
              )}

              <button type="submit" className="access-submit" disabled={isEmailLoading}>
                {isEmailLoading
                  ? (isRegistering ? "Creando cuenta..." : "Ingresando...")
                  : (isRegistering ? "Crear mi cuenta" : "Entrar a mi cuenta")}
              </button>
              <button type="button" className="access-secondary access-switch" onClick={switchMode}>
                {isRegistering ? "Ya tengo cuenta" : "Crear una cuenta"}
              </button>
              <p className="access-note access-track">¿Compraste sin cuenta? <Link to="/seguir-pedido">Sigue tu pedido</Link></p>
            </form>
          )}
        </div>

        <aside className="access-door">
          <LoopVideo className="access-video" video={accountVideo} poster={accountPoster} position="center bottom" />
          <div className="access-copy" key={showsAccess ? String(isRegistering) : "marca"}>
            {showsAccess && <p className="access-slogan">Tu placer, sin límites.</p>}
            {!showsAccess ? (
              <h2>Tu placer, sin límites.</h2>
            ) : isRegistering ? (
              <>
                <h2>¿Ya tienes cuenta?</h2>
                <p>Entra con Google o con el correo que registraste.</p>
                <button type="button" onClick={switchMode}>Entrar</button>
              </>
            ) : (
              <>
                <h2>¿Primera vez aquí?</h2>
                <ul>
                  <li><Package size={19} /> Tus compras quedan vinculadas a tu cuenta</li>
                  <li><Mail size={19} /> Entra con Google o con tu correo</li>
                  <li><ShieldCheck size={19} /> Tus datos, con total discreción</li>
                </ul>
                <button type="button" onClick={switchMode}>Crear una cuenta</button>
              </>
            )}
          </div>
        </aside>
      </div>
    </section>
  );
}

export default MiCuenta;
