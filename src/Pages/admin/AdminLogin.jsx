import { useEffect, useState } from "react";
import { Lock, ArrowRight, ShieldCheck, UserRound, Eye, EyeOff, Package, ClipboardList, Layers } from "lucide-react";
import menuLogo from "../../assets/logo-menu.png";
import "./AdminAccess.css";
import { motion } from "framer-motion";
import { Link } from "react-router-dom";
import { isSupabaseConfigured, isAdminUser, supabase } from "../../utils/supabase";
import { MFA_ERRORS, needsMfaCode, verifiedFactor, verifyMfaCode } from "../../utils/mfa";

export default function AdminLogin({ onLogin }) {
  const [visible, setVisible] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [askCode, setAskCode] = useState(false);
  const [code, setCode] = useState("");

  useEffect(() => {
    let isMounted = true;

    if (supabase) {
      supabase.auth.getSession().then(async ({ data }) => {
        if (!isAdminUser(data.session?.user)) return;
        const pending = await needsMfaCode();
        if (!isMounted) return;
        if (pending) setAskCode(true);
        else onLogin(true);
      }).catch(() => {
        // Sin conexión se queda en el formulario de acceso.
      });
    }

    return () => {
      isMounted = false;
    };
  }, [onLogin]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    if (!isSupabaseConfigured || !supabase) {
      setError("Configura Supabase para habilitar el acceso administrativo.");
      setLoading(false);
      return;
    }

    const { data, error: signInError } = await supabase.auth.signInWithPassword({
      email: email.trim(),
      password,
    });

    if (signInError) {
      setError(signInError.message || "No se pudo iniciar sesión.");
    } else if (!isAdminUser(data.user)) {
      await supabase.auth.signOut();
      setError("Este usuario no tiene permisos de administrador.");
    } else {
      try {
        if (await needsMfaCode()) setAskCode(true);
        else onLogin(true);
      } catch {
        setError("No se pudo comprobar tu acceso. Inténtalo de nuevo.");
      }
    }

    setLoading(false);
  };

  const handleCode = async (event) => {
    event.preventDefault();
    if (loading) return;
    setLoading(true);
    setError("");
    try {
      const factor = await verifiedFactor();
      await verifyMfaCode(factor.id, code);
      onLogin(true);
    } catch (failure) {
      setCode("");
      setError(MFA_ERRORS[failure.code] || "No se pudo comprobar el código. Inténtalo de nuevo.");
    } finally {
      setLoading(false);
    }
  };

  const leaveCode = async () => {
    await supabase.auth.signOut({ scope: "local" });
    setAskCode(false);
    setCode("");
    setPassword("");
    setError("");
  };

  return (
    <div className="admin-login-screen admin-access">
      <section className="access-welcome">
        <span className="access-badge"><ShieldCheck /> Portal administrativo</span>
        <h1>Bienvenido de vuelta <sup>♥</sup></h1>
        <p>Gestiona tu tienda Osadía.</p>
        <ul><li><Layers /> Consulta tu catálogo</li><li><Package /> Administra productos</li><li><ClipboardList /> Gestiona pedidos</li></ul>
      </section>
      <motion.div 
        className="admin-login-card"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
      >
        <img className="access-brand" src={menuLogo} alt="Osadía" />
        <div className="access-divider" aria-hidden="true">♥</div>
        <h2 className="admin-login-title">{askCode ? "Escribe tu código" : "Iniciar sesión"}</h2>
        <p className="admin-login-subtitle">{askCode ? "Abre la app de códigos de tu celular" : "Accede a tu panel administrativo"}</p>
        {askCode ? <form onSubmit={handleCode} className="admin-login-form">
          <div className="admin-input-group">
            <label htmlFor="admin-code">Código de 6 números</label>
            <div className="admin-input-wrapper">
              <Lock size={18} className="admin-input-icon" />
              <input
                id="admin-code"
                inputMode="numeric"
                autoComplete="one-time-code"
                pattern="[0-9]{6}"
                maxLength={6}
                value={code}
                onChange={(e) => setCode(e.target.value.replace(/\D/g, ""))}
                autoFocus
                required
              />
            </div>
          </div>
          {error && <div className="admin-login-error" role="alert">{error}</div>}
          <button type="submit" className="admin-btn admin-btn--primary admin-btn--full" disabled={loading}>{loading ? "Verificando..." : "Entrar"}</button>
          <button type="button" className="access-store" onClick={leaveCode}>Usar otra cuenta</button>
        </form> : <form onSubmit={handleSubmit} className="admin-login-form">
           <div className="admin-input-group">
             <label htmlFor="admin-email">Correo administrativo</label>
             <div className="admin-input-wrapper">
               <UserRound size={18} className="admin-input-icon" />
               <input
                 id="admin-email"
                 type="email"
                 placeholder="admin@tudominio.com"
                 value={email}
                 onChange={(e) => setEmail(e.target.value)}
                 autoComplete="email"
                 required
               />
             </div>
           </div>

           <div className="admin-input-group">
             <label htmlFor="admin-pass">Contraseña</label>
             <div className="admin-input-wrapper">
              <Lock size={18} className="admin-input-icon" />
              <input
                id="admin-pass"
                type={visible ? "text" : "password"}
                placeholder="Ingresa la contraseña..."
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                autoComplete="current-password"
                required
              /><button className="access-eye" type="button" aria-label={visible ? "Ocultar contraseña" : "Mostrar contraseña"} onClick={() => setVisible(!visible)}>{visible ? <EyeOff size={18} /> : <Eye size={18} />}</button>
            </div>
          </div>

          {error && <div className="admin-login-error">{error}</div>}

          <button 
            type="submit" 
            className="admin-btn admin-btn--primary admin-btn--full"
            disabled={loading}
          >
            {loading ? "Verificando..." : (
              <>
                Iniciar sesión
                <ArrowRight size={18} />
              </>
            )}
          </button>
        </form>}

         <div className="admin-login-hint">
           <ShieldCheck size={18} />
           <span>Acceso exclusivo para administradores</span>
        </div>
        <Link className="access-store" to="/">Volver a la tienda</Link>
      </motion.div>
    </div>
  );
}
