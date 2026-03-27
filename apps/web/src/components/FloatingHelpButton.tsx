import { useState } from "react";
import {
  HelpCircle, X, Send, ChevronDown, MessageCircle
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { motion, AnimatePresence } from "framer-motion";

const quickOptions = [
  "Tengo un problema con un pago",
  "Quiero reportar a un profesional",
  "Quiero reportar a un cliente",
  "Problema técnico con la app",
  "Otra consulta",
];

interface ChatMessage {
  from: "user" | "support";
  text: string;
  time: string;
}

const now = () => {
  const d = new Date();
  return d.toLocaleTimeString("es", { hour: "2-digit", minute: "2-digit" });
};

const autoReplies: Record<string, string> = {
  "Tengo un problema con un pago": "Lamentamos el inconveniente. ¿Podrías indicarnos el monto, la fecha y el nombre del profesional involucrado? Así podemos revisar el caso rápidamente.",
  "Quiero reportar a un profesional": "Tomamos los reportes muy en serio. Por favor describe lo sucedido, incluye el nombre del profesional y cualquier evidencia que tengas.",
  "Quiero reportar a un cliente": "Gracias por informarnos. Describe la situación y el nombre del cliente. Revisaremos el caso lo antes posible.",
  "Problema técnico con la app": "¿Podrías describir el problema? Indica qué sección de la app falla y qué dispositivo usas. Nuestro equipo técnico lo revisará.",
  "Otra consulta": "¡Claro! Cuéntanos en qué podemos ayudarte y te responderemos lo antes posible.",
};

interface FloatingHelpButtonProps {
  onClick?: () => void;
}

const FloatingHelpButton = ({ onClick }: FloatingHelpButtonProps) => {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([
    { from: "support", text: "¡Hola! 👋 Soy el asistente de Concertame. ¿En qué puedo ayudarte?", time: now() },
  ]);
  const [input, setInput] = useState("");
  const [showQuickOptions, setShowQuickOptions] = useState(true);

  const sendMessage = (text: string) => {
    if (!text.trim()) return;
    const userMsg: ChatMessage = { from: "user", text, time: now() };
    setMessages(prev => [...prev, userMsg]);
    setInput("");
    setShowQuickOptions(false);

    // Auto reply
    const reply = autoReplies[text] || "Gracias por tu mensaje. Un agente de soporte revisará tu caso y te responderá pronto. Si es urgente, también puedes crear un ticket desde la sección de Soporte.";
    setTimeout(() => {
      setMessages(prev => [...prev, { from: "support", text: reply, time: now() }]);
    }, 800);
  };

  return (
    <>
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.95 }}
            className="fixed bottom-[7.5rem] md:bottom-20 right-4 md:right-6 z-50 w-[calc(100%-2rem)] md:w-[380px] bg-card border border-border rounded-2xl shadow-elegant flex flex-col overflow-hidden"
            style={{ maxHeight: "min(500px, calc(100vh - 10rem))" }}
          >
            {/* Header */}
            <div className="px-4 py-3 bg-primary text-primary-foreground flex items-center justify-between shrink-0 rounded-t-2xl">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-full bg-primary-foreground/20 flex items-center justify-center">
                  <MessageCircle className="w-4 h-4" />
                </div>
                <div>
                  <p className="text-sm font-semibold">Soporte Concertame</p>
                  <p className="text-[10px] opacity-80">Normalmente responde en minutos</p>
                </div>
              </div>
              <button onClick={() => setOpen(false)} className="p-1 rounded-lg hover:bg-primary-foreground/10 transition-colors">
                <ChevronDown className="w-5 h-5" />
              </button>
            </div>

            {/* Messages */}
            <div className="flex-1 overflow-y-auto p-3 space-y-2.5 min-h-[200px]">
              {messages.map((msg, i) => (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  className={`flex ${msg.from === "user" ? "justify-end" : "justify-start"}`}
                >
                  <div className={`max-w-[80%] px-3 py-2 rounded-xl text-sm ${
                    msg.from === "user"
                      ? "bg-primary text-primary-foreground rounded-br-sm"
                      : "bg-secondary text-foreground rounded-bl-sm"
                  }`}>
                    <p>{msg.text}</p>
                    <span className={`text-[9px] block mt-1 ${msg.from === "user" ? "opacity-60" : "text-muted-foreground"}`}>{msg.time}</span>
                  </div>
                </motion.div>
              ))}

              {/* Quick options */}
              {showQuickOptions && (
                <div className="space-y-1.5 pt-1">
                  {quickOptions.map((opt) => (
                    <button
                      key={opt}
                      onClick={() => sendMessage(opt)}
                      className="w-full text-left px-3 py-2 rounded-lg border border-border text-xs font-medium text-foreground hover:bg-secondary/50 transition-colors"
                    >
                      {opt}
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Input */}
            <div className="p-3 border-t border-border flex gap-2 shrink-0">
              <Input
                placeholder="Escribe tu mensaje..."
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && sendMessage(input)}
                className="flex-1 h-9 text-sm"
              />
              <Button size="icon" className="h-9 w-9 shrink-0" onClick={() => sendMessage(input)} disabled={!input.trim()}>
                <Send className="w-4 h-4" />
              </Button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* FAB */}
      <motion.button
        initial={{ scale: 0 }}
        animate={{ scale: 1 }}
        whileHover={{ scale: 1.1 }}
        whileTap={{ scale: 0.95 }}
        onClick={() => setOpen(!open)}
        className="fixed bottom-20 md:bottom-6 right-4 md:right-6 z-50 w-12 h-12 rounded-full bg-primary text-primary-foreground shadow-elegant flex items-center justify-center hover:bg-primary/90 transition-colors"
        aria-label="Soporte"
      >
        <AnimatePresence mode="wait">
          {open ? (
            <motion.div key="close" initial={{ rotate: -90, opacity: 0 }} animate={{ rotate: 0, opacity: 1 }} exit={{ rotate: 90, opacity: 0 }}>
              <X className="w-5 h-5" />
            </motion.div>
          ) : (
            <motion.div key="help" initial={{ rotate: 90, opacity: 0 }} animate={{ rotate: 0, opacity: 1 }} exit={{ rotate: -90, opacity: 0 }}>
              <HelpCircle className="w-5 h-5" />
            </motion.div>
          )}
        </AnimatePresence>
      </motion.button>
    </>
  );
};

export default FloatingHelpButton;
