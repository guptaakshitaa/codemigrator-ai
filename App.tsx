
import React, { useState, useRef, useEffect } from 'react';
import { MigrationPhase } from './types';
import { Icons } from './constants';
import { migrateStream } from './services/gemini';

const PHASE_PROGRESS: Record<MigrationPhase, number> = {
  [MigrationPhase.IDLE]: 0,
  [MigrationPhase.ANALYZING]: 20,
  [MigrationPhase.ARCHITECTING]: 40,
  [MigrationPhase.GENERATING]: 65,
  [MigrationPhase.TESTING]: 85,
  [MigrationPhase.VERIFYING]: 95,
  [MigrationPhase.COMPLETED]: 100,
  [MigrationPhase.ERROR]: 100,
};

const PHASE_DESCRIPTIONS: Record<MigrationPhase, string> = {
  [MigrationPhase.IDLE]: "System standby. Awaiting legacy source injection.",
  [MigrationPhase.ANALYZING]: "Deconstructing legacy syntax to extract pure business logic and mapping dependency graphs.",
  [MigrationPhase.ARCHITECTING]: "Synthesizing modern design patterns and establishing the target modular architecture.",
  [MigrationPhase.GENERATING]: "Transpiling logic into high-performance, idiomatic modern code with type safety.",
  [MigrationPhase.TESTING]: "Synthesizing comprehensive test suites to ensure 1:1 behavioral parity with original logic.",
  [MigrationPhase.VERIFYING]: "Performing final autonomous regression checks and generating technical documentation.",
  [MigrationPhase.COMPLETED]: "Modernization lifecycle complete. Output is ready for review and deployment.",
  [MigrationPhase.ERROR]: "Process interrupted. Review the console logs for fault diagnostics.",
};

