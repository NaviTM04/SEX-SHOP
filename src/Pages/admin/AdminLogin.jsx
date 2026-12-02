import { useEffect, useState } from "react";
import { Lock, ArrowRight, ShieldCheck, Sparkles } from "lucide-react";
import { motion } from "framer-motion";
import { isSupabaseConfigured, isAdminUser, supabase } from "../../utils/supabase";

export default function AdminLogin({ onLogin }) {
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
    <div className="admin-login-screen">
      <motion.div 
        className="admin-login-card"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
      >
        <div className="admin-login-badge">
          <ShieldCheck size={16} />
          <span>PORTAL ADMINISTRATIVO</span>
        </div>

        <h1 className="admin-login-title">Control & Catálogo</h1>
           <p className="admin-login-subtitle">
           Ingresa con tu cuenta administrativa para gestionar los productos, imágenes y stock de la boutique.
        </p>

        <form onSubmit={handleSubmit} className="admin-login-form">
           <div className="admin-input-group">
             <label htmlFor="admin-email">Correo administrativo</label>
             <div className="admin-input-wrapper">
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
                type="password"
                placeholder="Ingresa la contraseña..."
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                autoFocus
                required
              />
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
                Acceder al Panel
                <ArrowRight size={18} />
              </>
            )}
          </button>
        </form>

         <div className="admin-login-hint">
           <Sparkles size={14} />
           <span>Acceso privado protegido por Supabase Auth</span>
        </div>
      </motion.div>
    </div>
  );
}
