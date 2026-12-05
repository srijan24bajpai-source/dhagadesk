# Daily log (newest first)

## 2026-12-05 (cloud run, 2): Split bills
Bank rate check (reported first): matches. RBI MPC of 4 Dec 2026 raised repo to 6.00%, Bank Rate and MSF 6.25% (Statesman, Finnovate, Univest, Angel One in search today; the earlier log checked rbi.org.in directly). src/tools/duedesk/calc.js already has 6.25% from 4 December 2026. Not changed. Today's search shows only secondary pages; rbi.org.in not opened from here.
Why: year-end trips, weddings and shared flats leave groups asking who owes whom. Search (5 Dec 2026): ten or more "Splitwise alternative" pages for India (Splitkaro, SpendSync, FairShare, TheHisaab, FamZam, Split Circle, Budjet and others) say Splitwise's free plan caps expenses per day (sources say 3, 4 or 4 to 5, so no number is used). All are competitor marketing, so this is demand evidence by crowding, not volume. Google autocomplete returned nothing from this environment (wording unchecked). Name not checked on Google Play or name.vercel.app. The tool states no rate, rule or deadline: the user types every name and amount, so no 3-source rule was needed.
Trend and AI check: SIM-binding for messaging apps due 31 Dec 2026 (Particle, EconoTimes, Newsbytes, India Weekly) is a company compliance matter, no tool; tax deadlines come from one blog only, not shipped. AI items found are Oct 2026 or older (ChatGPT in Chrome, Gemini Personal Intelligence April 2026), nothing a device-only tool can add. No Pro feature: nothing yet worth charging for.
Tested: 9 unit tests (people parsing, equal split, leftover paise never lost, some people sharing, fewest payments cancel all balances and nobody both pays and receives, settled case, bad input, typed HTML kept as text, no network or innerHTML); npm test 115 pass; build ok. Browser (Chromium, built site) at 375 px and 1280 px: 4000 split three ways gives correct payments, unticking a person gives 1,333.33 each, typed HTML name shown as text with no injected element, negative amount and over-long name show a message, no sideways scroll, no console errors. Not tested: copy button on a real phone, Android app, Hindi, print, large groups beyond unit tests.

## 2026-12-05 (cloud run): Wedding budget
RBI BANK RATE DIFFERS (reported first, DueDesk NOT changed): RBI's own X post (x.com/RBI, 4 Dec 2026), taxguru.in, Testbook, Univest, Collegesimplified, Meyka and others agree the 4 Dec 2026 MPC raised repo 50 bps to 6.00%, MSF and Bank Rate to 6.25%, SDF 5.75%. src/tools/duedesk/calc.js has DEFAULT_BANK_RATE 5.75 as of 7 October 2026, so DueDesk now under-states interest. Owner must confirm on rbi.org.in (not opened directly from here) and update it. Owner was notified.
Why: wedding season (CAIT projected about 52 lakh weddings 21 Nov to 15 Dec 2026, Daily Pioneer and newkerala 20 Nov 2026, from the 1 Dec log; weddings continue into early 2027) and families keep costs in chats and notebooks; the backlog listed a wedding budget planner and the earlier skip reason (needs rates) is removed by letting the user type every amount. Evidence is a trade-body projection and no search volume; Google autocomplete returned nothing from this environment. Name not checked on Google Play or name.vercel.app. The tool states no rate, rule or deadline.
Trend and AI check: this week's searches gave only deadline roundups from secondary blogs (belated ITR, GSTR-9, FAST-DS, Aadhaar free email update, all 31 Dec 2026; voter roll claims) with no three agreeing official sources, so none shipped; AI news (ChatGPT daily users in India 73 million per Sensor Tower, Gemini Tasks opened in India, Indian-language models) is vendor and aggregator coverage with nothing a device-only tool can add today. No Pro feature: nothing yet worth charging for.
Tested: 6 unit tests (fixed and per-guest items, paid and due, over budget, two-family split adds up, lakh formatting, bad input, typed HTML kept as text, no network or innerHTML); npm test 97 pass; build ok. Browser (Chromium, built site) at 375 px and 1280 px: totals and split correct, typed HTML shown as text with no injected element, bad guest count shows a message, no sideways scroll, no console errors. Not tested: copy button on a real phone, Android app, Hindi, print.

