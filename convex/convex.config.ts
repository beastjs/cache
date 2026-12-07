import { defineApp } from 'convex/server'
import { v } from 'convex/values'

export default defineApp({
  env: { FIREBASE_PROJECT_ID: v.string() }
})
