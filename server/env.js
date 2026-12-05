// Loads server/.env no matter which folder the server is started from
// (npm start in the Her folder, or npm run dev in the server folder).
// On Render there is no .env file: the key comes from its Environment settings.
import dotenv from 'dotenv'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const here = path.dirname(fileURLToPath(import.meta.url))
dotenv.config({ path: path.join(here, '.env'), quiet: true })