## 2026-12-04: released Subscription tracker (#12) and its calendar fix (#13), with the held Invoice maker (#11)
Reviewed by hand as data: #13 changes 3 files (calendar file writes one event per charge date for days 29 to 31); no secrets, network calls or unsafe HTML. Guard allowed 3 files; npm test 91 pass; build ok. Browser (dev server) at 1280 px and 375 px: subscription totals and next dates correct, month-end events 31 Dec, 31 Jan, 28 Feb, 31 Mar, 30 Apr in the generated calendar text, day 5 keeps the repeat rule, typed HTML shown as text, negative amount and empty date show a message and disable the calendar button, no sideways scroll, no console errors. Invoice maker smoke check: CGST/SGST total and words correct, typed HTML as text, negative GST refused. Not tested: the calendar file in a real calendar app, print or PDF output.
Known limit: for charge days 29 to 31 the calendar file holds 36 months of dates only (3 events for a yearly plan); the page does not say so.

## 2026-12-04 (cloud run, 2): Subscription tracker calendar fix
Why: no new tool had evidence, so improved an existing tool (not DueDesk) by fixing the bug found in the 4 Dec release review: the calendar file used a repeating rule, and calendars skip dates that do not exist (RFC 5545), so charges on the 29th to 31st got no reminder in short months while the page moved them to month end. Now charge days 29 to 31 (and 29 Feb yearly) are written as one event per charge date for 36 months, matching the page; other days keep the repeating rule.
Research (4 Dec 2026): searches for new rules and deadlines gave only company compliance (SIM-binding by 31 Dec 2026: Inc42, EconoTimes, Devdiscourse), a free Aadhaar email update to 31 Dec 2026 (one source), and Dec 1 rule roundups; none is a tool a person can build on with 3 agreeing sources. No tool built from them. No new AI item found.
Bank rate check (reported first): NOT confirmed. Search shows RBI releases for a Dec 2025 cut to 5.25% and a Feb 2026 hold at 5.25%; the 7 Oct 2026 hike to 5.50% (Bank Rate 5.75%) appears only on BankBazaar in this search, and the 2 to 4 Dec 2026 MPC outcome was not found. DueDesk (5.75%) not changed; owner must check rbi.org.in.
Tested: new unit test (day 31 monthly, 29 Feb yearly, 30th quarterly in short months, day 28 keeps repeat rule); npm test 91 pass; build ok; guard ok. Not tested: a real calendar app, browser check this run, Android app. No Pro feature.

## 2026-12-02 (cloud run): Study planner
Why: board exam season. Evidence: CBSE released the Class 10 and 12 2027 date sheets on 6 Nov 2026 with exams from 16 Feb 2027 (newsonair.gov.in 6 and 7 Nov 2026, Republic World 6 Nov 2026, Careers360 Nov 2026, Oneindia, DTNext: several independent outlets agree). Existing planners found (mysarkarinaukri, onlineresult.in, SATHEE, aimindia) are mostly for government exams or generic; none checked for watermark or sign-up. Google autocomplete returned nothing from this environment, so wording and volume are unchecked. Name not checked on Google Play or name.vercel.app. The tool states no rule, rate or deadline: subjects and dates are typed by the user and the page says to check their own notice. No Pro feature (none worth charging for yet; no paid-feature idea with evidence this run).
Other search: SIM-binding deadline for messaging apps 31 Dec 2026 (Inc42, EconoTimes, Devdiscourse); not a tool a person can act on, not built. No new AI item within 60 days found worth a tool.
Bank rate check: not re-checked from RBI this run; last log says Bank Rate 5.75% matches DueDesk. RBI MPC meets 2 to 4 Dec 2026, so owner should confirm after.
Tested: 8 unit tests (dates, line parsing, hours per day, nothing planned after an exam, hard subject gets more, rest day, bad input, typed HTML kept as text); npm test 66 pass; browser (Chromium, built site) at 375 px and 1280 px: 16 days drawn, typed HTML shown as text with no injected image, impossible date shows a message, no sideways scroll, no console errors. Not tested: real print or PDF output, Android app, Hindi text, a student's view of the plan quality.

