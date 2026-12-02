# Payment checks: deliver only what was really paid

## The three ways money comes in
| Way | Can the buyer pay a different amount? | Check |
|---|---|---|
| Srijan Hub Pro ₹299 (test mode now) | No. Our server accepts it only if Razorpay says: our product, exactly ₹299, INR, captured, not refunded. Tested. | Automatic |
| One-customer payment link (₹5,500) | No. The link has a fixed amount and part payments are off. | Status "Paid" in Razorpay > Payment Links |
| razorpay.me/@asrservicesprivatelimited | **Yes. The buyer types the amount.** | Run the checker below before delivering |

## Rules
1. Only Razorpay's dashboard counts. Never deliver on a screenshot, SMS or "I have paid" message; fake payment screenshots are a common trick.
2. Deliver only when the status is **Captured** and the amount equals the price in services/prices.json.
3. Paid too much: refund the extra in Razorpay, then deliver. Paid too little: ask for the rest or refund it all; do not deliver yet.
4. Failed or Authorized: no money has come in yet. Do not deliver.
5. Refunds go back to the buyer's own account only, from Razorpay. Never pay anyone back by UPI from a personal account.
6. Change a price only in services/prices.json and in the posts, on the same day.

## Daily check (2 minutes)
1. Razorpay > Razorpay.me Link > set the dates > Download (CSV).
2. Run:
   node services/check-payments.mjs ~/Downloads/<file>.csv
3. Each payment shows OK, TOO MUCH, TOO LITTLE, NOT RECEIVED, REFUNDED, CHECK NOTE or UNKNOWN AMOUNT, with what to do.
4. Match each OK payment to the email the buyer sent (payment ID and email in the note).

Turn on payment alerts in Razorpay (Account & Settings > Notifications, the owner's choice) so every payment also sends an email.
