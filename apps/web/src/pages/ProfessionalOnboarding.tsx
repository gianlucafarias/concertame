import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import {
  User, Wrench, MapPin, Camera, ShieldCheck, ArrowLeft, ArrowRight,
  Check, Upload, Plus, X, Zap, Wind, Paintbrush, Bug, Star
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Checkbox } from "@/components/ui/checkbox";
import SuccessModal from "@/components/SuccessModal";

const steps = [
  { icon: User, label: "Datos Personales" },
  { icon: Wrench, label: "Especialidades" },
  { icon: MapPin, label: "Zona de Cobertura" },
  { icon: Camera, label: "Portafolio" },
  { icon: ShieldCheck, label: "Verificación" },
];

const allSpecialties = [
  { name: "Fontanería", icon: Wrench },
  { name: "Electricidad", icon: Zap },
  { name: "Climatización", icon: Wind },
  { name: "Pintura", icon: Paintbrush },
  { name: "Fumigación", icon: Bug },
];

const zones = [
  "Centro", "Norte", "Sur", "Este", "Oeste",
  "Zona Metropolitana", "Suburbios", "Rural",
];

const ProfessionalOnboarding = () => {
  const navigate = useNavigate();
  const [currentStep, setCurrentStep] = useState(0);
  const [showSuccess, setShowSuccess] = useState(false);

  // Step 1 - Personal
  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [bio, setBio] = useState("");

  // Step 2 - Specialties
  const [selectedSpecialties, setSelectedSpecialties] = useState<string[]>([]);
  const [yearsExp, setYearsExp] = useState("");
  const [hourlyRate, setHourlyRate] = useState("");

  // Step 3 - Coverage
  const [selectedZones, setSelectedZones] = useState<string[]>([]);
  const [maxDistance, setMaxDistance] = useState("15");

  // Step 4 - Portfolio
  const [photos, setPhotos] = useState<string[]>([]);
  const [photoDescriptions, setPhotoDescriptions] = useState<Record<number, string>>({});

  // Step 5 - Verification
  const [hasLicense, setHasLicense] = useState(false);
  const [hasInsurance, setHasInsurance] = useState(false);
  const [acceptTerms, setAcceptTerms] = useState(false);

  const progress = ((currentStep + 1) / steps.length) * 100;

  const toggleSpecialty = (name: string) => {
    setSelectedSpecialties((prev) =>
      prev.includes(name) ? prev.filter((s) => s !== name) : [...prev, name]
    );
  };

  const toggleZone = (zone: string) => {
    setSelectedZones((prev) =>
      prev.includes(zone) ? prev.filter((z) => z !== zone) : [...prev, zone]
    );
  };

  const addPhoto = () => {
    if (photos.length < 6) {
      setPhotos((prev) => [...prev, `/placeholder.svg`]);
    }
  };

  const removePhoto = (index: number) => {
    setPhotos((prev) => prev.filter((_, i) => i !== index));
    const newDesc = { ...photoDescriptions };
    delete newDesc[index];
    setPhotoDescriptions(newDesc);
  };

  const canProceed = () => {
    switch (currentStep) {
      case 0: return fullName.trim() && phone.trim() && email.trim();
      case 1: return selectedSpecialties.length > 0 && yearsExp && hourlyRate;
      case 2: return selectedZones.length > 0;
      case 3: return true;
      case 4: return acceptTerms;
      default: return false;
    }
  };

  const handleSubmit = () => {
    setShowSuccess(true);
  };

  const renderStep = () => {
    const variants = {
      enter: { opacity: 0, x: 30 },
      center: { opacity: 1, x: 0 },
      exit: { opacity: 0, x: -30 },
    };

    return (
      <AnimatePresence mode="wait">
        <motion.div
          key={currentStep}
          variants={variants}
          initial="enter"
          animate="center"
          exit="exit"
          transition={{ duration: 0.25 }}
          className="space-y-6"
        >
          {currentStep === 0 && (
            <>
              <div>
                <h2 className="text-xl font-heading font-bold text-foreground mb-1">Datos Personales</h2>
                <p className="text-sm text-muted-foreground">Contanos sobre vos para que los clientes te conozcan.</p>
              </div>
              <div className="space-y-4">
                <div>
                  <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-1.5 block">Nombre completo *</label>
                  <Input value={fullName} onChange={(e) => setFullName(e.target.value)} placeholder="Ej: Carlos Rivera" className="h-11" />
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-1.5 block">Teléfono *</label>
                    <Input value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="+34 612 345 678" className="h-11" />
                  </div>
                  <div>
                    <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-1.5 block">Email *</label>
                    <Input value={email} onChange={(e) => setEmail(e.target.value)} placeholder="carlos@email.com" type="email" className="h-11" />
                  </div>
                </div>
                <div>
                  <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-1.5 block">Bio / Presentación</label>
                  <Textarea value={bio} onChange={(e) => setBio(e.target.value)} placeholder="Contá brevemente tu experiencia y qué te destaca como profesional..." rows={4} />
                </div>
              </div>
            </>
          )}

          {currentStep === 1 && (
            <>
              <div>
                <h2 className="text-xl font-heading font-bold text-foreground mb-1">Especialidades</h2>
                <p className="text-sm text-muted-foreground">Seleccioná los servicios que ofrecés.</p>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                {allSpecialties.map((spec) => {
                  const selected = selectedSpecialties.includes(spec.name);
                  return (
                    <button
                      key={spec.name}
                      onClick={() => toggleSpecialty(spec.name)}
                      className={`p-4 rounded-xl border-2 transition-all flex flex-col items-center gap-2 ${
                        selected
                          ? "border-primary bg-primary/5 shadow-sm"
                          : "border-border hover:border-primary/30 bg-card"
                      }`}
                    >
                      <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${selected ? "bg-primary/10" : "bg-secondary"}`}>
                        <spec.icon className={`w-5 h-5 ${selected ? "text-primary" : "text-muted-foreground"}`} />
                      </div>
                      <span className={`text-xs font-semibold ${selected ? "text-primary" : "text-muted-foreground"}`}>{spec.name}</span>
                      {selected && <Check className="w-4 h-4 text-primary" />}
                    </button>
                  );
                })}
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
                <div>
                  <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-1.5 block">Años de experiencia *</label>
                  <Input value={yearsExp} onChange={(e) => setYearsExp(e.target.value)} placeholder="Ej: 8" type="number" className="h-11" />
                </div>
                <div>
                  <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-1.5 block">Tarifa por hora (EUR) *</label>
                  <Input value={hourlyRate} onChange={(e) => setHourlyRate(e.target.value)} placeholder="Ej: 75" type="number" className="h-11" />
                </div>
              </div>
            </>
          )}

          {currentStep === 2 && (
            <>
              <div>
                <h2 className="text-xl font-heading font-bold text-foreground mb-1">Zona de Cobertura</h2>
                <p className="text-sm text-muted-foreground">¿En qué zonas trabajás?</p>
              </div>
              <div className="flex flex-wrap gap-2">
                {zones.map((zone) => {
                  const selected = selectedZones.includes(zone);
                  return (
                    <button
                      key={zone}
                      onClick={() => toggleZone(zone)}
                      className={`px-4 py-2 rounded-full text-sm font-medium transition-all ${
                        selected
                          ? "bg-primary text-primary-foreground"
                          : "bg-secondary text-muted-foreground hover:bg-accent"
                      }`}
                    >
                      {selected && <Check className="w-3.5 h-3.5 inline mr-1.5" />}
                      {zone}
                    </button>
                  );
                })}
              </div>
              <div className="pt-2">
                <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-1.5 block">Radio máximo de desplazamiento (km)</label>
                <Input value={maxDistance} onChange={(e) => setMaxDistance(e.target.value)} type="number" className="h-11 max-w-[200px]" />
              </div>
              <div className="p-4 rounded-xl bg-primary/5 border border-primary/10">
                <div className="flex items-center gap-2 mb-2">
                  <MapPin className="w-4 h-4 text-primary" />
                  <span className="text-sm font-semibold text-foreground">Vista previa</span>
                </div>
                <p className="text-xs text-muted-foreground">
                  Cubrís <strong className="text-foreground">{selectedZones.length} zona{selectedZones.length !== 1 ? "s" : ""}</strong> con un radio de <strong className="text-foreground">{maxDistance} km</strong>.
                  {selectedZones.length > 0 && <> Zonas: {selectedZones.join(", ")}.</>}
                </p>
              </div>
            </>
          )}

          {currentStep === 3 && (
            <>
              <div>
                <h2 className="text-xl font-heading font-bold text-foreground mb-1">Portafolio</h2>
                <p className="text-sm text-muted-foreground">Mostrá tus trabajos realizados (hasta 6 fotos). Este paso es opcional.</p>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                {photos.map((photo, i) => (
                  <div key={i} className="relative group aspect-square rounded-xl border border-border overflow-hidden bg-secondary">
                    <img src={photo} alt={`Trabajo ${i + 1}`} className="w-full h-full object-cover" />
                    <button
                      onClick={() => removePhoto(i)}
                      className="absolute top-2 right-2 w-6 h-6 rounded-full bg-destructive text-destructive-foreground flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"
                    >
                      <X className="w-3 h-3" />
                    </button>
                    <div className="absolute bottom-0 inset-x-0 bg-gradient-to-t from-foreground/60 to-transparent p-2">
                      <span className="text-[10px] text-primary-foreground font-medium">Trabajo {i + 1}</span>
                    </div>
                  </div>
                ))}
                {photos.length < 6 && (
                  <button
                    onClick={addPhoto}
                    className="aspect-square rounded-xl border-2 border-dashed border-border hover:border-primary/40 flex flex-col items-center justify-center gap-2 transition-colors bg-card"
                  >
                    <Upload className="w-6 h-6 text-muted-foreground" />
                    <span className="text-xs text-muted-foreground font-medium">Subir foto</span>
                  </button>
                )}
              </div>
              {photos.length > 0 && (
                <p className="text-xs text-muted-foreground">{photos.length}/6 fotos subidas</p>
              )}
            </>
          )}

          {currentStep === 4 && (
            <>
              <div>
                <h2 className="text-xl font-heading font-bold text-foreground mb-1">Verificación</h2>
                <p className="text-sm text-muted-foreground">Completá estos pasos para obtener la insignia de verificado.</p>
              </div>

              {/* Summary */}
              <div className="p-4 rounded-xl bg-secondary/50 border border-border space-y-3">
                <h3 className="text-sm font-semibold text-foreground">Resumen de tu perfil</h3>
                <div className="grid grid-cols-2 gap-3 text-xs">
                  <div>
                    <span className="text-muted-foreground">Nombre</span>
                    <p className="font-medium text-foreground">{fullName || "—"}</p>
                  </div>
                  <div>
                    <span className="text-muted-foreground">Email</span>
                    <p className="font-medium text-foreground">{email || "—"}</p>
                  </div>
                  <div>
                    <span className="text-muted-foreground">Especialidades</span>
                    <div className="flex flex-wrap gap-1 mt-0.5">
                      {selectedSpecialties.map((s) => (
                        <Badge key={s} variant="secondary" className="text-[10px]">{s}</Badge>
                      ))}
                    </div>
                  </div>
                  <div>
                    <span className="text-muted-foreground">Zonas</span>
                    <p className="font-medium text-foreground">{selectedZones.join(", ") || "—"}</p>
                  </div>
                  <div>
                    <span className="text-muted-foreground">Tarifa</span>
                    <p className="font-medium text-foreground">{hourlyRate ? `${hourlyRate} €/h` : "—"}</p>
                  </div>
                  <div>
                    <span className="text-muted-foreground">Fotos</span>
                    <p className="font-medium text-foreground">{photos.length} subidas</p>
                  </div>
                </div>
              </div>

              <div className="space-y-4">
                <div className="flex items-start gap-3 p-3 rounded-xl border border-border">
                  <Checkbox checked={hasLicense} onCheckedChange={(v) => setHasLicense(!!v)} id="license" />
                  <div>
                    <label htmlFor="license" className="text-sm font-medium text-foreground cursor-pointer">Licencia profesional</label>
                    <p className="text-xs text-muted-foreground mt-0.5">Tengo licencia o matrícula habilitante para ejercer.</p>
                  </div>
                </div>
                <div className="flex items-start gap-3 p-3 rounded-xl border border-border">
                  <Checkbox checked={hasInsurance} onCheckedChange={(v) => setHasInsurance(!!v)} id="insurance" />
                  <div>
                    <label htmlFor="insurance" className="text-sm font-medium text-foreground cursor-pointer">Seguro de responsabilidad</label>
                    <p className="text-xs text-muted-foreground mt-0.5">Cuento con seguro vigente que cubre mis trabajos.</p>
                  </div>
                </div>
                <div className="flex items-start gap-3 p-3 rounded-xl border border-primary/20 bg-primary/[0.02]">
                  <Checkbox checked={acceptTerms} onCheckedChange={(v) => setAcceptTerms(!!v)} id="terms" />
                  <div>
                    <label htmlFor="terms" className="text-sm font-medium text-foreground cursor-pointer">Acepto los términos y condiciones *</label>
                    <p className="text-xs text-muted-foreground mt-0.5">Acepto las políticas de uso, privacidad y estándares de calidad de la plataforma.</p>
                  </div>
                </div>
              </div>

              {(hasLicense || hasInsurance) && (
                <div className="flex items-center gap-2 p-3 rounded-xl bg-success/10 border border-success/20">
                  <ShieldCheck className="w-5 h-5 text-success" />
                  <span className="text-sm font-medium text-success">
                    {hasLicense && hasInsurance
                      ? "¡Perfil verificado! Obtendrás la insignia ✓"
                      : "Verificación parcial. Completá ambos para la insignia completa."}
                  </span>
                </div>
              )}
            </>
          )}
        </motion.div>
      </AnimatePresence>
    );
  };

  return (
    <div className="min-h-screen bg-background flex flex-col">
      {/* Header */}
      <header className="h-14 border-b border-border bg-card flex items-center px-4 md:px-6 gap-3">
        <button onClick={() => navigate("/")} className="p-1.5 rounded-lg hover:bg-secondary transition-colors">
          <ArrowLeft className="w-5 h-5 text-muted-foreground" />
        </button>
        <div className="flex-1">
          <h1 className="font-heading font-bold text-sm md:text-base text-foreground">Registro de Profesional</h1>
          <p className="text-[10px] text-muted-foreground">Paso {currentStep + 1} de {steps.length}</p>
        </div>
        <div className="hidden sm:flex items-center gap-1.5">
          {steps.map((step, i) => (
            <div
              key={i}
              className={`w-2 h-2 rounded-full transition-colors ${
                i <= currentStep ? "bg-primary" : "bg-border"
              }`}
            />
          ))}
        </div>
      </header>

      {/* Stepper */}
      <div className="px-4 md:px-6 pt-5 pb-2">
        <div className="flex items-center justify-between max-w-2xl mx-auto">
          {steps.map((step, i) => (
            <div key={i} className="flex items-center flex-1 last:flex-none">
              {/* Step circle + label */}
              <button
                onClick={() => { if (i < currentStep) setCurrentStep(i); }}
                className={`flex flex-col items-center gap-1.5 group ${i < currentStep ? "cursor-pointer" : "cursor-default"}`}
              >
                <div
                  className={`w-9 h-9 md:w-10 md:h-10 rounded-full flex items-center justify-center text-xs font-bold transition-all ${
                    i < currentStep
                      ? "bg-success text-success-foreground"
                      : i === currentStep
                      ? "bg-primary text-primary-foreground ring-4 ring-primary/20"
                      : "bg-secondary text-muted-foreground"
                  }`}
                >
                  {i < currentStep ? <Check className="w-4 h-4" /> : <step.icon className="w-4 h-4" />}
                </div>
                <span
                  className={`text-[10px] md:text-xs font-medium text-center leading-tight max-w-[64px] md:max-w-none transition-colors ${
                    i === currentStep
                      ? "text-primary font-semibold"
                      : i < currentStep
                      ? "text-success group-hover:text-success/80"
                      : "text-muted-foreground"
                  }`}
                >
                  {step.label}
                </span>
              </button>

              {/* Connector line */}
              {i < steps.length - 1 && (
                <div className="flex-1 mx-1 md:mx-2 mt-[-18px] md:mt-[-20px]">
                  <div className={`h-0.5 rounded-full transition-colors ${i < currentStep ? "bg-success" : "bg-border"}`} />
                </div>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Content */}
      <div className="flex-1 px-4 md:px-6 py-6 max-w-2xl mx-auto w-full">
        {renderStep()}
      </div>

      {/* Footer */}
      <div className="border-t border-border bg-card p-4 md:px-6">
        <div className="max-w-2xl mx-auto flex items-center justify-between gap-3">
          <Button
            variant="outline"
            onClick={() => currentStep > 0 ? setCurrentStep(currentStep - 1) : navigate("/")}
            className="gap-2"
          >
            <ArrowLeft className="w-4 h-4" />
            {currentStep === 0 ? "Cancelar" : "Anterior"}
          </Button>

          {currentStep < steps.length - 1 ? (
            <Button
              onClick={() => setCurrentStep(currentStep + 1)}
              disabled={!canProceed()}
              className="gap-2"
            >
              Siguiente
              <ArrowRight className="w-4 h-4" />
            </Button>
          ) : (
            <Button
              onClick={handleSubmit}
              disabled={!canProceed()}
              className="gap-2 bg-success hover:bg-success/90 text-success-foreground"
            >
              <ShieldCheck className="w-4 h-4" />
              Completar registro
            </Button>
          )}
        </div>
      </div>

      <SuccessModal
        open={showSuccess}
        onClose={() => { setShowSuccess(false); navigate("/professional"); }}
        type="onboarding"
        title="¡Registro completado!"
        message="Tu perfil profesional fue enviado para revisión. Recibirás una notificación cuando sea aprobado y podrás empezar a recibir trabajos."
        details={[
          { label: "Nombre", value: fullName },
          { label: "Especialidades", value: selectedSpecialties.join(", ") },
          { label: "Zonas", value: selectedZones.join(", ") },
          { label: "Tarifa", value: hourlyRate ? `${hourlyRate} €/h` : "—" },
        ]}
        actionLabel="Ir a mi panel"
        onAction={() => { setShowSuccess(false); navigate("/professional"); }}
      />
    </div>
  );
};

export default ProfessionalOnboarding;
