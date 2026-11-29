# Daily log (newest first)

## 2026-11-30: release process
The owner chose GitHub srijan24bajpai-source to publish. Releases are reviewed on the owner's Mac and committed by that account to its private copy (remote `release`), then deployed. Cloud builds merge to srijancreater/dhagadesk and wait for a release.

## 2026-11-30: publishing blocked
Vercel blocked the Rent receipt deployment: the commit author (GitHub srijancreater) has no permission on the Vercel project. Merged on main, not live. Owner must link the accounts. Do not strip git data or change commit authors to get past this.

## 2026-11-29: Rent receipt (cloud run)
Why: many salaried tenants submit rent proof to employers around December to March; several vendor sites (ClearTax, NoBroker, Housing.com, Tax2win, BankBazaar) offer generators, so demand exists but evidence is secondary (vendor pages, no volume data). Google autocomplete was blocked from this environment, so wording and volume are unchecked. This tool states no tax rule, rate or deadline: sources disagreed on deadlines (31 Jan vs 31 Dec vs Jan to Mar) and I did not verify the landlord PAN threshold, so the page only says to ask the employer. Sources (one search, not 3 dated sources, so no rule shipped): cleartax.in/save/rent, scripbox.com/plan/download-rent-receipt, tax2win.in/tax-tools/rent-receipt, hexahome.in, calcwise.finance.
Bank rate check: one search result (BankBazaar) says the repo rate was raised to 5.50% on 7 Oct 2026; DueDesk's bank rate of 5.75% is consistent with that. Single source, owner should confirm on rbi.org.in. Next MPC meeting 2 to 4 Dec 2026 may change it.
Tested: unit tests (amount in words, month rollover over year end, bad input); browser at 375px and 1280px: 12 receipts drawn, typed HTML shown as text, bad rent shows message and disables print, no sideways scroll, no console errors.
Not tested: real print or PDF output, Android app. No Pro feature (none worth charging for yet). Owner session fixed: day 31 in short months, invalid days now rejected, receipts no longer split across printed pages.

## 2026-11-29: Pro statement, guides, search
Added a paid month-by-month interest statement (tested live with a test pass; total matches the calculator), four guides, share buttons, structured data, IndexNow (15 pages accepted, 202). Play listing draft in docs/play. Posts drafted, none posted.

## 2026-11-29: Razorpay test mode on
Real checks: payment link created, unpaid and wrong-reference verify refused, unknown payment refused. Found that Razorpay's payment_id filter returns unrelated links; restore now matches the order itself. A test card payment completed, the buyer returned, Pro turned on and the paid notice was created; tampered passes and wrong payers are refused. Restore now takes email or phone. Restore with the real payer's phone succeeded (200). Its result now shows next to the button. Not yet checked: a refund, real UPI (test QR codes cannot be paid). Test mode allows 30 links; each Buy click uses one, so do not click Buy in routine checks.

## 2026-11-29: Form photo, UPI QR, Quotation maker
Why: Google autocomplete for India completes to "photo resize for gds post office / pan card / ccc form", "upi qr code generator with amount", "quotation format in excel with gst". This shows wording people use, not volume. Many tools exist for each, so ranking will be slow.
Tested: unit tests; browser: a saved photo decoded at 413x531 under 50 KB, signature inside 10 to 20 KB, QR decoded to the exact payment link with a Hindi name, quotation totals in tests, no sideways scroll at 375 px, no console errors.
Not tested: saving, printing and photo picking inside the Android app (the API 37 emulator kept hanging). Test these on a phone before any Play upload.
Skipped: gratuity calculator (sources conflict on 11-month contracts).
Also added: sitemap, robots.txt, canonical and share tags. The QR library is qrcode-generator 1.4.4, MIT.

## 2026-11-29: Cloudflare readiness
Checkout moved to Razorpay's hosted page (payment links). Tested with a stub and in Cloudflare's local runtime; not yet with real Razorpay test keys. Not deployed: owner chose to stay on Vercel. Netlify rejected (about 20 free deploys a month); Deno Deploy ends April 2027; Render free is not for production.

## 2026-11-29: DueDesk
Why: late payment came up for freelancers; the 45-day and interest rules exist and the bank rate changed on 7 October. Evidence is secondary (no search-volume data). Calculators exist; DueDesk adds the invoice list, reminders and notice.
Also considered: labour-code salary calculator (many already exist), DPDP compliance (not researched enough).
Name note: "Kaamkit" was dropped because KaamKit already exists. Always check name.vercel.app, Play and the web.

## 2026-11-30: cloud publishing gate tested
A change to payment code was blocked; this log entry went through.
