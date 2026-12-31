# Going live

## Host: Vercel (owner's choice, 2026-11-29)
Deploy with `npm run deploy`. The project is on Hobby, which Vercel's terms (section 4) limit to personal or non-commercial use. Before taking real money, upgrade to Vercel Pro. Until then leave `ALLOW_LIVE_PAYMENTS` unset; live keys stay off without it.

## Payments (Razorpay)
Buyers pay on Razorpay's own page; card details never reach this site.
1. Switch the dashboard to Test Mode before creating a key. The existing LIVE key serves upsc-prep-official.vercel.app: regenerating it can break that site's payments.
2. Run `scripts/add-test-keys.sh`. It takes the test key privately, checks it with Razorpay and saves it to Vercel. Then run `npm run deploy`.
3. Open `/pricing/?test=1` (and `/business/?test=1`) to enable test-mode buttons (regular visitors see "Payments open soon" while in test mode). Make a test purchase for ₹49 Unlock, ₹299 Pro, or a Business plan, create a notice, restore the pass, refund it in Razorpay and confirm the notice stops working.
4. Optional webhook: add `https://srijanhub.vercel.app/api/webhook` in Razorpay Dashboard > Webhooks (`payment_link.paid`, `payment.captured`, `refund.created`) and save `RAZORPAY_WEBHOOK_SECRET` in Vercel.
5. The account has an approved website and a live key, so it looks activated. Add https://srijanhub.vercel.app as an additional website (dashboard says 24 to 48 hours; Razorpay's docs limit this to e-commerce). Do this after the contact page has a real address. Reason to paste:
   > Srijan Hub (srijanhub.vercel.app), run by ASR Services Private Limited, is a website of small software tools for freelancers and small businesses in India. The tools are free to use. Customers can buy an optional one-year digital pass, Srijan Hub Pro, for a single payment of 299 rupees, which unlocks formal payment demand notices. Delivery is online and immediate after payment. The site publishes pricing, contact, privacy, terms and refund pages. Payments are made on a Razorpay payment page.
   Razorpay refused "ASR Services" as the brand name (29 Nov 2026): it must match the account's business name or an approved website. The site says ASR Services and the account does not, The owner chose to leave Razorpay unchanged; the pricing and terms pages tell buyers the checkout name can differ. Before live payments, get the company's directors to agree in writing, and have an accountant confirm who should receive the money.
6. Upgrade to Vercel Pro, put in live keys, then `vercel env add ALLOW_LIVE_PAYMENTS production` with `yes`, and deploy.

Never paste a key into chat or commit one.

`worker.js` and `wrangler.jsonc` are an unused Cloudflare option, kept in case you move later.

## Play Store
One app, all tools. Google rejects many small similar apps, so new tools ship as updates.
The Android build has no checkout and no link to one. Selling digital features through Razorpay inside it would need Google's India alternative billing programme and its fees.
1. Open a Play Console account (identity check and fee).
2. Create an upload key, keep a backup of it, sign `android/app/build/outputs/bundle/release/app-release.aab`.
3. Fill in the listing, data safety form (no data collected) and privacy URL https://srijanhub.vercel.app/privacy/ .
4. A personal account made after 13 Nov 2023 needs a closed test: 12 testers opted in for 14 days running.
5. Apply for production. Raise `versionCode` for each update.

## Keep current
`src/tools/duedesk/calc.js` holds the RBI bank rate. It was last set to 6.25% (RBI, 4 December 2026); check it after each RBI policy decision.
