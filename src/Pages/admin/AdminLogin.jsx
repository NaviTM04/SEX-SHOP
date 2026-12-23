import { useEffect, useState } from "react";
import { Lock, ArrowRight, ShieldCheck, UserRound, Eye, EyeOff, Package, ClipboardList, Layers } from "lucide-react";
import menuLogo from "../../assets/logo-menu.png";
import "./AdminAccess.css";
import { motion } from "framer-motion";
import { Link } from "react-router-dom";
import { isSupabaseConfigured, isAdminUser, supabase } from "../../utils/supabase";

export default function AdminLogin({ onLogin }) {
  const [visible, setVisible] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    let isMounted = true;

    if (supabase) {
      supabase.auth.getSession().then(({ data }) => {
        if (isMounted && isAdminUser(data.session?.user)) onLogin(true);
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
      onLogin(true);
    }

    setLoading(false);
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
        <h2 className="admin-login-title">Iniciar sesión</h2>
        <p className="admin-login-subtitle">Accede a tu panel administrativo</p>
        <form onSubmit={handleSubmit} className="admin-login-form">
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
        </form>

         <div className="admin-login-hint">
           <ShieldCheck size={18} />
           <span>Acceso exclusivo para administradores</span>
        </div>
        <Link className="access-store" to="/">Volver a la tienda</Link>
      </motion.div>
    </div>
  );
}
