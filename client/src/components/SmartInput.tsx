/**
 * SmartInput — Enhanced input with voice recording, dropdown suggestions, and optional GPS.
 * Wraps a standard <input> or <textarea> with mic + suggestion chips.
 */
import { useState, useRef, useCallback, useEffect } from "react";
import { Mic, MicOff, Loader2, MapPin, ChevronDown } from "lucide-react";
import { toast } from "sonner";
import { cn } from "@/lib/utils";

// ── Web Speech API types ──────────────────────────────────────────────────
type SpeechRecognitionType = {
  continuous: boolean;
  interimResults: boolean;
  lang: string;
  maxAlternatives?: number;
  onstart: (() => void) | null;
  onresult: ((e: any) => void) | null;
  onerror: ((e: any) => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
};
declare global {
  interface Window {
    SpeechRecognition: new () => SpeechRecognitionType;
    webkitSpeechRecognition: new () => SpeechRecognitionType;
  }
}

interface SmartInputProps {
  value: string;
  onChange: (val: string) => void;
  placeholder?: string;
  suggestions?: string[];
  multiline?: boolean;
  rows?: number;
  showGPS?: boolean;
  onGPS?: () => void;
  gpsLoading?: boolean;
  className?: string;
  inputClassName?: string;
  label?: string;
  required?: boolean;
  type?: string;
  maxLength?: number;
}

export default function SmartInput({
  value,
  onChange,
  placeholder,
  suggestions = [],
  multiline = false,
  rows = 3,
  showGPS = false,
  onGPS,
  gpsLoading = false,
  className,
  inputClassName,
  label,
  required,
  type = "text",
  maxLength,
}: SmartInputProps) {
  const [isListening, setIsListening] = useState(false);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const recognitionRef = useRef<SpeechRecognitionType | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  // Filter suggestions based on current value
  const filtered = suggestions.filter(
    (s) => !value || s.toLowerCase().includes(value.toLowerCase())
  ).slice(0, 8);

  // Close suggestions on outside click
  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setShowSuggestions(false);
      }
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  // Voice input — uses interimResults for live feedback
  const startVoice = useCallback(() => {
    const API = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!API) {
      toast.error("Voice input requires Chrome or Edge browser.");
      return;
    }
    try {
      const r = new API() as SpeechRecognitionType;
      r.continuous = false;
      r.interimResults = true;
      r.lang = "en-US";
      r.onstart = () => setIsListening(true);
      r.onresult = (e: any) => {
        // Collect all results (interim + final)
        let transcript = "";
        for (let i = 0; i < e.results.length; i++) {
          transcript += e.results[i][0].transcript;
        }
        if (transcript) onChange(transcript);
      };
      r.onerror = (e: any) => {
        if (e.error !== "aborted" && e.error !== "no-speech") {
          toast.error(`Voice error: ${e.error}. Please try again.`);
        }
        setIsListening(false);
      };
      r.onend = () => {
        setIsListening(false);
        toast.success("Voice captured!", { duration: 1000 });
      };
      recognitionRef.current = r;
      r.start();
    } catch (err) {
      toast.error("Could not start voice input. Please try again.");
      setIsListening(false);
    }
  }, [onChange]);

  const stopVoice = useCallback(() => { recognitionRef.current?.stop(); }, []);

  const inputBase = cn(
    "w-full bg-card border border-border text-foreground placeholder:text-muted-foreground/50",
    "text-sm font-medium focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary",
    "transition-all duration-200",
    multiline ? "rounded-xl px-4 py-3 resize-none" : "rounded-xl px-4 h-12",
    inputClassName
  );

  const hasActions = true; // always show mic

  return (
    <div ref={containerRef} className={cn("relative", className)}>
      {label && (
        <label className="block text-xs font-bold uppercase tracking-wide text-muted-foreground mb-1.5">
          {label}{required && <span className="text-destructive ml-0.5">*</span>}
        </label>
      )}
      <div className="relative">
        {multiline ? (
          <textarea
            value={value}
            onChange={(e) => onChange(e.target.value)}
            placeholder={placeholder}
            rows={rows}
            maxLength={maxLength}
            className={cn(inputBase, "pr-10")}
            onFocus={() => filtered.length > 0 && setShowSuggestions(true)}
          />
        ) : (
          <input
            type={type}
            value={value}
            onChange={(e) => onChange(e.target.value)}
            placeholder={placeholder}
            maxLength={maxLength}
            className={cn(inputBase, hasActions ? "pr-20" : "pr-4")}
            onFocus={() => filtered.length > 0 && setShowSuggestions(true)}
          />
        )}

        {/* Action buttons */}
        <div className={cn(
          "absolute top-1/2 -translate-y-1/2 flex items-center gap-1",
          multiline ? "top-3 right-3 translate-y-0" : "right-2"
        )}>
          {/* GPS button */}
          {showGPS && onGPS && (
            <button
              type="button"
              onClick={onGPS}
              disabled={gpsLoading}
              title="Use my current location"
              className="w-8 h-8 rounded-lg bg-primary/10 text-primary hover:bg-primary hover:text-white transition-all flex items-center justify-center flex-shrink-0"
            >
              {gpsLoading ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <MapPin className="w-3.5 h-3.5" />}
            </button>
          )}

          {/* Suggestions toggle */}
          {suggestions.length > 0 && !multiline && (
            <button
              type="button"
              onClick={() => setShowSuggestions((v) => !v)}
              title="Show suggestions"
              className="w-8 h-8 rounded-lg bg-muted text-muted-foreground hover:bg-secondary hover:text-foreground transition-all flex items-center justify-center flex-shrink-0"
            >
              <ChevronDown className={cn("w-3.5 h-3.5 transition-transform", showSuggestions && "rotate-180")} />
            </button>
          )}

          {/* Voice button */}
          <button
            type="button"
            onClick={isListening ? stopVoice : startVoice}
            title={isListening ? "Stop recording" : "Voice input"}
            className={cn(
              "w-8 h-8 rounded-lg transition-all flex items-center justify-center flex-shrink-0",
              isListening
                ? "bg-red-500 text-white shadow-md shadow-red-500/30 animate-pulse"
                : "bg-primary/10 text-primary hover:bg-primary hover:text-white"
            )}
          >
            {isListening ? <MicOff className="w-3.5 h-3.5" /> : <Mic className="w-3.5 h-3.5" />}
          </button>
        </div>
      </div>

      {/* Dropdown suggestions */}
      {showSuggestions && filtered.length > 0 && (
        <div className="absolute z-50 top-full left-0 right-0 mt-1 bg-card border border-border rounded-xl shadow-lg overflow-hidden animate-scale-in">
          {filtered.map((s) => (
            <button
              key={s}
              type="button"
              onMouseDown={(e) => { e.preventDefault(); onChange(s); setShowSuggestions(false); }}
              className="w-full text-left px-4 py-2.5 text-sm text-foreground hover:bg-secondary transition-colors border-b border-border/50 last:border-0 font-medium"
            >
              {s}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
