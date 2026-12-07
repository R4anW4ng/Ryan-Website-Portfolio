# Ryan Wang · Portfolio

Personal portfolio for Ryan Wang, a cybersecurity and cloud computing student in Singapore.

**Live site:** https://r4anw4ng.github.io/Ryan-Website-Portfolio/ (after GitHub Pages is turned on, see below)

## What's here

| File | Purpose |
| --- | --- |
| `index.html` | All page content (about, skills, experience, activities, certifications, education, contact) |
| `styles.css` | Dark security-operations theme, responsive layout, print styles |
| `script.js` | Mobile menu, active-section nav, certification filter, scroll reveal. The page works without it. |
| `assets/` | Favicon and the link-preview image used by LinkedIn and other sites |
| `404.html` | Custom "not found" page for GitHub Pages |
| `.nojekyll` | Tells GitHub Pages to serve the files as-is |

Plain HTML, CSS and JS: no build step, no frameworks, no external fonts, trackers or cookies.
A strict Content-Security-Policy is set in a `<meta>` tag because GitHub Pages can't send custom headers.
The phone number is intentionally left off the public site; contact is via email and LinkedIn.

## Preview locally

```bash
python3 -m http.server 8080
# then open http://localhost:8080
```

## Publish with GitHub Pages

1. Merge this branch into `main`.
2. In the repo, go to **Settings → Pages**.
3. Under **Build and deployment**, set **Source** to *Deploy from a branch*, **Branch** to `main`, folder `/ (root)`, and click **Save**.
4. Wait 1–2 minutes, then refresh the page: GitHub shows the live URL at the top.

Every later push to `main` redeploys the site automatically.

### Optional: a shorter URL

Rename the repository to `r4anw4ng.github.io` (Settings → General → Repository name) and the site will live at
`https://r4anw4ng.github.io/`. If you do, update the paths in `404.html` and the `og:image` URL in `index.html`.

## Updating content

Edit `index.html` directly. Each section is marked with a comment (`<!-- EXPERIENCE -->`, `<!-- CERTIFICATIONS -->`, ...).
For a new certification, copy one `<li class="cert">` line and set `data-issuer` to `cisco`, `redhat`, `aws`, `google` or `other`
so the filter buttons pick it up. Update the "Certifications" count in the stats strip too.
