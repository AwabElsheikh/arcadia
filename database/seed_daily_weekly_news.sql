-- =====================================================================
--  ARCADIA: SEED DAILY & WEEKLY ROTATING NEWS ARTICLES
--  Run this once in Supabase -> SQL Editor -> New query -> Run.
--  Safe to re-run: it skips sources/articles that already exist.
--  After running this, all Daily & Weekly articles appear in /admin/
--  so you can edit their titles, images, categories, or draft status.
-- =====================================================================

insert into public.news_sources (name, url) values
  ('Nintendo Corporate Official', 'https://x.com/NintendoCoLtd/status/1787736518762881197'),
  ('Capcom Street Fighter', 'https://www.streetfighter.com/6/'),
  ('Arcadia Esports Desk', 'https://www.dota2.com/international/'),
  ('Bandai Namco Entertainment', 'https://www.bandainamcoent.com/games/elden-ring'),
  ('Blizzard News', 'https://diablo4.blizzard.com/'),
  ('Arcadia Hardware Lab', 'https://arcadia-awab.pages.dev/arcade-lab.html'),
  ('Arcadia Studio Desk', 'https://arcadia-awab.pages.dev/about.html'),
  ('Arcadia Patch Tracker', 'https://store.steampowered.com/news/')
on conflict (name) do nothing;

insert into public.news_articles (
  news_category_id, source_id, title, snippet, content, image_url, published_at, read_time, status
)
select
  (select id from public.news_categories where name = v.cat),
  (select id from public.news_sources where name = v.src),
  v.title, v.snippet, v.content, v.image_url, v.published_at, v.read_time, 'published'
