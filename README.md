# SuthSpark

A mobile-first, highly romantic matching web app (PWA) built specifically as an independent project for employees of Sutherland.

## Tech Stack
- **Framework**: Next.js (App Router) + TypeScript
- **Styling**: Tailwind CSS
- **Animation**: Framer Motion
- **Backend & Auth**: Supabase (Auth, Postgres, Realtime, Storage)
- **PWA**: standard `manifest.json` and installable standalone mode.

## Setup Instructions
1. `npm install`
2. Rename `.env.example` to `.env.local` and add your Supabase keys.
3. Run `npm run dev` to start the local development server at `http://localhost:3000`.

## Supabase Deployment
1. Create a new Supabase project.
2. Run the SQL script found in `supabase/migrations/00000000000000_schema.sql` in your Supabase SQL editor.
3. (Optional) Run `supabase/seed.sql` to populate some test data.
4. Set up two Storage Buckets: 
   - `public_photos` (publicly readable, for profile pictures)
   - `private_verifications` (strictly private, for ID cards and selfies)

## Vercel Deployment
1. Connect your GitHub repository to Vercel.
2. Add the environment variables from your `.env.local` to the Vercel project settings.
3. Deploy!

---

## Legal & Compliance Risks (Review with a Lawyer)

Since SuthSpark is an independent, unofficial community app, the operator assumes several legal risks, particularly regarding data privacy and intellectual property. **Please consult an Indian legal professional regarding the following:**

1. **Trademark and Affiliation**: 
   - Ensure the name "SuthSpark" does not infringe on Sutherland's trademark.
   - The disclaimer ("independent, unofficial") must be legally sufficient to protect you from claims by the company that you are misrepresenting them or acting as an unauthorized HR agent.
2. **Data Protection (DPDP Act 2023 / GDPR principles)**:
   - **ID Collection**: Collecting employee IDs is highly sensitive. You are acting as a Data Fiduciary. Ensure you have documented, explicit consent and strict data minimization (the 7-day auto-delete rule is good, but must be strictly enforced).
   - **Data Breach Liability**: You are personally responsible if the private ID verification bucket is breached.
3. **Sensitive Optional Data**:
   - Collecting Religion, Caste, and Political views requires elevated consent and extreme care. Encrypting these at the database level is required, but you must also ensure your privacy policy explicitly covers them.
4. **User Safety and Liability**:
   - In a dating app context, you could face liability for harassment or harm that occurs on or as a result of the platform. Ensure your Community Guidelines and Terms of Use strongly disclaim liability while providing a robust reporting mechanism.
5. **Employment Contract Restrictions**:
   - Review your own employment contract. Building an app specifically targeting your coworkers might violate company policies regarding non-solicitation, use of company name, or running parallel ventures.
