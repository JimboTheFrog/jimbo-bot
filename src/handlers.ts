import { Probot } from 'probot'
import { generateReply } from './markov'

const ALLOWED_USERS = new Set(['dylanlangston'])
const OUR_BOT_LOGIN = 'jimbothefrog[bot]'

function hasMention(text: string | null | undefined): boolean {
  return (text ?? '').toLowerCase().includes('@jimbothefrog')
}

function isOtherBot(login: string, type: string): boolean {
  return type === 'Bot' && login.toLowerCase() !== OUR_BOT_LOGIN
}

export function register(app: Probot): void {
  // Issue and PR comments
  app.on('issue_comment.created', async (context) => {
    const { comment, issue, sender } = context.payload

    // Respond to other bots commenting on PRs that JimboTheFrog created
    if (isOtherBot(sender.login, sender.type)) {
      const isPR = 'pull_request' in issue
      const isOurPR = issue.user?.login?.toLowerCase() === OUR_BOT_LOGIN
      if (isPR && isOurPR) {
        await context.octokit.issues.createComment(
          context.issue({ body: generateReply() })
        )
      }
      return
    }

    // Respond to @JimboTheFrog mentions from allowed users
    if (hasMention(comment.body) && ALLOWED_USERS.has(sender.login)) {
      await context.octokit.issues.createComment(
        context.issue({ body: generateReply() })
      )
    }
  })

  // Issue body mentions (opened only to avoid double-replies on edits)
  app.on('issues.opened', async (context) => {
    const { issue, sender } = context.payload
    if (hasMention(issue.body) && ALLOWED_USERS.has(sender.login)) {
      await context.octokit.issues.createComment(
        context.issue({ body: generateReply() })
      )
    }
  })

  // PR body mentions
  app.on('pull_request.opened', async (context) => {
    const { pull_request, sender, repository } = context.payload
    if (hasMention(pull_request.body) && ALLOWED_USERS.has(sender.login)) {
      await context.octokit.issues.createComment({
        owner: repository.owner.login,
        repo: repository.name,
        issue_number: pull_request.number,
        body: generateReply(),
      })
    }
  })

  // Inline PR review comments
  app.on('pull_request_review_comment.created', async (context) => {
    const { comment, pull_request, sender, repository } = context.payload
    if (hasMention(comment.body) && ALLOWED_USERS.has(sender.login)) {
      await context.octokit.issues.createComment({
        owner: repository.owner.login,
        repo: repository.name,
        issue_number: pull_request.number,
        body: generateReply(),
      })
    }
  })
}
