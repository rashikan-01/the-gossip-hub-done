# Gossip Hub API

Base URL (local): `http://localhost:5000/api`
Logged in requests send the header: `Authorization: Bearer <token>`
Errors always look like: `{ "message": "what went wrong" }`

## Customer login (phone + PIN)
| Method | Route | Body | Notes |
|---|---|---|---|
| POST | /auth/register | `{ name, phone, pin }` | pin is 4 to 6 digits. Returns `{ token, customer }` |
| POST | /auth/login | `{ phone, pin }` | 5 wrong tries locks the account for 15 minutes |
| GET | /auth/me | | customer token |

## Menu
| Method | Route | Who | Notes |
|---|---|---|---|
| GET | /menu | public | filters: `?category=Burgers&available=true&foodType=veg` |
| GET | /menu/categories | public | list of category names |
| GET | /menu/:id | public | |
| POST | /menu | staff | `{ name, category, foodType, description, image, variants:[{label, price}], available }` |
| PUT | /menu/:id | staff | same fields |
| PATCH | /menu/:id/availability | staff | `{ available: false }` = sold out |
| DELETE | /menu/:id | staff | |

`foodType` is `veg`, `nonveg` or `both`. Items with more than one price use `variants` (Dry/Gravy, Veg/Non-Veg, Regular/With Ice Cream).

## Orders (customer)
| Method | Route | Body |
|---|---|---|
| POST | /orders | table order: `{ orderType:"dinein", tableToken, items, note, paymentMethod }` (or `tableNumber` when QR ordering is disabled), pre-order: `{ orderType:"preorder", pickupTime, items, ... }`, or hostel delivery: `{ orderType:"delivery", hostelName, items, ... }` (`deliveryPhone` is taken from the logged-in customer) |
| GET | /orders/mine | my orders |
| GET | /orders/mine/:id | one order |
| POST | /orders/mine/:id/items | `{ items }` add items (only while status is `placed`) |
| PUT | /orders/mine/:id/items | `{ items, note }` replace items (only while `placed`) |
| PATCH | /orders/mine/:id/cancel | only while `placed` |
| POST | /orders/mine/:id/reorder | `{ orderType, tableToken or pickupTime or hostelName }` (`tableNumber` when QR ordering is disabled) one tap reorder, returns `{ order, skipped }` |

Each item: `{ menuItemId, variantLabel, quantity, note }`. `note` is the customisation like "no onion, extra spicy". `paymentMethod` is `counter` or `upi`. Prices are always taken from the menu on the server.

### Table QR configuration
- **QR disabled (`TABLE_QR_SECRET` unset):** dine-in orders and reorders use `tableNumber` (`1` to `MAX_TABLES`, set via `TABLE_COUNT`, default `50`).
- **QR enabled (`TABLE_QR_SECRET` set):** must be at least 32 non-whitespace characters (a blank or shorter value returns `500`). Dine-in orders and reorders require a valid signed `tableToken`. If `tableNumber` is also sent, it must match the token's table. Only the resolved `tableNumber` is saved on the order.
- **Pre-orders:** unchanged, no `tableToken` needed.
- **Generate a table link:** `node --env-file=.env scripts/tableLink.js 7 https://example.com/menu` (preserves existing query params and sets `tableToken`).

### Generate a printable table QR code

Run these commands in PowerShell:

```powershell
$link = node --env-file=.env scripts/tableLink.js 7 https://example.com/menu
$image = Join-Path $env:TEMP "gossip-hub-table-7.png"
.\node_modules\.bin\qrcode.cmd --output "$image" --width 512 "$link"
Invoke-Item $image
```

Replace the table number and menu URL as needed.
Use the final deployment's QR secret when creating printable codes for the cafe.
Generated images should not be committed to the repository.

## Orders (staff)
| Method | Route | Body |
|---|---|---|
| GET | /orders | `?status=placed,preparing&orderType=preorder&date=2026-12-17` (`orderType`: `dinein`, `preorder`, `delivery`; preorders come sorted by pickup time) |
| PATCH | /orders/:id/status | `{ status, paymentMethod? }` |

Status flow: `placed -> preparing -> served -> paid`. `placed` and `preparing` can also go to `cancelled`.
Moving to `paid` adds a loyalty stamp automatically (one per paid order, max one per day).

## Favourites (customer)
| Method | Route |
|---|---|
| GET | /customers/me/favourites |
| POST | /customers/me/favourites/:menuItemId |
| DELETE | /customers/me/favourites/:menuItemId |

## Ratings
| Method | Route | Body |
|---|---|---|
| POST | /ratings | customer: `{ orderId, foodRating, musicRating, interiorRating, comment, itemRatings:[{menuItemId, rating}] }` (1 to 5, only for paid orders, one per order) |
| GET | /ratings | staff: `?page=1&limit=20` |

## Loyalty pass (6 slots)
| Method | Route | Body |
|---|---|---|
| GET | /loyalty/me | customer: `{ slots, stamps, rewardsAvailable }` |
| GET | /loyalty/customer/:phone | staff: check a customer at the counter |
| POST | /loyalty/redeem | staff: `{ phone }` gives one reward |

## Contact inquiries
| Method | Route | Who | Notes |
|---|---|---|---|
| POST | /contact | public | `{ name, phone, message }` (`name`: 2-60 chars, valid 10-digit mobile, `message`: 5-1000 chars). Rate limited to 10 requests per 15 minutes per IP. Status defaults to `new`. |
| GET | /contact | staff | `?status=new|resolved&page=1&limit=20` (max `limit` 100, newest first) |
| PATCH | /contact/:id/status | staff | `{ status }` (`new` or `resolved`) |

## Staff login
| Method | Route | Body |
|---|---|---|
| POST | /staff/login | `{ username, password }` returns `{ token, staff }` |

## Gallery (photos stored on Cloudinary)

**GET /gallery** (public)
Optional: `?category=Interior&limit=50`. Newest first.
Each photo has `imageUrl` (original), `optimizedUrl` (1200px wide, best format, use this on the website), `thumbUrl` (500px wide), `caption`, `category`.

**POST /gallery** (staff)
Body type: `multipart/form-data` (not JSON).
- `images`: 1 to 10 files (JPG, PNG or WebP, max 5 MB each). The field name must be `images`.
- `caption`: optional text, up to 100 characters (applies to every file in this upload)
- `category`: optional text, up to 40 characters
Returns the list of created photos.

**PUT /gallery/:id** (staff)
Body: `{ "caption": "New caption", "category": "Food" }`

**DELETE /gallery/:id** (staff)
Removes the photo from Cloudinary and from the database.

**GET /gallery/check** (staff)
Tests the Cloudinary keys. Use it first when uploads fail. It returns `{ ok: true }` or the exact reason from Cloudinary.
