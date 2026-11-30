# Razorpay account for ASR Services Private Limited

A director does this. Nobody else should sign in, upload or record video for them. Never send documents, PAN, Aadhaar, OTPs or keys in a chat with Claude.

## Have ready (from Razorpay's docs, read 30 Nov 2026)
- Company PAN
- Certificate of Incorporation and CIN
- Memorandum and Articles of Association
- Company bank account number and IFSC (a cancelled cheque or bank letter if checking fails)
- GST certificate, or Udyam certificate
- One more: Shop Establishment Certificate, Import Export Certificate, or mobile postpaid bill
- The signing director's PAN and address proof (same person on both)
- Board Resolution or Power of Attorney naming that director
- Beneficial owner declaration: PAN, Aadhaar and share % for each, and everyone above 10%

Razorpay may fetch some of this itself, and may ask for a video call with the director. It does not state a time for approval or a fee for the account itself. Payment fees are separate.

## Steps
1. The director signs up with the company's email and their own phone. Use an ASR email, not one linked to several Razorpay accounts. Do not use the existing UPSC account.
2. Business type: Private Limited. Exact company name as on the certificate.
3. Website: https://srijanhub.vercel.app with the about, contact, pricing, terms, privacy and refunds links. Login needed to pay: No.
4. If a sample invoice is asked for, it comes from the company's accountant.
5. Complete KYC. The company's bank account receives the money.

## After sign-up (test mode works before KYC)
1. The director turns on Test Mode and generates a TEST key. Whoever runs this Mac runs `scripts/add-test-keys.sh` with the downloaded file. It replaces the old test key. Old test passes stop working, as expected.
2. `npm run deploy`, then repeat: test card payment, notice, statement, restore, refund.
3. Delete the old test key in the UPSC account. Never regenerate its live key.
4. Check the exact company name on the site matches the certificate.
5. Live keys only after approval, commercial hosting and the accountant's advice.

## Sample Board Resolution points for the company secretary or accountant to draft
Opening a Razorpay account for srijanhub.vercel.app; the director authorised to operate it; the company bank account for payouts; use of the company name on Srijan Hub; who handles refunds, tax and complaints.
