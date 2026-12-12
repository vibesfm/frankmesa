# Frank Mesa guide releases

The ten one-time USD 4.99 products are in Frankly, LLC. Each guide has a separate private release marker. There are no public payment links. The page stays unlisted, out of the sitemap, and noindexed. Never put paid files in Git or public storage.

## One-time setup

Use the production environment of the Vercel project v0-personal-website-build. Never put secrets in chat, the repo, or a browser script. Redeploy after changing credentials.

- BLOB_READ_WRITE_TOKEN comes from the private frankmesa-guides store.
- GUIDES_STRIPE_KEY is a live restricted key for Checkout Sessions write and Payment Intents and Charges read.
- GUIDES_WEBHOOK_SECRET signs the Stripe destination https://www.frankmesa.com/api/guides/webhook for checkout.session.completed, checkout.session.async_payment_succeeded and checkout.session.async_payment_failed.
- GUIDES_RESEND_KEY is a sending-only Resend key restricted to franklyaf.com. Delivery uses guides@franklyaf.com with replies to frank@franklyaf.com.
- Check the account's tax settings before the first sale. The prices inherit account defaults. Checkout does not enable automatic tax.

Run `node --test scripts/guides.test.mjs`. Before the first release, verify checkout and email with isolated test credentials and a test price catalog in a separate sandbox. The production routes intentionally reject test sessions. Confirm delivery, duplicate events and refund handling. Never run a test purchase with a live card.

## Release one finished PDF

From the linked worktree in PowerShell, pick one exact filename below. Keep the final copy in a private folder outside the site. The first command only validates the name and basic PDF structure. The second uploads and verifies the private copy, then publishes only this guide. Run it again for a correction. No site redeploy is needed for file changes.

```powershell
$file = 'C:\Private\They-Went-Quiet-Now-What.pdf'
node scripts/guides.mjs check $file
vercel.cmd env run -e production '--' node scripts/guides.mjs release $file
vercel.cmd env run -e production '--' node scripts/guides.mjs list
```

Visit /guides and check the button for the chosen title. The sample, cover and page count are separate from the download. Review them if the personalized edition changes those details.

To pause new sales while honoring paid orders and existing checkout sessions, run `vercel.cmd env run -e production '--' node scripts/guides.mjs hold They-Went-Quiet-Now-What.pdf`. Keep older editions in the store. The webhook grants seven days of access to the purchased edition. Downloads recheck the paid charge and deny refunded or disputed orders. If email delivery fails, retry the Stripe event after resolving the error. Do not distribute storage URLs.

## Exact names

- `They-Went-Quiet-Now-What.pdf`
- `Earn-the-Second-Call.pdf`
- `Who-Can-Actually-Say-Yes.pdf`
- `The-Deal-Update-Your-VP-Will-Read.pdf`
- `Run-the-Room.pdf`
- `Make-the-1-1-Count.pdf`
- `Why-Did-It-Slip-Again.pdf`
- `Missed-Quota-Now-What.pdf`
- `You-Got-the-Job-Now-What.pdf`
- `Yesterdays-Peer-Todays-Boss.pdf`
