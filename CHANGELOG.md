# Changelog

All notable changes to `cache` will be recorded here.

## [Unreleased]

- Kept the dashboard sidebar and header mounted when switching between Overview, Inventory, Settings, and warehouses. Existing settings bookmarks now open `/settings`.
- Made Overview the signed-in home with cross-warehouse stock totals, category counts, and links to items with the lowest stock.

- Added an inventory dashboard with a collapsible sidebar, a mobile drawer, and separate stock, settings, and viewer access for each warehouse.
- Added a Stockroom landing page with an illustrated warehouse, feature overview, and FAQ.
- Get Started and Inventory open a Google sign-in dialog on the landing page before navigating to `/overview`. Existing catalog links retain their view and item selection.
- Expanded the warehouse type dropdown to 20 grouped options and kept custom warehouse types editable.
- Added a warehouse inventory with editable quantities and prices, list and swipe browsing, and browser-local storage.
- Added `fb:claims:check` to look up Firebase custom claims by email or UID.
- Fixed a Google Auth deprecation warning when Firebase Admin loads a service account from environment variables.
- Added Google sign-in and sign-out controls to the Warehouse toolbar.
- Refined button feedback, labeled the browse controls for screen readers, and added depth to the item editor.
- Moved the signed-in account details and Sign out action into a toolbar popover.
- Added Convex-backed warehouse settings for type, currency, and address, plus email-based viewer access to a published inventory copy.
- Added a Convex stock item table with paginated queries and owner-only create, update, and remove operations.
- Added seven metal fabrication equipment categories and illustrated sample items to the stockroom catalog.
- Items added to the catalog show a default image for their category in List and Swipe.
- Open stock item detail pages from List and Swipe, including in shared inventory.
- Added a footer switch for light and dark mode that remembers the browser's preference.
- Added an optional Condition field beside Quantity in the item editor and displayed saved conditions on item pages.
- Stockroom URLs remember the List or Swipe view, current slide, and open item.
- Swipe view supports dragging cards with a mouse.
- Mouse swipes continue from the release position in the drag direction.
