import { env } from './config/env'
import { buildServer } from './server'

const app = buildServer()

app
  .listen({ port: env.PORT, host: '0.0.0.0' })
  .then(() => {
    app.log.info(`api_listening:${env.PORT}`)
  })
  .catch((err: unknown) => {
    app.log.error({ err }, 'api_failed_to_start')
    process.exit(1)
  })
