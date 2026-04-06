import { NextRequest, NextResponse } from 'next/server'
export const runtime = 'nodejs'

const OPENAI_BASE = 'https://api.opencode.ai/v1'
const MINIMAX_BASE = 'https://api.minimax.io/anthropic'

const MODELS: Record<string, { provider: string; modelId: string }> = {
  // paid (opencode-go)
  'kimi-k2.5': { provider: 'opencode-go', modelId: 'kimi-k2.5' },
  'glm-5': { provider: 'opencode-go', modelId: 'glm-5' },
  'mimo-v2-omni': { provider: 'opencode-go', modelId: 'mimo-v2-omni' },
  'mimo-v2-pro': { provider: 'opencode-go', modelId: 'mimo-v2-pro' },
  'minimax-m2.5': { provider: 'opencode-go', modelId: 'minimax-m2.5' },
  'minimax-m2.7': { provider: 'opencode-go', modelId: 'minimax-m2.7' },
  // free (opencode-free)
  'big-pickle': { provider: 'opencode-free', modelId: 'big-pickle' },
  'gpt-5-nano': { provider: 'opencode-free', modelId: 'gpt-5-nano' },
  'nemotron-3-super': { provider: 'opencode-free', modelId: 'nemotron-3-super' },
  'qwen3.6-plus': { provider: 'opencode-free', modelId: 'qwen3.6-plus' },
  'minimax-m2.5-free': { provider: 'opencode-free', modelId: 'minimax-m2.5-free' },
  // builtin
  'MiniMax-M2.7': { provider: 'minimax', modelId: 'MiniMax-M2.7' },
}

const TASK_MODEL: Record<string, string> = {
  fast: 'big-pickle',
  reasoning: 'qwen3.6-plus',
  quality: 'glm-5',
  vision: 'MiniMax-M2.7',
}

const SYSTEM_PROMPTS: Record<string, string> = {
  fast: 'You are a concise assistant. Give brief, direct answers.',
  reasoning: 'You are a reasoning assistant. Think step by step.',
  quality: 'You are a high-quality analysis assistant.',
  vision: 'You are a vision analysis assistant.',
}

async function callModel(provider: string, modelId: string, prompt: string, system: string): Promise<string> {
  if (provider === 'minimax') {
    const res = await fetch(`${MINIMAX_BASE}/v1/messages`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-api-key': process.env.MINIMAX_API_KEY || '', 'anthropic-version': '2023-06-01' },
      body: JSON.stringify({ model: modelId, max_tokens: 1024, system, messages: [{ role: 'user', content: prompt }] }),
    })
    if (!res.ok) throw new Error(`API error: ${res.status}`)
    const data = await res.json()
    return data.content?.[0]?.text || ''
  } else {
    const res = await fetch(`${OPENAI_BASE}/chat/completions`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ model: modelId, messages: [{ role: 'system', content: system }, { role: 'user', content: prompt }], max_tokens: 1024 }),
    })
    if (!res.ok) throw new Error(`API error: ${res.status}`)
    const data = await res.json()
    return data.choices?.[0]?.message?.content || ''
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json()
    const { text, task = 'fast', modelOverride } = body
    if (!text) return NextResponse.json({ error: 'text required' }, { status: 400 })

    const modelId = modelOverride && MODELS[modelOverride] ? modelOverride : (TASK_MODEL[task] || 'big-pickle')
    const model = MODELS[modelId]
    const system = SYSTEM_PROMPTS[task] || SYSTEM_PROMPTS.fast
    const start = Date.now()
    const result = await callModel(model.provider, model.modelId, text, system)

    return NextResponse.json({ result, model: model.modelId, provider: model.provider, task, latencyMs: Date.now() - start })
  } catch (err) {
    return NextResponse.json({ error: err instanceof Error ? err.message : String(err) }, { status: 500 })
  }
}
