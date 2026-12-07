import type { AuthConfig } from 'convex/server'
import { env } from './_generated/server'

const projectId = env.FIREBASE_PROJECT_ID

export default {
  providers: [{
    type: 'customJwt',
    applicationID: projectId,
    issuer: `https://securetoken.google.com/${projectId}`,
    jwks: 'https://www.googleapis.com/service_accounts/v1/jwk/securetoken@system.gserviceaccount.com',
    algorithm: 'RS256'
  }]
} satisfies AuthConfig