## 2026-12-01 (cloud run 3): Resume maker
Why: no strong evidence this run, so judged as a repeated need with no good free tool. A search (Dec 2026) shows many Indian resume builders (WorkIndia, GoodSpace, Masai School list, Shashiworks, StylingCV, jobrise), and Shashiworks and StylingCV say "free" often means a watermark or a paywall at download. These are vendor or blog pages, no volume data, none independent. Google autocomplete returned nothing from this environment. Name not checked on Google Play or name.vercel.app. The tool states no rule, rate or deadline; its tips are general advice, not employer scores. No Pro feature (none worth charging for yet; no paid idea with evidence).
Other searches: AI news found only Nov 2025 free-plan offers (ChatGPT Go, Gemini, Perplexity), nothing new within 60 days; deadlines found (FAST-DS 31 Dec 2026, MCA filings) are tax/company matters, single sources, not built.
Bank rate check (reported first): RBI bulletin and MPC release in search say Bank Rate 5.75% after the 7 Oct 2026 hike (repo 5.50%); matches DueDesk. Some pages show 5.25% / 5.50%, which look like an earlier meeting. MPC meets 2 to 4 Dec 2026 and may change it; owner should confirm after.
Tested: unit tests (cleaning, skills, bullets, tips, bad email and phone, limits, typed HTML kept as text); browser (Chromium, built site) at 375 px and 1280 px: bad email shows a message, typed HTML shown as text with no injected image, no sideways scroll, no console errors. Not tested: real print or PDF output, Android app, Hindi names, real job sites reading the PDF.

## 2026-12-01: PDF size, Signature
Why: Google autocomplete for India: "pdf compress to 200kb / 100kb / 500kb", "signature resize 10 to 20 kb", "signature resize for ssc chsl". Wording, not volume; many rivals upload the file, these do not.
PDF size renders pages with Mozilla pdf.js 4.10.38 (Apache 2.0, in src/assets/pdfjs, scripting off) and rebuilds them as pictures; the page says text, links and digital signatures are lost.
Tested: unit tests; browser: 7.3 MB three-page scan to 469.9 KB and 196.9 KB under 500 and 200 KB limits, page size kept, a text PDF renders, bad file and impossible limit handled; signature on shaded paper cleaned to white and fitted, 2 KB limit and impossible size handled; 375 px. Not tested: locked PDFs, Android app, real portals, real signatures.

## 2026-12-01: fun tools separated
The owner wants Srijan Hub practical only. Secret Santa moved to Srijan Fun (srijanfun.vercel.app), off the hub's list, sitemap and Android app. Remove "secret santa" from the backlog; keep practical ideas.

## 2026-12-01 (cloud run 2): Secret Santa
Why: backlog item with seasonal timing (Christmas in 3 weeks). Evidence is thin: India launches found were from Dec 2025 (IGP "Find My Santa", ElfDesk, Free Press Journal), nothing dated within 60 days, and no volume data. Google autocomplete returned nothing from this environment. Wedding budget planner also looked: rivals WeddingWire, Vedding, Calcnook exist; skipped as it needs rates I cannot verify. The tool states no rule, rate or deadline. Name not checked on Google Play or name.vercel.app. No Pro feature (none worth charging for yet).
Bank rate check: search shows Bank Rate 5.75% after the 7 Oct 2026 hike (BankBazaar, RBI MPC release); matches DueDesk. RBI MPC meets 2 to 4 Dec 2026, so it may change; owner should confirm after.
Tested: 6 new unit tests (names, pairs, valid draws over 300 runs, 3 people, impossible rules, 60 people); browser (Chromium, built site) at 375 px and 1280 px: typed HTML shown as text, reveal and hide work, bad input shows a message, no sideways scroll, no console errors. Not tested: copy button on a real phone, Android app, Hindi text.
Trend note: no tragedies, elections or health topics used.
Owner session: reviewed and checked in a browser at 375 px before release.

