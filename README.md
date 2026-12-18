# Nomad History

Nomad History is a bilingual (Mongolian and English) learning experience for Mongolian history, starting with the Xiongnu era. The first frontend includes an interactive 3D globe, historical figures, lesson and documentary previews, a knowledge quiz, and membership plan selection.

## Stack

- React 18 and Vite
- Tailwind CSS (with a small custom stylesheet for the visual design)
- Supabase Auth/Postgres client
- Node.js and Express API
- `react-globe.gl` for the interactive, zoomable 3D globe

## Project layout

```text
src/
  components/GlobeView.jsx    Interactive globe and Xiongnu-era markers
  data/history.js             Bilingual demo content and prices
  lib/supabase.js             Browser Supabase client
  App.jsx                     Main bilingual experience
  index.css                   Tailwind and responsive visual styles
backend/
  server.js                   Express API
supabase/
  schema.sql                  Historical figures schema and starter records
```

## Run locally

Requires Node.js 18 or newer.

```sh
npm install
cp .env.example .env
npm run dev
```

The frontend works with demo content without Supabase credentials. Configure `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` in `.env` to connect the browser client. Run `supabase/schema.sql` in the Supabase SQL editor to create the starter historical figures table.

Run the optional Express API separately:

```sh
npm run api
```

Set `SUPABASE_URL` and `SUPABASE_SERVICE_ROLE_KEY` for server-side database access. Never expose the service-role key with a `VITE_` prefix or in browser code. `GET /api/health` checks the API, `GET /api/membership-plans` lists configured plan prices, and `GET /api/history/leaders` reads the seeded Supabase records.

## Membership plans

| Term | Mongolia | International |
| --- | ---: | ---: |
| 7 days | 7,500 MNT | $5 |
| 1 month | 25,900 MNT | $17 |
| 1 year | 305,000 MNT | $100 |

QPay checkout creates invoices on the server and checks payment status directly with the [QPay API](https://developer.qpay.mn/mn/docs) before recording a paid order. It collects the buyer's email and phone number, but does not verify ownership of either contact. The current site does not yet authenticate users or restrict its content, so recorded membership payments do not by themselves enforce member-only access.

To configure QPay, run `supabase/payments.sql` in the Supabase SQL editor, then set the server-only QPay values in `.env`: `QPAY_CLIENT_ID`, `QPAY_CLIENT_SECRET`, `QPAY_INVOICE_CODE`, and a public `QPAY_CALLBACK_URL`. Keep `SUPABASE_SERVICE_ROLE_KEY` and QPay credentials off the browser. The sample `.env.example` uses QPay's sandbox host; switch `QPAY_BASE_URL` to the production merchant host only after the merchant account is approved and tested. The callback URL must be reachable by QPay. Until these settings are present, checkout reports that QPay is unavailable instead of pretending payment succeeded.

## Historical map

The globe uses local texture images from `three-globe` in `public/textures/`, with an approximate Xiongnu-era influence area and a high-resolution (6090 × 3518) historical atlas map covering 176 and 128–36 BCE. Select the map preview to open the full-size image. Zoom limits adapt to the image's native resolution and the display pixel density. The shaded area is not a precise political boundary, and connecting lines are illustrative. Drag to rotate, use the scroll wheel or the on-globe controls to zoom, and click a marker to focus on that location.

## Xiongnu history section

The site includes a bilingual history overview covering Xiongnu leadership, pastoralism and exchange, relations with Han China, and a short timeline from Modu Chanyu through the division recorded in 48 CE. It links the [Encyclopaedia Iranica overview](https://www.iranicaonline.org/articles/xiongnu/) and Sima Qian's [Xiongnu chapter in the *Records of the Grand Historian*](https://ctext.org/shiji/xiong-nu-lie-zhuan). The display notes that the surviving written narrative is largely from Han sources and that the confederation's territorial reach changed over time.

## Mongolian history timeline

The history page includes a bilingual, selective overview from Bronze Age archaeological cultures through 2024, including the Xiongnu, Xianbei, Rouran, Turkic and Uyghur polities, Khitan Liao, Mongol Empire, Yuan and Northern Yuan periods, Oirat and Dzungar history, Qing period, modern independence, and democratic transition. A separate ruler gallery features selected Chanyus, Qaghans, Khans and Bogd Khan with notes distinguishing contemporary likenesses from later or commemorative depictions. These are distinct historical societies and states, not one uninterrupted political entity or a complete list of every ruler. The timeline's Xiongnu map is public domain; its Xianbei-era Battle of Canhe Slope map is by SY and licensed under CC BY-SA 4.0, with attribution on the page.

## Xiongnu video

A documentary, [The First Huns: Modu Chanyu and the Xiongnu Empire](https://www.youtube.com/watch?v=cubsSWp3RYY), is embedded in the first stories card using YouTube's privacy-enhanced player. A separate 68-second, silent, captioned AI-assisted introduction is available at `public/videos/xiongnu-history.mp4`, with Mongolian captions in `public/videos/xiongnu-history.mn.vtt`.

The script was prepared from Sima Qian's *Records of the Grand Historian* (Xiongnu chapter) and the [Encyclopaedia Iranica entry on the Xiongnu](https://www.iranicaonline.org/articles/xiongnu/). It distinguishes historical records from modern identity claims: a direct Xiongnu–European Hun connection remains debated.

## History games

The stories page includes a bilingual Four Berkh shagai game and a 10-question Mongolian history quiz with a 90-second timer. The shagai game scores distinct landing sides and awards a bonus for all four different sides; the quiz randomizes question and answer order. Personal-best scores are stored in the browser's local storage.

## Image credits

- The [Xiongnu-era atlas map for 176 and 128–36 BCE](https://commons.wikimedia.org/wiki/File:The_Hsiung-nu_or_Huns_in_Central_Asia_176_and_128-36_BC.jpg) is by Albert Herrmann and Georg Westermann and is in the public domain.
- The [Battle of Canhe Slope map](https://commons.wikimedia.org/wiki/File:Battle_of_Canhe_Slope.jpg), depicting Northern Wei and Later Yan in 395 CE, is by SY and licensed [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/).
- The [Modu Chanyu sculpture photograph](https://commons.wikimedia.org/wiki/File:Modu_Chanyu.jpg) is by KoizumiBS, licensed CC BY-SA 4.0.
- The [14th-century portrait depicting Chinggis Khan](https://commons.wikimedia.org/wiki/File:YuanEmperorAlbumGenghisPortrait.jpg) is an anonymous Yuan-era painting, public domain; it is identified as a later depiction, not a verified contemporary likeness.
- The [Kublai Khan portrait](https://commons.wikimedia.org/wiki/File:YuanEmperorAlbumKhubilaiPortrait.jpg) is a posthumous Yuan-era painting attributed to Araniko, public domain.
- The [16th-century image depicting Altan Khan](https://commons.wikimedia.org/wiki/File:Altankhan.jpg) is public domain; its artist is unknown.
- The [Bogd Khan portrait](https://commons.wikimedia.org/wiki/File:Bogd_Khan.jpg) was painted by Marzan Sharav before 1924 and is public domain.
- No verified portraits of Laoshang or Zhizhi are known; their cards deliberately use a no-image treatment rather than invented portraits.
- Each ruler's expandable biography links to its references and to the general Xiongnu entry in Encyclopaedia Iranica. Dates and events in the biographies are based on surviving Han-era accounts and are presented with caveats where those accounts are incomplete or politically situated.
