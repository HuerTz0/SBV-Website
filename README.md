# SBV-Website

Website for the **Sadhananda Buddhist Vihara** in Regina, Saskatchewan, Canada.

Live site: `https://sadhanandabuddhistvihara.com/` (GitHub Pages). The old address `https://huerTz0.github.io/SBV-Website/` redirects to the domain.

## Pages

- `index.html` — Home
- `about.html` — About the Vihara: story, mission, resident monks, working committee, community
- `visit.html` — Schedule, first visit, location
- `events.html` — Google Calendar event view, weekly practice and annual festivals
- `library.html` — Digital library of scriptures (Google Drive folder embed)
- `photos.html` — Photo archives (photo gallery from a Google Drive folder)
- `contact.html` — Contact, map, and ways to give

## Languages (English, Bengali, Thai, Sinhala)

The site is in English at the root (`index.html`, `about.html`, ...). Bengali, Thai and Sinhala copies of all 7 pages are in `bn/`, `th/` and `si/` with the same file names (`bn/index.html`, `th/about.html`, `si/contact.html`, and so on).

- Every page has a language switcher in the top bar: EN, বাংলা, ไทย, සිංහල. It opens the same page in the other language.
- The 7 files in each language folder have the same structure, ids and links as the English page. Asset links use `../assets/...`.
- `assets/css/styles.css` sets the Noto fonts and line height for Bengali, Thai and Sinhala (`html:lang(bn)`, `html:lang(th)`, `html:lang(si)`). The Noto font families load from Google Fonts in every page.
- `assets/js/script.js` reads the menu and animation button words from `data-open-label`, `data-close-label`, `data-on-label` and `data-off-label` on the buttons, so the script works in every language.
- The Google Calendar, Google Drive library, photos, map and livestream are shared by all languages. Change them in all 4 language files of the page (for example `index.html`, `bn/index.html`, `th/index.html`, `si/index.html`).
- When the English text changes, change the same text in `bn/`, `th/` and `si/` too. Do not edit only one language.
- The Bengali, Thai and Sinhala text was translated from the English. Ask a native speaker of each language to check the wording.

## Manual translations (Google Sheet)

The English, Bengali, Thai and Sinhala pages are hand-written in the HTML files. The temple or a volunteer can change the words of all four languages in a Google Sheet, without touching code or calling a developer. Each page keeps its own text in the HTML; a connected sheet overrides it.

**How it works**

- One Google Sheet, one tab per page. Tab names must be `index`, `about`, `visit`, `events`, `library`, `photos`, `contact`.
- Each tab has five columns: `key`, `en`, `bn`, `th`, `si`. Type the new words in the `en`, `bn`, `th` or `si` cell. The `en` column changes the English pages. The other columns change the Bengali, Thai and Sinhala pages. Do not change the `key` column.
- `assets/js/translations.js` reads the sheet when any page opens and puts the cell words in place. A changed cell shows on the next page load.
- If the sheet is offline, or a cell is empty, the page keeps the text it had in the HTML. The sheet can only replace text; it cannot make a page blank.
- The sheet covers visible page text plus the page title and meta description. Phone number, address, email, and the names of the monks and committee stay in the HTML.
- Text that is the same in all four languages (for example the address and the phone number) is not in the sheet.

**Client steps (one time, about 10 minutes)**

1. Sign in to Google with the temple account (`sadhananda.vihara@gmail.com`).
2. Upload `SBV-Website-Translations.xlsx` from the `translations/` folder in the site files to Google Drive (or open the folder in Drive if it is already there). Right-click the file and choose **Open with → Google Sheets**.
3. In Google Sheets, click **File → Save as Google Sheets**. Name the copy `SBV Website Translations`. The file already has the 7 tabs named `index`, `about`, `visit`, `events`, `library`, `photos`, `contact`. Do not rename or move the tabs.
4. Click **Share**, set **General access** to **Anyone with the link** and **Viewer**. Copy the link and send it to the maintainer once.
5. To change a word, open the tab for that page, find the row by the English text in the `en` column, type the new words in the `en`, `bn`, `th` or `si` column, and press Enter. Google Sheets saves the change by itself. Reload the page to see it.
6. Keep the header row and the `key` column as they are. Do not delete or move the `key` column.

