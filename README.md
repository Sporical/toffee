# Ashley Harrison Fine Chocolates — Holiday Almond Toffee Shop

A dark holiday-themed, single-page storefront and order form for **Ashley Harrison Fine Chocolates — Almond Toffee**. Built with clean vanilla HTML, CSS, and JavaScript (no build step required).

## Features

- **Dark Holiday Chocolatier Theme**: Roasted cocoa, evergreen pine, deep holiday burgundy, and brushed gold inspired by the original Ashley Harrison oval medallion and family holiday flyer.
- **Authentic Product Photography**: Displays all 4 real batch photos with a keyboard-accessible click-to-zoom lightbox.
- **Automatic Volume Pricing**: Pre-configured with tiered holiday discounts (`1/2 lb.` at $10 / $9 / $7 and `1 lb.` at $18 / $17 / $15) that calculate live in the order summary.
- **In-Person Payment Order Flow**: Customers choose **Local Pickup** or **Local Drop-Off** (reveals an address field only when needed) and **Venmo** or **Cash** in person—no online checkout fees.
- **Order Confirmations**: Generates an order reference number, itemized receipt, one-click clipboard copy, SMS text handoff, email handoff, and optional automatic form submission via Formspree or Web3Forms.

## Quick Customization

Open `script.js` and edit the `SHOP_CONFIG` block at the top of the file:

```js
const SHOP_CONFIG = {
  businessName: 'Ashley Harrison Fine Chocolates',
  formEndpoint: '', // Optional: paste a free Formspree URL (e.g. https://formspree.io/f/xxxxxxx)
  sellerPhone: '',  // Optional: your phone number for one-click "Send via Text"
  sellerEmail: '',  // Optional: your email for one-click "Send via Email"
  venmoHandle: '',  // Optional: e.g. '@YourVenmoHandle'
  seasonNote: 'Small batches made to order — reserve early for the holidays.',
  // ...pricing tiers
};
```

### Receiving Orders Automatically via Email (Free)

1. Create a free form at [Formspree](https://formspree.io) (or Web3Forms).
2. Copy your form endpoint URL (e.g., `https://formspree.io/f/abcd1234`).
3. Paste it into `formEndpoint` in `script.js`.

Once set, every submitted order posts directly to your inbox while still giving customers an instant confirmation receipt.

## Hosting Free on GitHub Pages

1. Push this repository to GitHub (`main` branch).
2. Go to **Settings → Pages** in your GitHub repository.
3. Under **Build and deployment**, select **Deploy from a branch**, choose `main` and `/ (root)`, then click **Save**.
