'use client'
import { useState } from 'react'
const TASKS = [
  { value: 'fast', label: '⚡ Fast (Big Pickle)' },
  { value: 'reasoning', label: '🧠 Reasoning (Qwen 3.6 Plus)' },
  { value: 'quality', label: '✨ Quality (GLM-5)' },
  { value: 'vision', label: '👁️ Vision (MiniMax M2.7)' },
] as const
export default function Home() {
  const [text, setText] = useState('')
  const [task, setTask] = useState<'fast' | 'reasoning' | 'quality' | 'vision'>('reasoning')
  const [result, setResult] = useState('')
  const [loading, setLoading] = useState(false)
  const [meta, setMeta] = useState<{ model: string; provider: string; latencyMs: number } | null>(null)
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!text.trim()) return
    setLoading(true); setResult(''); setMeta(null)
    try {
      const res = await fetch('/api/analyze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text, task }),
      })
      const data = await res.json()
      setResult(data.result || 'No result')
      setMeta({ model: data.model, provider: data.provider, latencyMs: data.latencyMs })
    } catch (err) { setResult(`Error: ${err}`) }
    finally { setLoading(false) }
  }
  return (
    <main style={{ maxWidth: 700, margin: '0 auto', padding: '2rem', fontFamily: 'system-ui' }}>
      <h1>🧞 Multi-Model Router</h1>
      <p>Task type에 따라 다른 모델이 자동으로 선택됩니다</p>
      <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1rem', marginTop: '1.5rem' }}>
        <textarea value={text} onChange={(e) => setText(e.target.value)} placeholder="분석할 텍스트를 입력하세요..." rows={5}
          style={{ padding: '0.75rem', fontSize: '1rem', borderRadius: 8, border: '1px solid #ccc' }} />
        <select value={task} onChange={(e) => setTask(e.target.value as typeof task)} style={{ padding: '0.5rem', fontSize: '1rem' }}>
          {TASKS.map((t) => <option key={t.value} value={t.value}>{t.label}</option>)}
        </select>
        <button type="submit" disabled={loading} style={{ padding: '0.75rem', fontSize: '1rem', cursor: 'pointer' }}>
          {loading ? '분석 중...' : '분석하기'}
        </button>
      </form>
      {meta && (
        <div style={{ marginTop: '1rem', padding: '0.75rem', background: '#f5f5f5', borderRadius: 8, fontSize: '0.875rem' }}>
          <strong>Model:</strong> {meta.model} ({meta.provider}) | <strong>Latency:</strong> {meta.latencyMs}ms
        </div>
      )}
      {result && (
        <div style={{ marginTop: '1rem', padding: '1rem', background: '#f0f9ff', borderRadius: 8, whiteSpace: 'pre-wrap' }}>
          {result}
        </div>
      )}
    </main>
  )
}