from (values
  (
    'Tech & Hardware',
    'Nintendo Corporate Official',
    'Nintendo President Furukawa Confirms Switch Successor Announcement',
    'Nintendo officially confirmed to shareholders and fans worldwide that the company will announce the successor to the Nintendo Switch within this fiscal year.',
    E'In an official statement published by Nintendo, President Shuntaro Furukawa announced that the official reveal of the Nintendo Switch successor is on track within this fiscal year.\n\nThe console will build upon Nintendo Account continuity, allowing players to carry forward their digital identity and purchase histories smoothly into the next hardware generation.',
    'assets/images/realnews-switch2.jpg',
    now() - interval '1 hour',
    3
  ),
  (
    'Game Updates & Big Titles',
    'Capcom Street Fighter',
    'Capcom Launches Street Fighter 6 Year 2: Terry Bogard and Major Battle Balance',
    'Fatal Fury legend Terry Bogard makes his historic debut as the first guest fighter in Street Fighter mainline history alongside the Pao Pao Cafe stage and universal Drive balance tuning.',
    E'Capcom has officially deployed the Year 2 Terry Bogard update for Street Fighter 6 across PC, PS5, and Xbox Series X/S. Terry brings his iconic Power Wave, Burn Knuckle, and Buster Wolf specials into the RE Engine.\n\nAlongside the character release, Capcom introduced universal Drive Reversal defensive adjustments and the vibrant Pao Pao Cafe 3 battle stage.',
    'assets/images/realnews-sf6terry.jpg',
    now() - interval '6 hours',
    3
  ),
  (
    'Esports & Tournaments',
    'Arcadia Esports Desk',
    'Global Esports Arena Majors Draw Record Crowds Across Pro Circuits',
    'International championship LAN stages continue packing arenas worldwide as top MOBA, fighting game, and tactical shooter squads battle for multi-million-dollar prize pools.',
    E'Across recent international majors, arena LAN stages sold out weeks ahead of playoffs while co-streamed broadcasts pushed concurrent viewership to new seasonal highs.\n\nTeams credit structured bootcamps and LAN-tested hardware setups for tighter series margins in elimination brackets.',
    'assets/images/realnews-esports-arena.jpg',
    now() - interval '12 hours',
    3
  ),
  (
    'Industry & Studios',
    'Bandai Namco Entertainment',
    'Bandai Namco & FromSoftware Surpass 5 Million Units for Shadow of the Erdtree',
    'FromSoftware and Bandai Namco officially announce that Shadow of the Erdtree surpassed 5 million units sold worldwide within its first three days of release.',
    E'Elden Ring: Shadow of the Erdtree reached a historic industry milestone, selling over five million copies across all platforms in just 72 hours and earning a 95/100 Metacritic score.\n\nThe expansion''s launch reinforced player appetite for substantial, self-contained single-player expansions built by focused studio teams.',
    'assets/images/realnews-eldenring.jpg',
    now() - interval '1 day',
    3
  ),
  (
    'Tech & Hardware',
    'NVIDIA GeForce News',
    'GeForce RTX 50-Series Rig Benchmarks: 4K Path Tracing & 32GB GDDR7 Bandwidth',
    'Flagship desktop rigs built around Blackwell architecture and GDDR7 memory push native 4K path-traced workloads past 240 FPS when paired with multi-frame generation.',
    E'Next-generation desktop GPUs pairing GDDR7 memory bandwidth with neural rendering pipelines are setting new latency and frame-pacing standards for high-refresh 4K monitors.\n\nIn Arcadia Lab tests, pairing high-airflow chassis cooling with PCIe 5.0 power delivery kept boost clocks steady under sustained ray-traced loads.',
    'assets/images/realnews-rtx5090.jpg',
    now() - interval '2 days',
    4
  ),
  (
    'Game Updates & Big Titles',
    'Blizzard News',
    'Blizzard Releases Diablo IV: Vessel of Hatred Expansion and Spiritborn Class',
    'The first expansion for Diablo IV launches globally, introducing the Nahantu jungle region, the agile Spiritborn class, and the Dark Citadel co-op endgame raid.',
    E'Blizzard Entertainment has officially released Diablo IV: Vessel of Hatred. Players venture into the untamed jungles of Nahantu following Neyrelle as she struggles to contain the Prime Evil Mephisto.\n\nThe expansion introduces the Spiritborn, an entirely new class channeling the powers of Jaguar, Gorilla, Eagle, and Centipede Spirit Guardians, along with Mercenary companions.',
    'assets/images/realnews-diablo4.jpg',
    now() - interval '3 days',
    3
  ),
  (
    'Esports & Tournaments',
    'Arcadia Esports Desk',
    'Counter-Strike & Tactical FPS International Majors Peak in Arena Viewership',
    'Tactical FPS championships continue drawing record arena crowds and co-streaming numbers across Seoul, Columbus, and European LAN stages.',
    E'Competitive tactical shooters dominated global esports viewership across international LAN playoffs, boosted by regional watch parties and custom in-game championship bundles.\n\nTeam-branded skins and tournament prize-pool sharing continue to fund roster stability across tier-one leagues.',
    'assets/images/realnews-cs-major.jpg',
    now() - interval '4 days',
    3
  ),
  (
    'Industry & Studios',
    'Arcadia Studio Desk',
    'Indie & Hardware Studios Spotlight: Why Small Teams Are Winning Player Loyalty',
    'From boutique peripheral workshops to compact five-person game studios, tight iteration cycles and DRM-free releases are outperforming bloated live-service budgets.',
    E'Independent game developers and boutique peripheral workshops are proving that focused scope and transparent community roadmaps build lasting player trust.\n\nWith direct digital distribution and open-source firmware tooling, smaller studios can ship polished releases without publisher lock-in.',
    'assets/images/realnews-studio-dev.jpg',
    now() - interval '5 days',
    4
  ),
  (
    'Tech & Hardware',
    'Arcadia Hardware Lab',
    'Weekly Hardware Deep Dive: Hall-Effect Keyboards & 8,000Hz Mice in Pro Play',
    'How rapid-trigger magnetic switches and 60-gram 8,000Hz wireless sensors reshaped competitive FPS counter-strafing and micro-adjustments.',
    E'In this hardware spotlight, we tested Hall-effect analog actuation curves alongside 8K wireless polling sensors in high-tickrate tactical shooters.\n\nThe biggest gain isn''t raw peak speed—it''s consistent actuation reset during rapid counter-strafing duels.',
    'assets/images/item-keyboard-wooting.jpg',
    now() - interval '6 days',
    4
  ),
  (
    'Game Updates & Big Titles',
    'Arcadia Patch Tracker',
    'Weekly Patch Roundup: Major Expansions & Balance Updates Across Top Titles',
    'This week''s update digest covers SteamOS display calibration, seasonal RPG balance patches, and new endgame dungeon tuning.',
    E'From handheld OS kernel upgrades to sweeping fighting game frame-data adjustments, this week delivered major quality-of-life improvements across PC and console.\n\nCheck your library auto-updates for driver and shader-cache optimizations before queuing into ranked play.',
    'assets/images/item-dlc-erdtree.jpg',
    now() - interval '7 days',
    4
  )
) as v(cat, src, title, snippet, content, image_url, published_at, read_time)
where not exists (
  select 1 from public.news_articles a where a.title = v.title
);

select setval(pg_get_serial_sequence('public.news_sources','id'), (select coalesce(max(id),1) from public.news_sources));
select setval(pg_get_serial_sequence('public.news_articles','id'), (select coalesce(max(id),1) from public.news_articles));
