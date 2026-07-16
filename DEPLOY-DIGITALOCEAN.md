# Deploying AFYA (ported from CareMatch) on DigitalOcean

This is the full TypeScript app: React client + tRPC/Express server + Drizzle ORM on **MySQL**.
It has been unhooked from the Manus platform (self-hosted auth, own DB, own optional providers).

## 1. Create a MySQL database
1. DigitalOcean → **Databases → Create** → **MySQL**. Smallest plan is fine to start.
2. When ready, open it → **Connection details → Connection string**. It looks like:
   `mysql://doadmin:PASSWORD@db-mysql-xxx.ondigitalocean.com:25060/defaultdb?ssl-mode=REQUIRED`
3. Drizzle needs SSL. Use this `DATABASE_URL` form (note the JSON ssl param):
   `mysql://doadmin:PASSWORD@HOST:25060/defaultdb?ssl={"rejectUnauthorized":true}`

## 2. Push the code to GitHub
Upload this whole project to a repo (or a folder in your existing one). Do NOT commit `.env`.

## 3. Create the App (App Platform)
1. **Create App** → your GitHub repo → set **Source Directory** to wherever this project's root is
   (the folder containing `package.json`).
2. It should detect a **Node service**. Set:
   - **Build command:** `npm install && npm run build`
   - **Run command:** `npm start`
   - **HTTP port:** `8080`
3. **Environment variables** (see `.env.example` for the full list). Minimum to boot:
   - `NODE_ENV` = `production`
   - `PORT` = `8080`
   - `DATABASE_URL` = your MySQL string from step 1 (Encrypt ON)
   - `JWT_SECRET` = long random string (Encrypt ON)
   - `VITE_APP_ID` = `afya`
4. Deploy.

## 4. Create the database tables
The schema lives in `drizzle/schema.ts`. After the first deploy, run migrations from the App
**Console** tab:
```
npm run db:push
```
(If `db:push` needs the DB URL and it's already in env, it will use it.)

Then seed reference data as needed, e.g.:
```
node server/seed-specialties.mjs
node server/seed-kenya-pharmacies.mjs
node server/init-admin.mjs
```
(`init-admin.mjs` uses ADMIN_USERNAME / ADMIN_PASSWORD env vars to create the first admin.)

## 5. Log in
Auth is now **email + password** (self-hosted). Visit `/custom-signup` to create an account, or
`/custom-login` to sign in. The old Manus OAuth is removed.

## Optional features — add keys to enable
All of these degrade gracefully if left unset (the feature is simply disabled):
- **AI provider matching / chat:** `LLM_API_KEY` (+ `LLM_API_URL`, `LLM_MODEL`) — OpenAI-compatible.
- **Email (password reset / verification):** `SMTP_HOST/PORT/USER/PASSWORD`, `EMAIL_FROM`.
- **Maps (clinic/pharmacy maps):** `GOOGLE_MAPS_API_KEY` (server) and `VITE_GOOGLE_MAPS_API_KEY` (client).
- **File uploads:** `S3_ENDPOINT/REGION/BUCKET/ACCESS_KEY/SECRET_KEY` (S3 or DO Spaces).
- **Video:** uses Jitsi (`@jitsi/react-sdk`) — works against the public Jitsi by default; point to your own for production.

## Notes / honest caveats
- This is a large app freshly ported off Manus. The **first DigitalOcean build may surface TypeScript
  errors** (leftover references, type mismatches). Read the build log and fix iteratively — that is
  expected for a migration of this size, not a sign something is broken.
- Payments, the licensed drug database, real pharmacy verification against the PPB register, and the
  Kenyan regulatory approvals are still required before real patients — keep this demo-only until then.
