/* ==========================================================================
   RESOURCES: describes every table the admin panel can manage.
   Add a new table by copying one block: the table view, search, filters,
   pagination, add/edit form, delete and CSV export are all generated from it.
   ========================================================================== */
window.AD = window.AD || {};
(function (AD) {
  'use strict';
  const opt = (...vals) => vals.map(v => ({ value: v, label: v.charAt(0).toUpperCase() + v.slice(1) }));
  const BOOL = (t, f) => [{ value: 'true', label: t }, { value: 'false', label: f }];

  AD.resources = [
    /* ------------------------------- CATALOG ------------------------------- */
    {
      key: 'products', table: 'products', label: 'Products', singular: 'product', icon: 'box', group: 'Catalog',
      embeds: [
        { rel: 'product_categories', fk: 'category_id', table: 'product_categories', cols: ['name'] },
        { rel: 'brands', fk: 'brand_id', table: 'brands', cols: ['name'] }
      ],
      searchCols: ['title', 'description'], defaultSort: { col: 'id', asc: false },
      dateFilter: { col: 'created_at', label: 'Created' },
      columns: [
        { key: 'image_url', label: '', type: 'image' },
        { key: 'title', label: 'Product', type: 'strong', sort: 'title' },
        { key: 'category', label: 'Category', get: r => r.product_categories && r.product_categories.name },
        { key: 'brand', label: 'Brand', get: r => r.brands && r.brands.name },
        { key: 'price', label: 'Price', type: 'money', sort: 'price' },
        { key: 'stock', label: 'Stock', type: 'stock', sort: 'stock' },
        { key: 'status', label: 'Status', type: 'badge', sort: 'status' }
      ],
      filters: [
        { key: 'category_id', label: 'All categories', lookup: 'product_categories' },
        { key: 'brand_id', label: 'All brands', lookup: 'brands' },
        { key: 'status', label: 'Any status', options: opt('active', 'draft') }
      ],
      toggle: { field: 'status', cycle: ['active', 'draft'], labels: { active: 'Publish product', draft: 'Move to draft' } },
      defaults: { status: 'active', stock: 0, rating: 0 },
      fields: [
        { key: 'title', label: 'Product name', type: 'text', required: true, min: 2, max: 150 },
        { key: 'category_id', label: 'Category', type: 'select', lookup: 'product_categories', required: true, numeric: true },
        { key: 'brand_id', label: 'Brand', type: 'select', lookup: 'brands', required: true, numeric: true },
        { key: 'price', label: 'Price (Rp)', type: 'number', required: true, minValue: 0, step: '1' },
        { key: 'old_price', label: 'Old price (Rp)', type: 'number', minValue: 0, step: '1', nullable: true, help: 'Optional. Shown struck through.' },
        { key: 'stock', label: 'Stock', type: 'number', required: true, minValue: 0, integer: true, step: '1' },
        { key: 'rating', label: 'Rating (0-5)', type: 'number', required: true, minValue: 0, maxValue: 5, step: '0.1' },
        { key: 'status', label: 'Status', type: 'select', options: opt('active', 'draft'), required: true, help: 'Draft products are hidden from visitors.' },
        { key: 'image_url', label: 'Image URL or site path', type: 'image', help: 'Example: assets/images/figure-malenia.jpg or https://...' },
        { key: 'description', label: 'Description', type: 'textarea', maxLength: 2000, wide: true }
      ]
    },
    {
      key: 'product_categories', table: 'product_categories', label: 'Categories', singular: 'category', icon: 'tag', group: 'Catalog',
      searchCols: ['name'], defaultSort: { col: 'id', asc: true },
      columns: [{ key: 'id', label: 'ID', type: 'number', sort: 'id' }, { key: 'name', label: 'Name', type: 'strong', sort: 'name' }],
      fields: [{ key: 'name', label: 'Category name', type: 'text', required: true, min: 2, max: 60 }]
    },
    {
      key: 'brands', table: 'brands', label: 'Brands', singular: 'brand', icon: 'layers', group: 'Catalog',
      searchCols: ['name', 'country'], defaultSort: { col: 'id', asc: true },
      columns: [{ key: 'id', label: 'ID', type: 'number', sort: 'id' }, { key: 'name', label: 'Name', type: 'strong', sort: 'name' }, { key: 'country', label: 'Country' }],
      fields: [
        { key: 'name', label: 'Brand name', type: 'text', required: true, min: 2, max: 80 },
        { key: 'country', label: 'Country', type: 'text', max: 60, nullable: true }
      ]
    },

    /* -------------------------------- NEWS --------------------------------- */
    {
      key: 'news_articles', table: 'news_articles', label: 'Articles', singular: 'article', icon: 'news', group: 'News',
      embeds: [
        { rel: 'news_categories', fk: 'news_category_id', table: 'news_categories', cols: ['name'] },
        { rel: 'news_sources', fk: 'source_id', table: 'news_sources', cols: ['name'] }
      ],
      searchCols: ['title', 'snippet', 'content'], defaultSort: { col: 'published_at', asc: false },
      dateFilter: { col: 'published_at', label: 'Published' },
      columns: [
        { key: 'image_url', label: '', type: 'image' },
        { key: 'title', label: 'Headline', type: 'strong', sort: 'title', clamp: 60 },
        { key: 'category', label: 'Category', get: r => r.news_categories && r.news_categories.name },
        { key: 'source', label: 'Source', get: r => r.news_sources && r.news_sources.name },
        { key: 'published_at', label: 'Published', type: 'date', sort: 'published_at' },
        { key: 'status', label: 'Status', type: 'badge', sort: 'status' }
      ],
      filters: [
        { key: 'news_category_id', label: 'All categories', lookup: 'news_categories' },
        { key: 'source_id', label: 'All sources', lookup: 'news_sources' },
        { key: 'status', label: 'Any status', options: opt('published', 'draft') }
      ],
      toggle: { field: 'status', cycle: ['published', 'draft'], labels: { published: 'Publish article', draft: 'Move to draft' } },
      defaults: { status: 'published' },
      fields: [
        { key: 'title', label: 'Headline', type: 'text', required: true, min: 5, max: 200, wide: true },
        { key: 'news_category_id', label: 'Category', type: 'select', lookup: 'news_categories', required: true, numeric: true },
        { key: 'source_id', label: 'Source', type: 'select', lookup: 'news_sources', required: true, numeric: true },
        { key: 'status', label: 'Status', type: 'select', options: opt('published', 'draft'), required: true },
        { key: 'published_at', label: 'Publish date', type: 'datetime', required: true },
        { key: 'read_time', label: 'Read time (minutes)', type: 'number', minValue: 1, maxValue: 120, integer: true, step: '1', nullable: true },
        { key: 'image_url', label: 'Image URL or site path', type: 'image' },
        { key: 'snippet', label: 'Short summary (max 300 characters)', type: 'textarea', maxLength: 300, wide: true },
        { key: 'content', label: 'Full article text', type: 'textarea', maxLength: 20000, rows: 8, wide: true }
      ]
    },
    {
      key: 'news_categories', table: 'news_categories', label: 'News categories', singular: 'news category', icon: 'folder', group: 'News',
      searchCols: ['name'], defaultSort: { col: 'id', asc: true },
      columns: [{ key: 'id', label: 'ID', type: 'number', sort: 'id' }, { key: 'name', label: 'Name', type: 'strong', sort: 'name' }],
      fields: [{ key: 'name', label: 'Category name', type: 'text', required: true, min: 2, max: 60 }]
    },
    {
      key: 'news_sources', table: 'news_sources', label: 'Sources', singular: 'source', icon: 'link', group: 'News',
      searchCols: ['name', 'url'], defaultSort: { col: 'id', asc: true },
      columns: [{ key: 'id', label: 'ID', type: 'number', sort: 'id' }, { key: 'name', label: 'Name', type: 'strong', sort: 'name' }, { key: 'url', label: 'Website', clamp: 50 }],
      fields: [
        { key: 'name', label: 'Source name', type: 'text', required: true, min: 2, max: 100 },
        { key: 'url', label: 'Website', type: 'url', max: 255, nullable: true }
      ]
    },

    /* --------------------------- SALES AND PEOPLE -------------------------- */
    {
      key: 'orders', table: 'orders', label: 'Orders', singular: 'order', icon: 'cart', group: 'Sales & people',
      embeds: [{ rel: 'users', fk: 'user_id', table: 'users', cols: ['full_name', 'email'] }],
      searchCols: ['shipping_address'], searchHint: 'Search by shipping address',
      defaultSort: { col: 'order_date', asc: false }, canCreate: false,
      dateFilter: { col: 'order_date', label: 'Ordered' },
      columns: [
        { key: 'id', label: 'Order', type: 'orderno', sort: 'id' },
        { key: 'customer', label: 'Customer', get: r => r.users ? (r.users.full_name || r.users.email) : 'Guest' },
        { key: 'total_amount', label: 'Total', type: 'money', sort: 'total_amount' },
        { key: 'status', label: 'Status', type: 'badge', sort: 'status' },
        { key: 'order_date', label: 'Date', type: 'date', sort: 'order_date' },
        { key: 'shipping_address', label: 'Ship to', clamp: 40 }
      ],
      filters: [{ key: 'status', label: 'Any status', options: opt('pending', 'paid', 'shipped', 'completed', 'cancelled') }],
      fields: [
        { key: '_customer', label: 'Customer', type: 'text', readonly: true, get: r => r.users ? `${r.users.full_name || ''} ${r.users.email ? '(' + r.users.email + ')' : ''}`.trim() : 'Guest' },
        { key: 'order_date', label: 'Ordered on', type: 'datetime', readonly: true },
        { key: 'status', label: 'Status', type: 'select', options: opt('pending', 'paid', 'shipped', 'completed', 'cancelled'), required: true },
        { key: 'total_amount', label: 'Total (Rp)', type: 'number', required: true, minValue: 0, step: '1' },
        { key: 'shipping_address', label: 'Shipping address', type: 'textarea', maxLength: 255, wide: true }
      ]
    },
    {
      key: 'users', table: 'users', label: 'Users', singular: 'user', icon: 'users', group: 'Sales & people',
      searchCols: ['full_name', 'email'], defaultSort: { col: 'created_at', asc: false }, canCreate: false,
      dateFilter: { col: 'created_at', label: 'Joined' },
      deleteNote: 'This removes the profile row only. To also remove the login, delete the user under Authentication in Supabase.',
      columns: [
        { key: 'full_name', label: 'Name', type: 'strong', sort: 'full_name' },
        { key: 'email', label: 'Email', sort: 'email' },
        { key: 'role', label: 'Role', type: 'badge', sort: 'role' },
        { key: 'created_at', label: 'Joined', type: 'date', sort: 'created_at' }
      ],
      filters: [{ key: 'role', label: 'Any role', options: opt('customer', 'admin') }],
      fields: [
        { key: 'full_name', label: 'Full name', type: 'text', max: 100 },
        { key: 'email', label: 'Email', type: 'text', readonly: true, help: 'Changed from Supabase Authentication, not here.' },
        { key: 'role', label: 'Role', type: 'select', options: opt('customer', 'admin'), required: true, selfLock: true, help: 'Admins can open this panel and change any data.' }
      ]
    },
    {
      key: 'newsletter_subscribers', table: 'newsletter_subscribers', label: 'Subscribers', singular: 'subscriber', icon: 'mail', group: 'Sales & people',
      searchCols: ['email'], defaultSort: { col: 'subscribed_at', asc: false },
      dateFilter: { col: 'subscribed_at', label: 'Subscribed' },
      columns: [
        { key: 'email', label: 'Email', type: 'strong', sort: 'email' },
        { key: 'subscribed_at', label: 'Subscribed', type: 'date', sort: 'subscribed_at' },
        { key: 'is_active', label: 'Status', type: 'activeflag', sort: 'is_active' }
      ],
      filters: [{ key: 'is_active', label: 'Any status', bool: true, options: BOOL('Active', 'Unsubscribed') }],
      toggle: { field: 'is_active', cycle: [true, false], labels: { true: 'Resubscribe', false: 'Unsubscribe' } },
      defaults: { is_active: true },
      fields: [
        { key: 'email', label: 'Email', type: 'email', required: true, max: 120 },
        { key: 'is_active', label: 'Status', type: 'bool', options: BOOL('Active', 'Unsubscribed') }
      ]
    },
    {
      key: 'contact_messages', table: 'contact_messages', label: 'Messages', singular: 'message', icon: 'inbox', group: 'Sales & people',
      searchCols: ['name', 'email', 'subject', 'message'], defaultSort: { col: 'created_at', asc: false }, canCreate: false,
      dateFilter: { col: 'created_at', label: 'Received' }, editLabel: 'View',
      columns: [
        { key: 'name', label: 'From', type: 'strong', sort: 'name' },
        { key: 'subject', label: 'Subject', sort: 'subject', clamp: 40 },
        { key: 'message', label: 'Message', clamp: 60 },
        { key: 'created_at', label: 'Received', type: 'date', sort: 'created_at' },
        { key: 'is_read', label: 'Status', type: 'readflag', sort: 'is_read' }
      ],
      filters: [{ key: 'is_read', label: 'Any status', bool: true, options: BOOL('Read', 'Unread') }],
      toggle: { field: 'is_read', cycle: [true, false], labels: { true: 'Mark as read', false: 'Mark as unread' } },
      fields: [
        { key: 'name', label: 'Name', type: 'text', readonly: true },
        { key: 'email', label: 'Email', type: 'text', readonly: true },
        { key: 'subject', label: 'Subject', type: 'text', readonly: true, wide: true },
        { key: 'message', label: 'Message', type: 'textarea', readonly: true, rows: 6, wide: true },
        { key: 'is_read', label: 'Status', type: 'bool', options: BOOL('Read', 'Unread') }
      ]
    }
  ];
  AD.resourceMap = Object.fromEntries(AD.resources.map(r => [r.key, r]));
  AD.resourceByTable = Object.fromEntries(AD.resources.map(r => [r.table, r]));
})(window.AD);