## 2026-12-01: video maker
scripts/shorts.mjs records silent vertical videos from the live tools (specs in loop/marketing/shorts.json) and stops if a caption's claim is not true on the page. Five made, none uploaded. The first deploy today failed with "Not authorized" and passed on a plain retry.

## 2026-12-01: Marriage biodata, Leave application
Why: CAIT projects about 52 lakh weddings from 21 Nov to 15 Dec 2026 (Daily Pioneer, newkerala 20 Nov 2026; a trade-body projection). Google autocomplete for India: "marriage biodata maker free", "biodata for marriage format in hindi", "leave application for school / fever / office / wedding", "application for leave in hindi". Wording, not volume; many rivals exist.
Tested: unit tests; browser at 375 px: typed HTML shown as text, photo add and remove, Hindi and English, bad dates, no sideways scroll, no console errors. Not tested: printing, Android app, a Hindi reader's review.
Backlog: 2027 calendar, secret santa draw, wedding budget planner, study timetable, invitation message (all seen in autocomplete).

## 2026-11-30: renamed to Srijan Hub
The owner chose the name Srijan Hub (was Dhagadesk). Site address is srijanhub.vercel.app and the old address redirects. The Vercel project and GitHub repos keep the name dhagadesk. Checked: .com and .in unregistered, no same-name company in one search; other Srijan software firms and a government SRIJAN portal exist, so a not-a-government-site line was added. No trademark search. Razorpay needs the new address submitted. Released with it: Attendance (cloud), reviewed.

## 2026-11-30: Attendance (cloud run)
Why: students ask how many classes they can miss to keep a college's attendance limit. Search (one standard search, Nov 2026) finds many rivals (openeducat, toolisky, onlineresult.in, sahisarkarijobs, totalcalchub), so demand exists but evidence is vendor pages only, with no volume data. Google autocomplete returned nothing from this environment, so wording and volume are unchecked. Name not checked on Google Play or name.vercel.app. The tool states no rule, rate or deadline: the required percentage is typed by the user and the page says to check their own rules (sources disagreed on medical-leave limits, so none is shipped).
Trend check: the same search surfaced the RBI export-declaration (EDF) rule for freelancers from 1 Oct 2026, with one source saying individuals are carved out; sources are secondary and I could not confirm on RBI, so no tool built. Google Play and Android not checked.
Bank rate check: not re-checked this run; no RBI source opened. Last log says 5.75% matches DueDesk; owner should confirm after the 2 to 4 Dec MPC.
Tested: unit tests (limits, below limit, 100% edge, term plan, bad input); browser at 375px and 1280px: result shown, over-attended input shows a message, no sideways scroll, no console errors. Not tested: Android app, Hindi text. No Pro feature (none worth charging for yet; no paid-feature idea with evidence this run).

## 2026-11-30: ASR Razorpay account
Razorpay verified dhagadesk.vercel.app on ASR SERVICES PRIVATE LIMITED's account. Test key swapped. On that account: test payment, return, notice, statement and the general paid route work; tampered pass, wrong payer and the old account's payment are refused. Still to check: restore with the right payer, refund, UPI. Live payments stay off.