**Developer steps (one time)**

This is done. The connected sheet is the temple's `SBV Website Translations` spreadsheet, ID `1idizKXvPaAwk_zG0eXQiGOR1Rlf_G7gh`. It is set in `assets/js/translations.js`:
   ```js
   var SHEET_ID = '1idizKXvPaAwk_zG0eXQiGOR1Rlf_G7gh';
   ```
To connect a different sheet, copy its ID (the text between `/d/` and `/edit` in the link) into `SHEET_ID`. Then change one cell in the `en` column and one cell in the `bn` column. Open the English page and the Bengali page and check that both show the new words.

**Notes**

- The sheet must be shared as **Anyone with the link → Viewer**. Give edit access only to the temple account and the translators.
- The site reads the sheet through Google's public chart API (`/gviz/tq`). No API key or account is used, and the site never writes to the sheet.
- `data-page="..."` on the `translations.js` script tag picks the sheet tab. `data-t="page-001"` on an element is its key. `data-t-attr="content"` on a meta tag means "replace this attribute, not the text".
- When new text is added to a page, give the element a new `data-t` key in the same place in all four language files (`index.html`, `bn/index.html`, `th/index.html`, `si/index.html`), and add the matching row to the sheet. The `en` column must hold the English text.
- `SBV-Website-Translations.xlsx` in `translations/` is the starting template. The site does not read it; the site reads the Google Sheet.

## Livestream

The home page has a livestream section (`#livestream`), below the weekly schedule. It is connected to the temple YouTube channel **Sadhananda Vante** (`https://www.youtube.com/channel/UC92PACOK-sjWZtdnkxwoxUw`, handle `@SadhanandaVante`, channel ID `UC92PACOK-sjWZtdnkxwoxUw`).

- The section shows a card with a **Watch on YouTube** button that opens the channel. When the temple goes live, the live video is at the top of the channel, and it also shows with the `/live` link (`https://www.youtube.com/channel/UC92PACOK-sjWZtdnkxwoxUw/live`).
- No site edit is needed for the client to go live. The client just starts a public broadcast on the channel.
- The button link is in `index.html`, `bn/index.html`, `th/index.html` and `si/index.html` (search for `youtube.com/channel`).

**To play the live broadcast inside the page during a broadcast (optional)**

YouTube's channel live player shows "This video is unavailable" when the channel is not live. So the page shows the card by default. For a broadcast, the maintainer can put the player in the page for that time:

1. In `index.html`, `bn/index.html`, `th/index.html` and `si/index.html`, find the `<!-- LIVESTREAM ... -->` comment in the livestream section.
2. Delete the `<div class="empty-state">...</div>` block.
3. Paste the `<div class="live-frame reveal">` with the iframe from the comment in its place.
4. After the broadcast, delete the iframe and put the `empty-state` card back.

The iframe for that is:

```html
<div class="live-frame reveal">
  <iframe src="https://www.youtube.com/embed/live_stream?channel=UC92PACOK-sjWZtdnkxwoxUw" title="Sadhananda Buddhist Vihara YouTube livestream" loading="lazy" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" referrerpolicy="strict-origin-when-cross-origin" allowfullscreen></iframe>
</div>
```

**Notes**

- The channel broadcast must be public. Private or unlisted broadcasts do not show to visitors.
- To show one past video in the page instead, use `https://www.youtube.com/embed/VIDEO_ID` (the `VIDEO_ID` is the part after `watch?v=` in the video link). Do this in all 4 language files.
- To use a different channel, replace the channel ID in the button links and in the iframe in all 4 language files.
- The site does not host the video; it only links to or embeds the public YouTube player.

## Structure

