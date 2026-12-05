import { Router } from 'express'
import { listPosts, createPost } from '../lib/db.js'
import { newId } from '../lib/auth.js'
import { requireAuth } from '../lib/middleware.js'
import { asyncHandler } from '../lib/asyncHandler.js'
import { getRoleDisplayName } from '../lib/roles.js'
import { logActivity } from '../lib/activity.js'
import type { Post } from '../types.js'

const router = Router()

router.use(requireAuth)

router.get(
  '/',
  asyncHandler(async (_req, res) => {
    const posts = (await listPosts()).sort((a, b) => b.createdAt - a.createdAt)
    res.json({ posts })
  }),
)

router.post(
  '/',
  asyncHandler(async (req, res) => {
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
    await createPost(post)
    await logActivity(`Đăng bài viết diễn đàn: "${post.title}"`, user, 'post')
    res.json({ post })
  }),
)

export default router
