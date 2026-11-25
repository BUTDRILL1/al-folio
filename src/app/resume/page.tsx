'use client';

import React, { useState, useEffect, useRef, useCallback, useSyncExternalStore } from 'react';
import Link from 'next/link';
import Script from 'next/script';

interface TextContentItem {
  str: string;
}

interface TextContent {
  items: TextContentItem[];
}

interface PdfViewport {
  width: number;
  height: number;
  scale: number;
}

interface PdfPage {
  getViewport: (params: { scale: number }) => PdfViewport;
  render: (params: {
    canvasContext: CanvasRenderingContext2D;
    viewport: PdfViewport;
    transform?: number[];
  }) => {
    promise: Promise<void>;
    cancel: () => void;
  };
  getTextContent: () => Promise<TextContent>;
}

interface PdfDocument {
  numPages: number;
  getPage: (pageNumber: number) => Promise<PdfPage>;
}

declare global {
  interface Window {
    pdfjsLib?: {
      GlobalWorkerOptions: {
        workerSrc: string;
      };
      getDocument: (src: string) => {
        promise: Promise<PdfDocument>;
      };
      renderTextLayer?: (params: {
        textContentSource: TextContent;
        container: HTMLElement;
        viewport: PdfViewport;
        textDivs?: HTMLElement[];
      }) => {
        promise: Promise<void>;
        cancel: () => void;
      };
    };
  }
}

const RECRUITER_ID_RE = /^[a-z0-9][a-z0-9_-]{0,63}$/;
const emptySubscribe = () => () => {};
const getRecruiterSnapshot = () => {
  const r = new URLSearchParams(window.location.search).get('r')?.toLowerCase() ?? null;
  return r && RECRUITER_ID_RE.test(r) ? r : null;
};

