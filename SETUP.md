# Client forms and admin inbox

The site runs as a Cloudflare Worker that serves the static pages and adds:

| Path | What it is |
| --- | --- |
| `/start` | Public inquiry form, linked from the homepage |
| `/f/<token>` | A private form link for one client |
| `/admin` | Your inbox (password protected) |
| `/admin/preview/<form>` | Preview a form without saving anything |

Forms (all defined in `worker/forms.js`):
1. **Inquiry**: public. New ones land in the inbox as unread.
2. **Design questionnaire**: send after the discovery call.
3. **Content checklist**: photos, services, bio, policies.
4. **Request a change**: send when they review the site. They can reuse the link.
5. **How did we do?**: after launch, with a testimonial and permission to share it.

## First-time setup

```bash
npm install
npx wrangler login
npx wrangler d1 create boyer-designs     # paste the database_id into wrangler.jsonc
npm run db:migrate                        # creates the tables
npx wrangler secret put ADMIN_PASSWORD    # your inbox password
npm run deploy
```

If the site is on Cloudflare Pages today, point your domain at this Worker instead
(Workers → boyer-designs → Settings → Domains & Routes) and retire the Pages project.

## Local development

```bash
echo 'ADMIN_PASSWORD=dev' > .dev.vars
npm run db:migrate:local
npm run dev        # http://localhost:8787/admin
```

## Changing questions

Edit `worker/forms.js` and deploy. Past answers keep the wording they were given with.
