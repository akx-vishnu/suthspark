# ⚡ SuthSpark - Complete Supabase Setup Guide

This guide walks you step-by-step through setting up your free Supabase backend for **SuthSpark**, connecting it to the app, and seeding it with real verified profiles.

---

## 📌 Step 1: Create a Free Supabase Project

1. Go to [https://supabase.com](https://supabase.com) and log in (or sign up with GitHub/Email).
2. In the Supabase Dashboard, click **New Project**.
3. Fill in the project details:
   - **Name**: `SuthSpark`
   - **Database Password**: Choose a strong password and save it somewhere safe.
   - **Region**: Choose a region close to your users (e.g. `Mumbai (ap-south-1)` or `Singapore`).
   - **Pricing Plan**: Free Tier ($0/month).
4. Click **Create new project** and wait ~1-2 minutes for the database to provision.

---

## 🔑 Step 2: Get Your Project URL & Anon Key

1. In your project dashboard, click on the **Project Settings** icon (gear icon at the bottom left) or go to **API Settings**:
   - `Settings` ➔ `API` (or `Project Settings` ➔ `Configuration` ➔ `API Keys`).
2. Copy these two values:
   - **Project URL** (e.g. `https://xyzcompany.supabase.co`)
   - **anon public key** (long JWT string under `Project API keys`)

---

## 📁 Step 3: Create `.env.local` in your Project Root

In the root of your `SuthSpark` folder (where `package.json` is located), create a file named `.env.local`:

```env
# Next.js Supabase Environment Variables
NEXT_PUBLIC_SUPABASE_URL=https://your-project-id.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-actual-anon-key-here
```

*(Replace the values with the URL and Anon Key you copied from Step 2).*

---

## 🗄️ Step 4: Run the Database Schema (SQL Editor)

1. In your Supabase Dashboard, click on the **SQL Editor** tab (icon with `>_` on the left sidebar).
2. Click **New query** (or `+`).
3. Open the file [`supabase/migrations/00000000000000_schema.sql`](./supabase/migrations/00000000000000_schema.sql) from this project.
4. Copy the entire contents of that file and paste it into the Supabase SQL editor.
5. Click **Run** (or `Ctrl+Enter`).
6. You should see `Success. No rows returned`.

> 💡 **What this created**:
> - Tables: `profiles`, `photos`, `interests`, `swipes`, `matches`, `messages`, `blocks`, `reports`, `consents`, `verification_requests`
> - Automatic match creation trigger on reciprocal sparks
> - Complete Row Level Security (RLS) policies
> - Storage buckets: `public_photos` (public) and `verification_docs` (private)
> - Realtime replication publication for instant messaging!

---

## 🌱 Step 5: Seed Demo Profiles & Verified Colleagues

1. In the Supabase **SQL Editor**, click **New query**.
2. Open [`supabase/seed.sql`](./supabase/seed.sql) from this project.
3. Copy the entire contents and paste into the editor.
4. Click **Run**.
5. You should see `Success`.

> 💡 **What this created**:
> - 6 verified demo profiles across Mumbai, Navi Mumbai, Bangalore, Gurugram, Chennai, and Hyderabad.
> - High-quality real portrait photos from Unsplash (no broken placeholders).
> - Interests, conversation starters, and verified badge credentials.
> - 2 demo accounts for 1-click testing:
>   - `ananya.sharma@example.com` (password: `demo123456`)
>   - `rohit.verma@example.com` (password: `demo123456`)

---

## 🔐 Step 6: Auth Settings (Smooth Testing)

1. In your Supabase Dashboard, go to **Authentication** ➔ **Providers**.
2. Under **Email**:
   - Ensure **Enable Email provider** is turned **ON**.
   - For fast local testing, under **Confirm email**, you can temporarily turn **OFF** `Confirm email` so accounts are verified immediately upon sign-in.
3. *(Optional)* If you want to use Phone SMS OTP, enable **Phone** provider (requires Twilio, MessageBird, etc.). For development, Email OTP and password demo accounts work out of the box.

---

## 📡 Step 7: Verify Realtime Replication

1. In your Supabase Dashboard, go to **Database** ➔ **Replication**.
2. Under `Source`, click `supabase_realtime` (or `tables`).
3. Verify that `messages` and `matches` have replication enabled (this was done automatically by the SQL schema in Step 4).

---

## 🚀 Step 8: Test the Whole App

Now start your Next.js app (or use the running dev server):
```bash
npm run dev
```

1. Open `http://localhost:3000` (or your ngrok link).
2. Click **Sign In**.
3. You can either:
   - Click **Login as Ananya** or **Login as Rohit** for instant 1-click verified login!
   - Or enter your personal email to receive a real one-time OTP code!
4. **Discover Page (`/discover`)**:
   - Swipe Right (Spark) or Swipe Left (Pass).
   - Undo your last pass with the undo button.
   - When a reciprocal spark occurs, the celebration screen pops up!
5. **Sparks Page (`/sparks`)**:
   - View mutual sparks with badges and timestamps.
   - Click any match to enter their chat room.
6. **Chat Room (`/chats/[matchId]`)**:
   - Send and receive real-time messages using Supabase Realtime!
   - Unmatch, block, or report with full safety workflows.
7. **Profile Page (`/profile`)**:
   - Pause Profile (hides you from Discover).
   - Hide from Team.
   - Access **Community Guidelines**, **Privacy Policy**, and **Terms of Use**.
   - Download Your Data (export your data as a JSON file).
   - Permanent account and photo deletion.
8. **Onboarding & Verification Flow (`/onboarding`)**:
   - Sign up with a new email/phone.
   - 4-point consent check.
   - Personal details & office location.
   - Sutherland ID capture + Live selfie + Instagram handle.
   - Real photo uploads saved directly to Supabase Storage.
   - Live pending verification screen with polling and a "Quick Approve (Dev Mode)" shortcut!

---

## 🛡️ Architecture & Security Summary

| Feature | Implementation |
|---|---|
| **Auth** | Supabase Auth SSR with HTTP-only cookies and OTP / password |
| **Database** | PostgreSQL with Row Level Security (RLS) on all 10 tables |
| **Storage** | Supabase Storage (`public_photos` & `verification_docs`) |
| **Realtime** | Supabase Realtime Postgres Changes WebSocket channels |
| **Privacy** | App-level encryption support, 7-day auto-purge for ID docs, one-tap data export and hard delete |