## 2026-11-30: Photo prompt, Exam age, site audit
Why: Google autocomplete for India completes "ai prompt for" to "photo editing without changing face" and "80s vintage photo", and "age calculator for" to SSC CGL, CHSL, GD, CPO. News (Free Press Journal, Oneindia, TechRepublic, 2026) covers AI photo prompts. Wording evidence, not volume; many rivals exist. Exam rules are typed by the user, never stated.
Audit fixes: Buy is hidden from visitors while in test mode (owner uses /pricing/?test=1), preview image, short descriptions, 404 page, home-screen icon, Android can pick several photos.
Tested: unit tests; browser at 375 px and desktop, no console errors or sideways scroll, bad dates, typed HTML shown as text. Not tested: results in AI apps, Android app on a phone.
Backlog with evidence: signature resize presets, PDF compress to a KB limit (a PDF input, not photos), marriage biodata maker in Hindi and English, attendance 75% calculator, CGPA to percentage (formulas differ by university, so user-entered only).

## 2026-11-30: trends, paid features, first Short
Cloud rules now ask each run to check trends, new AI and repeated complaints, and the evening run to try for a paid feature. First Short made from real screens, not uploaded. A test refund failed in Razorpay itself ("invalid request sent"); refund stays unchecked.

## 2026-11-30: release review, Photos to PDF
Reviewed on the owner's Mac. Fixed: full-size photos kept in memory (now shrunk to 1800 px when opened, encoded one at a time) and photos past 50 dropped without a message. Added docs/RAZORPAY-ASR.md.

## 2026-11-30: Photos to PDF (cloud run)
Why: people applying to exam, job and bank forms are asked for documents as one PDF under a KB limit (100, 200, 500 KB or 1 MB). Many vendors target this (smallpdf, Adobe, wps, pdfsimpli, mysarkarinaukri, mb2kb, compressto200kb), so demand exists, but evidence is vendor pages only, with no volume data. Google autocomplete was blocked from this environment, so wording and volume are unchecked. Name not checked on Google Play or name.vercel.app (no access). Complements Form photo. The tool states no tax rule, rate or deadline; the page tells people to check their form's notice.
Bank rate check (reported first): Bank Rate is 5.75% after the 7 Oct 2026 MPC hike of the repo rate to 5.50% (Bank Rate and MSF 5.75%), per one search answer citing RBI and news pages (moneylife, upstox, drishtiias, oneindia); matches DueDesk's 5.75%. Next MPC meets 2 to 4 Dec 2026 and may change it. I did not open rbi.org.in directly. Owner should confirm.
Skipped: gratuity or labour-code calculators (sources still mix wage-definition and eligibility claims, state rules unsettled).
Tested: unit tests (JPEG header parse, PDF xref offsets, page sizes, bad input, size fitting); browser (Chromium) at 375px and 1280px: 2 PNG photos joined into a 2 page A4 PDF of about 195 KB under a 200 KB limit, pdfinfo reads it as valid 2 page A4, a bad file shows a message, limit 5 KB shows a message, no sideways scroll, no console errors.
Not tested: Android app, real Indian portals accepting the file, PDFs from camera JPEGs with unusual markers (the canvas re-encodes every picture, so only baseline JPEG from the browser is used). No Pro feature (none worth charging for yet).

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

## 2026-12-01: Exam form kit (owner's request)
Why: the owner asked for every tool used when filling government exam forms. Autocomplete in India completes to photo with name and date, photo signature joint, left thumb impression, handwritten declaration, pdf to jpg 100 kb, merge pdf, cm to pixel and marks percentage. Exam sizes come from coaching sites that disagree, so no exam's rules are built in; people type their own notice's numbers.
Added: kit page, photo with name and date, photo and signature together, PDF to JPG, merge PDF, marks percentage, cm to pixels; thumb and declaration in Signature; home page groups (set "group" in catalog.json: forms, letters, money, study). pdf-lib 1.17.1 (MIT) is in src/assets/pdflib.js.
Changed: largest size now uses 1,000 bytes per KB in all file tools, so files pass sites that count either way.
Tested: unit tests, and real files in the browser at 375 px: sizes and pixels read back from saved files, merge order, bad files, typed HTML, no sideways scroll, all kit links 200.
Not tested: saving in the Android app; locked PDFs in merge and PDF to JPG.

