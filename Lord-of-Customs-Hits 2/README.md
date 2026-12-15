# Lord of Customs

## Try the site

Open preview/Lord-of-Customs.html in Chrome or Safari. Use Customize yours on the home page for a music print or Shop all to see 100 Punjabi Hits Polaroids and 27 notebooks. For store management open **Account → Open admin panel**. On mobile, use **Menu → Account**. The admin link also appears in the footer.

The standalone preview keeps its own data in browser storage when available. Use sample details. No customer orders or payments leave the preview. This edition uses a separate local preview database. Music search sends the artist, title or pasted music link to catalogue providers as you type. A browser may block these requests when opening a file directly. Uploading artwork and adding a QR link both work without lookup. Do not upload the standalone preview to a public host. It intentionally gives the viewer local admin access.

## Make a music print

1. Pick Polaroid or notebook. The music preview starts with Snitches Get Stitches. Use the arrows to try another design. Select the artist field and type a singer, then type a song or album. Try Sidhu Moose Wala and 295 to see a bundled design offline.
2. The poster follows the supplied Snitches Get Stitches layout. It composes the cover, title, artist, colour strip and available track and release details. Four Apple Music cover previews are included for Snitches Get Stitches, Ghostface Killah, Moosetape (including 295) and The Last Ride. These 592-pixel images use the catalogue release details, which can differ from the sample poster. Confirm print resolution and artwork permissions before selling. Check text and metadata before printing.
3. The local catalogue updates immediately. Online search starts after a 125 ms typing pause and uses iTunes Search plus Apple artwork. The online response time depends on connectivity, provider limits and availability. Browser restrictions may block external services in the standalone HTML. For broader searches run the Mac server. Pick the correct release from the suggested results if several match. Choosing your own image takes priority over search results. Studio artwork & crop contains all available artwork, zoom and positioning. For a plain photo or a collage without album details, use Photo design.
4. Choose Spotify, Apple Music or YouTube Music. Apple catalogue links and available cross-platform links from song.link are used when matched. Otherwise the site shows a search destination. Test it before ordering. Paste a direct music link if you want a specific track or release. Link autofill uses Apple lookup or oEmbed where available. Never program a tag without checking the destination with the customer. Write the saved URL as an NFC URI on a physical tag separately.
5. Choose a background, size, quantity and any notebook paper and back cover. Add to cart and review. The owner can see the link, front and back, download originals and print proofs in Orders.

## Automatic Google search

The standalone file searches Apple directly and provides a Search Google link. The server can also search Google using SerpApi. Set the SERPAPI_KEY environment variable in the server shell before running `node start.mjs` or set a Worker secret of the same name. Keep it out of browser code. Without this key the direct catalogue lookup still runs.

For uncached Polaroids, Google lookup starts after a 475 ms pause in typing. Google results identify official Apple Music release pages. The server checks their IDs against the catalogue to fetch artwork and release data. Requests use provider quota and are limited to 12 searches per minute per server instance with a one-hour result cache. Review provider terms and set spending limits before public use.

## Run with a database on your Mac

1. Extract this folder and double-click Start-Store.command, or run `node start.mjs` from this folder with Node 24 or later. The built app needs no npm installation.
2. Open http://127.0.0.1:4173/ and use the admin link. Paste the owner key printed in the terminal into the local server key field. A fresh random key is generated at each restart unless LOC_ADMIN_KEY is set. Stop the app with Control-C.
3. The server stores records in data/store.sqlite and images under data/uploads. Back up this folder while the server is stopped. Admin JSON exports contain records and file references only. The browser preview and server use separate data stores.

The Mac server listens on this computer only. It does not support remote manager login. The separate hosted Worker uses the site's trusted identity headers, a hashed owner identifier, D1 and R2. Managers also need access to the hosted site. Never expose the Worker directly without the identity gateway. Uploaded files are accessible by random capability URL. Keep links private. Set upload quotas, retention and request limits before production use.

## Configure the shop

- Products controls designs, artwork, pricing, cost, featured placement, options, publish status and stock. A variant like A4|0,A3|60 adds ₹60 to the base price for A3. The starter prices, product sizes, page counts, imagery, sample shipping offer and policy copy are editable examples. Replace with your final print files and terms before selling. The sample products use your provided designs. No customer records are included.
- Settings controls the home page, artist search buttons, contact details, order limits, delivery and payment choices. Match the announcement to the shipping threshold. Confirm the sizes, finishes and NFC functionality you offer.
- Confirm first is the default payment option. Enter the merchant UPI ID and name in Settings → Checkout for a payment QR and pay link in server mode. Reconcile the transaction in your own account before marking an order Paid. The UTR is a customer reference. The site does not verify, transfer or refund funds automatically.
- The search icon in Admin opens shortcuts for reports, record actions, filters and settings. Select an order to download originals, export composed artwork, print the order or start a print job. For an NFC order, write the supplied music link to the physical chip separately. Check proof dimensions, artwork resolution and QR readability before printing. Preview exports are RGB and need printer-specific finishing.
- Enter the courier and tracking number on the order. The buyer can check progress with their order number and phone number. Delhivery entries include a tracking link. Dispatch, messages, marketing campaigns and refunds are managed manually.

## Source and checks

The React source is in src and the shared server routes are in server. To rebuild after source edits with network access use `npm install`, `npm run build` and `npm test`. The server and standalone preview can run directly from this bundle. The hosted build uses the Worker in dist/server, static assets from dist/client and the migration in drizzle. The standalone HTML is for personal testing only.

## Pricing and migration

Under Products, filter by type or search. Tick individual rows or select all matches across pages. Pick a bulk update and confirm. Set a sale price or use a percentage of regular prices. End sale restores regular prices. Set regular price clears any current sale. No automatic discount is enabled.

Back up an older database first. On upgrade, existing Polaroid listings are retired, while order records and notebooks are kept. Review older saved carts. Apple Music Punjabi Hits is an editorial snapshot. Bundled 80 px thumbnails are for review only. Verify full resolution artwork and merchandising permissions before printing. Check all Finder designs for suitability. 
