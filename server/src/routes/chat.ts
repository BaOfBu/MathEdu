import { Router } from 'express'
import { chatWithGemini, type ChatMessage } from '../services/llm.js'

const router = Router()

// POST /api/chat  { systemPrompt, messages: [{role, text}] }
router.post('/chat', async (req, res) => {
  try {
    const { systemPrompt, messages } = (req.body ?? {}) as {
      systemPrompt?: string
      messages?: ChatMessage[]
    }
    const reply = await chatWithGemini(systemPrompt ?? '', messages ?? [])
    res.json({ reply })
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Internal error'
    res.status(500).json({ error: message })
  }
})

export default router
