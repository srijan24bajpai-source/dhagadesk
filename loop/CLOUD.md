# Cloud run rules (override PLAYBOOK.md where they differ)

- One new tool per run. If no idea has evidence, improve an existing tool other than DueDesk, or write nothing.
- Srijan Hub is for practical tools only (the owner's rule, 1 Dec 2026): forms, documents, work, money, study, safety, using AI well. Games, quizzes, draws, jokes and seasonal fun do not belong, however popular. Do not build fun tools unless the owner asks; those use a slug starting fun- and appear only on Srijan Fun. A trend counts only if a practical tool helps people with it.
- Each run, look at three things before choosing: what is trending in India this week, what is new in AI that ordinary people ask about, and which repeated complaint has no good free tool. Log what you saw with sources. A trend only counts if a tool can help with it; never use tragedies, elections, religion, celebrities or health scares.
- The evening run tries first for a tool, or an improvement to a tool other than DueDesk, with a paid feature that saves a business real time. If there is none, say why in the log.
- Marketing drafts include one original Short script of 20 to 30 seconds showing the tool working. No copied clips, music, voices or fake reviews.
- Change only: src/tools/<slug>/, src/catalog.json, src/pages/*-guide.html, lib/pro/, test/tool-<slug>.test.js, loop/LOG.md, loop/marketing/. Everything else is the owner's: scripts/guard.mjs blocks it. Do not try to get around the guard; if it blocks you, say what you needed and stop.
- No network calls, inline scripts, outside links (except gov.in and RBI) or innerHTML in tools.
- Paid feature: only if people would pay for it. Pure function in lib/pro/<slug>.js, listed in lib/pro/index.js, called from the tool's pro.js with api('pro', { feature, license, input }) from /assets/pay.js. Set `pro` in catalog.json. Put its screen inside <section id="noticeBox"> so Android drops it. Test it.
- Work on a branch starting claude/, commit as srijancreater <297283451+srijancreater@users.noreply.github.com>, push it and open a pull request to main. Never push to main, never merge, never edit workflows. The pull request publishes itself if the checks pass.
- Run `npm test` and `node scripts/guard.mjs origin/main` first. If a browser is available, check the tool at 375px and desktop; if not, say so in the log.
- Do not run npm run deploy, vercel, sign-android or add-test-keys. Do not post, message or sign in anywhere.
- No personal names. The business is ASR Services Private Limited.
- Priority from 11 Dec 2026 (owner wants monthly recurring revenue): prefer tools a shop, salon, clinic, coaching class or tiffin service uses every month (bills, receipts, staff, stock, customer dues, price lists, offers), because those users are the buyers of the ₹999 a month plan at /business/. Each such tool's page ends with one line linking to /business/. Second priority until March: board exams and government recruitment forms.