- `assets/css/styles.css` — all styles
- `assets/js/script.js` — mobile menu, today's schedule highlight, scroll reveal, translated button labels
- `assets/js/translations.js` — loads the text for all languages from the Google Sheet (when connected)
- `assets/images/` — photos and favicon
- `translations/` — `SBV-Website-Translations.xlsx`, the starting spreadsheet for the Google Sheet (7 tabs, one per page)
- `CNAME` — the custom domain for GitHub Pages (`sadhanandabuddhistvihara.com`)
- `bn/`, `th/`, `si/` — Bengali, Thai and Sinhala copies of the 7 pages

The site is plain HTML, CSS and JavaScript. There is no build step.

## Client-managed content

The client updates these by herself. No code edit is needed. The site reads the public links and updates by itself.

- **Events:** Google Calendar (`sadhananda.vihara@gmail.com`). See "Google Calendar".
- **Library PDFs:** Google Drive folder "Library PDFs" (`1CW89kkKnZVqNDubVgXVNpX6GErds-_Xq`). See "Library PDFs (Google Drive folder)".
- **Photos:** Google Drive folder "Photos and Videos" (`1Gaq1-oyniTZMKmD5-SVEwgR-sqY_dL1h`). See "Photo gallery (Google Drive folder)". Only publish photos the temple allows us to share.
- **Translations:** Google Sheet `SBV Website Translations` (`1idizKXvPaAwk_zG0eXQiGOR1Rlf_G7gh`). See "Manual translations (Google Sheet)".
- **Livestream:** YouTube channel Sadhananda Vante. See "Livestream".

## Google Calendar

The home page hero shows the next 3 upcoming events from the temple calendar. The card reads the public iCal feed
(`https://calendar.google.com/calendar/ical/sadhananda.vihara%40gmail.com/public/basic.ics`) with `assets/js/hero-events.js`.
Google's iCal feed does not allow browser reads from another site, so the script uses a public CORS proxy (`proxy.cors.dev`, with
`api.allorigins.win` as a fallback). The request contains only the public calendar address and public event data. Add, change or
delete events in Google Calendar and the card updates on the next page load. If both proxies fail, or there are no upcoming events,
the card shows a short message and the link to the Events page stays. The card is on all four home pages (`index.html`, `bn/index.html`, `th/index.html`, `si/index.html`). Its labels and date format follow the page language.

The client updates events in Google Calendar, so no site edits are needed for each event.

1. In Google Calendar, open **Settings** for the temple calendar.
2. Under **Access permissions**, tick **Make available to public**.
3. Under **Integrate calendar**, copy the embed code.
4. Paste the iframe into `events.html`, inside a `<div class="calendar-frame reveal">`, and remove the `.empty-state` block.
5. Keep the time zone as `America/Regina`. Use a temple-only calendar, not a personal one.

The temple calendar is connected in `events.html#calendar`. It embeds the temple Gmail account calendar (`sadhananda.vihara@gmail.com`), which must stay public. Events must be added to this calendar, not to a personal one. The embed code uses `ctz=America/Chicago`, which is the same clock time as Regina. The URL also has `showTitle=0`, `showTz=0`, `showPrint=0`, `showTabs=0` and `showCalendars=0` to hide the Google title, time zone, print icon, view tabs and calendar list. Google now ignores `bgcolor` and `color` on this embed, so the colours inside the frame stay Google's default. If the embed code changes, paste the new `<iframe>` into `<div class="calendar-frame reveal">` in `events.html`. A separate button below the frame, "Add to Google Calendar", opens `https://calendar.google.com/calendar/render?cid=sadhananda.vihara%40gmail.com` so a visitor can add the temple calendar to their own Google Calendar. Google's small "Add to Google Calendar" link inside the frame stays, because Google controls it.

## Library PDFs (Google Drive folder)

The client keeps the library PDFs in a public Google Drive folder named **Library PDFs**. The Library page embeds the folder list, so the client adds or removes PDFs in Drive and the page updates by itself. No code edit is needed for each new text.

- Folder link: `https://drive.google.com/drive/folders/1CW89kkKnZVqNDubVgXVNpX6GErds-_Xq`
- Folder ID: `1CW89kkKnZVqNDubVgXVNpX6GErds-_Xq`
- The page has a Drive embed (`#list` view) in `.library-frame` and a button below it that opens the folder.
- The sample PDFs and the sample list were removed from the site.

