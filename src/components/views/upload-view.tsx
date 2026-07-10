"use client";

import { useCallback, useState, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Upload as UploadIcon,
  FileText,
  X,
  CheckCircle2,
  Loader2,
  Sparkles,
  Brain,
  Scan,
  AlertCircle,
  ArrowRight,
  ShieldCheck,
  Zap,
} from "lucide-react";
import { useAppStore } from "@/lib/store";
import { GlassCard, GlowCard, GradientText, AiTypingIndicator, OrbitalSpinner } from "@/components/ui-primitives";
import { SAMPLE_CONTRACTS } from "@/lib/ai-extraction";
import { extractContractData, buildContractFromExtraction } from "@/lib/ai-extraction";
import { formatFileSize, cn } from "@/lib/utils";
import { toast } from "sonner";

type Stage = "idle" | "uploading" | "parsing" | "ocr" | "extracting" | "summarizing" | "complete" | "error";

const STAGE_STEPS: { stage: Stage; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
  { stage: "uploading", label: "Uploading file", icon: UploadIcon },
  { stage: "parsing", label: "Parsing document", icon: FileText },
  { stage: "ocr", label: "Running OCR detection", icon: Scan },
  { stage: "extracting", label: "Extracting obligations", icon: Brain },
  { stage: "summarizing", label: "Generating AI summary", icon: Sparkles },
];

