
import React, { useState } from 'react';
import { processDocument } from './services/geminiService';
import { DocumentResult, FileState, ProcessingStatus } from './types';
import { TableDisplay } from './components/TableDisplay';

const App: React.FC = () => {
  const [fileState, setFileState] = useState<FileState | null>(null);
  const [status, setStatus] = useState<ProcessingStatus>(ProcessingStatus.IDLE);
  const [result, setResult] = useState<DocumentResult | null>(null);
  const [error, setError] = useState<string | null>(null);

  const onFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setError(null);
    setResult(null);
    setStatus(ProcessingStatus.IDLE);
    
    const reader = new FileReader();
    reader.onload = () => {
      const base64 = (reader.result as string).split(',')[1];
      setFileState({
        file,
        previewUrl: URL.createObjectURL(file),
        base64,
        mimeType: file.type
      });
    };
    reader.readAsDataURL(file);
  };

  const handleProcess = async () => {
    if (!fileState) return;
    setStatus(ProcessingStatus.EXTRACTING);
    setError(null);
    try {
      const data = await processDocument(fileState.base64, fileState.mimeType);
      setResult(data);
      setStatus(ProcessingStatus.COMPLETED);
    } catch (err: any) {
      setError(err.message || "Neural extraction failed. Please check source fidelity.");
      setStatus(ProcessingStatus.ERROR);
    }
  };

  const reset = () => {
    setFileState(null);
    setResult(null);
    setStatus(ProcessingStatus.IDLE);
    setError(null);
  };

  const isScanning = status === ProcessingStatus.EXTRACTING;

  return (
    <div className="min-h-screen flex flex-col selection:bg-indigo-500 selection:text-white">
      {/* Ultra-Clean Header */}
      <header className="glass-nav sticky top-0 z-[100] h-16 flex items-center">
        <div className="max-w-4xl w-full mx-auto px-6 flex justify-between items-center">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 bg-gradient-to-tr from-indigo-600 to-fuchsia-600 rounded-lg flex items-center justify-center">
              <i className="fa-solid fa-bolt text-white text-xs"></i>
            </div>
            <h1 className="text-lg font-black tracking-tight text-white">
              DocuStruct <span className="gradient-text">AI</span>
            </h1>
          </div>
          <button onClick={reset} className="text-[10px] font-bold text-slate-500 hover:text-white uppercase tracking-widest transition-colors">
            Clear Workspace
          </button>
        </div>
      </header>

      <main className="flex-grow max-w-5xl mx-auto px-6 py-12 w-full">
        {/* Simplified Intro/Guide Section */}
        {!result && !isScanning && (
          <div className="mb-12 animate-in fade-in slide-in-from-top-4 duration-700">
            <div className="text-center mb-10">
              <h2 className="text-4xl font-black text-white mb-3 tracking-tight">Document Reconstruction</h2>
              <p className="text-slate-500 text-sm font-bold uppercase tracking-[0.2em]">Neural Table Extraction Engine</p>
            </div>
            
            <div className="nebula-card p-8 rounded-[2rem] border-white/5 bg-white/[0.02] max-w-4xl mx-auto">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-8 md:gap-4 divide-y md:divide-y-0 md:divide-x divide-white/5">
                <div className="flex flex-col items-center text-center px-4 pt-4 md:pt-0">
                  <div className="w-12 h-12 shrink-0 rounded-2xl bg-indigo-600/10 border border-indigo-500/20 flex items-center justify-center text-indigo-400 mb-4 shadow-lg shadow-indigo-900/20">
                    <i className="fa-solid fa-cloud-arrow-up"></i>
                  </div>
                  <h4 className="text-white font-black text-xs mb-2 uppercase tracking-widest">01. Upload Source</h4>
                  <p className="text-slate-400 text-[11px] font-medium leading-relaxed max-w-[200px]">Provide a PDF or image with financial tables.</p>
                </div>

                <div className="flex flex-col items-center text-center px-4 pt-8 md:pt-0">
                  <div className="w-12 h-12 shrink-0 rounded-2xl bg-purple-600/10 border border-purple-500/20 flex items-center justify-center text-purple-400 mb-4 shadow-lg shadow-purple-900/20">
                    <i className="fa-solid fa-brain"></i>
                  </div>
                  <h4 className="text-white font-black text-xs mb-2 uppercase tracking-widest">02. Neural Scan</h4>
                  <p className="text-slate-400 text-[11px] font-medium leading-relaxed max-w-[200px]">AI aligns columns and reconstructs structural data.</p>
                </div>

                <div className="flex flex-col items-center text-center px-4 pt-8 md:pt-0">
                  <div className="w-12 h-12 shrink-0 rounded-2xl bg-fuchsia-600/10 border border-fuchsia-500/20 flex items-center justify-center text-fuchsia-400 mb-4 shadow-lg shadow-fuchsia-900/20">
                    <i className="fa-solid fa-file-export"></i>
                  </div>
                  <h4 className="text-white font-black text-xs mb-2 uppercase tracking-widest">03. Universal Export</h4>
                  <p className="text-slate-400 text-[11px] font-medium leading-relaxed max-w-[200px]">Download for Excel or copy for Google Sheets.</p>
                </div>
              </div>
            </div>
          </div>
        )}

        <div className="space-y-10">
          {/* Main Action Area */}
          <section className={`transition-all duration-700 mx-auto ${result ? 'max-w-md' : 'max-w-2xl'}`}>
            {!fileState ? (
              <div className="relative group nebula-card p-2 rounded-[2.5rem] shimmer">
                <input type="file" accept=".pdf,image/*" onChange={onFileChange} className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10" />
                <div className="border-2 border-dashed border-white/5 group-hover:border-indigo-500/50 group-hover:bg-indigo-500/5 rounded-[2.3rem] p-16 flex flex-col items-center justify-center transition-all text-center">
                  <div className="w-20 h-20 bg-white/5 rounded-3xl flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
                    <i className="fa-solid fa-file-invoice text-slate-500 text-4xl group-hover:text-indigo-400"></i>
                  </div>
                  <p className="text-white font-black text-lg tracking-tight">Drop Document to Start</p>
                  <p className="text-slate-600 text-[10px] mt-2 font-black uppercase tracking-[0.3em]">Neural Scanning Enabled</p>
                </div>
              </div>
            ) : (
              <div className="nebula-card p-6 rounded-3xl space-y-6 animate-in zoom-in-95 duration-300">
                <div className="flex items-center justify-between p-4 bg-white/5 rounded-2xl border border-white/10">
                  <div className="flex items-center gap-4 min-w-0">
                    <div className="w-10 h-10 bg-indigo-500/20 rounded-xl flex items-center justify-center text-indigo-400">
                      <i className={`fa-solid ${fileState.mimeType.includes('pdf') ? 'fa-file-pdf' : 'fa-image'}`}></i>
                    </div>
                    <div className="min-w-0">
                      <p className="text-xs font-bold text-white truncate">{fileState.file.name}</p>
                      <p className="text-[10px] text-slate-500 font-bold uppercase tracking-widest">{(fileState.file.size / 1024).toFixed(0)} KB</p>
                    </div>
                  </div>
                  <button onClick={reset} className="p-2 text-slate-500 hover:text-red-400 transition-colors">
                    <i className="fa-solid fa-trash-can"></i>
                  </button>
                </div>

                {!result && !isScanning && (
                   <button
                    onClick={handleProcess}
                    className="gradient-btn w-full py-5 text-white rounded-2xl font-black text-sm shadow-xl flex items-center justify-center gap-3 transition-all hover:scale-[1.02]"
                  >
                    <i className="fa-solid fa-bolt-lightning"></i>
                    START NEURAL SCAN
                  </button>
                )}
                
                {isScanning && (
                  <div className="relative h-40 rounded-2xl overflow-hidden bg-slate-950 border border-white/5">
                    <div className="scanning-line"></div>
                    <div className="absolute inset-0 flex flex-col items-center justify-center gap-3">
                      <i className="fa-solid fa-atom fa-spin text-indigo-400 text-2xl"></i>
                      <span className="text-[10px] font-black text-white uppercase tracking-[0.3em] animate-pulse">Extracting Structural Layers...</span>
                    </div>
                  </div>
                )}
              </div>
            )}
          </section>

          {/* Results Display */}
          <section className="animate-in fade-in slide-in-from-bottom-8 duration-1000">
            {error ? (
              <div className="nebula-card rounded-3xl p-10 text-center border-red-500/20 max-w-xl mx-auto">
                <h3 className="text-white font-black mb-2">Neural Extraction Failed</h3>
                <p className="text-red-400 text-xs font-bold uppercase tracking-widest mb-6 leading-relaxed">{error}</p>
                <button onClick={handleProcess} className="px-8 py-3 bg-red-500/10 text-red-400 font-black rounded-xl border border-red-500/20 transition-all hover:bg-red-500/20">
                  RETRY ANALYSIS
                </button>
              </div>
            ) : result ? (
              <div className="space-y-10 pb-20">
                <div className="text-center">
                  <p className="text-[10px] font-black text-indigo-500 uppercase tracking-[0.5em] mb-3">Analysis Result</p>
                  <h2 className="text-3xl font-black text-white tracking-tighter">{result.document_title}</h2>
                </div>
                {result.tables.map((table, idx) => (
                  <TableDisplay key={table.table_id || idx} table={table} />
                ))}
              </div>
            ) : null}
          </section>
        </div>
      </main>

      <footer className="py-10 border-t border-white/5 mt-auto bg-black/20 backdrop-blur-md">
        <div className="max-w-4xl mx-auto px-6 text-center">
           <p className="text-[9px] font-black text-slate-600 uppercase tracking-[0.4em]">
             DocuStruct AI • Enterprise Reconstruction Logic • 2025
           </p>
        </div>
      </footer>
    </div>
  );
};

export default App;
