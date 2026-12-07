import { parseArgs } from 'node:util'
import { getFirebaseUser } from '../../src/lib/firebase-admin/admin-core'

const usage = `Usage:
  bun run fb:claims:check --email <email>
  bun run fb:claims:check --uid <uid>`

async function main() {
  const { values } = parseArgs({
    options: {
      uid: { type: 'string' },
      email: { type: 'string' },
      help: { type: 'boolean', short: 'h' }
    }
  })
  const { uid, email, help } = values

  if (help) {
    console.log(usage)
    return
  }

  if ((uid === undefined) === (email === undefined) || !(uid ?? email)?.trim()) {
    throw new Error('Provide exactly one of --uid or --email with a non-empty value.')
  }

  const user = await getFirebaseUser({ uid, email })

  console.log(
    JSON.stringify(
      {
        uid: user.uid,
        email: user.email ?? null,
        customClaims: user.customClaims ?? {}
      },
      null,
      2
    )
  )
}

void main().catch((error: unknown) => {
  console.error(error instanceof Error ? error.message : 'Failed to look up Firebase custom claims.')
  process.exitCode = 1
})