**Client steps**

1. Sign in to Google Drive with the temple Gmail account (`sadhananda.vihara@gmail.com`).
2. Create a folder, for example `SBV Library`.
3. Right-click the folder, open **Share**, and set **General access** to **Anyone with the link** as **Viewer**. Copy the link.
4. Upload the PDFs to the folder. Use clear file names (for example `Dhammapada.pdf`) because visitors see the file names. Later, add or remove files in Drive only.
5. Send the folder link to the maintainer once.

**Developer steps (one time)**

This is done. The embed in `library.html` is:
   ```html
   <div class="library-frame reveal">
     <iframe src="https://drive.google.com/embeddedfolderview?id=1CW89kkKnZVqNDubVgXVNpX6GErds-_Xq#list" title="Sadhananda Buddhist Vihara library PDFs" loading="lazy"></iframe>
   </div>
   ```
   To switch to a different folder, copy its ID (the string after `/folders/` in the link) into the iframe `src` and into the button link below it.
Test in a private browser window (not signed in to Google). The button below the embed opens the folder directly if the embed does not load.

**Notes**

- The folder must stay shared as **Anyone with the link** to view, or visitors see nothing.
- The embedded folder view is an old, undocumented Google address. It can change or fail in some browsers. Keep the button fallback in mind.
- The list has Google's plain look, not the site's look. A click on a file opens it on Google Drive in a new tab.

## Photo gallery (Google Drive folder)
The client keeps the temple photos in a public Google Drive folder named **Photos and Videos**. The Photos page embeds the folder as a thumbnail grid, so the client adds or removes photos in Drive and the page updates by itself. No code edit is needed for each new photo.

- Folder link: `https://drive.google.com/drive/folders/1Gaq1-oyniTZMKmD5-SVEwgR-sqY_dL1h`
- Folder ID: `1Gaq1-oyniTZMKmD5-SVEwgR-sqY_dL1h`
- The page has a Drive embed (`#grid` view) in `.library-frame` and a button below it that opens the folder. The Facebook button stays as a backup.
- The Photos page uses only the Drive folder again. The client can upload the two offering photos to Drive. Outside the Photos page, the home pages show `community.jpg` and `assets/images/gallery/monks-offering-1.jpg`, and the About pages show `monks.jpg` and `assets/images/gallery/monks-offering-2.jpg`.

**Client steps**

1. Sign in to Google Drive with the temple Gmail account (`sadhananda.vihara@gmail.com`).
2. Create a folder, for example `Photos and Videos`, or use the current folder.
3. Right-click the folder, open **Share**, and set **General access** to **Anyone with the link** as **Viewer**. Copy the link.
4. Upload the photos to the folder. Use clear file names, because visitors see the file names under each thumbnail. Later, add or remove photos in Drive only.
5. Send the folder link to the maintainer once.

**Developer steps (one time)**

This is done. The embed in `photos.html`, `bn/photos.html`, `th/photos.html` and `si/photos.html` is:
   ```html
   <div class="library-frame reveal">
     <iframe src="https://drive.google.com/embeddedfolderview?id=1Gaq1-oyniTZMKmD5-SVEwgR-sqY_dL1h#grid" title="Sadhananda Buddhist Vihara photos" loading="lazy"></iframe>
   </div>
   ```
   To switch to a different folder, copy its ID (the string after `/folders/` in the link) into the iframe `src` and into the folder links in all 4 language files.
Test in a private browser window (not signed in to Google). The button below the embed opens the folder directly if the embed does not load.

**Notes**

