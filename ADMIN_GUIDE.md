# Owner Admin Guide — Portfolio CMS Studio

Simple guide for managing every part of your portfolio safely without touching code.

> **সংক্ষিপ্ত বাংলা নির্দেশিকা:** আপনার গোপন অ্যাডমিন লিংকে গিয়ে লগইন করে সাইটের যেকোনো লেখা, ছবি, প্রজেক্ট, অভিজ্ঞতা বা CV বদলাতে পারবেন। লাইভ করার আগে সবসময় **Preview Draft** দেখে নিয়ে তবেই **Publish Changes** চাপবেন।

---

## 1. Opening & Signing In to Your Hidden Studio

1. Open your secret URL:
   `https://mdjakerullahchowdhurynahin.vercel.app/<YOUR_ADMIN_PATH>`
   *(Bookmark this URL privately. Do not share it or post screenshots showing the browser address bar.)*
2. Enter your admin email (`nahinchowdhuryfci@gmail.com`) and password, then click **Sign in**.
3. Sessions automatically sign out after **30 minutes of inactivity** or **12 hours total**. You can also sign out from all browsers anytime using **Sign out all devices** at the bottom-left of the Studio sidebar.

> **বাংলা:** আপনার গোপন URL বুকমার্কে সেভ করে রাখুন। কেউ `/admin`, `/login`, `/dashboard` লিখলেও সাধারণ 404 পেজ দেখবে।

---

## 2. How Editing, Previewing & Publishing Work (Draft Workflow)

Your CMS keeps two copies of your content: **Draft** (your work-in-progress) and **Published** (what visitors see).

1. Select any section in the left sidebar (for example **Hero & Metrics**, **Experience Timeline**, or **Projects & Categories**).
2. Make edits and click **Save** — changes are saved immediately into **Draft**, while the live public site stays untouched.
3. Click **Preview Draft** in the top bar to open `/` in a private Draft Mode tab and inspect how your changes look in Dark and Light modes.
4. When everything looks right, click **Publish Changes**, optionally add a short note (e.g., *"Updated SkyVAT count and Q4 role"*), and click **Publish Now**.
   - Visitors see updates within seconds.
   - An immutable snapshot is saved inside **Revision History**.
5. Made edits you want to cancel? On **Dashboard & Sections**, click **Discard Unsaved Drafts** to reset Draft back to what is currently live.

> **বাংলা:** যেকোনো পরিবর্তন প্রথমে **Draft**-এ সেভ হয়। **Preview Draft** দিয়ে নিজে দেখে নিশ্চিত হয়ে **Publish Changes** চাপলেই কেবল লাইভ সাইটে যাবে।

---

## 3. Common Tasks

### Edit Text, Links, Bullets & Rich Text
- Bold, italic, inline code, highlight accent (`<em>`), and safe links (`https://`, `mailto:`, `tel:`, `#section`) are available in rich-text fields.
- To reorder items (nav links, stats, projects, experience roles, gallery cards, or even whole sections on the Dashboard), drag items using the **`⋮⋮`** handle.
- Use **Hide / Show** to temporarily hide a card or section without deleting it.
- Deleted list items show an **Undo** toast at the bottom-right corner if you want to bring them right back.

### Swap Profile Photo or Add Gallery / Project Screenshots
1. Open **Hero & Metrics** -> **Choose / Upload Profile Photo**, **QA Artifacts Gallery**, or open any project's **Edit / Screenshots** modal.
2. Upload JPG/PNG/WebP (automatically resized and converted to WebP in your browser) or SVG (automatically sanitized for security). Alt text is required for accessibility.
3. Images currently used by a section or project cannot be deleted accidentally — replace them first before deleting old assets in **Media Library**.

### Upload & Switch Your Active CV PDF
1. Open **CV Manager** in the sidebar.
2. Upload a `.pdf` file, enter a version label (e.g., *"2026 SQA Resume"*), confirm the automatic download filename (e.g., `SQA_Engineer_Md_Jaker_Ullah_Chowdhury_Nahin.pdf`), and keep **Set as Active Live CV** checked.
3. Click **Upload CV PDF**. Every "Download CV" button across your entire site (`/cv`) updates automatically.

---

## 4. Rollback & Backups

- **Revision History:** Every publish creates a versioned snapshot (`v1`, `v2`, ...). Click **Restore to Draft** on any older version to load it into Draft, preview it, and re-publish cleanly.
- **Backup & Restore:** Download a complete JSON backup anytime via **Download Backup JSON**. You can paste a backup file and click **Run Dry-Run Check** to validate counts before applying it to Draft.

> **বাংলা:** কোনো ভুল হলে **Revision History** থেকে আগের যেকোনো ভার্সন এক ক্লিকে Draft-এ ফিরিয়ে আনতে পারবেন।

---

## 5. Security & Recovery Procedures

### If Your Secret Admin URL (`ADMIN_PATH`) Is Leaked
1. Generate a new 32-character URL-safe string:
   ```bash
   node -e "console.log(require('crypto').randomBytes(24).toString('base64url'))"
   ```
2. Open **Vercel Dashboard -> Settings -> Environment Variables**, update `ADMIN_PATH` with the new value, and click **Redeploy**.
3. Wait ~1 minute — the old URL immediately starts returning a generic 404, and only the new URL opens your Studio.

### Changing or Resetting a Forgotten Password
1. Since public sign-up and self-serve password reset forms are intentionally disabled, reset your password securely inside **Supabase Dashboard -> Authentication -> Users**.
2. Click the three-dot menu (`...`) next to your admin email (`nahinchowdhuryfci@gmail.com`) and choose **Update password / Send recovery** from Supabase directly.
3. Afterwards, open Studio and click **Sign out all devices** if you want to invalidate older sessions.

> **বাংলা:** গোপন লিংক অন্য কেউ জেনে গেলে Vercel-এ `ADMIN_PATH` বদলে Redeploy করলেই আগের লিংক বন্ধ হয়ে যাবে। পাসওয়ার্ড ভুলে গেলে Supabase Dashboard -> Authentication -> Users থেকে সহজেই রিসেট করতে পারবেন।