## 2026-12-01: Play internal test
Build 1 (0.1.0) went to internal testing under the personal account SupremeCreator24, by owner choice. The app is Free. No payment code inside. Not tested: photo picking, saving and printing on a phone. Upload key is the owner's, in ~/keystores/srijanhub. Next upload needs versionCode 2.
Also: a live Razorpay payment link for 5,500 (one customer) was made for the one-page website offer; nothing posted.

## 2026-12-02: IndiaMART free listing
IndiaMART catalog https://www.indiamart.com/asr-services-lucknow/ lists three services: one-page website 5,500, with domain setup 7,500, custom tool from 10,000. Old speaker and headphone products set Inactive (not deleted). Profile name and company changes are not saved yet: IndiaMART needs a pincode and building number. Email change not done. No paid plan.

## 2026-12-02: released Resume maker and Study planner (cloud builds)
Reviewed and tested at 375 px: typed HTML shows as text, bad email and impossible dates refused. Live, IndexNow 33 pages. Shorts made.

## 2026-12-02: Razorpay.me switched on
https://razorpay.me/@asrservicesprivatelimited takes any amount from any number of buyers; no phone shown. Amount in the URL is refused, so posts tell buyers the price. Offers: biodata 149, resume 199, made by hand from emailed details. The 149 Payment Page draft was not published (needs a public phone).

## 2026-12-02: payment guardrails
services/check-payments.mjs checks a Razorpay CSV against services/prices.json: wrong amount, not captured, refunded, note mismatch. Pro and the fixed link already reject other amounts (accept_partial false checked). Rules in services/PAYMENTS.md.

## 2026-12-02: backlog for the cloud builder (owner wants paid traction)
Backlog with evidence (Google autocomplete, India, 2 Dec 2026): salary slip maker for small employers ("salary slip format in excel/word/pdf/online"), offer letter, experience letter and relieving letter ("experience letter format in word/hindi", "offer letter format with salary structure"). Build salary slip first, then one HR letter tool covering all three letters in English and Hindi. No tax or PF rule unless 3 dated sources agree; let the employer type every amount. Paid offers now sold by hand through https://razorpay.me/@asrservicesprivatelimited: biodata 149, resume 199, website 5500 (see services/prices.json); new tools may mention these in their Good to know section only where relevant.
Schedules checked 2 Dec: cloud builder runs twice a day and merged Resume maker and Study planner; Mac publisher runs twice a day; new daily traction report at 8:45 AM sends a post kit to the owner.

## 2026-12-02 (cloud run): Salary slip maker
Why: first item of the owner's 2 Dec backlog ("salary slip format in excel/word/pdf/online" seen in autocomplete by the owner; autocomplete was blocked from this run, so wording and volume are unchecked by me). Search (2 Dec 2026): ADP, Razorpay, Zoho, Taggd, Wisemonk, indpayroll pages say payslips list employer, employee, period, earnings, deductions, net pay; these are vendor pages, so evidence is secondary. Statutory claims (ESI, professional tax, labour codes wage definition, penalties) were mixed or vendor-only, so none is shipped: the employer types every amount and the page says it states no rate.
Trend and AI check: nothing new within 60 days that a tool can help with; AI searches returned unverifiable model names and Nov 2025 free-plan offers. No tool built from them.
Bank rate check (reported first): search shows Bank Rate 5.75% (repo 5.50% after the 7 Oct 2026 hike, RBI bulletin and BankBazaar); matches src/tools/duedesk/calc.js. MPC meets 2 to 4 Dec 2026 and may change it; owner should confirm after.
No Pro feature: nothing yet worth charging for; HR letters (offer, experience, relieving) remain the next backlog item and a better Pro candidate.
Tested: unit tests (line parsing, totals to paise, words, bad input, limits, typed HTML kept as text); browser (Chromium, built site) at 375 px: typed HTML shown as text with no injected tag, 2 months drawn, net pay in words correct, deductions above earnings shows a message and disables print, no sideways scroll, no console errors. Not tested: desktop width, real print or PDF output, Android app, Hindi text. Name not checked on Google Play.

