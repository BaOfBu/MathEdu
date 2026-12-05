import { Router } from 'express'
import { mutate } from '../lib/db.js'
import { newId } from '../lib/auth.js'
import { requireAuth } from '../lib/middleware.js'
import { getRoleDisplayName } from '../lib/roles.js'
import { logActivity } from '../lib/activity.js'
import type { Post } from '../types.js'

const router = Router()

router.use(requireAuth)

router.get('/', (_req, res) => {
  const posts = [...mutate((db) => db.posts)].sort((a, b) => b.createdAt - a.createdAt)
  res.json({ posts })
})

router.post('/', (req, res) => {
  const { title, hashtags, content, image } = req.body as {
    title?: string
    hashtags?: string
    content?: string
    image?: string
  }
  if (!hashtags || !hashtags.includes('#')) {
    res.status(400).json({ error: 'Vui lòng nhập ít nhất một hashtag bắt đầu bằng dấu #.' })
    return
  }
  const user = req.user!
  const post: Post = {
    id: newId('post'),
    title: (title ?? '').trim(),
    hashtags: (hashtags ?? '').trim(),
    content: (content ?? '').trim(),
    image,
    authorUid: user.uid,
    authorName: user.name,
    authorRole: getRoleDisplayName(user),
    createdAt: Date.now(),
  }
  mutate((db) => {
    db.posts.unshift(post)
  })
  logActivity(`Đăng bài viết diễn đàn: "${post.title}"`, user, 'post')
  res.json({ post })
})

export default router
