import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Mail, ArrowRight, Lock, Eye, EyeOff, User, Phone, ArrowLeft, Briefcase } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useNavigate } from "react-router-dom";
import { useToast } from "@/hooks/use-toast";

type View = "login" | "register" | "forgot";
type UserType = "client" | "professional";

const LoginPage = () => {
  const [view, setView] = useState<View>("login");
  const [userType, setUserType] = useState<UserType>("client");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [forgotEmail, setForgotEmail] = useState("");
  const [forgotSent, setForgotSent] = useState(false);
  const navigate = useNavigate();
  const { toast } = useToast();

  const handleLogin = () => {
    if (!email || !password) {
      toast({ title: "Campos requeridos", description: "Ingresa email y contraseña", variant: "destructive" });
      return;
    }
    navigate(userType === "client" ? "/user" : "/professional");
  };

  const handleRegister = () => {
    if (!name || !email || !password || !confirmPassword) {
      toast({ title: "Campos requeridos", description: "Completa todos los campos", variant: "destructive" });
      return;
    }
    if (password !== confirmPassword) {
      toast({ title: "Error", description: "Las contraseñas no coinciden", variant: "destructive" });
      return;
    }
    if (password.length < 6) {
      toast({ title: "Error", description: "La contraseña debe tener al menos 6 caracteres", variant: "destructive" });
      return;
    }
    toast({ title: "¡Cuenta creada!", description: "Revisa tu email para confirmar tu cuenta." });
    setView("login");
  };

  const handleForgot = () => {
    if (!forgotEmail) {
      toast({ title: "Campo requerido", description: "Ingresa tu email", variant: "destructive" });
      return;
    }
    setForgotSent(true);
  };

  const handleSocial = (provider: string) => {
    toast({ title: `Conectando con ${provider}...`, description: "Esta funcionalidad estará disponible" });
  };

  const brandPanel = (
    <div className="hidden md:flex md:w-1/2 bg-primary flex-col items-center justify-center relative overflow-hidden">
      <div className="absolute inset-0 opacity-10">
        <div className="absolute top-20 left-20 w-64 h-64 rounded-full bg-primary-foreground/20 blur-3xl" />
        <div className="absolute bottom-32 right-16 w-80 h-80 rounded-full bg-primary-foreground/10 blur-3xl" />
      </div>
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }} className="relative z-10 text-center px-8">
        <div className="w-20 h-20 mx-auto mb-8 rounded-2xl bg-primary-foreground/15 flex items-center justify-center backdrop-blur-sm">
          <img src="/concertame.png" alt="Concertame" className="w-10 h-10 object-contain" />
        </div>
        <h1 className="text-5xl font-heading font-bold text-primary-foreground mb-3 tracking-tight">CONCERTAME</h1>
        <p className="text-primary-foreground/70 text-lg tracking-widest uppercase font-light">Verified Professional Services</p>
        <div className="mt-12 flex items-center justify-center gap-3 text-primary-foreground/50 text-sm">
          <Lock className="w-4 h-4" />
          <span>256-bit SSL Encrypted Connection</span>
        </div>
      </motion.div>
    </div>
  );

  const mobileBrand = (
    <div className="md:hidden text-center mb-6">
      <div className="w-14 h-14 mx-auto mb-3 rounded-xl bg-primary flex items-center justify-center">
        <img src="/concertame.png" alt="Concertame" className="w-7 h-7 object-contain" />
      </div>
      <h1 className="text-2xl font-heading font-bold text-foreground">CONCERTAME</h1>
    </div>
  );

  const roleToggle = (
    <div className="flex bg-secondary rounded-full p-1 mb-6">
      {(["client", "professional"] as UserType[]).map((type) => (
        <button
          key={type}
          onClick={() => setUserType(type)}
          className={`flex-1 py-2.5 px-4 rounded-full text-sm font-semibold uppercase tracking-wider transition-all duration-300 flex items-center justify-center gap-2 ${
            userType === type ? "bg-primary text-primary-foreground shadow-elegant" : "text-muted-foreground hover:text-foreground"
          }`}
        >
          {type === "client" ? <User className="w-4 h-4" /> : <Briefcase className="w-4 h-4" />}
          {type === "client" ? "Cliente" : "Profesional"}
        </button>
      ))}
    </div>
  );

  const socialButtons = (
    <>
      <div className="flex items-center gap-4 my-6">
        <div className="flex-1 h-px bg-border" />
        <span className="text-xs text-muted-foreground uppercase tracking-widest font-medium">O continúa con</span>
        <div className="flex-1 h-px bg-border" />
      </div>
      <div className="grid grid-cols-2 gap-3 mb-6">
        <Button variant="outline" size="lg" className="h-12 rounded-xl gap-2.5 text-sm font-medium" onClick={() => handleSocial("Google")}>
          <svg viewBox="0 0 24 24" className="w-5 h-5">
            <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 0 1-2.2 3.32v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.1z"/>
            <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
            <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/>
            <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
          </svg>
          Google
        </Button>
        <Button variant="outline" size="lg" className="h-12 rounded-xl gap-2.5 text-sm font-medium" onClick={() => handleSocial("Apple")}>
          <svg viewBox="0 0 24 24" className="w-5 h-5 fill-foreground">
            <path d="M17.05 20.28c-.98.95-2.05.88-3.08.4-1.09-.5-2.08-.48-3.24 0-1.44.62-2.2.44-3.06-.4C2.79 15.25 3.51 7.59 9.05 7.31c1.35.07 2.29.74 3.08.8 1.18-.24 2.31-.93 3.57-.84 1.51.12 2.65.72 3.4 1.8-3.12 1.87-2.38 5.98.48 7.13-.57 1.5-1.31 2.99-2.54 4.09zM12.03 7.25c-.15-2.23 1.66-4.07 3.74-4.25.29 2.58-2.34 4.5-3.74 4.25z"/>
          </svg>
          Apple
        </Button>
      </div>
    </>
  );

  const renderLogin = () => (
    <motion.div key="login" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} className="w-full max-w-md">
      {mobileBrand}
      {roleToggle}

      <h2 className="text-2xl font-heading font-bold text-foreground mb-1">Iniciar Sesión</h2>
      <p className="text-muted-foreground text-sm mb-6">Accede a tu cuenta de {userType === "client" ? "cliente" : "profesional"}</p>

      <div className="space-y-3">
        <div className="relative">
          <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input type="email" placeholder="Email" value={email} onChange={(e) => setEmail(e.target.value)} className="pl-10 h-12 rounded-xl" />
        </div>
        <div className="relative">
          <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input type={showPassword ? "text" : "password"} placeholder="Contraseña" value={password} onChange={(e) => setPassword(e.target.value)} className="pl-10 pr-10 h-12 rounded-xl" />
          <button onClick={() => setShowPassword(!showPassword)} className="absolute right-3.5 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground">
            {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
          </button>
        </div>
      </div>

      <div className="flex justify-end mt-2 mb-4">
        <button onClick={() => { setView("forgot"); setForgotSent(false); setForgotEmail(""); }} className="text-xs text-primary hover:underline font-medium">
          ¿Olvidaste tu contraseña?
        </button>
      </div>

      <Button onClick={handleLogin} className="w-full h-12 rounded-xl text-sm gap-2 font-semibold">
        Iniciar Sesión <ArrowRight className="w-4 h-4" />
      </Button>

      {socialButtons}

      <p className="text-center text-sm text-muted-foreground">
        ¿No tienes cuenta?{" "}
        <button onClick={() => setView("register")} className="text-primary font-semibold hover:underline">Regístrate</button>
      </p>

      <div className="text-center mt-4 flex items-center justify-center gap-2 text-muted-foreground/60 text-xs">
        <Lock className="w-3 h-3" /><span>Conexión encriptada SSL 256-bit</span>
      </div>
    </motion.div>
  );

  const renderRegister = () => (
    <motion.div key="register" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} className="w-full max-w-md">
      {mobileBrand}

      <button onClick={() => setView("login")} className="flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground mb-4">
        <ArrowLeft className="w-4 h-4" /> Volver al login
      </button>

      {roleToggle}

      <h2 className="text-2xl font-heading font-bold text-foreground mb-1">Crear Cuenta</h2>
      <p className="text-muted-foreground text-sm mb-6">
        Regístrate como {userType === "client" ? "cliente para encontrar profesionales" : "profesional para ofrecer tus servicios"}
      </p>

      <div className="space-y-3">
        <div className="relative">
          <User className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input placeholder="Nombre completo" value={name} onChange={(e) => setName(e.target.value)} className="pl-10 h-12 rounded-xl" />
        </div>
        <div className="relative">
          <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input type="email" placeholder="Email" value={email} onChange={(e) => setEmail(e.target.value)} className="pl-10 h-12 rounded-xl" />
        </div>
        <div className="relative">
          <Phone className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input type="tel" placeholder="Teléfono (opcional)" value={phone} onChange={(e) => setPhone(e.target.value)} className="pl-10 h-12 rounded-xl" />
        </div>
        <div className="relative">
          <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input type={showPassword ? "text" : "password"} placeholder="Contraseña" value={password} onChange={(e) => setPassword(e.target.value)} className="pl-10 pr-10 h-12 rounded-xl" />
          <button onClick={() => setShowPassword(!showPassword)} className="absolute right-3.5 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground">
            {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
          </button>
        </div>
        <div className="relative">
          <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input type="password" placeholder="Confirmar contraseña" value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} className="pl-10 h-12 rounded-xl" />
        </div>
      </div>

      {userType === "professional" && (
        <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} className="mt-3 p-3 rounded-xl bg-primary/5 border border-primary/20">
          <p className="text-xs text-primary font-medium flex items-center gap-2">
            <Briefcase className="w-3.5 h-3.5" />
            Como profesional, deberás verificar tu licencia después del registro.
          </p>
        </motion.div>
      )}

      <Button onClick={handleRegister} className="w-full h-12 rounded-xl text-sm gap-2 font-semibold mt-5">
        Crear Cuenta <ArrowRight className="w-4 h-4" />
      </Button>

      {socialButtons}

      <p className="text-center text-sm text-muted-foreground">
        ¿Ya tienes cuenta?{" "}
        <button onClick={() => setView("login")} className="text-primary font-semibold hover:underline">Inicia sesión</button>
      </p>
    </motion.div>
  );

  const renderForgot = () => (
    <motion.div key="forgot" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} className="w-full max-w-md">
      {mobileBrand}

      <button onClick={() => setView("login")} className="flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground mb-6">
        <ArrowLeft className="w-4 h-4" /> Volver al login
      </button>

      {!forgotSent ? (
        <>
          <div className="w-14 h-14 rounded-2xl bg-primary/10 flex items-center justify-center mb-5">
            <Mail className="w-7 h-7 text-primary" />
          </div>
          <h2 className="text-2xl font-heading font-bold text-foreground mb-1">Recuperar Contraseña</h2>
          <p className="text-muted-foreground text-sm mb-6">Ingresa tu email y te enviaremos un enlace para restablecer tu contraseña.</p>

          <div className="relative mb-4">
            <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input type="email" placeholder="Email" value={forgotEmail} onChange={(e) => setForgotEmail(e.target.value)} className="pl-10 h-12 rounded-xl" />
          </div>

          <Button onClick={handleForgot} className="w-full h-12 rounded-xl text-sm gap-2 font-semibold">
            Enviar enlace <ArrowRight className="w-4 h-4" />
          </Button>
        </>
      ) : (
        <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className="text-center">
          <div className="w-16 h-16 rounded-full bg-success/10 flex items-center justify-center mx-auto mb-5">
            <Mail className="w-8 h-8 text-success" />
          </div>
          <h2 className="text-xl font-heading font-bold text-foreground mb-2">¡Correo Enviado!</h2>
          <p className="text-muted-foreground text-sm mb-6">
            Revisa tu bandeja de entrada en <span className="font-semibold text-foreground">{forgotEmail}</span>. Si no lo ves, revisa la carpeta de spam.
          </p>
          <Button variant="outline" onClick={() => setView("login")} className="rounded-xl gap-2">
            <ArrowLeft className="w-4 h-4" /> Volver al login
          </Button>
        </motion.div>
      )}
    </motion.div>
  );

  return (
    <div className="min-h-screen flex">
      {brandPanel}
      <div className="flex-1 flex items-center justify-center p-6 md:p-8 overflow-y-auto">
        <AnimatePresence mode="wait">
          {view === "login" && renderLogin()}
          {view === "register" && renderRegister()}
          {view === "forgot" && renderForgot()}
        </AnimatePresence>
      </div>
    </div>
  );
};

export default LoginPage;
