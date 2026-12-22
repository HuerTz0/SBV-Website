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
- `assets/docs/` — sample library PDFs (placeholders for testing)

The site is plain HTML, CSS and JavaScript. There is no build step.

## Pending content

- **Library PDFs:** `assets/docs/` holds four sample PDFs, and `library.html` lists them with a "Sample files" note. The plan is a public Google Drive folder that the client fills with PDFs. The Library page embeds the folder, so new files appear with no code change. See "Library PDFs (Google Drive folder)".
- **Photos:** the plan is for the client to upload photos to the temple Facebook page. A free SnapWidget gallery on `photos.html` shows them and updates by itself. See "Photo gallery (Facebook + SnapWidget)". Only publish photos the temple allows us to share.
- **Fonts:** headings and body use Google Fonts.

## Google Calendar

The client updates events in Google Calendar, so no site edits are needed for each event.

1. In Google Calendar, open **Settings** for the temple calendar.
2. Under **Access permissions**, tick **Make available to public**.
3. Under **Integrate calendar**, copy the embed code.
4. Paste the iframe into `events.html`, inside a `<div class="calendar-frame reveal">`, and remove the `.empty-state` block.
5. Keep the time zone as `America/Regina`. Use a temple-only calendar, not a personal one.

The temple calendar is connected in `events.html#calendar`. It embeds the temple Gmail account calendar (`sadhananda.vihara@gmail.com`), which must stay public. Events must be added to this calendar, not to a personal one. The embed code uses `ctz=America/Chicago`, which is the same clock time as Regina. If the embed code changes, paste the new `<iframe>` into `<div class="calendar-frame reveal">` in `events.html`.

## Library PDFs (Google Drive folder)

The client keeps the library PDFs in a public Google Drive folder. The Library page embeds the folder list, so the client adds or removes PDFs in Drive and the page updates by itself. No code edit is needed for each new text.

**Client steps**

1. Sign in to Google Drive with the temple Gmail account (`sadhananda.vihara@gmail.com`).
2. Create a folder, for example `SBV Library`.
3. Right-click the folder, open **Share**, and set **General access** to **Anyone with the link** as **Viewer**. Copy the link.
4. Upload the PDFs to the folder. Use clear file names (for example `Dhammapada.pdf`) because visitors see the file names. Later, add or remove files in Drive only.
5. Send the folder link to the maintainer once.

**Developer steps (one time)**

1. Copy the folder ID: the string after `/folders/` in the folder link.
2. In `library.html`, replace the sample list and the "Sample files" note with the Drive folder embed inside the library section:
   ```html
   <div class="calendar-frame reveal">
     <iframe src="https://drive.google.com/embeddedfolderview?id=FOLDER_ID#list" title="Sadhananda Buddhist Vihara library" loading="lazy" style="height: 520px;"></iframe>
   </div>
   ```
3. The embed does not show PDFs from `assets/docs/`. If the Drive folder replaces the sample list, delete the four sample PDFs in `assets/docs/`.
4. Test in a private browser window (not signed in to Google). If the embed does not load, replace it with a button that opens the folder: `<a class="btn btn-primary" href="DRIVE_FOLDER_LINK" target="_blank" rel="noopener">Open the library folder</a>`.

**Notes**

- The folder must stay shared as **Anyone with the link** to view, or visitors see nothing.
- The embedded folder view is an old, undocumented Google address. It can change or fail in some browsers. Keep the button fallback in mind.
- The list has Google's plain look, not the site's look. A click on a file opens it on Google Drive in a new tab.

## Photo gallery (Facebook + SnapWidget)

The client uploads photos to the temple Facebook page, as she does now. A free SnapWidget gallery on `photos.html` shows those photos and updates by itself.

**Client steps**

1. Post the photos on the Sadhananda Buddhist Vihara Facebook page (a public album or the page's photo timeline).
2. Go to [snapwidget.com](https://snapwidget.com) and sign in with the Facebook account that manages the temple page. Choose the free plan (no card needed).
3. Create a Facebook widget: pick the temple page or the album, choose a grid layout, and adjust the colours and size. Copy the embed code.
4. Send the embed code to the maintainer once. After that, upload new photos to Facebook only. New photos appear on the site in about 15 minutes.

**Developer steps (one time)**

1. Paste the SnapWidget embed code in the gallery section of `photos.html` and remove the `.empty-state` block. Keep a Facebook "See photos on Facebook" button under the gallery as a backup.
2. Check that the widget fits the content width on a phone and on a desktop. Add a wrapper style if the embed has a fixed width.
3. Test in a private browser window. If the widget box is empty, check that the Facebook page is public and not restricted by country or age.

**Notes**

- The free SnapWidget plan shows a small SnapWidget credit.
- If SnapWidget has a problem, the gallery box is empty for a while. The Facebook button still works.
- If the client does not want to use Facebook, SnapWidget can also host the photos: the client uploads to a SnapWidget gallery and the same embed shows it.
- To update the page by hand instead, put files in `assets/images/gallery/` and use the `.photo-grid` pattern in the HTML comment in `photos.html`. Keep each file under about 500 KB.

## Donations and security

- Online gifts use the CanadaHelps page. The site only links to CanadaHelps and never collects or stores card details.
- Do not add a card form or password/API keys to these files. Everything in a static site is public.
- The site has no login or upload feature. The client uploads PDFs in Google Drive and photos on Facebook or SnapWidget. The site only embeds public links, and no API keys go into these files.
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
