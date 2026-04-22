import { createNodeMiddleware, createProbot } from 'probot'
import type { IncomingMessage, ServerResponse } from 'http'
import app from '../../src/index'

const probot = createProbot()

const handler = createNodeMiddleware(app, {
  probot,
  webhooksPath: '/api/github/webhooks',
})

// Vercel consumes the body stream before it reaches Probot/octokit.
// Buffer it and expose as req.body (string) so @octokit/webhooks uses the
// exact original bytes for HMAC signature verification.
export default async function (req: IncomingMessage, res: ServerResponse) {
  const chunks: Buffer[] = []
  for await (const chunk of req) {
    chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk))
  }
  ;(req as any).body = Buffer.concat(chunks).toString('utf-8')

  return handler(req, res, () => {
    res.statusCode = 404
    res.end('Not found')
  })
}
