# SBV-Website

Website for the **Sadhananda Buddhist Vihara** in Regina, Saskatchewan, Canada.

## Pages

- `index.html` — Home
- `about.html` — About the Vihara: story, mission, resident monks, working committee, community
- `visit.html` — Schedule, first visit, location
- `events.html` — Google Calendar event view, weekly practice and annual festivals
- `library.html` — Digital library of scriptures (PDFs pending)
- `photos.html` — Photo archives (photos pending)
- `contact.html` — Contact, map, and ways to give

## Structure

- `assets/css/styles.css` — all styles
- `assets/js/script.js` — mobile menu, today's schedule highlight, scroll reveal
- `assets/images/` — photos and favicon

The site is plain HTML, CSS and JavaScript. There is no build step.

## Pending content

- **Event calendar:** `events.html` has an `.empty-state` block in the `#calendar` section. Replace it with the Google Calendar embed iframe inside `<div class="calendar-frame reveal">`. The steps are in the HTML comment there and in README under "Google Calendar".
- **Library PDFs:** `assets/docs/` holds four sample PDFs (placeholders for testing). Replace them with real texts and update the `.library-list` items in `library.html` (pattern shown in the HTML comment there). Delete the sample files and the "Sample files" note when real PDFs are ready.
- **Photos:** put files in `assets/images/gallery/` and use the `.photo-grid` pattern shown in the HTML comment in `photos.html`. Only publish photos the temple allows us to share.
- **Fonts:** headings and body use Google Fonts.

## Google Calendar

The client updates events in Google Calendar, so no site edits are needed for each event.

1. In Google Calendar, open **Settings** for the temple calendar.
2. Under **Access permissions**, tick **Make available to public**.
3. Under **Integrate calendar**, copy the embed code.
4. Paste the iframe into `events.html`, inside a `<div class="calendar-frame reveal">`, and remove the `.empty-state` block.
5. Keep the time zone as `America/Regina`. Use a temple-only calendar, not a personal one.

## Donations and security

- Online gifts use the CanadaHelps page. The site only links to CanadaHelps and never collects or stores card details.
- Do not add a card form or password/API keys to these files. Everything in a static site is public.
- The site has no login or upload feature. Photos and PDFs go into the repo by a maintainer.
- External links use `rel="noopener"`.

## Domain and email (GoDaddy)

The client uses a GoDaddy domain. To point it at GitHub Pages:

- In the repo: **Settings → Pages → Custom domain**.
- In GoDaddy DNS, add a `CNAME` record for `www` to `<github-username>.github.io`, and four `A` records for `@` to `185.199.108.153`, `185.199.109.153`, `185.199.110.153`, `185.199.111.153`.
- Keep all existing email records (`MX`, `SPF`, `DKIM`, `DMARC`). Do not change the domain's name servers.
- After DNS updates, tick **Enforce HTTPS**.

## Details to confirm with the client

- In-person donation times (the client document stops at "At the Vihara during…").
- Whether CanadaHelps stays the main online giving option, and the tax-receipt wording.
- Month labels for festivals (Vesak, Magi Purnima, Kathina, New Year).
- Office hours and accessibility notes (from earlier public listings).
- Photos and consent for the working committee and resident monks.
- Spellings: "Magi Purnima" (document: "Magi Prnima"), monk and committee names.
- The images in `assets/images/` are temporary placeholders.

## View locally

Open `index.html` in a browser, or run a small local server:

```bash
python -m http.server 8000
```

Then open http://127.0.0.1:8000.

## Publish with GitHub Pages

In the repository settings, open **Pages** and set the source to the `main` branch, root folder.
