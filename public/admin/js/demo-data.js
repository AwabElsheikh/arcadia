/* ==========================================================================
   DEMO DATA (only used when config.js has no Supabase URL).
   Generated from the real Arcadia products and news, plus made-up customers.
   ========================================================================== */
window.AD = window.AD || {};
AD.buildDemoData = function () {
  const ago = (min) => new Date(Date.now() - min * 60000).toISOString();
  return {
 "product_categories": [
  {
   "id": 1,
   "name": "Gaming Gear & Tools"
  },
  {
   "id": 2,
   "name": "Game DLCs & Passes"
  },
  {
   "id": 3,
   "name": "In-Game Skins"
  },
  {
   "id": 4,
   "name": "Collector Figures"
  }
 ],
 "brands": [
  {
   "id": 1,
   "name": "Logitech G",
   "country": null
  },
  {
   "id": 2,
   "name": "Wooting",
   "country": null
  },
  {
   "id": 3,
   "name": "SteelSeries",
   "country": null
  },
  {
   "id": 4,
   "name": "Razer",
   "country": null
  },
  {
   "id": 5,
   "name": "FromSoftware",
   "country": null
  },
  {
   "id": 6,
   "name": "Blizzard Entertainment",
   "country": null
  },
  {
   "id": 7,
   "name": "Riot Games",
   "country": null
  },
  {
   "id": 8,
   "name": "Valve",
   "country": null
  },
  {
   "id": 9,
   "name": "Bandai Namco",
   "country": null
  },
  {
   "id": 10,
   "name": "Square Enix",
   "country": null
  }
 ],
 "products": [
  {
   "id": 1,
   "category_id": 1,
   "brand_id": 1,
   "title": "Logitech G PRO X Superlight 2 Wireless Gaming Mouse",
   "description": "The gold standard in competitive esports mice weighing just 60 grams. Packed with the next-gen HERO 2 optical sensor with 44,000 DPI, true 8,000Hz polling rate via LIGHTSPEED wireless, LIGHTFORCE hybrid optical-mechanical switches, and up to 95 hours of continuous battery life.",
   "price": 249000,
   "old_price": 299000,
   "rating": 4.9,
   "image_url": "assets/images/item-mouse-superlight.jpg",
   "stock": 12,
   "status": "active",
   "created_at": ago(61920)
  },
  {
   "id": 2,
   "category_id": 1,
   "brand_id": 2,
   "title": "Wooting 60HE+ Rapid Trigger Analog Keyboard",
   "description": "The undisputed king of competitive FPS mechanical keyboards. Magnetic Gateron Lekker Hall-effect switches deliver 0.1mm adjustable actuation, Rapid Trigger instant reset on finger release, and custom aluminum case sound dampening for CS2 and Valorant.",
   "price": 389000,
   "old_price": 450000,
   "rating": 5,
   "image_url": "assets/images/item-keyboard-wooting.jpg",
   "stock": 12,
   "status": "active",
   "created_at": ago(14400)
  },
  {
   "id": 3,
   "category_id": 1,
   "brand_id": 3,
   "title": "SteelSeries Arctis Nova Pro Wireless Headset",
   "description": "Audiophile-grade 40mm neodymium drivers with active noise cancellation (ANC), OLED wireless GameDAC Gen 2 base station, infinity power hot-swappable dual battery system, and 360° Spatial Audio with parametric Sonar EQ.",
   "price": 279000,
   "old_price": 350000,
   "rating": 4.8,
   "image_url": "assets/images/item-headset-arctis.jpg",
   "stock": 4,
   "status": "active",
   "created_at": ago(5760)
  },
  {
   "id": 4,
   "category_id": 1,
   "brand_id": 4,
   "title": "Razer Kitsune All-Button Optical Arcade Fightstick",
   "description": "Tournament-ready leverless arcade controller engineered for Street Fighter 6 and Tekken 8. Precise 4-way movement buttons replace traditional joysticks with low-profile linear optical switches and ultra-thin aluminum chassis for zero-latency execution.",
   "price": 349000,
   "old_price": 420000,
   "rating": 4.9,
   "image_url": "assets/images/item-controller-kitsune.jpg",
   "stock": 12,
   "status": "active",
   "created_at": ago(72000)
  },
  {
   "id": 5,
   "category_id": 2,
   "brand_id": 5,
   "title": "Elden Ring: Shadow of the Erdtree - Official Steam DLC Key",
   "description": "Winner of The Game Awards Best Expansion. Journey across the Land of Shadow to discover the mysteries of Miquella the Kind. Adds 8 brand new weapon categories, over 40 colossal boss battles, and expansive multi-tier vertical dungeons.",
   "price": 289000,
   "old_price": 399000,
   "rating": 5,
   "image_url": "assets/images/item-dlc-erdtree.jpg",
   "stock": 12,
   "status": "active",
   "created_at": ago(28800)
  },
  {
   "id": 6,
   "category_id": 2,
   "brand_id": 6,
   "title": "Diablo IV: Vessel of Hatred - Expansion Pass Digital Key",
   "description": "The first major expansion to Diablo IV, set in the Nahantu jungle. Play as the all-new Spiritborn class harnessing four guardian spirits, battle the corrupted Mephisto across five acts of dark story, and raid the new Citadel co-op endgame dungeon. Includes 2,800 Platinum cosmetic currency.",
   "price": 259000,
   "old_price": 359000,
   "rating": 4.8,
   "image_url": "assets/images/item-dlc-diablo4.jpg",
   "stock": 4,
   "status": "active",
   "created_at": ago(25920)
  },
  {
   "id": 7,
   "category_id": 3,
   "brand_id": 7,
   "title": "Valorant Champions 2024 Vandal & Blade Skin Bundle",
   "description": "Official Riot Games Champions skin bundle. Features dynamic gold and crimson Champions Aura that glows brightly when you lead the lobby in kills, custom inspect animation playing the official tournament anthem, and arena finisher.",
   "price": 175000,
   "old_price": 220000,
   "rating": 4.9,
   "image_url": "assets/images/item-skin-valorant.jpg",
   "stock": 12,
   "status": "active",
   "created_at": ago(24480)
  },
  {
   "id": 8,
   "category_id": 3,
   "brand_id": 8,
   "title": "CS2 ★ Butterfly Knife | Fade (Digital Steam Trade Voucher)",
   "description": "Certified authentic digital trade voucher for Counter-Strike 2. Features the coveted Butterfly Knife with 100% full Fade metallic rainbow finish in Factory New condition. Instantly redeemable directly to your Steam Trade URL.",
   "price": 195000,
   "old_price": 260000,
   "rating": 4.9,
   "image_url": "assets/images/item-skin-cs2knife.jpg",
   "stock": 12,
   "status": "active",
   "created_at": ago(15840)
  },
  {
   "id": 9,
   "category_id": 4,
   "brand_id": 9,
   "title": "Elden Ring: Malenia, Blade of Miquella S.H.Figuarts Action Figure",
   "description": "Fully articulated S.H.Figuarts figure standing about 19 cm (7.5 in) tall, the second Elden Ring figure in the line. Includes swappable wrist parts, a prosthetic sword arm, a replacement slit skirt, a cape with built-in wires for dynamic poses, and an exclusive display pedestal.",
   "price": 185000,
   "old_price": 240000,
   "rating": 5,
   "image_url": "assets/images/figure-malenia.jpg",
   "stock": 4,
   "status": "active",
   "created_at": ago(72000)
  },
  {
   "id": 10,
   "category_id": 4,
   "brand_id": 10,
   "title": "Final Fantasy VII Rebirth: Sephiroth Play Arts Shin Action Figure",
   "description": "Square Enix's PLAY ARTS SHIN figure of SOLDIER First Class Sephiroth, about 29 cm tall, with smoother joints than Play Arts Kai and movable eyes. Comes with his Masamune, a removable single black wing, an alternate smiling face plate, extra hands, and a hair piece.",
   "price": 165000,
   "old_price": 210000,
   "rating": 4.9,
   "image_url": "assets/images/figure-sephiroth.jpg",
   "stock": 12,
   "status": "active",
   "created_at": ago(12960)
  },
  {
   "id": 11,
   "category_id": 1,
   "brand_id": 1,
   "title": "Arcadia Zero-Delay Arcade Stick",
   "description": "Hot-swappable arcade stick with zero-delay encoder.",
   "price": 899000,
   "old_price": 1050000,
   "rating": 4.7,
   "image_url": "assets/images/game-balatro.svg",
   "stock": 25,
   "status": "active",
   "created_at": ago(25920)
  },
  {
   "id": 12,
   "category_id": 1,
   "brand_id": 2,
   "title": "Retro CRT Glow Desk Mat XL",
   "description": "Extra-large desk mat with a CRT scanline print.",
   "price": 189000,
   "old_price": null,
   "rating": 4.4,
   "image_url": "assets/images/game-balatro.svg",
   "stock": 60,
   "status": "active",
   "created_at": ago(4320)
  },
  {
   "id": 13,
   "category_id": 1,
   "brand_id": 3,
   "title": "Mechanical Keyboard Switch Tester (36)",
   "description": "Try 36 switches before you buy a keyboard.",
   "price": 129000,
   "old_price": null,
   "rating": 4.6,
   "image_url": "assets/images/game-balatro.svg",
   "stock": 3,
   "status": "active",
   "created_at": ago(27360)
  },
  {
   "id": 14,
   "category_id": 2,
   "brand_id": 4,
   "title": "Pixel Dungeon Expansion Pass",
   "description": "Season pass for the Pixel Dungeon expansions.",
   "price": 159000,
   "old_price": 199000,
   "rating": 4.2,
   "image_url": "assets/images/game-balatro.svg",
   "stock": 999,
   "status": "draft",
   "created_at": ago(20160)
  },
  {
   "id": 15,
   "category_id": 3,
   "brand_id": 5,
   "title": "Neon Racer Livery Pack",
   "description": "Five neon liveries for Neon Racer.",
   "price": 59000,
   "old_price": null,
   "rating": 4.0,
   "image_url": "assets/images/game-balatro.svg",
   "stock": 999,
   "status": "active",
   "created_at": ago(2880)
  },
  {
   "id": 16,
   "category_id": 4,
   "brand_id": 6,
   "title": "Collector Figure Display Case (Acrylic)",
   "description": "Dust-proof acrylic display case for 1/12 figures.",
   "price": 249000,
   "old_price": null,
   "rating": 4.8,
   "image_url": "assets/images/game-balatro.svg",
   "stock": 2,
   "status": "active",
   "created_at": ago(1440)
  }
 ],
 "news_categories": [
  {
   "id": 1,
   "name": "Game Updates & Big Titles"
  },
  {
   "id": 2,
   "name": "Esports & Tournaments"
  },
  {
   "id": 3,
   "name": "Tech & Hardware"
  },
  {
   "id": 4,
   "name": "Industry & Studios"
  }
 ],
 "news_sources": [
  {
   "id": 1,
   "name": "PlayStation.Blog",
   "url": "https://blog.playstation.com/2024/09/10/welcome-playstation-5-pro-the-most-visually-impressive-way-to-play-games-on-playstation/"
  },
  {
   "id": 2,
   "name": "Insider Gaming",
   "url": "https://insider-gaming.com/blg-t1-faker-worlds-2026/"
  },
  {
   "id": 3,
   "name": "Steam Community (Valve)",
   "url": "https://store.steampowered.com/news/app/1675200"
  },
  {
   "id": 4,
   "name": "NVIDIA GeForce News",
   "url": "https://www.nvidia.com/en-us/geforce/news/hogwarts-legacy-war-thunder-dlss-5-3d-guided-neural-rendering/"
  },
  {
   "id": 5,
   "name": "Arcadia Newsroom",
   "url": null
  }
 ],
 "news_articles": [
  {
   "id": 1,
   "news_category_id": 3,
   "source_id": 1,
   "posted_by": null,
   "title": "Sony PlayStation 5 Pro Officially Announced with 67% GPU Boost & PSSR AI",
   "snippet": "PlayStation officially announces the PS5 Pro featuring an upgraded GPU with 67% more Compute Units, 28% faster memory, advanced Ray Tracing, and PlayStation Spectral Super Resolution (PSSR).",
   "content": "Sony Interactive Entertainment has officially announced the PlayStation 5 Pro, an upgraded high-end hardware revision designed to deliver fidelity-mode graphics at smooth 60 and 120 FPS frame rates without visual compromises.\n\nKey architectural advancements include an upgraded GPU with 67% more Compute Units than the standard PS5 and 28% faster memory, resulting in up to 45% faster rendering. In addition, advanced ray tracing delivers dynamic ray reflections at double and triple the speeds of the base console.\n\n            \"We are introducing PlayStation Spectral Super Resolution (PSSR), an AI-driven upscaling that uses machine learning to provide extraordinary image clarity with an astonishing amount of detail.\"\n          \n          Over 50 games receive enhanced patches at launch, including Marvel's Spider-Man 2, Final Fantasy VII Rebirth, and Gran Turismo 7.",
   "image_url": "assets/images/realnews-ps5pro.jpg",
   "published_at": ago(14),
   "read_time": 4,
   "status": "published"
  },
  {
   "id": 2,
   "news_category_id": 2,
   "source_id": 2,
   "posted_by": null,
   "title": "T1's Worlds Run Ends: BLG Beat Faker and Co. 3-1 in the 2026 Semifinals",
   "snippet": "Three-time defending champions T1 fell 3-1 to Bilibili Gaming in the Worlds 2026 semifinals, ending Faker's bid for a fourth straight title and keeping T1 out of the final for the first time in four years.",
   "content": "T1 arrived at Worlds 2026 as Korea's third seed and the reigning champions, with Faker chasing a fourth consecutive Summoner's Cup. They advanced past Karmine Corp 3-1 in the quarterfinals, but the run stopped one step short of the final.\n\nOn November 9, Bilibili Gaming beat T1 3-1 in the semifinals, ending T1's long unbeaten record against LPL teams in Worlds knockout stages. BLG moved on to the Grand Final against Gen.G at the Barclays Center in New York.\n\nThe result also closes a season without a trophy for T1, their first since 2021. They placed 4th at the LCK Cup, 5th-6th at MSI, 4th at the Esports World Cup, 3rd in the LCK, and 3rd-4th at Worlds.\n\nAfter the series, Faker said BLG had prepared better, admitted he fell short of his own standards this year, and promised to come back stronger.",
   "image_url": "assets/images/realnews-t1worlds.jpg",
   "published_at": ago(8640),
   "read_time": 3,
   "status": "published"
  },
  {
   "id": 3,
   "news_category_id": 1,
   "source_id": 3,
   "posted_by": null,
   "title": "Valve Releases SteamOS 3.6 Update & Steam Deck OLED Display Calibration",
   "snippet": "Valve releases the major SteamOS 3.6 stable update, bringing upgraded Linux 6.5 kernel, Mesa 24.1 graphics stack, Mura compensation profiles for Steam Deck OLED, and official HDMI CEC docking support.",
   "content": "Valve has officially deployed the major SteamOS 3.6 update to all Steam Deck and Steam Deck OLED users. The update upgrades the underlying Linux kernel to 6.5 and incorporates the latest Mesa 24.1 graphics driver stack, improving overall power efficiency and frame times.\n\nFor Steam Deck OLED owners, the update includes custom factory Mura compensation color profiles, eliminating dark scene grain and optimizing HDR brightness curves across all handheld titles.",
   "image_url": "assets/images/realnews-steamdeck.jpg",
   "published_at": ago(115),
   "read_time": 3,
   "status": "published"
  },
  {
   "id": 4,
   "news_category_id": 3,
   "source_id": 4,
   "posted_by": null,
   "title": "NVIDIA's DLSS 5 Neural Rendering Goes Live in Hogwarts Legacy, More Games Follow",
   "snippet": "DLSS 5 with 3D-Guided Neural Rendering arrived in Hogwarts Legacy on November 5, using AI to rebuild lighting and material detail on GeForce RTX 50 series cards. War Thunder and Where Winds Meet are next.",
   "content": "NVIDIA's GeForce 621.14 driver, released November 4, brought DLSS 5 with 3D-Guided Neural Rendering to Hogwarts Legacy the next day. Instead of replacing the game's frame, the AI model works as a final stage on top of it, adding richer lighting and material detail that normal real-time rendering leaves out.\n\nIn Hogwarts Legacy, players can switch it on with a Neural Rendering toggle in the graphics options. NVIDIA says it improves shadows, character textures, shading and reflections. It is limited to GeForce RTX 50 series GPUs and laptops, RTX Spark PCs, and GeForce NOW Ultimate members.\n\nMore games are on the way: War Thunder gets DLSS 5 in its mid-November Eagle's Shadow update, and Where Winds Meet follows on November 23. NVIDIA's own figures claim up to 300 frames per second at 4K on a GeForce RTX 5090 in Hogwarts Legacy.",
   "image_url": "assets/images/news-dlss5.svg",
   "published_at": ago(14400),
   "read_time": 3,
   "status": "published"
  },
  {
   "id": 5,
   "news_category_id": 4,
   "source_id": 5,
   "posted_by": null,
   "title": "Arcadia opens pre-orders for new collector figures",
   "snippet": "Draft: announcement for the next batch of figures.",
   "content": "Draft article text goes here.",
   "image_url": "",
   "published_at": ago(30),
   "read_time": 2,
   "status": "draft"
  },
  {
   "id": 6,
   "news_category_id": 1,
   "source_id": 5,
   "posted_by": null,
   "title": "Patch notes roundup: what changed this week",
   "snippet": "Draft: weekly roundup of big patches.",
   "content": "Draft article text goes here.",
   "image_url": "",
   "published_at": ago(90),
   "read_time": 4,
   "status": "draft"
  }
 ],
 "users": [
  {
   "id": "demo-admin",
   "full_name": "Awab Elsheikh",
   "email": "admin@arcadia.local",
   "role": "admin",
   "created_at": ago(172800)
  },
  {
   "id": "u-2",
   "full_name": "Putri Anindya",
   "email": "putri.anindya@example.com",
   "role": "customer",
   "created_at": ago(156960)
  },
  {
   "id": "u-3",
   "full_name": "Rizky Pratama",
   "email": "rizky.pratama@example.com",
   "role": "customer",
   "created_at": ago(141120)
  },
  {
   "id": "u-4",
   "full_name": "Salsa Maharani",
   "email": "salsa.m@example.com",
   "role": "customer",
   "created_at": ago(125280)
  },
  {
   "id": "u-5",
   "full_name": "Dimas Saputra",
   "email": "dimas.s@example.com",
   "role": "customer",
   "created_at": ago(109440)
  },
  {
   "id": "u-6",
   "full_name": "Nadia Kurnia",
   "email": "nadia.kurnia@example.com",
   "role": "customer",
   "created_at": ago(93600)
  },
  {
   "id": "u-7",
   "full_name": "Fajar Nugroho",
   "email": "fajar.n@example.com",
   "role": "customer",
   "created_at": ago(77760)
  },
  {
   "id": "u-8",
   "full_name": "Citra Lestari",
   "email": "citra.lestari@example.com",
   "role": "customer",
   "created_at": ago(61920)
  },
  {
   "id": "u-9",
   "full_name": "Bayu Wijaya",
   "email": "bayu.wijaya@example.com",
   "role": "customer",
   "created_at": ago(46080)
  }
 ],
 "orders": [
  {
   "id": 1,
   "user_id": "u-3",
   "order_date": ago(23556),
   "total_amount": 1050000,
   "status": "paid",
   "shipping_address": "Jl. Ahmad Yani 3, Surabaya"
  },
  {
   "id": 2,
   "user_id": "u-6",
   "order_date": ago(52925),
   "total_amount": 165000,
   "status": "shipped",
   "shipping_address": "Jl. Gatot Subroto 77, Medan"
  },
  {
   "id": 3,
   "user_id": "u-9",
   "order_date": ago(35172),
   "total_amount": 185000,
   "status": "completed",
   "shipping_address": "Jl. Diponegoro 21, Bogor"
  },
  {
   "id": 4,
   "user_id": "u-3",
   "order_date": ago(36208),
   "total_amount": 899000,
   "status": "shipped",
   "shipping_address": "Jl. Malioboro 9, Yogyakarta"
  },
  {
   "id": 5,
   "user_id": "u-7",
   "order_date": ago(37867),
   "total_amount": 450000,
   "status": "shipped",
   "shipping_address": "Jl. Gatot Subroto 77, Medan"
  },
  {
   "id": 6,
   "user_id": "u-3",
   "order_date": ago(3033),
   "total_amount": 450000,
   "status": "pending",
   "shipping_address": "Jl. Malioboro 9, Yogyakarta"
  },
  {
   "id": 7,
   "user_id": "u-6",
   "order_date": ago(64597),
   "total_amount": 185000,
   "status": "completed",
   "shipping_address": "Jl. Malioboro 9, Yogyakarta"
  },
  {
   "id": 8,
   "user_id": "u-5",
   "order_date": ago(56815),
   "total_amount": 185000,
   "status": "shipped",
   "shipping_address": "Jl. Diponegoro 21, Bogor"
  },
  {
   "id": 9,
   "user_id": "u-6",
   "order_date": ago(29744),
   "total_amount": 1050000,
   "status": "completed",
   "shipping_address": "Jl. Sudirman 45, Jakarta"
  },
  {
   "id": 10,
   "user_id": "u-7",
   "order_date": ago(23313),
   "total_amount": 450000,
   "status": "pending",
   "shipping_address": "Jl. Gatot Subroto 77, Medan"
  },
  {
   "id": 11,
   "user_id": "u-6",
   "order_date": ago(46024),
   "total_amount": 185000,
   "status": "cancelled",
   "shipping_address": "Jl. Ahmad Yani 3, Surabaya"
  },
  {
   "id": 12,
   "user_id": "u-4",
   "order_date": ago(35035),
   "total_amount": 450000,
   "status": "pending",
   "shipping_address": "Jl. Sudirman 45, Jakarta"
  },
  {
   "id": 13,
   "user_id": "u-9",
   "order_date": ago(24897),
   "total_amount": 899000,
   "status": "completed",
   "shipping_address": "Jl. Gatot Subroto 77, Medan"
  },
  {
   "id": 14,
   "user_id": "u-5",
   "order_date": ago(44896),
   "total_amount": 1050000,
   "status": "shipped",
   "shipping_address": "Jl. Malioboro 9, Yogyakarta"
  },
  {
   "id": 15,
   "user_id": "u-2",
   "order_date": ago(15040),
   "total_amount": 165000,
   "status": "paid",
   "shipping_address": "Jl. Malioboro 9, Yogyakarta"
  },
  {
   "id": 16,
   "user_id": "u-7",
   "order_date": ago(26320),
   "total_amount": 899000,
   "status": "cancelled",
   "shipping_address": "Jl. Merdeka 12, Bandung"
  },
  {
   "id": 17,
   "user_id": "u-5",
   "order_date": ago(59873),
   "total_amount": 1050000,
   "status": "paid",
   "shipping_address": "Jl. Sudirman 45, Jakarta"
  },
  {
   "id": 18,
   "user_id": "u-9",
   "order_date": ago(25958),
   "total_amount": 215000,
   "status": "pending",
   "shipping_address": "Jl. Sudirman 45, Jakarta"
  },
  {
   "id": 19,
   "user_id": "u-6",
   "order_date": ago(9180),
   "total_amount": 450000,
   "status": "cancelled",
   "shipping_address": "Jl. Gatot Subroto 77, Medan"
  },
  {
   "id": 20,
   "user_id": "u-6",
   "order_date": ago(48986),
   "total_amount": 129000,
   "status": "paid",
   "shipping_address": "Jl. Ahmad Yani 3, Surabaya"
  },
  {
   "id": 21,
   "user_id": "u-8",
   "order_date": ago(23753),
   "total_amount": 450000,
   "status": "completed",
   "shipping_address": "Jl. Sudirman 45, Jakarta"
  },
  {
   "id": 22,
   "user_id": "u-9",
   "order_date": ago(5987),
   "total_amount": 165000,
   "status": "pending",
   "shipping_address": "Jl. Malioboro 9, Yogyakarta"
  },
  {
   "id": 23,
   "user_id": "u-3",
   "order_date": ago(10046),
   "total_amount": 299000,
   "status": "paid",
   "shipping_address": "Jl. Malioboro 9, Yogyakarta"
  },
  {
   "id": 24,
   "user_id": "u-8",
   "order_date": ago(39116),
   "total_amount": 185000,
   "status": "completed",
   "shipping_address": "Jl. Diponegoro 21, Bogor"
  },
  {
   "id": 25,
   "user_id": "u-8",
   "order_date": ago(39082),
   "total_amount": 215000,
   "status": "completed",
   "shipping_address": "Jl. Ahmad Yani 3, Surabaya"
  },
  {
   "id": 26,
   "user_id": "u-6",
   "order_date": ago(63670),
   "total_amount": 345000,
   "status": "completed",
   "shipping_address": "Jl. Malioboro 9, Yogyakarta"
  }
 ],
 "contact_messages": [
  {
   "id": 1,
   "user_id": null,
   "name": "Putri Anindya",
   "email": "putri.anindya@example.com",
   "subject": "Order question",
   "message": "Hi Arcadia, how long does shipping take for the collector figures to Bandung?",
   "is_read": false,
   "created_at": ago(45)
  },
  {
   "id": 2,
   "user_id": null,
   "name": "Rizky Pratama",
   "email": "rizky.pratama@example.com",
   "subject": "Partnership",
   "message": "We run a small esports community and would like to partner with Arcadia for a giveaway.",
   "is_read": false,
   "created_at": ago(300)
  },
  {
   "id": 3,
   "user_id": null,
   "name": "Salsa Maharani",
   "email": "salsa.m@example.com",
   "subject": "Wrong item",
   "message": "My order #4 arrived with the wrong skin code. Can you check?",
   "is_read": false,
   "created_at": ago(1500)
  },
  {
   "id": 4,
   "user_id": null,
   "name": "Dimas Saputra",
   "email": "dimas.s@example.com",
   "subject": "Feature request",
   "message": "Please add a wishlist page, it would be great for collectors.",
   "is_read": true,
   "created_at": ago(4000)
  },
  {
   "id": 5,
   "user_id": null,
   "name": "Nadia Kurnia",
   "email": "nadia.kurnia@example.com",
   "subject": "Thanks!",
   "message": "Fast delivery and the figure was packed really well.",
   "is_read": true,
   "created_at": ago(9000)
  },
  {
   "id": 6,
   "user_id": null,
   "name": "Fajar Nugroho",
   "email": "fajar.n@example.com",
   "subject": "Refund",
   "message": "How do I request a refund for a cancelled pre-order?",
   "is_read": true,
   "created_at": ago(15000)
  },
  {
   "id": 7,
   "user_id": null,
   "name": "Citra Lestari",
   "email": "citra.lestari@example.com",
   "subject": "Bug report",
   "message": "The cart total did not update after I removed an item on mobile.",
   "is_read": true,
   "created_at": ago(22000)
  }
 ],
 "newsletter_subscribers": [
  {
   "id": 1,
   "user_id": null,
   "email": "putri.anindya@example.com",
   "subscribed_at": ago(90),
   "is_active": true
  },
  {
   "id": 2,
   "user_id": null,
   "email": "rizky.pratama@example.com",
   "subscribed_at": ago(800),
   "is_active": true
  },
  {
   "id": 3,
   "user_id": null,
   "email": "salsa.m@example.com",
   "subscribed_at": ago(2500),
   "is_active": true
  },
  {
   "id": 4,
   "user_id": null,
   "email": "dimas.s@example.com",
   "subscribed_at": ago(5000),
   "is_active": true
  },
  {
   "id": 5,
   "user_id": null,
   "email": "nadia.kurnia@example.com",
   "subscribed_at": ago(9000),
   "is_active": false
  },
  {
   "id": 6,
   "user_id": null,
   "email": "fajar.n@example.com",
   "subscribed_at": ago(14000),
   "is_active": true
  },
  {
   "id": 7,
   "user_id": null,
   "email": "citra.lestari@example.com",
   "subscribed_at": ago(20000),
   "is_active": true
  },
  {
   "id": 8,
   "user_id": null,
   "email": "demo.reader1@example.com",
   "subscribed_at": ago(30000),
   "is_active": true
  },
  {
   "id": 9,
   "user_id": null,
   "email": "demo.reader2@example.com",
   "subscribed_at": ago(40000),
   "is_active": true
  },
  {
   "id": 10,
   "user_id": null,
   "email": "gamer.id@example.com",
   "subscribed_at": ago(52000),
   "is_active": false
  },
  {
   "id": 11,
   "user_id": null,
   "email": "retro.fan@example.com",
   "subscribed_at": ago(60000),
   "is_active": true
  },
  {
   "id": 12,
   "user_id": null,
   "email": "esports.news@example.com",
   "subscribed_at": ago(72000),
   "is_active": true
  }
 ],
 "audit_log": [
  {
   "id": 5,
   "actor_id": "demo-admin",
   "actor_email": "admin@arcadia.local",
   "action": "update",
   "table_name": "products",
   "record_id": "9",
   "details": {
    "status": "active"
   },
   "created_at": ago(120)
  },
  {
   "id": 4,
   "actor_id": "demo-admin",
   "actor_email": "admin@arcadia.local",
   "action": "create",
   "table_name": "news_articles",
   "record_id": "4",
   "details": {
    "title": "NVIDIA's DLSS 5 Neural Rendering Goes Live..."
   },
   "created_at": ago(1500)
  },
  {
   "id": 3,
   "actor_id": "demo-admin",
   "actor_email": "admin@arcadia.local",
   "action": "update",
   "table_name": "orders",
   "record_id": "12",
   "details": {
    "status": "shipped"
   },
   "created_at": ago(2600)
  },
  {
   "id": 2,
   "actor_id": "demo-admin",
   "actor_email": "admin@arcadia.local",
   "action": "delete",
   "table_name": "contact_messages",
   "record_id": "31",
   "details": null,
   "created_at": ago(4300)
  },
  {
   "id": 1,
   "actor_id": "demo-admin",
   "actor_email": "admin@arcadia.local",
   "action": "login",
   "table_name": "users",
   "record_id": "demo-admin",
   "details": null,
   "created_at": ago(5000)
  }
 ]
};
};
