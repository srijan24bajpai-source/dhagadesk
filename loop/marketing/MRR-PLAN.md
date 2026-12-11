# Monthly recurring revenue plan (from 11 Dec 2026)

Goal: ₹10,000 to ₹20,000 a month that repeats, without spending before money comes in.

## Where we are (11 Dec 2026)
- Revenue: ₹0 real (one ₹1 test on 2 Dec). Razorpay not signed in, so later payments are unchecked.
- Reach: 10 new Shorts have about 209 views; best are Marriage biodata (61), 75% attendance (60) and cm to pixels (54).
- 36 free tools; 3 free uses, then ₹49 a year. That is one payment a year, so it cannot carry monthly revenue.

## Why the money has to come from businesses
₹49 a year from people is good for reach, not for rent. To get ₹15,000 a month from it we would need about 3,700 new unlocks every year. Shops pay every month for things that bring customers. 15 shops on ₹999 is ₹14,985 a month.

## Offers (live at /business/)
| Offer | Price | Repeats | Who delivers |
|---|---|---|---|
| Shop Online Monthly: website + 8 posters + 2 short videos | ₹999 a month | Yes | Claude makes them (services/make.mjs, posts.mjs, tenvids.mjs); owner sends them |
| Website Care | ₹499 a month | Yes | Claude edits; owner sends |
| Website, one payment | ₹5,500 (₹7,500 with domain) | No | Same |
| Made-for-you biodata, resume | ₹149, ₹199 | No | Same |
| Freelance gigs (see FREELANCE.md) | $25 to $120 | Sometimes | Claude builds; owner talks to the client |

Payment: razorpay.me with the plan in the note. Each month: a reminder email 3 days before, and the payment check (services/check-payments.mjs) knows "Shop monthly" ₹999 and "Website care" ₹499. Later, once there are 5 paying shops, set up Razorpay Subscriptions so it is charged automatically (the owner does this in the dashboard).

## Forecast (honest; these are targets, not promises)
| Month | Shops on ₹999 | Care ₹499 | One-off sales | Freelance | Total a month |
|---|---|---|---|---|---|
| Dec 2026 | 1 | 0 | ₹1,000 | ₹0 | about ₹2,000 |
| Jan 2027 | 4 | 1 | ₹1,500 | ₹3,000 | about ₹9,000 |
| Feb 2027 | 8 | 2 | ₹1,500 | ₹4,000 | about ₹14,500 |
| Mar 2027 | 12 | 3 | ₹2,000 | ₹4,000 | about ₹19,500 |
This needs about 1 new shop in 8 conversations. Without daily calls and messages to shops, it will not happen.

## What will be asked next (demand calendar)
| When | Demand | Our answer |
|---|---|---|
| Now to Feb | Weddings: biodata, budget, invitations | Biodata free + ₹149; wedding budget |
| Now to Mar | Board exams (Feb to Mar), prelims in Jan | Study planner, marks %, attendance Shorts |
| All year, peaks Jan to Apr | Government recruitment forms | Exam form kit (photo, signature, PDF KB) |
| Jan | New year offers in shops, Republic Day sales | Posters for ₹999 shops: offer posters |
| Jan to Mar | Year-end hiring, salary revisions, appraisal letters | Salary slip, HR letters |
| Feb to Mar | Holi offers; financial year-end bills and receipts | Invoice, receipts, posters |
| Mar to Apr | New financial year: rent agreements, price lists | Rent letters, quote maker |
| Always | Shops moving to WhatsApp and Instagram for orders | ₹999 monthly plan |
GSTR-9 (due 31 Dec 2026) is compulsory only above ₹2 crore turnover, so it does not fit our users; we leave it to accountants.

## Daily routine (owner, 45 minutes)
1. 5 shops a day: show the sample (srijanhub.vercel.app/samples/salon/) and offer a free sample page of their shop. Start with people you know, then local shops in person.
2. 1 post: the shop-monthly-999 poster on Instagram and IndiaMART, or a tool Short.
3. 2 freelance proposals (FREELANCE.md).
4. Reply to every enquiry within an hour. Send each free sample within a day (Claude makes it from their details).
5. Evening: payments check and reminders.

## What Claude does every day
- Cloud builder: tools for monthly shop needs first (loop/CLOUD.md).
- 8:45 AM report: money, enquiries, views, today's posts.
- On request: a free sample page within minutes from a shop's details; monthly posters and videos for each paying shop.