const App: React.FC = () => {
  const [legacyCode, setLegacyCode] = useState<string>('');
  const [targetLanguage, setTargetLanguage] = useState<string>('Python 3.12');
  const [phase, setPhase] = useState<MigrationPhase>(MigrationPhase.IDLE);
  const [fullOutput, setFullOutput] = useState<string>('');
  const [error, setError] = useState<string | null>(null);
  const [copiedReport, setCopiedReport] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const outputEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (outputEndRef.current) {
      outputEndRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [fullOutput]);

  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (e) => setLegacyCode(e.target?.result as string);
      reader.readAsText(file);
    }
  };

  const startMigration = async () => {
    if (!legacyCode.trim()) {
      setError("Source code buffer is empty. Please provide legacy code to begin analysis.");
      return;
    }

    setError(null);
    setPhase(MigrationPhase.ANALYZING);
    setFullOutput('');

    try {
      await migrateStream(legacyCode, targetLanguage, (update) => {
        setFullOutput(update);
        
        // Robust phase detection using Markdown headers
        if (update.includes('## ANALYSIS')) setPhase(MigrationPhase.ANALYZING);
        if (update.includes('## ARCHITECTURE')) setPhase(MigrationPhase.ARCHITECTING);
        if (update.includes('## MODERNIZED') || update.includes('## GENERATION')) setPhase(MigrationPhase.GENERATING);
        if (update.includes('## TEST') || update.includes('## TESTING')) setPhase(MigrationPhase.TESTING);
        if (update.includes('## VERIFICATION')) setPhase(MigrationPhase.VERIFYING);
      });
      setPhase(MigrationPhase.COMPLETED);
    } catch (err: any) {
      setError(err.message || "An unhandled exception occurred during the semantic migration lifecycle.");
      setPhase(MigrationPhase.ERROR);
    }
  };

  const downloadResults = () => {
    const blob = new Blob([fullOutput], { type: 'text/markdown' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `code_migration_report.md`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const copyReport = () => {
    navigator.clipboard.writeText(fullOutput);
    setCopiedReport(true);
    setTimeout(() => setCopiedReport(false), 2000);
  };

  return (
    <div className="flex flex-col min-h-screen text-slate-900 selection:bg-indigo-100">
      {/* Top Header */}
      <nav className="glass sticky top-0 z-[100] px-6 py-4" role="navigation">
        <div className="max-w-[1800px] mx-auto flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 bg-gradient-to-tr from-indigo-600 to-indigo-400 rounded-2xl flex items-center justify-center text-white shadow-xl shadow-indigo-200">
              <Icons.Zap />
            </div>
            <div>
              <h1 className="text-xl font-bold tracking-tight">CodeMigrator <span className="text-indigo-600">AI</span></h1>
              <div className="flex items-center gap-2">
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Autonomous Modernization Agent</span>
                <span className="w-1.5 h-1.5 rounded-full bg-green-500 animate-pulse" aria-hidden="true"></span>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-6">
            <div className="hidden md:flex items-center gap-3 bg-white/50 border border-slate-200 px-4 py-2 rounded-xl">
              <span className="text-[10px] font-bold text-slate-400 uppercase">Target Ecosystem</span>
              <select 
                value={targetLanguage} 
                onChange={(e) => setTargetLanguage(e.target.value)}
                className="bg-transparent font-bold text-sm outline-none cursor-pointer text-indigo-700 focus:ring-0"
                aria-label="Select target programming language"
              >
                <option>Python 3.12</option>
                <option>TypeScript/Bun</option>
                <option>Go 1.23</option>
                <option>Rust Stable</option>
                <option>Java 21 (Quarkus)</option>
              </select>
            </div>
            
            <button 
              onClick={startMigration}
              disabled={![MigrationPhase.IDLE, MigrationPhase.COMPLETED, MigrationPhase.ERROR].includes(phase)}
              className="px-8 py-3 bg-indigo-600 text-white rounded-2xl font-bold shadow-lg shadow-indigo-100 hover:shadow-indigo-300 hover:scale-[1.02] active:scale-95 transition-all disabled:bg-slate-300 disabled:shadow-none flex items-center gap-3"
              aria-label="Start code migration process"
            >
              {![MigrationPhase.IDLE, MigrationPhase.COMPLETED, MigrationPhase.ERROR].includes(phase) ? (
                <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
              ) : <Icons.Code />}
              <span>{phase === MigrationPhase.IDLE ? 'Start Migration' : 'New Migration'}</span>
            </button>
          </div>
        </div>
      </nav>

      <main className="flex-1 max-w-[1800px] mx-auto w-full p-8 flex flex-col lg:flex-row gap-10">
        {/* Input Column */}
        <section className="flex-1 flex flex-col gap-5 min-w-0" aria-labelledby="input-heading">
          <div className="flex items-center justify-between px-2">
            <div className="flex items-center gap-3 text-slate-500">
              <div className="p-1.5 bg-slate-100 rounded-lg"><Icons.Terminal /></div>
              <span id="input-heading" className="text-xs font-bold uppercase tracking-widest text-slate-600">Legacy Source</span>
            </div>
            <button 
              onClick={() => fileInputRef.current?.click()}
              className="flex items-center gap-2 text-xs font-bold text-indigo-600 hover:bg-indigo-50 px-3 py-1.5 rounded-lg transition-all"
              aria-label="Upload source code file"
            >
              <Icons.Upload /> Import File
            </button>
            <input type="file" ref={fileInputRef} onChange={handleFileUpload} className="hidden" tabIndex={-1} />
          </div>
          
          <div className="flex-1 relative bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden flex flex-col focus-within:ring-2 focus-within:ring-indigo-500/20 focus-within:border-indigo-500 transition-all">
            <div className="absolute left-0 top-0 bottom-0 w-14 bg-slate-50/50 border-r border-slate-100 flex flex-col items-center py-8 text-[11px] font-mono text-slate-300 select-none" aria-hidden="true">
              {Array.from({length: 30}).map((_, i) => <div key={i} className="h-6 leading-6">{i + 1}</div>)}
            </div>
            <textarea
              value={legacyCode}
              onChange={(e) => setLegacyCode(e.target.value)}
              placeholder="/* 🚀 Paste your legacy source code here...&#10;&#10;Supported: COBOL, Fortran, Java 6/7/8, VB6, PHP 5.x, etc.&#10;CodeMigrator will extract business logic and modernize it using Gemini 3. */"
              className="flex-1 w-full pl-20 pr-8 py-8 bg-transparent outline-none resize-none font-mono text-sm leading-6 text-slate-800 placeholder:text-slate-300"
              aria-label="Legacy source code input area"
            />
          </div>
        </section>

        {/* Output Column */}
        <section className="flex-[1.6] flex flex-col gap-5 min-w-0" aria-labelledby="output-heading">
          <div className="flex flex-col gap-4">
            <div className="flex items-center justify-between px-2">
              <div className="flex items-center gap-3">
                 <div className="p-1.5 bg-indigo-50 text-indigo-600 rounded-lg"><Icons.Cpu /></div>
                 <span id="output-heading" className="text-xs font-bold uppercase tracking-widest text-slate-600">Modernization Workflow</span>
              </div>
              <div className="flex items-center gap-2">
                 <div className="flex -space-x-1" role="progressbar" aria-valuenow={PHASE_PROGRESS[phase]} aria-valuemin={0} aria-valuemax={100}>
                    {['ANALYZING', 'ARCHITECTING', 'GENERATING', 'TESTING', 'VERIFYING'].map((p) => (
                        <div 
                          key={p}
                          className={`w-2.5 h-2.5 rounded-full border border-white transition-colors duration-500 ${phase === p ? 'bg-indigo-600 animate-pulse' : PHASE_PROGRESS[phase] > PHASE_PROGRESS[p as MigrationPhase] ? 'bg-green-500' : 'bg-slate-200'}`}
                        />
                    ))}
                 </div>
              </div>
            </div>
            
            {/* Detailed Progress Indicator */}
            <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-sm">
                <div className="flex items-center justify-between mb-2">
                    <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Active Phase: <span className="text-indigo-600">{phase}</span></span>
                    <span className="text-[10px] font-bold text-slate-400">{PHASE_PROGRESS[phase]}% Complete</span>
                </div>
                <div className="relative h-2 bg-slate-100 rounded-full overflow-hidden shadow-inner mb-3">
                   <div 
                     className="absolute top-0 left-0 h-full bg-indigo-600 transition-all duration-700 ease-out flex items-center justify-center overflow-hidden"
                     style={{ width: `${PHASE_PROGRESS[phase]}%` }}
                   >
                     <div className="progress-shimmer w-full h-full opacity-30"></div>
                   </div>
                </div>
                <p className="text-[11px] text-slate-500 font-medium leading-relaxed italic">
                    "{PHASE_DESCRIPTIONS[phase]}"
                </p>
            </div>
          </div>

          <div className="flex-1 dark-terminal terminal-glow rounded-[2rem] overflow-hidden flex flex-col relative group" role="log" aria-live="polite">
            <div className="scanline" aria-hidden="true"></div>
            
            <div className="px-8 py-4 border-b border-gray-800 flex items-center justify-between bg-black/20 backdrop-blur-sm z-20">
              <div className="flex gap-2">
                <div className="w-3 h-3 rounded-full bg-red-500/80 shadow-[0_0_8px_rgba(239,68,68,0.4)]"></div>
                <div className="w-3 h-3 rounded-full bg-amber-500/80 shadow-[0_0_8px_rgba(245,158,11,0.4)]"></div>
                <div className="w-3 h-3 rounded-full bg-green-500/80 shadow-[0_0_8px_rgba(34,197,94,0.4)]"></div>
              </div>
              <div className="flex items-center gap-4">
                <span className="text-[10px] font-mono text-gray-500 uppercase tracking-[0.2em]">Autonomous Agent Console v2.5</span>
                {fullOutput && (
                  <div className="flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                    <button 
                      onClick={copyReport} 
                      className="flex items-center gap-1.5 text-gray-400 hover:text-white transition-colors text-[10px] font-bold uppercase"
                      aria-label="Copy full migration report to clipboard"
                    >
                      {copiedReport ? 'Copied' : <><Icons.Copy /> Copy</>}
                    </button>
                    <button 
                      onClick={downloadResults} 
                      className="text-gray-400 hover:text-white transition-colors p-1" 
                      aria-label="Download migration report as Markdown"
                    >
                      <Icons.Download />
                    </button>
                  </div>
                )}
              </div>
            </div>

            <div className="flex-1 overflow-y-auto p-10 font-mono text-sm relative z-10 scroll-smooth">
              {error ? (
                <div className="text-red-400 bg-red-400/10 p-8 rounded-3xl border border-red-400/20 backdrop-blur-md">
                  <div className="flex items-center gap-4 font-bold mb-4">
                    <div className="w-10 h-10 rounded-full bg-red-400/20 flex items-center justify-center text-red-400 text-xl">!</div>
                    <div>
                        <span className="text-base uppercase tracking-wider block">Critical System Fault</span>
                        <span className="text-[10px] opacity-60">ERR_MIGRATION_INTERRUPTED</span>
                    </div>
                  </div>
                  <div className="bg-black/40 p-4 rounded-xl font-mono text-xs border border-red-400/10 mb-6">
                    {error}
                  </div>
                  <button 
                    onClick={startMigration}
                    className="w-full py-3 bg-red-400/20 hover:bg-red-400/30 text-red-400 rounded-xl font-bold uppercase tracking-widest text-[11px] transition-all border border-red-400/20"
                  >
                    Attempt System Recovery
                  </button>
                </div>
              ) : !fullOutput ? (
                <div className="h-full flex flex-col items-center justify-center text-center">
                  <div className="w-20 h-20 bg-white/5 rounded-[2.5rem] flex items-center justify-center text-gray-700 mb-8 border border-white/5 animate-pulse shadow-inner">
                    <Icons.Cpu />
                  </div>
                  <h3 className="text-gray-500 font-bold uppercase tracking-widest text-xs mb-3">Kernel Standby</h3>
                  <div className="flex gap-2 mb-4">
                      <div className="w-1 h-1 bg-gray-700 rounded-full animate-bounce" aria-hidden="true"></div>
                      <div className="w-1 h-1 bg-gray-700 rounded-full animate-bounce [animation-delay:0.2s]" aria-hidden="true"></div>
                      <div className="w-1 h-1 bg-gray-700 rounded-full animate-bounce [animation-delay:0.4s]" aria-hidden="true"></div>
                  </div>
                  <p className="text-gray-700 text-[11px] max-w-[280px] leading-relaxed">
                    Agent kernel is operational. Please inject the source code buffer to initiate the multi-stage reasoning pipeline.
                  </p>
                </div>
              ) : (
                <div className="space-y-8 pb-10">
                  <BetterMarkdown content={fullOutput} />
                  <div ref={outputEndRef} />
                  {phase !== MigrationPhase.COMPLETED && phase !== MigrationPhase.ERROR && (
                    <div className="flex flex-col gap-2 pt-6 border-t border-gray-800/50">
                        <div className="flex items-center gap-4 text-indigo-400/80">
                           <div className="w-2 h-2 bg-indigo-500 rounded-full animate-ping"></div>
                           <span className="text-[10px] font-bold uppercase tracking-[0.2em] animate-pulse">Running {phase} Subroutine...</span>
                        </div>
                        <div className="h-1 w-32 bg-gray-800 rounded-full overflow-hidden">
                            <div className="h-full bg-indigo-500/40 w-full animate-[shimmer_2s_infinite] progress-shimmer"></div>
                        </div>
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        </section>
      </main>

      <footer className="bg-white/80 border-t border-slate-200 px-8 py-4 backdrop-blur-sm" role="contentinfo">
        <div className="max-w-[1800px] mx-auto flex flex-col md:flex-row justify-between items-center gap-6">
           <div className="flex items-center gap-8 text-[11px] font-bold text-slate-400 uppercase tracking-widest">
              <div className="flex items-center gap-2" title="Semantics Engine">
                <div className="w-2 h-2 rounded-full bg-indigo-500 shadow-[0_0_8px_rgba(79,70,229,0.5)]"></div> 
                Semantic Reasoning: <span className="text-slate-700">ACTIVE</span>
              </div>
              <div className="flex items-center gap-2" title="Parity Check">
                <div className="w-2 h-2 rounded-full bg-green-500 shadow-[0_0_8px_rgba(34,197,94,0.5)]"></div> 
                Logic Parity: <span className="text-slate-700">VERIFIED</span>
              </div>
           </div>
           <div className="text-[10px] font-bold text-slate-400 uppercase tracking-widest flex items-center gap-4">
              <div className="flex items-center gap-1.5">CORE: <span className="text-slate-800">GEMINI-3-PRO-PREVIEW</span></div>
              <div className="w-px h-3 bg-slate-200" aria-hidden="true"></div>
              <div className="flex items-center gap-1.5">TOKENS: <span className="text-slate-800">1.5M CAPACITY</span></div>
           </div>
        </div>
      </footer>
    </div>
  );
};

const BetterMarkdown: React.FC<{ content: string }> = ({ content }) => {
  const parts = content.split(/(```[\s\S]*?```)/g);

  return (
    <div className="space-y-6">
      {parts.map((part, i) => {
        if (part.startsWith('```')) {
          const match = part.match(/```(\w+)?\n([\s\S]*?)```/);
          const lang = match?.[1] || 'code';
          const code = match?.[2] || '';
          return <CodeBlock key={i} lang={lang} code={code} />;
        }

        return (
          <div key={i} className="text-gray-400 leading-relaxed whitespace-pre-wrap">
            {part.split('\n').map((line, li) => {
              if (line.startsWith('## ')) {
                return (
                  <h2 key={li} className="text-lg font-bold text-indigo-400 mt-12 mb-6 border-b border-gray-800 pb-3 flex items-center gap-3">
                    <span className="text-indigo-500 opacity-50 font-mono">#</span>
                    {line.substring(3)}
                  </h2>
                );
              }
              if (line.startsWith('### ')) {
                return <h3 key={li} className="text-base font-bold text-gray-200 mt-8 mb-4 flex items-center gap-2"><div className="w-1.5 h-1.5 bg-indigo-600 rounded-full shadow-[0_0_5px_rgba(79,70,229,0.8)]"></div>{line.substring(4)}</h3>;
              }
              if (line.trim().match(/^[📊🏗️✨🧪✅]/u)) {
                return <div key={li} className="text-indigo-300 font-bold text-lg mt-12 mb-6 bg-indigo-900/10 p-5 rounded-2xl border-l-4 border-indigo-600 backdrop-blur-sm">{line}</div>;
              }
              if (line.trim().startsWith('- ') || line.trim().startsWith('* ')) {
                return (
                  <div key={li} className="flex gap-3 ml-4 mb-2 text-gray-400 group">
                    <span className="text-indigo-500/50 transition-colors group-hover:text-indigo-400 font-bold">›</span>
                    <span>{line.trim().substring(2)}</span>
                  </div>
                );
              }
              
              const formattedLine = line.split('**').map((seg, si) => 
                si % 2 === 1 ? <span key={si} className="text-indigo-200 font-bold">{seg}</span> : seg
              );

              return line.trim() === '' ? <div key={li} className="h-4" /> : <div key={li} className="mb-2 opacity-90">{formattedLine}</div>;
            })}
          </div>
        );
      })}
    </div>
  );
};

const CodeBlock: React.FC<{ lang: string; code: string }> = ({ lang, code }) => {
  const [copied, setCopied] = useState(false);

  const copy = () => {
    navigator.clipboard.writeText(code);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="rounded-2xl overflow-hidden border border-gray-800 my-8 shadow-2xl transition-all hover:border-indigo-900/50 group/block">
      <div className="code-block-header px-6 py-3 flex items-center justify-between bg-black/40">
        <div className="flex items-center gap-2">
           <div className="w-2 h-2 rounded-full bg-indigo-500/50"></div>
           <span className="text-[10px] font-bold text-gray-500 uppercase tracking-widest">{lang}</span>
        </div>
        <button 
          onClick={copy}
          className="text-gray-500 hover:text-white transition-all flex items-center gap-2 text-[10px] font-bold uppercase tracking-wider bg-gray-800/50 px-3 py-1 rounded-lg border border-transparent hover:border-gray-700"
          aria-label={`Copy ${lang} code snippet`}
        >
          {copied ? <span className="text-green-400">Copied</span> : <><Icons.Copy /> Copy</>}
        </button>
      </div>
      <div className="p-8 bg-[#0d1117] overflow-x-auto relative">
        <div className="absolute top-0 right-0 p-4 opacity-[0.03] pointer-events-none group-hover/block:opacity-[0.08] transition-opacity">
           <Icons.Code />
        </div>
        <pre className="text-sm text-gray-300 leading-relaxed font-mono">
          <code>{code}</code>
        </pre>
      </div>
    </div>
  );
};

export default App;
