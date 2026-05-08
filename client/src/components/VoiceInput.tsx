import { useState, useRef, useCallback } from "react";
import { Mic, MicOff, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { cn } from "@/lib/utils";

type SpeechRecognitionType = {
  continuous: boolean;
  interimResults: boolean;
  lang: string;
  onstart: (() => void) | null;
  onresult: ((e: any) => void) | null;
  onerror: ((e: any) => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
};

interface VoiceInputProps {
  onTranscript: (text: string) => void;
  className?: string;
  size?: "sm" | "md";
}

export default function VoiceInput({ onTranscript, className = "", size = "md" }: VoiceInputProps) {
  const [isListening, setIsListening] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const recognitionRef = useRef<SpeechRecognitionType | null>(null);

  const startListening = useCallback(() => {
    const API = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!API) {
      toast.error("Voice input is not supported in this browser. Try Chrome or Edge.");
      return;
    }

    const recognition = new API();
    recognition.continuous = false;
    recognition.interimResults = false;
    recognition.lang = "en-US";

    recognition.onstart = () => { setIsListening(true); setIsProcessing(false); };
    recognition.onresult = (event: any) => {
      const transcript: string = event.results[0]?.[0]?.transcript ?? "";
      if (transcript) { onTranscript(transcript); toast.success("Voice captured!", { duration: 1500 }); }
    };
    recognition.onerror = (event: any) => {
      if (event.error !== "aborted") toast.error("Could not capture voice. Please try again.");
      setIsListening(false); setIsProcessing(false);
    };
    recognition.onend = () => { setIsListening(false); setIsProcessing(false); };

    recognitionRef.current = recognition;
    recognition.start();
  }, [onTranscript]);

  const stopListening = useCallback(() => {
    if (recognitionRef.current) { setIsProcessing(true); recognitionRef.current.stop(); }
  }, []);

  const sizeClasses = size === "sm" ? "w-7 h-7 rounded-lg" : "w-9 h-9 rounded-xl";
  const iconSize = size === "sm" ? "w-3.5 h-3.5" : "w-4 h-4";

  return (
    <button
      type="button"
      onClick={isListening ? stopListening : startListening}
      title={isListening ? "Stop recording" : "Voice input"}
      className={cn(
        "flex items-center justify-center flex-shrink-0 transition-all duration-200",
        sizeClasses,
        isListening
          ? "bg-red-500 text-white animate-pulse shadow-lg shadow-red-500/30"
          : "bg-primary/10 text-primary hover:bg-primary hover:text-white",
        className
      )}
    >
      {isProcessing ? (
        <Loader2 className={cn(iconSize, "animate-spin")} />
      ) : isListening ? (
        <MicOff className={iconSize} />
      ) : (
        <Mic className={iconSize} />
      )}
    </button>
  );
}
