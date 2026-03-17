'use client'

import { useState, useMemo, useRef, useEffect, useCallback } from 'react'
import { TOOLS, CATEGORIES, CAT_STYLE } from './data/tools'

const PER_PAGE = 10

/* ─── Modal ─── */
function Modal({ tool, onClose }) {
  const [input, setInput]     = useState('')
  const [result, setResult]   = useState('')
  const [loading, setLoading] = useState(false)
  const [copied, setCopied]   = useState(false)
  const textareaRef = useRef(null)

  useEffect(() => {
    if (tool) {
      setInput(''); setResult(''); setLoading(false); setCopied(false)
      setTimeout(() => textareaRef.current?.focus(), 80)
    }
  }, [tool])

  useEffect(() => {
    const handler = (e) => { if (e.key === 'Escape') onClose() }
    window.addEventListener('keydown', handler)
    return () => window.removeEventListener('keydown', handler)
  }, [onClose])

  const run = async () => {
    if (!input.trim()) { textareaRef.current?.focus(); return }
    setLoading(true); setResult('')
    try {
      const res = await fetch('/api/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ toolName: tool.name, toolDesc: tool.desc, prompt: tool.prompt, userInput: input }),
      })
      const data = await res.json()
      setResult(data.result || data.error || 'Something went wrong.')
    } catch {
      setResult('Network error. Make sure the dev server is running.')
    }
    setLoading(false)
  }

  const copy = () => {
    navigator.clipboard.writeText(result).then(() => { setCopied(true); setTimeout(() => setCopied(false), 2000) })
  }

  if (!tool) return null
  const cs = CAT_STYLE[tool.cat]

  return (
    <div onClick={(e) => e.target === e.currentTarget && onClose()} style={{
      position: 'fixed', inset: 0, zIndex: 999, background: 'rgba(0,0,0,0.8)',
      backdropFilter: 'blur(10px)', WebkitBackdropFilter: 'blur(10px)',
      display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 20, animation: 'fadeIn 0.15s ease',
    }}>
      <div style={{
        background: 'var(--surface)', border: '1px solid var(--border2)',
        borderRadius: 24, width: '100%', maxWidth: 680, maxHeight: '85vh', overflowY: 'auto',
      }}>
        <div style={{ padding: '28px 28px 20px', borderBottom: '1px solid var(--border)', display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 16 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
            <div style={{ width: 52, height: 52, borderRadius: 14, background: cs.bg, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 26, flexShrink: 0 }}>{tool.icon}</div>
            <div>
              <div style={{ fontFamily: "'Syne',sans-serif", fontSize: 20, fontWeight: 800, marginBottom: 4 }}>{tool.name}</div>
              <div style={{ fontSize: 13, color: 'var(--muted)', lineHeight: 1.5 }}>{tool.desc}</div>
            </div>
          </div>
          <button onClick={onClose} style={{ background: 'rgba(255,255,255,0.06)', border: '1px solid var(--border)', borderRadius: 10, width: 36, height: 36, display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', color: 'var(--muted)', fontSize: 18, flexShrink: 0 }}>✕</button>
        </div>
        <div style={{ padding: '24px 28px 28px' }}>
          <div style={{ fontSize: 12, color: 'var(--muted)', textTransform: 'uppercase', letterSpacing: '0.8px', marginBottom: 8, fontWeight: 600 }}>Your Input</div>
          <textarea ref={textareaRef} value={input} onChange={(e) => setInput(e.target.value)} placeholder={tool.inputHint} rows={4}
            onKeyDown={(e) => { if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) run() }}
            style={{ width: '100%', background: 'var(--surface2)', border: '1px solid var(--border2)', borderRadius: 12, padding: '14px 16px', fontFamily: "'DM Sans',sans-serif", fontSize: 14, color: 'var(--text)', resize: 'vertical', minHeight: 100, outline: 'none' }} />
          <button onClick={run} disabled={loading} style={{ width: '100%', marginTop: 14, background: loading ? 'rgba(124,109,250,0.4)' : 'linear-gradient(135deg,var(--accent),#6c57fa)', border: 'none', borderRadius: 12, color: 'white', fontFamily: "'Syne',sans-serif", fontSize: 15, fontWeight: 700, padding: 14, cursor: loading ? 'not-allowed' : 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8 }}>
            {loading ? (<><span style={{ width: 16, height: 16, border: '2px solid rgba(255,255,255,0.3)', borderTopColor: 'white', borderRadius: '50%', animation: 'spin 0.8s linear infinite', display: 'inline-block' }} />Generating…</>) : '✨ Generate with AI'}
          </button>
          <div style={{ fontSize: 11, color: 'var(--muted)', textAlign: 'center', marginTop: 6 }}>Ctrl + Enter to generate</div>
          {result && (
            <div style={{ marginTop: 20, background: 'var(--surface2)', border: '1px solid var(--border2)', borderRadius: 12, padding: 18, animation: 'fadeIn 0.3s ease' }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 }}>
                <span style={{ fontSize: 11, textTransform: 'uppercase', letterSpacing: 1, color: 'var(--accent)', fontWeight: 700 }}>✦ AI Result</span>
                <button onClick={copy} style={{ background: 'rgba(124,109,250,0.1)', border: '1px solid rgba(124,109,250,0.25)', borderRadius: 8, color: 'var(--accent)', fontSize: 12, padding: '5px 12px', cursor: 'pointer', fontFamily: "'DM Sans',sans-serif", fontWeight: 500 }}>{copied ? '✓ Copied!' : 'Copy'}</button>
              </div>
              <pre style={{ fontSize: 14, color: 'var(--text)', lineHeight: 1.7, whiteSpace: 'pre-wrap', wordBreak: 'break-word', fontFamily: "'DM Sans',sans-serif" }}>{result}</pre>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

/* ─── Tool Card ─── */
function ToolCard({ tool, onClick }) {
  const cs = CAT_STYLE[tool.cat]
  const [hovered, setHovered] = useState(false)
  return (
    <div onClick={() => onClick(tool)} onMouseEnter={() => setHovered(true)} onMouseLeave={() => setHovered(false)}
      style={{ background: 'var(--surface)', border: `1px solid ${hovered ? 'rgba(124,109,250,0.35)' : 'var(--border)'}`, borderRadius: 16, padding: 20, cursor: 'pointer', transform: hovered ? 'translateY(-3px)' : 'none', boxShadow: hovered ? '0 8px 32px rgba(0,0,0,0.45)' : 'none', transition: 'all 0.2s', animation: 'fadeIn 0.25s ease' }}>
      <div style={{ width: 44, height: 44, borderRadius: 12, background: cs.bg, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 22, marginBottom: 14 }}>{tool.icon}</div>
      <div style={{ fontFamily: "'Syne',sans-serif", fontSize: 15, fontWeight: 700, marginBottom: 6 }}>{tool.name}</div>
      <div style={{ fontSize: 12, color: 'var(--muted)', lineHeight: 1.5 }}>{tool.desc}</div>
      <span style={{ display: 'inline-block', marginTop: 12, fontSize: 10, fontWeight: 600, letterSpacing: '0.5px', textTransform: 'uppercase', padding: '3px 8px', borderRadius: 5, background: cs.tagBg, color: cs.tagColor }}>{tool.tag}</span>
    </div>
  )
}

/* ─── Pagination ─── */
function Pagination({ page, totalPages, onPrev, onNext, onGo }) {
  const pages = []
  for (let i = 1; i <= totalPages; i++) {
    const near = i === 1 || i === totalPages || Math.abs(i - page) <= 1
    if (!near) { if (i === 2 || i === totalPages - 1) pages.push('…'); continue }
    pages.push(i)
  }
  const btn = (disabled) => ({
    border: '1px solid var(--border2)', borderRadius: 10,
    fontFamily: "'DM Sans',sans-serif", fontSize: 13, fontWeight: 500,
    cursor: disabled ? 'default' : 'pointer', opacity: disabled ? 0.4 : 1,
    background: 'var(--surface)', color: 'var(--text)',
    display: 'flex', alignItems: 'center', justifyContent: 'center',
    transition: 'all 0.15s', padding: '9px 18px',
  })
  return (
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6, marginTop: 44, flexWrap: 'wrap' }}>
      <button onClick={onPrev} disabled={page === 1} style={btn(page === 1)}>← Prev</button>
      {pages.map((p, i) => p === '…'
        ? <span key={`d${i}`} style={{ color: 'var(--muted)', padding: '0 4px', fontSize: 13 }}>…</span>
        : <button key={p} onClick={() => onGo(p)} style={{ ...btn(false), width: 40, height: 40, padding: 0, background: p === page ? 'linear-gradient(135deg,var(--accent),#6c57fa)' : 'var(--surface)', color: p === page ? 'white' : 'var(--muted)', border: p === page ? 'none' : '1px solid var(--border2)', fontWeight: p === page ? 700 : 500 }}>{p}</button>
      )}
      <button onClick={onNext} disabled={page === totalPages} style={btn(page === totalPages)}>Next →</button>
    </div>
  )
}

/* ─── Main ─── */
export default function Home() {
  const [activeCat, setActiveCat] = useState('all')
  const [search, setSearch]       = useState('')
  const [inputVal, setInputVal]   = useState('')
  const [page, setPage]           = useState(1)
  const [activeTool, setActiveTool] = useState(null)
  const searchRef  = useRef(null)
  const gridTopRef = useRef(null)

  const filtered = useMemo(() => {
    const q = search.toLowerCase().trim()
    return TOOLS.filter(t => {
      const matchCat = activeCat === 'all' || t.cat === activeCat
      const matchQ = !q || t.name.toLowerCase().includes(q) || t.desc.toLowerCase().includes(q) || t.tag.toLowerCase().includes(q)
      return matchCat && matchQ
    })
  }, [activeCat, search])

  const totalPages = Math.max(1, Math.ceil(filtered.length / PER_PAGE))
  const safePage   = Math.min(page, totalPages)
  const pageTools  = filtered.slice((safePage - 1) * PER_PAGE, safePage * PER_PAGE)

  useEffect(() => { setPage(1) }, [activeCat, search])

  const scrollToGrid = () => gridTopRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  const goToPage = (p) => { setPage(p); scrollToGrid() }
  const clearSearch = () => { setSearch(''); setInputVal(''); searchRef.current?.focus() }

  const submitSearch = useCallback((e) => {
    e?.preventDefault(); setSearch(inputVal); searchRef.current?.blur()
  }, [inputVal])

  const closeModal = useCallback(() => setActiveTool(null), [])

  return (
    <>
      {/* NAV */}
      <nav style={{ position: 'sticky', top: 0, zIndex: 100, background: 'rgba(5,5,8,0.88)', backdropFilter: 'blur(20px)', WebkitBackdropFilter: 'blur(20px)', borderBottom: '1px solid var(--border)', padding: '0 20px' }}>
        <div style={{ maxWidth: 1200, margin: '0 auto', display: 'flex', alignItems: 'center', justifyContent: 'space-between', height: 60 }}>
          <div style={{ fontFamily: "'Syne',sans-serif", fontSize: 18, fontWeight: 800, background: 'linear-gradient(135deg,var(--accent),var(--accent2))', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', backgroundClip: 'text', display: 'flex', alignItems: 'center', gap: 8 }}>
            <div style={{ width: 28, height: 28, borderRadius: 8, background: 'linear-gradient(135deg,var(--accent),var(--accent2))', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 14, WebkitTextFillColor: 'white', flexShrink: 0 }}>⚡</div>
            AI Utility Box
          </div>
          <span style={{ background: 'rgba(124,109,250,0.15)', border: '1px solid rgba(124,109,250,0.3)', color: 'var(--accent)', fontSize: 11, fontWeight: 500, padding: '3px 10px', borderRadius: 20, letterSpacing: '0.5px' }}>2026 EDITION</span>
        </div>
      </nav>

      <div style={{ maxWidth: 1200, margin: '0 auto', padding: '0 20px' }}>

        {/* HERO */}
        <section style={{ padding: '72px 0 52px', textAlign: 'center' }}>
          <div style={{ display: 'inline-flex', alignItems: 'center', gap: 6, background: 'rgba(124,109,250,0.1)', border: '1px solid rgba(124,109,250,0.25)', borderRadius: 20, padding: '5px 14px', fontSize: 12, color: 'var(--accent)', letterSpacing: '1px', textTransform: 'uppercase', marginBottom: 24, fontWeight: 500 }}>
            <span style={{ width: 6, height: 6, borderRadius: '50%', background: 'var(--accent)', animation: 'pulse 2s infinite', display: 'inline-block' }} />
            100+ AI-Powered Tools
          </div>
          <h1 style={{ fontFamily: "'Syne',sans-serif", fontSize: 'clamp(34px,5.5vw,64px)', fontWeight: 800, lineHeight: 1.08, letterSpacing: '-2px', marginBottom: 18 }}>
            Your Ultimate<br />
            <span style={{ background: 'linear-gradient(135deg,var(--accent) 0%,var(--accent2) 50%,var(--accent3) 100%)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', backgroundClip: 'text' }}>AI Toolbox</span>
          </h1>
          <p style={{ fontSize: 16, color: 'var(--muted)', lineHeight: 1.6, maxWidth: 500, margin: '0 auto 36px' }}>
            One hub for every task — developers, marketers, businesses &amp; students.
          </p>

          {/* SEARCH BAR */}
          <form onSubmit={submitSearch} style={{ maxWidth: 620, margin: '0 auto', position: 'relative' }}>
            <span style={{ position: 'absolute', left: 18, top: '50%', transform: 'translateY(-50%)', color: 'var(--muted)', fontSize: 18, pointerEvents: 'none', zIndex: 2 }}>🔍</span>
            <input
              ref={searchRef} value={inputVal}
              onChange={(e) => { setInputVal(e.target.value); if (!e.target.value) { setSearch('') } }}
              onKeyDown={(e) => { if (e.key === 'Enter') submitSearch() }}
              placeholder="Search tools — e.g. bug fixer, invoice, caption…"
              autoComplete="off"
              style={{ width: '100%', background: 'var(--surface)', border: '1px solid var(--border2)', borderRadius: 16, padding: '16px 140px 16px 52px', fontFamily: "'DM Sans',sans-serif", fontSize: 15, color: 'var(--text)', outline: 'none' }}
            />
            {inputVal && (
              <button type="button" onClick={clearSearch} style={{ position: 'absolute', right: 112, top: '50%', transform: 'translateY(-50%)', background: 'rgba(255,255,255,0.08)', border: 'none', borderRadius: 6, color: 'var(--muted)', fontSize: 13, width: 24, height: 24, display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer' }}>✕</button>
            )}
            <button type="submit" style={{ position: 'absolute', right: 8, top: '50%', transform: 'translateY(-50%)', background: 'linear-gradient(135deg,var(--accent),#6c57fa)', border: 'none', borderRadius: 10, color: 'white', fontFamily: "'Syne',sans-serif", fontSize: 13, fontWeight: 700, padding: '9px 20px', cursor: 'pointer' }}>Search</button>
          </form>

          {search && (
            <p style={{ marginTop: 12, fontSize: 13, color: 'var(--muted)' }}>
              {filtered.length === 0 ? 'No tools found' : `${filtered.length} tool${filtered.length !== 1 ? 's' : ''} found for "${search}"`}
              {' · '}
              <span onClick={clearSearch} style={{ color: 'var(--accent)', cursor: 'pointer', textDecoration: 'underline' }}>Clear</span>
            </p>
          )}

          <div style={{ display: 'flex', justifyContent: 'center', gap: 40, marginTop: 36, flexWrap: 'wrap' }}>
            {[['100+','AI Tools'],['5','Categories'],['Free','To Use'],['⚡ Fast','Results']].map(([n, l]) => (
              <div key={l} style={{ textAlign: 'center' }}>
                <div style={{ fontFamily: "'Syne',sans-serif", fontSize: 26, fontWeight: 800, background: 'linear-gradient(135deg,var(--accent),var(--accent2))', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', backgroundClip: 'text' }}>{n}</div>
                <div style={{ fontSize: 12, color: 'var(--muted)', letterSpacing: '0.5px', marginTop: 2 }}>{l}</div>
              </div>
            ))}
          </div>
        </section>

        {/* TOOLS SECTION */}
        <section style={{ padding: '0 0 80px' }} ref={gridTopRef}>

          {/* heading + page info */}
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 24, flexWrap: 'wrap', gap: 12 }}>
            <div style={{ fontFamily: "'Syne',sans-serif", fontSize: 22, fontWeight: 700, letterSpacing: '-0.5px' }}>Browse Tools</div>
            {filtered.length > 0 && (
              <div style={{ fontSize: 13, color: 'var(--muted)' }}>
                {search
                  ? <><span style={{ color: 'var(--text)', fontWeight: 600 }}>{filtered.length}</span> results</>
                  : <>Page <span style={{ color: 'var(--text)', fontWeight: 600 }}>{safePage}</span> of {totalPages} · {filtered.length} tools</>
                }
              </div>
            )}
          </div>

          {/* CATEGORY TABS */}
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 28 }}>
            {CATEGORIES.map(c => {
              const count  = c.id === 'all' ? TOOLS.length : TOOLS.filter(t => t.cat === c.id).length
              const active = activeCat === c.id
              return (
                <button key={c.id} onClick={() => { setActiveCat(c.id); setSearch(''); setInputVal('') }}
                  style={{ background: active ? 'rgba(124,109,250,0.12)' : 'var(--surface)', border: `1px solid ${active ? 'rgba(124,109,250,0.4)' : 'var(--border)'}`, borderRadius: 10, padding: '8px 16px', fontSize: 13, fontWeight: 500, color: active ? 'var(--accent)' : 'var(--muted)', cursor: 'pointer', transition: 'all 0.2s', display: 'flex', alignItems: 'center', gap: 6, fontFamily: "'DM Sans',sans-serif" }}>
                  {c.icon} {c.label}
                  <span style={{ background: active ? 'rgba(124,109,250,0.2)' : 'rgba(255,255,255,0.08)', borderRadius: 6, padding: '1px 6px', fontSize: 10, color: active ? 'var(--accent)' : 'var(--muted)' }}>{count}</span>
                </button>
              )
            })}
          </div>

          {/* GRID */}
          {filtered.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '60px 20px', color: 'var(--muted)' }}>
              <div style={{ fontSize: 48, marginBottom: 16 }}>🔍</div>
              <p style={{ marginBottom: 16 }}>No tools found for &ldquo;{search}&rdquo;</p>
              <button onClick={clearSearch} style={{ background: 'rgba(124,109,250,0.12)', border: '1px solid rgba(124,109,250,0.3)', borderRadius: 10, color: 'var(--accent)', fontSize: 13, fontWeight: 500, padding: '9px 20px', cursor: 'pointer', fontFamily: "'DM Sans',sans-serif" }}>Clear Search</button>
            </div>
          ) : (
            <>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill,minmax(250px,1fr))', gap: 16 }}>
                {pageTools.map(tool => <ToolCard key={tool.id} tool={tool} onClick={setActiveTool} />)}
              </div>

              {totalPages > 1 && (
                <>
                  <Pagination page={safePage} totalPages={totalPages} onPrev={() => { if (safePage > 1) goToPage(safePage - 1) }} onNext={() => { if (safePage < totalPages) goToPage(safePage + 1) }} onGo={goToPage} />
                  <p style={{ textAlign: 'center', marginTop: 12, fontSize: 12, color: 'var(--muted)' }}>
                    Showing {(safePage - 1) * PER_PAGE + 1}–{Math.min(safePage * PER_PAGE, filtered.length)} of {filtered.length} tools
                  </p>
                </>
              )}
            </>
          )}
        </section>
      </div>

      <footer style={{ borderTop: '1px solid var(--border)', padding: '40px 20px', textAlign: 'center', color: 'var(--muted)', fontSize: 13 }}>
        <p>© 2026 AI Utility Box — 100+ AI-powered tools for every need</p>
      </footer>

      <Modal tool={activeTool} onClose={closeModal} />
    </>
  )
}