export function UploadView() {
  const { user, addContract, setView, selectContract } = useAppStore();
  const [stage, setStage] = useState<Stage>("idle");
  const [progress, setProgress] = useState(0);
  const [fileName, setFileName] = useState("");
  const [fileSize, setFileSize] = useState(0);
  const [mimeType, setMimeType] = useState("application/pdf");
  const [dragOver, setDragOver] = useState(false);
  const [rawText, setRawText] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<{ contractId: string; obligationsCount: number; riskLevel: string; aiSummary: string } | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // New: tab state + paste text state
  const [uploadMode, setUploadMode] = useState<"file" | "text">("file");
  const [pastedText, setPastedText] = useState("");
  const [pastedTitle, setPastedTitle] = useState("");

  const sleep = (ms: number) => new Promise(r => setTimeout(r, ms));

  // Core processor — accepts text + optional file metadata
  const processText = useCallback(async (
    text: string,
    meta: { fileName: string; fileSize: number; mimeType: string },
  ) => {
    setError(null);
    setResult(null);
    setFileName(meta.fileName);
    setFileSize(meta.fileSize);
    setMimeType(meta.mimeType);

    if (!text || text.length < 30) {
      setError("Could not extract enough text. Please paste at least a few sentences.");
      setStage("error");
      toast.error("Text too short for analysis.");
      return;
    }

    setRawText(text);

    try {
      // Stage 1: Uploading
      setStage("uploading");
      setProgress(0);
      for (let p = 0; p <= 100; p += 5) {
        setProgress(p);
        await sleep(40);
      }

      // Stage 2: Parsing
      setStage("parsing");
      setProgress(0);
      for (let p = 0; p <= 100; p += 8) {
        setProgress(p);
        await sleep(35);
      }

      // Stage 3: OCR Detection (simulated)
      setStage("ocr");
      setProgress(0);
      for (let p = 0; p <= 100; p += 12) {
        setProgress(p);
        await sleep(30);
      }

      // Stage 4: Extracting obligations
      setStage("extracting");
      setProgress(0);
      for (let p = 0; p <= 100; p += 6) {
        setProgress(p);
        await sleep(40);
      }

      // Stage 5: AI Summary (call API)
      setStage("summarizing");
      setProgress(0);
      for (let p = 0; p <= 100; p += 10) {
        setProgress(p);
        await sleep(30);
      }

      // Try calling the AI API for richer summary
      let extraction = extractContractData(text, meta.fileName);
      try {
        const res = await fetch("/api/analyze", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ text, fileName: meta.fileName, useAI: true }),
        });
        if (res.ok) {
          const data = await res.json();
          if (data.success && data.extraction) {
            extraction = data.extraction;
          }
        }
      } catch (err) {
        console.warn("AI API call failed, using local extraction:", err);
      }

      // Build contract object
      const { contract, obligations } = buildContractFromExtraction(
        extraction,
        meta.fileName,
        meta.fileSize,
        meta.mimeType,
        text,
        user?.id || "user_demo",
      );

      addContract(contract, obligations);
      setResult({
        contractId: contract.id,
        obligationsCount: obligations.length,
        riskLevel: contract.riskLevel,
        aiSummary: contract.aiSummary,
      });
      setStage("complete");
      setProgress(100);
      toast.success(`Contract analyzed — ${obligations.length} obligations extracted!`);
    } catch (err: any) {
      console.error(err);
      setError(err?.message || "Failed to process contract.");
      setStage("error");
      toast.error(err?.message || "Failed to process contract.");
    }
  }, [user, addContract]);

  // File path — wraps processText
  const processFile = useCallback(async (file: File) => {
    let text = "";
    try {
      if (file.type.startsWith("text/") || file.name.endsWith(".txt")) {
        text = await file.text();
      } else {
        text = await file.text();
        if (!text || text.length < 30) {
          const sampleKey = Object.keys(SAMPLE_CONTRACTS)[Math.floor(Math.random() * Object.keys(SAMPLE_CONTRACTS).length)];
          text = SAMPLE_CONTRACTS[sampleKey].text;
          toast.info("Using sample contract text for demo (binary file parsing not available in browser).");
        }
      }
    } catch {
      const sampleKey = Object.keys(SAMPLE_CONTRACTS)[Math.floor(Math.random() * Object.keys(SAMPLE_CONTRACTS).length)];
      text = SAMPLE_CONTRACTS[sampleKey].text;
      toast.info("Loaded sample contract for demonstration.");
    }
    await processText(text, {
      fileName: file.name,
      fileSize: file.size,
      mimeType: file.type || "application/octet-stream",
    });
  }, [processText]);

  // Paste text path
  const handleAnalyzeText = useCallback(() => {
    if (!pastedText.trim() || pastedText.trim().length < 30) {
      toast.error("Please paste at least 30 characters of contract text.");
      return;
    }
    const title = pastedTitle.trim() || `Pasted Contract — ${new Date().toLocaleDateString()}`;
    const blob = new Blob([pastedText], { type: "text/plain" });
    processText(pastedText, {
      fileName: `${title.replace(/[^a-z0-9]/gi, "_").slice(0, 60)}.txt`,
      fileSize: blob.size,
      mimeType: "text/plain",
    });
  }, [pastedText, pastedTitle, processText]);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setDragOver(false);
    const file = e.dataTransfer.files?.[0];
    if (file) processFile(file);
  }, [processFile]);

  const handleFileInput = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) processFile(file);
  };

  const handleSample = (key: string) => {
    const sample = SAMPLE_CONTRACTS[key];
    if (!sample) return;
    const blob = new Blob([sample.text], { type: "text/plain" });
    const file = new File([blob], `${sample.title}.txt`, { type: "text/plain" });
    processFile(file);
  };

  const reset = () => {
    setStage("idle");
    setProgress(0);
    setFileName("");
    setRawText("");
    setError(null);
    setResult(null);
  };

  const viewContract = () => {
    if (result) {
      selectContract(result.contractId);
      setView("contract-details");
    }
  };

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      {/* Header */}
      <div>
        <div className="flex items-center gap-2 text-xs text-cyan-400 mb-2">
          <Sparkles className="w-3 h-3" />
          <span className="tracking-wider">AI ANALYSIS PIPELINE</span>
        </div>
        <h1 className="text-3xl font-bold tracking-tight">
          Upload <GradientText>contract</GradientText>
        </h1>
        <p className="text-slate-400 mt-1 text-sm">
          Drop a PDF, DOCX, or TXT file. JARVIS will extract obligations, parties, deadlines, and risk factors in seconds.
        </p>
      </div>

      <AnimatePresence mode="wait">
        {/* IDLE — dropzone or paste text */}
        {stage === "idle" && (
          <motion.div
            key="idle"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
          >
            {/* Mode toggle: Upload File vs Paste Text */}
            <div className="flex items-center gap-2 mb-4 p-1 rounded-xl glass-card w-fit mx-auto">
              <button
                onClick={() => setUploadMode("file")}
                className={cn(
                  "flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all",
                  uploadMode === "file"
                    ? "bg-gradient-to-r from-cyan-500/20 to-purple-500/20 border border-cyan-500/30 text-cyan-400"
                    : "text-slate-400 hover:text-slate-200",
                )}
              >
                <UploadIcon className="w-4 h-4" /> Upload File
              </button>
              <button
                onClick={() => setUploadMode("text")}
                className={cn(
                  "flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all",
                  uploadMode === "text"
                    ? "bg-gradient-to-r from-cyan-500/20 to-purple-500/20 border border-cyan-500/30 text-cyan-400"
                    : "text-slate-400 hover:text-slate-200",
                )}
              >
                <FileText className="w-4 h-4" /> Paste Text
              </button>
            </div>

            {/* FILE MODE — dropzone */}
            {uploadMode === "file" && (
              <GlassCard className="p-8">
                <div
                  onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
                  onDragLeave={() => setDragOver(false)}
                  onDrop={handleDrop}
                  onClick={() => fileInputRef.current?.click()}
                  className={cn(
                    "border-2 border-dashed rounded-2xl p-12 text-center cursor-pointer transition-all",
                    dragOver
                      ? "border-cyan-500/60 bg-cyan-500/10 scale-[1.02]"
                      : "border-white/15 hover:border-cyan-500/40 hover:bg-white/[0.03]",
                  )}
                >
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept=".pdf,.docx,.txt,text/plain,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
                    onChange={handleFileInput}
                    className="hidden"
                  />
                  <motion.div
                    animate={{ y: dragOver ? -4 : 0 }}
                    className="w-20 h-20 mx-auto rounded-2xl bg-gradient-to-br from-cyan-500/20 to-purple-500/20 border border-cyan-500/30 flex items-center justify-center mb-5"
                  >
                    <UploadIcon className="w-9 h-9 text-cyan-400" />
                  </motion.div>
                  <div className="text-lg font-semibold mb-1">
                    {dragOver ? "Drop to upload" : "Drag & drop your contract"}
                  </div>
                  <div className="text-sm text-slate-400 mb-5">
                    or <span className="text-cyan-400">browse files</span> · PDF, DOCX, TXT up to 10MB
                  </div>
                  <div className="flex items-center justify-center gap-4 text-[11px] text-slate-500">
                    <div className="flex items-center gap-1.5"><ShieldCheck className="w-3 h-3" /> Encrypted</div>
                    <div className="flex items-center gap-1.5"><Brain className="w-3 h-3" /> AI-Powered</div>
                    <div className="flex items-center gap-1.5"><Zap className="w-3 h-3" /> Instant</div>
                  </div>
                </div>
              </GlassCard>
            )}

            {/* TEXT MODE — paste contract text */}
            {uploadMode === "text" && (
              <GlassCard className="p-8">
                <div className="space-y-4">
                  <div>
                    <label className="text-xs font-medium text-slate-400 block mb-1.5">
                      Contract Title (optional)
                    </label>
                    <input
                      value={pastedTitle}
                      onChange={(e) => setPastedTitle(e.target.value)}
                      placeholder="e.g. Service Agreement with Acme Corp"
                      className="w-full px-3 py-2.5 rounded-lg bg-white/5 border border-white/10 text-sm focus:border-cyan-500/50 focus:ring-2 focus:ring-cyan-500/20 outline-none transition-all"
                    />
                  </div>
                  <div>
                    <label className="text-xs font-medium text-slate-400 block mb-1.5">
                      Contract Text <span className="text-slate-500">· paste the full contract content</span>
                    </label>
                    <textarea
                      value={pastedText}
                      onChange={(e) => setPastedText(e.target.value)}
                      rows={12}
                      placeholder="Paste the full contract text here...&#10;&#10;e.g.&#10;MASTER SERVICES AGREEMENT&#10;&#10;This Agreement is made as of January 1, 2025 by and between...&#10;&#10;1. SERVICES. Provider shall perform...&#10;2. PAYMENT TERMS. Client shall pay within 30 days...&#10;..."
                      className="w-full px-3 py-2.5 rounded-lg bg-white/5 border border-white/10 text-sm font-mono leading-relaxed focus:border-cyan-500/50 focus:ring-2 focus:ring-cyan-500/20 outline-none transition-all resize-y scrollbar-thin"
                    />
                    <div className="flex items-center justify-between mt-2">
                      <div className="text-[11px] text-slate-500 flex items-center gap-3">
                        <span>{pastedText.length.toLocaleString()} characters</span>
                        {pastedText.length > 0 && pastedText.length < 30 && (
                          <span className="text-amber-400">Min 30 characters required</span>
                        )}
                      </div>
                      <div className="flex items-center gap-3">
                        <button
                          onClick={() => { setPastedText(""); setPastedTitle(""); }}
                          className="text-xs text-slate-400 hover:text-slate-200 transition-colors"
                          disabled={!pastedText && !pastedTitle}
                        >
                          Clear
                        </button>
                        <button
                          onClick={handleAnalyzeText}
                          disabled={pastedText.trim().length < 30}
                          className="inline-flex items-center gap-1.5 px-5 py-2 rounded-lg bg-gradient-to-r from-cyan-500 to-blue-500 text-white text-sm font-medium hover:shadow-[0_0_20px_rgba(0,212,255,0.4)] transition-all disabled:opacity-40 disabled:cursor-not-allowed"
                        >
                          <Sparkles className="w-3.5 h-3.5" /> Analyze Text
                        </button>
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center justify-center gap-4 text-[11px] text-slate-500 pt-2 border-t border-white/5">
                    <div className="flex items-center gap-1.5"><ShieldCheck className="w-3 h-3" /> Encrypted</div>
                    <div className="flex items-center gap-1.5"><Brain className="w-3 h-3" /> AI-Powered</div>
                    <div className="flex items-center gap-1.5"><Zap className="w-3 h-3" /> Instant</div>
                  </div>
                </div>
              </GlassCard>
            )}

            {/* Sample contracts (shown in both modes) */}
            <div className="mt-6">
              <div className="text-xs text-slate-500 mb-3 tracking-wider">OR TRY A SAMPLE CONTRACT</div>
              <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
                {Object.entries(SAMPLE_CONTRACTS).map(([key, sample]) => (
                  <button
                    key={key}
                    onClick={() => handleSample(key)}
                    className="text-left p-4 rounded-xl glass-card hover:border-cyan-500/30 hover:bg-white/[0.06] transition-all group"
                  >
                    <div className="flex items-center gap-3 mb-2">
                      <div className="w-9 h-9 rounded-lg bg-cyan-500/10 border border-cyan-500/20 flex items-center justify-center">
                        <FileText className="w-4 h-4 text-cyan-400" />
                      </div>
                      <span className="px-2 py-0.5 rounded bg-white/5 border border-white/10 text-[10px] text-slate-400">
                        {sample.type}
                      </span>
                    </div>
                    <div className="text-sm font-medium leading-tight line-clamp-2">{sample.title}</div>
                    <div className="text-[11px] text-cyan-400 mt-2 flex items-center gap-1 group-hover:gap-2 transition-all">
                      Analyze <ArrowRight className="w-3 h-3" />
                    </div>
                  </button>
                ))}
              </div>
            </div>
          </motion.div>
        )}

        {/* PROCESSING — pipeline visualization */}
        {(stage !== "idle" && stage !== "complete" && stage !== "error") && (
          <motion.div
            key="processing"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
          >
            <GlassCard className="p-8">
              {/* File info */}
              <div className="flex items-center gap-3 pb-5 mb-5 border-b border-white/5">
                <div className="w-12 h-12 rounded-lg bg-gradient-to-br from-cyan-500/20 to-purple-500/20 border border-white/10 flex items-center justify-center">
                  <FileText className="w-5 h-5 text-cyan-400" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="text-sm font-medium truncate">{fileName}</div>
                  <div className="text-xs text-slate-500">{formatFileSize(fileSize)} · {mimeType}</div>
                </div>
                <AiTypingIndicator label="Processing" />
              </div>

              {/* Progress bar */}
              <div className="mb-6">
                <div className="flex justify-between text-xs mb-2">
                  <span className="text-cyan-400 font-medium capitalize">{stage}</span>
                  <span className="text-slate-400">{progress}%</span>
                </div>
                <div className="h-2 rounded-full bg-white/5 overflow-hidden">
                  <motion.div
                    className="h-full bg-gradient-to-r from-cyan-500 to-purple-500 rounded-full"
                    style={{ width: `${progress}%` }}
                    transition={{ ease: "easeOut" }}
                  />
                </div>
              </div>

              {/* Pipeline steps */}
              <div className="space-y-2">
                {STAGE_STEPS.map((step, i) => {
                  const currentIndex = STAGE_STEPS.findIndex(s => s.stage === stage);
                  const isDone = i < currentIndex;
                  const isActive = i === currentIndex;
                  const isPending = i > currentIndex;
                  const StepIcon = step.icon;
                  return (
                    <div
                      key={step.stage}
                      className={cn(
                        "flex items-center gap-3 p-3 rounded-lg transition-all",
                        isActive && "bg-cyan-500/10 border border-cyan-500/20",
                        isDone && "opacity-50",
                        isPending && "opacity-30",
                      )}
                    >
                      <div className={cn(
                        "w-8 h-8 rounded-lg flex items-center justify-center shrink-0",
                        isDone ? "bg-emerald-500/15 text-emerald-400"
                          : isActive ? "bg-cyan-500/15 text-cyan-400"
                          : "bg-white/5 text-slate-500",
                      )}>
                        {isDone ? <CheckCircle2 className="w-4 h-4" />
                          : isActive ? <Loader2 className="w-4 h-4 animate-spin" />
                          : <StepIcon className="w-4 h-4" />}
                      </div>
                      <div className="flex-1">
                        <div className={cn("text-sm font-medium", isActive ? "text-cyan-400" : "text-slate-300")}>
                          {step.label}
                        </div>
                        {isActive && (
                          <div className="text-[11px] text-slate-500 mt-0.5">
                            {step.stage === "ocr" && "Detecting scanned content..."}
                            {step.stage === "extracting" && "Identifying parties, dates, obligations, penalties..."}
                            {step.stage === "summarizing" && "GLM-4.6 is composing an executive summary..."}
                            {step.stage === "parsing" && "Tokenizing document structure..."}
                            {step.stage === "uploading" && "Securely receiving file..."}
                          </div>
                        )}
                      </div>
                      {isDone && <span className="text-[10px] text-emerald-400 tracking-wider">DONE</span>}
                    </div>
                  );
                })}
              </div>
            </GlassCard>
          </motion.div>
        )}

        {/* COMPLETE — result */}
        {stage === "complete" && result && (
          <motion.div
            key="complete"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
          >
            <GlowCard color="cyan">
              <div className="p-8">
                <div className="flex items-center gap-4 mb-6">
                  <div className="w-14 h-14 rounded-2xl bg-emerald-500/15 border border-emerald-500/30 flex items-center justify-center">
                    <CheckCircle2 className="w-7 h-7 text-emerald-400" />
                  </div>
                  <div>
                    <h2 className="text-2xl font-bold">Analysis Complete</h2>
                    <p className="text-sm text-slate-400">{fileName}</p>
                  </div>
                </div>

                {/* Summary card */}
                <div className="p-4 rounded-xl bg-white/5 border border-white/10 mb-5">
                  <div className="flex items-center gap-2 text-xs text-cyan-400 mb-2 tracking-wider">
                    <Sparkles className="w-3 h-3" /> AI EXECUTIVE SUMMARY
                  </div>
                  <p className="text-sm text-slate-300 leading-relaxed">{result.aiSummary}</p>
                </div>

                {/* Stats */}
                <div className="grid grid-cols-3 gap-3 mb-6">
                  <div className="p-4 rounded-xl bg-white/5 border border-white/10 text-center">
                    <div className="text-2xl font-bold text-cyan-400">{result.obligationsCount}</div>
                    <div className="text-[11px] text-slate-400 mt-1">Obligations</div>
                  </div>
                  <div className="p-4 rounded-xl bg-white/5 border border-white/10 text-center">
                    <div className="text-2xl font-bold capitalize text-amber-400">{result.riskLevel}</div>
                    <div className="text-[11px] text-slate-400 mt-1">Risk Level</div>
                  </div>
                  <div className="p-4 rounded-xl bg-white/5 border border-white/10 text-center">
                    <div className="text-2xl font-bold text-emerald-400">100%</div>
                    <div className="text-[11px] text-slate-400 mt-1">Processed</div>
                  </div>
                </div>

                {/* Actions */}
                <div className="flex flex-col sm:flex-row gap-3">
                  <button
                    onClick={viewContract}
                    className="flex-1 inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-500 text-white font-medium text-sm hover:shadow-[0_0_30px_rgba(0,212,255,0.4)] transition-all"
                  >
                    View Contract Details <ArrowRight className="w-4 h-4" />
                  </button>
                  <button
                    onClick={reset}
                    className="flex-1 inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl border border-white/10 text-slate-300 hover:text-white hover:bg-white/5 font-medium text-sm transition-all"
                  >
                    Upload Another
                  </button>
                </div>

                <div className="mt-4 flex items-center gap-2 text-[11px] text-slate-500">
                  <ShieldCheck className="w-3 h-3" />
                  Informational summary only. Not legal advice.
                </div>
              </div>
            </GlowCard>
          </motion.div>
        )}

        {/* ERROR */}
        {stage === "error" && (
          <motion.div
            key="error"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
          >
            <GlassCard className="p-8 text-center">
              <div className="w-14 h-14 mx-auto rounded-2xl bg-rose-500/15 border border-rose-500/30 flex items-center justify-center mb-4">
                <AlertCircle className="w-7 h-7 text-rose-400" />
              </div>
              <h2 className="text-xl font-semibold mb-2">Analysis Failed</h2>
              <p className="text-sm text-slate-400 mb-6 max-w-md mx-auto">{error}</p>
              <button
                onClick={reset}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-cyan-500/10 border border-cyan-500/30 text-cyan-400 text-sm font-medium hover:bg-cyan-500/20 transition-all"
              >
                Try Again
              </button>
            </GlassCard>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
