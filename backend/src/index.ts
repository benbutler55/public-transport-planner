import 'dotenv/config'
import express from 'express'
import cors from 'cors'
import { analyseLocation } from './routes/analyse.js'

const app = express()
const port = parseInt(process.env.PORT ?? '3001')

const allowedOrigins = (process.env.CORS_ORIGINS ?? 'http://localhost:5173')
  .split(',')
  .map(o => o.trim())

app.use(cors({ origin: allowedOrigins }))
app.use(express.json({ limit: '1mb' }))

app.get('/health', (_req, res) => {
  res.json({ status: 'ok' })
})

app.post('/api/analyse', analyseLocation)

app.listen(port, () => {
  console.log(`Backend running on port ${port}`)
})
