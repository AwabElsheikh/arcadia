<div align="center">

# 🕹️ Arcadia

### A gaming gear and esports store with a news portal and a full admin panel

[![Live demo](https://img.shields.io/badge/live%20demo-arcadia--awab.pages.dev-ffb347?style=for-the-badge)](https://arcadia-awab.pages.dev)

![HTML5](https://img.shields.io/badge/HTML5-E34F26?logo=html5&logoColor=white)
![CSS3](https://img.shields.io/badge/CSS3-1572B6?logo=css3&logoColor=white)
![JavaScript](https://img.shields.io/badge/JavaScript-F7DF1E?logo=javascript&logoColor=black)
![Supabase](https://img.shields.io/badge/Supabase-3FCF8E?logo=supabase&logoColor=white)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL-4169E1?logo=postgresql&logoColor=white)
![Cloudflare Pages](https://img.shields.io/badge/Cloudflare%20Pages-F38020?logo=cloudflare&logoColor=white)
![License](https://img.shields.io/badge/license-MIT-green)

![Arcadia home page](docs/screenshots/01-home.jpg)

</div>

## About

**Arcadia** is a demo storefront for pro-grade gaming peripherals, collector figures, in-game skins and DLC keys, with a daily gaming news section. Behind it sits a **production-style admin panel** where a site owner can manage every record (add, edit, delete, publish, export), watch live database numbers, and audit every change.

It was built as a final project (UAS) for the Information Systems program at Universitas Nusa Putra, with a focus on clean structure, a properly designed relational database and real security rules rather than just a pretty page.

There is no build step and no framework to install. The site is plain HTML, CSS and JavaScript, so it deploys anywhere that serves static files.

## Screenshots

| Store | Collector figures |
|---|---|
| ![Store](docs/screenshots/02-store.jpg) | ![Collector figures](docs/screenshots/03-collector-figures.jpg) |
| **Product details** | **News** |
| ![Product details](docs/screenshots/05-product-modal.jpg) | ![News](docs/screenshots/04-news.jpg) |

### Admin panel

| Dashboard | Products |
|---|---|
| ![Admin dashboard](docs/screenshots/07-admin-dashboard.jpg) | ![Admin products](docs/screenshots/08-admin-products.jpg) |
| **Add and edit drawer** | **Database inspector** |
| ![Edit drawer](docs/screenshots/09-admin-edit-drawer.jpg) | ![Inspector](docs/screenshots/10-admin-inspector.jpg) |

<p align="center"><img src="docs/screenshots/11-mobile-home.jpg" alt="Mobile layout" width="260"></p>

## Features

### Storefront
- Product catalog with categories (gear, DLCs, skins, collector figures), search, sorting and detail pop-ups
- **Live data:** products and news load from the Supabase database, so changes made in the admin panel appear on the site automatically. Draft items stay hidden, items with zero stock show "Sold out", saved carts refresh to the latest prices, and if the database is unreachable the built-in content is shown instead
- Shopping cart and demo checkout, with the cart saved in the browser
- Daily news section with category filters, reactions and a community dispatch form
- Newsletter signup and contact form that save into the database (they appear in the admin panel's Subscribers and Messages inboxes), plus location and devlog pages
- Responsive layout that works on phones

### Admin panel (`/admin/`)
- **Sign-in protection** with admin-role check, auto sign-out after 30 minutes idle, and a short lock after repeated wrong passwords
- **Dashboard** with live counts and totals: products, low stock, orders, revenue, users, subscribers, unread messages and articles
- **Full CRUD on 11 tables**: products, categories, brands, articles, news categories, sources, orders, users, subscribers and messages
- Searchable, filterable, sortable tables with pagination, a quick status toggle and a delete confirmation on every row
- Add and edit drawer with validation, loading states and image preview
- **Database inspector**: raw JSON of any table, an activity log of every create, update, delete, export and sign-in, and session errors
- CSV export for every table, with protection against spreadsheet formula injection
- Dark UI with collapsible sidebar, toast messages and skeleton loaders

## Tech stack

| Layer | Technology |
|---|---|
| Frontend | HTML5, CSS3, vanilla JavaScript (no framework, no build step) |
| Database | PostgreSQL on [Supabase](https://supabase.com) |
| Authentication | Supabase Auth (email and password) |
| Security | Row Level Security policies, Content-Security-Policy headers |
| Hosting | [Cloudflare Pages](https://pages.cloudflare.com) |

## Project structure

```
arcadia/
├── public/                  # The website (this is the only folder that gets published)
│   ├── index.html           # Store and news
│   ├── about.html, contact.html, location.html, ...
│   ├── assets/images/       # Product and article images
│   ├── js/storefront-data.js # Loads products and news from Supabase (read-only)
│   ├── js/forms.js          # Saves contact messages and newsletter signups to Supabase
│   ├── admin/               # Admin panel
│   │   ├── index.html, login.html
│   │   ├── css/admin.css
│   │   └── js/              # config, api (database layer), resources, app, ...
│   └── _headers             # Security headers for Cloudflare Pages
├── database/
│   └── supabase_schema.sql  # Tables, security rules, dashboard function, starter data
└── docs/
    ├── ADMIN_SETUP.md       # Step-by-step admin setup
    ├── erd.png              # Entity relationship diagram
    └── screenshots/
```

## Database design

The full design has **19 tables** and **17 relationships** (3 one-to-one, 9 one-to-many and 5 many-to-many, each many-to-many resolved by a junction table), normalized to Third Normal Form. The Supabase script in `database/supabase_schema.sql` creates the **11 tables** the admin panel needs, using the same design.

<p align="center"><img src="docs/erd.png" alt="Entity relationship diagram" width="460"></p>

## Getting started

### 1. Try it locally (no setup)
Download the repository and open `public/index.html` in a browser. To try the admin panel, open `public/admin/login.html`. Until a database is connected it runs in **demo mode** with fake data kept in your browser:

```
Email:    admin@arcadia.local
Password: arcadia123
```

### 2. Connect a real database
1. Create a free Supabase project.
2. Run `database/supabase_schema.sql` in the SQL editor.
3. Create your login in **Authentication → Users**, then make it an admin:
   ```sql
   update public.users set role = 'admin' where email = 'you@example.com';
   ```
4. Put your project URL and **anon** key in `public/admin/js/config.js`. The public storefront reads the same file, so this one change connects both the admin panel and the store.

Full instructions with every screen are in [`docs/ADMIN_SETUP.md`](docs/ADMIN_SETUP.md).

### 3. Deploy on Cloudflare Pages
1. Push this repository to GitHub.
2. In Cloudflare go to **Workers & Pages → Create → Pages → Connect to Git** and pick the repository.
3. Leave the **build command empty** and set the **build output directory** to `public`.
4. Click **Save and Deploy**. Every push to the main branch now redeploys the site automatically.

## Security notes

- Data is protected by **Row Level Security in the database**, not by hiding buttons. Only accounts with `role = 'admin'` can write data, even if someone calls the API directly with the public key.
- Visitors see only active products and published articles. They can send contact messages and subscribe, but cannot read them.
- Customers can read only their own orders and profile. Nobody can edit or delete activity-log entries.
- The public contact form and newsletter can only **add** rows. The public key cannot read, edit or delete messages or subscribers, and the database enforces length limits. Forms also use a hidden honeypot field and a short per-browser cooldown against spam bots.
- All database text is rendered as plain text, so stored content cannot inject scripts. The admin pages ship with a strict Content-Security-Policy.
- The `anon` key in `config.js` is public by design. **Never** commit the Supabase `service_role` key or your database password.

The security rules were tested against a real PostgreSQL database, including attempts by visitors and normal customers to read or change protected data.

## Current limitations and roadmap

- [x] Public storefront reads products and news from the same Supabase database (read-only)
- [x] Contact form and newsletter signup saving into the database (admin Messages and Subscribers inboxes)
- [ ] Cloudflare Turnstile on the public forms for stronger spam protection
- [ ] Checkout is a demo and takes no real payments.
- [ ] Order detail view (line items) in the admin panel.
- [ ] Image upload to Supabase Storage instead of pasting image paths.
- [ ] Two-factor sign-in for admins.

## Credits and disclaimer

Product names, logos and images shown in the demo store (for example material from Bandai Namco, Square Enix and NVIDIA) belong to their respective owners and are used here only for educational demonstration. This is not a real shop.

## Author

**Awab Elsheikh**, Information Systems, Universitas Nusa Putra

## License

The source code is released under the [MIT License](LICENSE).
