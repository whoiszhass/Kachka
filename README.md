# Kachka

Website for Kachka, a Dublin marketing agency. *Kachka* means duck in Ukrainian, and *prokachka* means levelling something up.

A static site: plain HTML, CSS and JavaScript, no build step.

- `index.html`: homepage with the duck showreel animation
- `consultation.html`: free consultation booking form
- `contact.html`: contact page and enquiry form
- service pages: `branding.html`, `websites.html`, `social-media.html`, `ads.html`, `email-marketing.html`, `marketing-strategy.html` (style in `service.css`)
- `pricing.html`: starting prices, the "receipt" and how paying works
- project pages: `dot-com.html`, `dublin-city-council.html`, `feirm.html`, `cdcfe.html`, `buomo.html`, `maria-dwyer.html`, `melissa-hayward-academy.html`, `sknn.html`
- `site.css`, `site.js`: shared styles and scripts
- `ua/`, `ru/`: the Ukrainian and Russian versions of every page. Don't edit these by hand: change the English page or `i18n-data.js`, then run `python3 tools/build_languages.py` (it also rebuilds `sitemap.xml`)
- `i18n.js`, `i18n-data.js`: the language switch and the Ukrainian and Russian text
- `tools/descriptions.json`: Ukrainian and Russian search descriptions
- `consent.js`: cookie banner and Google Analytics
- `assets/`: images, logos and videos

## To do

- Real WhatsApp link