## 2026-12-03 (cloud run): HR letters
Why: next item of the owner's 2 Dec backlog (autocomplete seen by the owner: "experience letter format in word/hindi", "offer letter format with salary structure"). Autocomplete and rule sources were not checked by me; this is wording evidence from the backlog, not volume. The tool states no law, rate, notice period or deadline: the employer types every fact, so no dated-source rule was needed. Three letters (offer, experience, relieving), English and Hindi.
Trend and AI check: not done beyond the bank rate search; nothing new that a tool can help with was found. No Pro feature: bulk letters from a list would be the candidate, not built (needs payment code and pro screen; not enough evidence yet).
Bank rate check (reported first): one search shows conflicting results: only BankBazaar says repo 5.50% after a 7 Oct 2026 hike (so Bank Rate 5.75%, matching DueDesk's 5.75%); RBI pages and press found list 5.25% as of Dec 2025 and a Feb 2026 hold, and nothing corroborates the hike or the 2 to 4 Dec 2026 MPC outcome. Unverified; owner should confirm on rbi.org.in. DueDesk not changed.
Tested: 6 unit test groups (all three letters, Hindi, durations, pay, bad dates and kinds, typed HTML kept as text); npm test 78 pass; browser (Chromium, built site) at 375 px and 1280 px: typed HTML shown as text, Hindi and English, bad dates show a message and disable print, no sideways scroll, no console errors. Not tested: real print or PDF output, Android app, a Hindi reader's review, name on Google Play.

## 2026-12-03: released Salary slip and HR letters (cloud builds #9, #10)
Reviewed by hand: no network calls, typed text shown as text. Tested at 375 px: 3 monthly slips, net pay in words, deductions above earnings refused; experience letter in English and Hindi, end before start refused. Guard allowed 13 files; 78 tests pass. The 2 Dec evening publisher run was stuck on a permission prompt, so this release was done from the main session.

## 2026-12-03 (cloud run, evening): Invoice maker
Why: the catalog had a quotation maker but no invoice; invoices are the first step before DueDesk. Search (3 Dec 2026): Tally, Razorpay, Vyapar, Zoho, Amazon Business and ClearTax guides list the same invoice fields (number, parties, items, tax split, total); these are vendor pages, so evidence is secondary. Google autocomplete returned nothing from this environment, so wording and volume are unchecked. The tool states no rate, threshold or deadline (sources mix e-invoice thresholds), the user types every GST rate; GSTIN is checked for shape only.
Trend and AI check: the search returned only December compliance calendars (belated ITR to 31 Dec 2026, GSTR-9 31 Dec, advance tax 15 Dec, per one guide and calendars; sources mixed with 2025 pages, so no deadline shipped). Nothing new in AI that a tool can help with was found.
Bank rate check (reported first): not re-checked this run; no RBI source opened. DueDesk is unchanged at 5.75%; the last log found sources conflicting. Owner should confirm on rbi.org.in after the 2 to 4 Dec MPC.
No Pro feature: bulk or recurring invoices would be the candidate but need payment code (owner's files); not enough evidence.
Tested: 6 unit test groups (CGST/SGST split, IGST, bill of supply, round-off, words, GSTIN shape, bad dates and items, typed HTML as text); npm test 84 pass; build ok; guard ok. Browser (Chromium, built site) at 375 px and 1280 px: totals and words correct, typed HTML shown as text with no injected element, bad GSTIN shows a message and disables print, no sideways scroll, no console errors. Not tested: real print or PDF output, Android app, Hindi, name on Google Play.

## 2026-12-04 (cloud run): Subscription tracker
Why: free AI offers in India are ending and renewals start; Business Today (1 Dec 2026) says early ChatGPT Go claimants reach the end of the free year and the plan renews at ₹399 a month unless cancelled; DQ India (2026) covers which "free" AI plans really end; Jio's Google AI Pro offer closed to new claims after 29 Oct 2026 (same search answer). So people hold several renewals and need one list. Evidence is news pages, not search volume. Google autocomplete returned nothing from this environment (wording unchecked). Name not checked on Google Play or name.vercel.app. The tool states no price, rate, rule or deadline: the user types every amount and date, so no 3-source rule was needed.
Other trend and AI check: one search for India document trends gave nothing dated; no other tool built.
Bank rate check (reported first): one search shows RBI bulletin and press (Moneylife, OneIndia, Drishti IAS) agree: repo raised to 5.50% on 7 Oct 2026, Bank Rate and MSF 5.75%, SDF 5.25%; matches src/tools/duedesk/calc.js. The 2 to 4 Dec 2026 MPC outcome was not found. rbi.org.in could not be opened directly (host not allowed); owner should confirm after the MPC.
No Pro feature: nothing yet worth charging for; paid code is the owner's.
Tested: unit tests (month-end dates, leap year, totals in paise, sorting, bad amounts and dates, calendar file escapes typed text, no network or innerHTML); npm test 90 pass; build ok; guard ok (5 files). Browser (Chromium, built site) at 375 px and 1280 px: totals correct, typed HTML shown as text with no injected element, negative amount shows a message and disables the calendar button, no sideways scroll, no console errors. Not tested: the downloaded calendar file in a real calendar app, Android app, Hindi, name on Google Play.

## 2026-12-04: released Invoice maker (cloud build #11)
Reviewed by hand: client-side only, no network calls, all output via textContent, no tax rate or deadline stated (user types every GST rate; GSTIN checked for shape only). Guard allowed 7 files; npm test 90 pass. Browser (dev server) at 1024 px and 375 px: same-state CGST/SGST split and IGST correct, bill of supply drops GST, two-item total with 28% GST rounds and reads correctly in lakh words, typed HTML shown as text, bad GSTIN and negative rate show a message and disable print, saved details restore on reload, no sideways scroll, no console errors. Not tested: real print or PDF output.
Deploy held (same run): while this run was testing, another session pulled Subscription tracker (#12) and pushed it with the 4 Dec post kit to release, so deploying main would ship it too. Its review found a bug: the calendar file repeats from the next charge with RRULE FREQ=MONTHLY, and calendars skip dates that do not exist (RFC 5545), so a subscription charged on the 29th to 31st gets no reminder in shorter months, while the page itself moves those to the month end. No secrets, network calls or unsafe HTML found; guard ok. Nothing was deployed; Invoice maker and Subscription tracker both still 404 on the live site. Fix needed: use BYMONTHDAY=-1 (or one event per date) for day 29 to 31, then release both.

## 2026-12-05: released Wedding budget, its fixes, and the DueDesk bank rate 6.25%
RBI raised the Bank Rate from 5.75% to 6.25% on 4 Dec 2026 (press release prid=64116 and notification Id=13777 on rbi.org.in, both checked). DueDesk default 6.25% from 4 December 2026; one rate for the whole period, with a note that days before 4 Dec may be overstated. Wedding budget: per-guest item without guests asks for guests, overpaid item refused, blank rows skipped. 103 tests pass; browser checks at 375 px; typed HTML shown as text. Released from the main session because the change touches DueDesk, which the scheduled publisher may not release.

## 2026-12-05: freemium live (owner decision)
Each tool: 3 free uses per device (a reopen within 30 minutes is the same use), then an unlock screen: pay 49 at razorpay.me/@asrservicesprivatelimited with note "Unlock" and email, email the payment ID, get a signed unlock link (services/unlock.mjs; private key in ~/keystores/srijanhub/unlock-key.pem, never committed). Biodata, Srijan Fun and the Android app stay free. Owner chose to stay on Vercel Hobby knowing its terms limit commercial use. 106 tests; browser checks of the wall, last-use note, bad and good links, biodata exempt, 375 px.