export default function ResumePage() {
  const [pdfDoc, setPdfDoc] = useState<PdfDocument | null>(null);
  const [numPages, setNumPages] = useState<number>(0);
  const [scale, setScale] = useState<number>(1.15);
  const [error, setError] = useState<string | null>(null);

  // Search state
  const [searchOpen, setSearchOpen] = useState<boolean>(false);
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [matchCount, setMatchCount] = useState<number>(0);
  const [activeMatchIndex, setActiveMatchIndex] = useState<number>(0);

  const recruiterParam = useSyncExternalStore(emptySubscribe, getRecruiterSnapshot, () => null);
  const downloadHref = recruiterParam
    ? `/resume/download?r=${encodeURIComponent(recruiterParam)}`
    : '/resume/download';

  const loading = !pdfDoc && !error;

  const containerRef = useRef<HTMLDivElement>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);
  const canvasRefs = useRef<(HTMLCanvasElement | null)[]>([]);
  const textLayerRefs = useRef<(HTMLDivElement | null)[]>([]);
  const renderTasksRef = useRef<Map<number, { cancel: () => void }>>(new Map());
  const textTasksRef = useRef<Map<number, { cancel: () => void }>>(new Map());

  // Handle PDF script initialization
  const initPdf = useCallback(async () => {
    if (typeof window === 'undefined' || !window.pdfjsLib) return;
    try {
      window.pdfjsLib.GlobalWorkerOptions.workerSrc =
        'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js';

      const loadingTask = window.pdfjsLib.getDocument('/resume.pdf');
      const doc = await loadingTask.promise;
      setPdfDoc(doc);
      setNumPages(doc.numPages);
    } catch (err: unknown) {
      console.error('Failed to load PDF document:', err);
      setError('Unable to parse PDF via canvas renderer. Falling back to native viewer.');
    }
  }, []);

  useEffect(() => {
    if (typeof window !== 'undefined' && window.pdfjsLib && !pdfDoc) {
      const timer = setTimeout(() => {
        initPdf();
      }, 0);
      return () => clearTimeout(timer);
    }
  }, [pdfDoc, initPdf]);

  // Adjust default scale based on viewport width
  useEffect(() => {
    const handleResize = () => {
      if (typeof window !== 'undefined') {
        const width = window.innerWidth;
        if (width < 640) {
          setScale(0.65);
        } else if (width < 1024) {
          setScale(0.95);
        } else {
          setScale(1.2);
        }
      }
    };

    handleResize();
  }, []);

  // Search logic: highlight matching text in textLayer spans
  const applySearch = useCallback((query: string) => {
    // Clear previous marks
    const marks = document.querySelectorAll('.pdf-search-match');
    marks.forEach((mark) => {
      const parent = mark.parentElement;
      if (parent && parent.dataset.origText) {
        parent.textContent = parent.dataset.origText;
        delete parent.dataset.origText;
      }
    });

    const trimmed = query.trim();
    if (!trimmed) {
      setMatchCount(0);
      setActiveMatchIndex(0);
      return;
    }

    const safeQuery = trimmed.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const regex = new RegExp(`(${safeQuery})`, 'gi');

    textLayerRefs.current.forEach((layer) => {
      if (!layer) return;
      const spans = layer.querySelectorAll('span');
      spans.forEach((span) => {
        const text = span.textContent || '';
        if (regex.test(text)) {
          if (!span.dataset.origText) {
            span.dataset.origText = text;
          }
          span.innerHTML = text.replace(regex, '<mark class="pdf-search-match">$1</mark>');
        }
      });
    });

    const newMarks = document.querySelectorAll('.pdf-search-match');
    setMatchCount(newMarks.length);
    if (newMarks.length > 0) {
      setActiveMatchIndex(0);
      newMarks[0].classList.add('active-match');
      newMarks[0].scrollIntoView({ behavior: 'smooth', block: 'center' });
    } else {
      setActiveMatchIndex(0);
    }
  }, []);

  // Step through matches (Next / Prev)
  const stepMatch = useCallback(
    (direction: 'next' | 'prev') => {
      const marks = document.querySelectorAll('.pdf-search-match');
      if (marks.length === 0) return;

      marks.forEach((m) => m.classList.remove('active-match'));

      let nextIdx = activeMatchIndex;
      if (direction === 'next') {
        nextIdx = (activeMatchIndex + 1) % marks.length;
      } else {
        nextIdx = (activeMatchIndex - 1 + marks.length) % marks.length;
      }

      setActiveMatchIndex(nextIdx);
      const target = marks[nextIdx];
      target.classList.add('active-match');
      target.scrollIntoView({ behavior: 'smooth', block: 'center' });
    },
    [activeMatchIndex]
  );

  // Render individual page to its canvas and textLayer
  const renderPage = useCallback(
    async (doc: PdfDocument, pageNum: number, currentScale: number) => {
      const canvas = canvasRefs.current[pageNum - 1];
      const textLayerDiv = textLayerRefs.current[pageNum - 1];
      if (!canvas) return;

      // Cancel any ongoing render task for this page
      const existingTask = renderTasksRef.current.get(pageNum);
      if (existingTask) {
        existingTask.cancel();
        renderTasksRef.current.delete(pageNum);
      }

      const existingTextTask = textTasksRef.current.get(pageNum);
      if (existingTextTask) {
        existingTextTask.cancel();
        textTasksRef.current.delete(pageNum);
      }

      try {
        const page = await doc.getPage(pageNum);
        const dpr = typeof window !== 'undefined' ? window.devicePixelRatio || 1 : 1;
        const viewport = page.getViewport({ scale: currentScale });

        // Set dimensions for high-DPI canvas
        canvas.width = Math.floor(viewport.width * dpr);
        canvas.height = Math.floor(viewport.height * dpr);
        canvas.style.width = `${Math.floor(viewport.width)}px`;
        canvas.style.height = `${Math.floor(viewport.height)}px`;

        const ctx = canvas.getContext('2d', { alpha: false });
        if (!ctx) return;

        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

        const renderTask = page.render({
          canvasContext: ctx,
          viewport: viewport,
        });

        renderTasksRef.current.set(pageNum, renderTask);
        await renderTask.promise;
        renderTasksRef.current.delete(pageNum);

        // Render selectable textLayer
        if (textLayerDiv && window.pdfjsLib?.renderTextLayer) {
          textLayerDiv.innerHTML = '';
          textLayerDiv.style.width = `${Math.floor(viewport.width)}px`;
          textLayerDiv.style.height = `${Math.floor(viewport.height)}px`;
          textLayerDiv.style.setProperty('--scale-factor', `${viewport.scale}`);

          const textContent = await page.getTextContent();
          const textTask = window.pdfjsLib.renderTextLayer({
            textContentSource: textContent,
            container: textLayerDiv,
            viewport: viewport,
            textDivs: [],
          });

          textTasksRef.current.set(pageNum, textTask);
          await textTask.promise;
          textTasksRef.current.delete(pageNum);

        }
      } catch (err: unknown) {
        const isCancelled =
          typeof err === 'object' &&
          err !== null &&
          'name' in err &&
          (err as { name: string }).name === 'RenderingCancelledException';

        if (!isCancelled) {
          console.error(`Error rendering page ${pageNum}:`, err);
        }
      }
    },
    []
  );

  // Re-render all pages when document or scale changes
  useEffect(() => {
    if (!pdfDoc || numPages === 0) return;

    for (let pageNum = 1; pageNum <= numPages; pageNum++) {
      renderPage(pdfDoc, pageNum, scale);
    }
  }, [pdfDoc, numPages, scale, renderPage]);

  // Re-apply search highlights when query or scale changes
  useEffect(() => {
    if (!searchQuery.trim()) return;
    const timer = setTimeout(() => {
      applySearch(searchQuery);
    }, 60);
    return () => clearTimeout(timer);
  }, [searchQuery, scale, applySearch]);

  // Search input handler
  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const q = e.target.value;
    setSearchQuery(q);
    applySearch(q);
  };

  // Keyboard navigation & shortcuts
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Ctrl+F or Cmd+F opens custom liquid glass search banner
      if ((e.ctrlKey || e.metaKey) && (e.key === 'f' || e.key === 'F')) {
        e.preventDefault();
        setSearchOpen(true);
        setTimeout(() => searchInputRef.current?.focus(), 50);
        return;
      }

      // Escape closes search banner
      if (e.key === 'Escape') {
        if (searchOpen) {
          e.preventDefault();
          setSearchOpen(false);
          setSearchQuery('');
          applySearch('');
        }
        return;
      }

      // Enter / Shift+Enter for searching matches
      if (searchOpen && e.key === 'Enter') {
        e.preventDefault();
        if (e.shiftKey) {
          stepMatch('prev');
        } else {
          stepMatch('next');
        }
        return;
      }

      // Zoom shortcuts when search is not active
      if (!searchOpen) {
        if (e.key === '+' || e.key === '=') {
          e.preventDefault();
          setScale((prev) => Math.min(2.2, Math.round((prev + 0.15) * 100) / 100));
        } else if (e.key === '-' || e.key === '_') {
          e.preventDefault();
          setScale((prev) => Math.max(0.5, Math.round((prev - 0.15) * 100) / 100));
        } else if (e.key === '0') {
          e.preventDefault();
          setScale(1.15);
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [searchOpen, stepMatch, applySearch]);

  const zoomIn = () => setScale((prev) => Math.min(2.2, Math.round((prev + 0.15) * 100) / 100));
  const zoomOut = () => setScale((prev) => Math.max(0.5, Math.round((prev - 0.15) * 100) / 100));
  const resetZoom = () => setScale(1.15);

  return (
    <div className="min-h-screen bg-[#05080f] text-[#e8eaf0] flex flex-col selection:bg-blue-600/30 relative">
      {/* CDN Script for PDF.js */}
      <Script
        src="https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.min.js"
        strategy="afterInteractive"
        onLoad={initPdf}
        onError={() => setError('Failed to load PDF rendering library')}
      />

      {/* Floating Sci-Fi Control Deck */}
      <header className="sticky top-0 z-40 backdrop-blur-xl bg-[#05080f]/85 border-b border-white/10 px-4 sm:px-8 py-3.5 flex flex-wrap items-center justify-between gap-4 shadow-[0_4px_30px_rgba(0,0,0,0.5)]">
        {/* Left: Back & Badge */}
        <div className="flex items-center gap-4">
          <Link
            href="/"
            className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-xl bg-white/[0.05] hover:bg-white/[0.1] text-gray-200 hover:text-white border border-white/10 text-xs sm:text-sm font-medium transition-all group"
          >
            <svg
              className="w-4 h-4 text-cyan-400 group-hover:-translate-x-0.5 transition-transform"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
            </svg>
            <span>Portfolio</span>
          </Link>

          <div className="hidden sm:inline-flex items-center gap-2 px-3 py-1 rounded-full bg-cyan-950/60 border border-cyan-500/30 text-cyan-300 text-xs font-mono">
            <span className="w-1.5 h-1.5 rounded-full bg-cyan-400 animate-pulse"></span>
            CV // AMIL LAL
          </div>
        </div>

        {/* Center: Controls + Search trigger */}
        <div className="flex items-center gap-2">
          {/* Search Trigger Button */}
          <button
            onClick={() => {
              setSearchOpen((prev) => !prev);
              if (!searchOpen) {
                setTimeout(() => searchInputRef.current?.focus(), 50);
              }
            }}
            className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-xl border text-xs sm:text-sm font-medium transition-all ${
              searchOpen
                ? 'bg-cyan-500/20 text-cyan-300 border-cyan-400/50 shadow-[0_0_15px_rgba(34,211,238,0.3)]'
                : 'bg-white/[0.04] text-gray-300 hover:text-white border-white/10 hover:bg-white/10'
            }`}
            title="Search Document (Ctrl+F)"
          >
            <svg className="w-4 h-4 text-cyan-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
            </svg>
            <span className="hidden sm:inline">Search</span>
            <kbd className="hidden md:inline-block px-1.5 py-0.5 text-[10px] bg-black/40 border border-white/10 rounded font-mono text-gray-400">
              Ctrl+F
            </kbd>
          </button>

          {/* Zoom Deck */}
          <div className="flex items-center gap-1 sm:gap-2 bg-white/[0.04] p-1 rounded-xl border border-white/10 text-xs sm:text-sm font-mono">
            <button
              onClick={zoomOut}
              disabled={scale <= 0.55}
              className="w-7 h-7 sm:w-8 sm:h-8 flex items-center justify-center rounded-lg hover:bg-white/10 disabled:opacity-30 disabled:hover:bg-transparent transition-colors text-gray-200"
              title="Zoom Out (-)"
              aria-label="Zoom Out"
            >
              -
            </button>
            <span className="px-2 min-w-[52px] text-center text-xs text-gray-300 select-none">
              {Math.round(scale * 100)}%
            </span>
            <button
              onClick={zoomIn}
              disabled={scale >= 2.15}
              className="w-7 h-7 sm:w-8 sm:h-8 flex items-center justify-center rounded-lg hover:bg-white/10 disabled:opacity-30 disabled:hover:bg-transparent transition-colors text-gray-200"
              title="Zoom In (+)"
              aria-label="Zoom In"
            >
              +
            </button>
            <button
              onClick={resetZoom}
              className="px-2.5 py-1 rounded-lg hover:bg-white/10 transition-colors text-gray-300 text-xs hidden md:inline-block"
              title="Reset Zoom (0)"
            >
              Fit
            </button>
          </div>
        </div>

        {/* Right: Actions */}
        <div className="flex items-center gap-3">
          <a
            href={downloadHref}
            className="inline-flex items-center gap-2 px-4 py-1.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs sm:text-sm font-semibold shadow-[0_0_20px_rgba(37,99,235,0.4)] transition-all hover:shadow-[0_0_25px_rgba(37,99,235,0.6)]"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4"
              />
            </svg>
            <span>Download</span>
          </a>
        </div>
      </header>

      {/* Floating Liquid Glass Search Banner */}
      {searchOpen && (
        <div className="fixed top-20 z-50 left-1/2 -translate-x-1/2 w-[94%] max-w-xl animate-fade-in-up">
          <div
            className="liquid-glass-card p-3 sm:p-4 rounded-2xl relative overflow-hidden bg-black/60 border border-white/15 shadow-[0_16px_48px_rgba(0,0,0,0.7)]"
            style={{
              backdropFilter: 'blur(20px)',
              WebkitBackdropFilter: 'blur(20px)',
            }}
          >
            <div className="flex items-center gap-3">
              {/* Search Icon */}
              <div className="text-cyan-400 pl-1">
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                </svg>
              </div>

              {/* Text Input */}
              <input
                ref={searchInputRef}
                type="text"
                value={searchQuery}
                onChange={handleSearchChange}
                placeholder="Search skills, projects, keywords in resume..."
                className="flex-1 bg-white/[0.05] border border-white/15 focus:border-cyan-400/70 rounded-xl px-3.5 py-2 text-sm text-white placeholder-gray-400 focus:outline-none focus:ring-1 focus:ring-cyan-400/50 font-sans transition-all"
              />

              {/* Match Counter Badge */}
              {searchQuery.trim() && (
                <div className="px-2.5 py-1 rounded-lg bg-cyan-950/70 border border-cyan-500/30 text-cyan-300 font-mono text-xs whitespace-nowrap">
                  {matchCount > 0 ? `${activeMatchIndex + 1} / ${matchCount}` : '0 / 0'}
                </div>
              )}

              {/* Match Nav Arrows */}
              <div className="flex items-center gap-1">
                <button
                  onClick={() => stepMatch('prev')}
                  disabled={matchCount === 0}
                  className="w-8 h-8 flex items-center justify-center rounded-lg bg-white/[0.05] hover:bg-white/[0.1] text-gray-300 hover:text-white disabled:opacity-30 disabled:hover:bg-transparent transition-colors"
                  title="Previous Match (Shift+Enter)"
                  aria-label="Previous Match"
                >
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 15l7-7 7 7" />
                  </svg>
                </button>
                <button
                  onClick={() => stepMatch('next')}
                  disabled={matchCount === 0}
                  className="w-8 h-8 flex items-center justify-center rounded-lg bg-white/[0.05] hover:bg-white/[0.1] text-gray-300 hover:text-white disabled:opacity-30 disabled:hover:bg-transparent transition-colors"
                  title="Next Match (Enter)"
                  aria-label="Next Match"
                >
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                  </svg>
                </button>
              </div>

              {/* Close Button */}
              <button
                onClick={() => {
                  setSearchOpen(false);
                  setSearchQuery('');
                  applySearch('');
                }}
                className="w-8 h-8 flex items-center justify-center rounded-lg hover:bg-white/10 text-gray-400 hover:text-white transition-colors"
                title="Close Search (Esc)"
                aria-label="Close Search"
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Main Document Viewer Canvas & TextLayer Area */}
      <main
        ref={containerRef}
        className="flex-1 flex flex-col items-center justify-start py-8 px-4 sm:px-6 overflow-x-auto relative"
      >
        {/* Loading state skeleton */}
        {loading && (
          <div className="flex flex-col items-center justify-center my-16 gap-4">
            <div className="w-12 h-12 rounded-full border-2 border-cyan-500/20 border-t-cyan-400 animate-spin" />
            <p className="text-cyan-400 font-mono text-sm tracking-wider animate-pulse">
              INITIALIZING DOCUMENT STREAM & TEXT LAYERS...
            </p>
          </div>
        )}

        {/* Error Fallback: Native Object + Download */}
        {error && (
          <div className="w-full max-w-4xl p-6 bg-red-950/30 border border-red-500/30 rounded-2xl text-center my-8">
            <p className="text-red-300 font-mono text-sm mb-4">{error}</p>
            <object
              data="/resume.pdf"
              type="application/pdf"
              className="w-full h-[75vh] rounded-xl border border-white/10"
            >
              <div className="p-8 text-center">
                <p className="text-gray-300 mb-4">Your browser does not support embedded PDF preview.</p>
                <a
                  href={downloadHref}
                  className="px-6 py-2.5 bg-blue-600 text-white rounded-lg font-medium inline-block"
                >
                  Download PDF Directly
                </a>
              </div>
            </object>
          </div>
        )}

        {/* Multi-page continuous view with selectable TextLayer */}
        {!error && (
          <div className="flex flex-col items-center gap-8 pb-16">
            {Array.from({ length: numPages }).map((_, index) => {
              const pageNum = index + 1;
              return (
                <div
                  key={pageNum}
                  className="relative group rounded-xl shadow-[0_8px_32px_rgba(0,0,0,0.6)] border border-white/10 overflow-hidden bg-white select-text"
                >
                  {/* Canvas for sharp rendering */}
                  <canvas
                    ref={(el) => {
                      canvasRefs.current[index] = el;
                    }}
                    className="block"
                  />

                  {/* 1:1 Transparent TextLayer for selection & search */}
                  <div
                    ref={(el) => {
                      textLayerRefs.current[index] = el;
                    }}
                    className="textLayer"
                  />

                  {/* Page Indicator Badge */}
                  <div className="absolute bottom-3 right-3 px-2.5 py-1 rounded-md bg-black/75 backdrop-blur-md text-gray-300 font-mono text-[10px] border border-white/10 opacity-70 group-hover:opacity-100 transition-opacity pointer-events-none z-10">
                    PAGE {pageNum} / {numPages}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </main>

      {/* Footer Status Bar */}
      <footer className="border-t border-white/5 py-3 px-6 text-center text-xs text-gray-500 font-mono flex flex-wrap justify-between items-center gap-2 bg-[#05080f]">
        <span>AMIL LAL · CURRICULUM VITAE</span>
        <span className="hidden sm:inline">TEXT_LAYER: ACTIVE · OCR: READY · PDF 1.7</span>
      </footer>
    </div>
  );
}