- The folder must stay shared as **Anyone with the link** to view, or visitors see nothing.
- The embedded folder view is an old, undocumented Google address. It can change or fail in some browsers. Keep the button fallback in mind.
- The grid shows the file names under the thumbnails. A click on a photo or video opens it on Google Drive in a new tab.
- Only publish photos the temple allows us to share.
- The Drive button text is in the `photos` tab under key `photos-042` (`en`: "Open the photos folder on Google Drive", plus `bn`, `th`, `si`). Rows `photos-020` and `photos-021` (captions of the removed photos) are not used any more and can be deleted from the sheet.
- To add a photo by hand outside the Photos page, put a resized JPG under about 500 KB in `assets/images/gallery/` and add a `.photo-frame` in the needed page or pages, with `alt` text in each language. The two offering photos have no captions. They are on `index.html` and `about.html` and the `bn`, `th` and `si` copies. Update all four language files when you change them.
- The offering photos come from `DSC_5739.JPG` and `DSC_5741.JPG`. They were resized to 1600 px wide, and their EXIF data was removed. The large original DSC files were deleted after resizing; only the resized copies are in `assets/images/gallery/`. The Photos page does not use these files; the client puts photos in Drive for that page.

## Donations and security

- Online gifts use the CanadaHelps page. The site only links to CanadaHelps and never collects or stores card details.
- Do not add a card form or password/API keys to these files. Everything in a static site is public.
- The site has no login or upload feature. The client uploads PDFs and photos in Google Drive, and translations in a shared Google Sheet. The site only reads public links, and no API keys go into these files.
- External links use `rel="noopener"`.

## Domain and email (GoDaddy)

The client uses the GoDaddy domain `sadhanandabuddhistvihara.com`. The domain has no email, so no `MX` records must be kept.

The site is set up for GitHub Pages with the `CNAME` file in the repo root:

```text
sadhanandabuddhistvihara.com
```

These DNS changes are done. In GoDaddy DNS (nameservers stay `ns69.domaincontrol.com` and `ns70.domaincontrol.com`):

- Delete the two default `A` records for `@` (`15.197.148.33` and `3.33.130.190`). Add four `A` records for `@` to `185.199.108.153`, `185.199.109.153`, `185.199.110.153`, `185.199.111.153`.
- Change the `CNAME` record for `www` from `@` to `huerTz0.github.io`.
- Remove any GoDaddy domain forwarding (forwarding overrides the DNS records).

This is done. The site is live at `https://sadhanandabuddhistvihara.com/` and `http://` redirects to `https://`. GitHub Pages serves the site from the `CNAME` file. The certificate is from Let's Encrypt for `sadhanandabuddhistvihara.com` and `www.sadhanandabuddhistvihara.com`, and it renews by itself. In the repo, **Settings → Pages** shows the custom domain with a green check.

If the client adds email to the domain later, add the email provider's `MX`, `SPF`, `DKIM` and `DMARC` records in GoDaddy. Do not change the domain's name servers.

All links in the site are relative, so the site works on both `https://huerTz0.github.io/SBV-Website/` and `https://sadhanandabuddhistvihara.com/`. The translation sheet allows reads from the custom domain too, because Google returns the `Origin` it receives.

## Details to confirm with the client

- Native speaker review of the Bengali, Thai and Sinhala pages (wording and Buddhist terms).
- Livestream: the temple YouTube channel is connected (Sadhananda Vante). Check with the client that this is the correct channel and that the temple can go live on it.

- In-person donation times (the client document stops at "At the Vihara during…").
- Whether CanadaHelps stays the main online giving option, and the tax-receipt wording.
- Month labels for festivals (Vesak, Magi Purnima, Kathina, New Year).
- Office hours and accessibility notes (from earlier public listings).
- Photos and consent for the working committee and resident monks.
- Spellings: "Magi Purnima" (document: "Magi Prnima"), monk and committee names.
- Site photos: `community.jpg` (the group photo of the community), `monks.jpg` (the photo of the monks), and `assets/images/gallery/monks-offering-1.jpg` / `monks-offering-2.jpg` (the offering photos on the Home and About pages). The originals were HEIC or large JPG files, which browsers cannot show or which are too heavy, so the site uses resized JPG copies. The original photo files and the autogenerated placeholder images were deleted.

## View locally

Open `index.html` in a browser, or run a small local server:

```bash
python -m http.server 8000
```

Then open http://127.0.0.1:8000.

## Publish with GitHub Pages

In the repository settings, open **Pages** and set the source to the `main` branch, root folder.
