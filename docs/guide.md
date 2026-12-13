# SeatMela guide

## Booking rules

### Example: two tickets at ₹250 each

| Action | Result | Seats left |
| --- | --- | ---: |
| Admin creates an event | 10 seats available | 10 |
| Attendee books two tickets | Confirmed for ₹500 | 8 |
| Attendee cancels before the start | Booking marked cancelled | 10 |
| Attendee tries to cancel again | Request rejected | 10 |

**Who gets the last seat?** MongoDB subtracts seats only when enough remain.
If two people request the final seat, one succeeds. The other gets `409 Conflict`.

**Why can’t someone cancel twice?** The API checks ownership, status and start time.
It marks the booking cancelled and returns the seats in one transaction.
A second cancellation returns `409 Conflict`.

**What if the price changes?** The website sends the price shown at checkout.
If it changes, the user must review the new total. Existing bookings keep their original total.

**Where do past events go?** Explore and Manage events show upcoming events only.
Atlas retains past records so attendees can still see their booking history.

### More validation and storage details

- Event codes must be unique, even when the letter case differs.
- Ticket quantities must be positive whole numbers within the available capacity.
- An event must start in the future. Events with booking history cannot be deleted.
- The website uses local dates. The API search endpoint uses UTC date boundaries.
- The API stores prices in paise. For example, `price_cents: 25000` means ₹250.
- API clients that send only `tickets` use the current database price.
- Passwords are salted and hashed. Sessions expire after eight hours.

| Atlas collection | Contents |
| --- | --- |
| `users` | Full name, email, password hash and admin role |
| `sessions` | Token hash and expiry |
| `events` | Event details, poster, price and remaining seats |
| `bookings` | User, event, quantity, original total, booking time and status |
| `counters` | Numeric IDs |

## Project structure

| File or folder | Responsibility |
| --- | --- |
| [frontend/main.jsx](../frontend/main.jsx) | React navigation, login state and data refresh |
| [frontend/Catalog.jsx](../frontend/Catalog.jsx) | Explore, checkout and booking history |
| [frontend/Manage.jsx](../frontend/Manage.jsx) | Admin event forms and seat management |
| [backend/app.py](../backend/app.py) | Starts the FastAPI application |
| [backend/mongo_app.py](../backend/mongo_app.py) | API routes, permissions and booking transactions |
| [backend/events.py](../backend/events.py) | Validates event and ticket data |
| [backend/atlas.py](../backend/atlas.py) | Connects to MongoDB Atlas |
| [tests](../tests) and [frontend/spec](../frontend/spec) | API and browser tests |
| [docs](../docs) and [prompts](../prompts) | Screenshots, test reports and AI conversations |

## Try a complete booking

1. Create a future event with a unique code, venue, category, price and 10 seats.
2. Optionally add a description and poster. Select **Save event**.
3. Open a private browser window and register a second account.
4. Find the event in **Explore**. Confirm two tickets and check that eight seats remain.
5. Open **My bookings → Cancel booking → Confirm cancellation**.
6. Refresh Explore and check that all 10 seats are available again.

### Poster options and sample events

- **Paste URL** keeps the original HTTPS link.
- **Upload photo** accepts still JPEG, PNG or WebP files up to 2 MB and 20 megapixels.
- The API resizes uploads to fit 1200 × 1200 pixels and stores JPEGs in Atlas.
- **Remove poster** restores the default artwork after saving.

To add six demo events, run this command against a development database.
It skips existing demo codes and preserves their seat counts.

```powershell
.\.venv\Scripts\python.exe -m backend.seed
```

## Screenshots

| Screen | Desktop | Mobile |
| --- | --- | --- |
| Explore | [Current events](explore.png) | [Current events](explore-mobile.png) |
| Sign in | [Login](sign-in.png) | [Login](sign-in-mobile.png) |
| Featured event | [Homepage](homepage.png) | [Homepage](homepage-mobile.png) |
| Ticket selection | [Event card](events.png) | [Event card](mobile.png) |

[Create an event](manage.png) · [Confirm tickets](confirm-booking.png) · [My bookings](bookings.png) · [Cancel tickets](confirm-cancellation.png)

The Explore screenshots show the local catalogue. The other screens use a temporary test database.

## Tests

The saved reports cover **31 passing tests**. The latest integration runs used
a temporary local MongoDB replica set. The Vercel entry point was tested locally.

| Suite | Passed | Report |
| --- | ---: | --- |
| FastAPI and MongoDB | 24 | [Backend](test-report.xml) |
| Playwright in Edge | 5 | [Browser](browser-test-report.xml) |
| Vercel API entry point (local) | 1 | [Entry point](vercel-test-report.xml) |
| Poster selection | 1 | [Posters](poster-test-report.xml) |

The [restart test](atlas-test-report.xml) is included in the backend count.
The [booking tests](../tests/test_bookings.py) cover competing requests for the last seat
and two cancellation requests for the same booking.

### Run the tests and regenerate reports

Use a test connection that can create and drop temporary databases.
Start in the repository root with Microsoft Edge installed.

```powershell
.\.venv\Scripts\python.exe -m pytest -q --ignore=tests/test_vercel.py --junitxml=docs/test-report.xml
.\.venv\Scripts\python.exe -m pytest tests/test_vercel.py -q --junitxml=docs/vercel-test-report.xml
.\.venv\Scripts\python.exe -m pytest tests/test_atlas.py -q --junitxml=docs/atlas-test-report.xml
cd frontend
node --test --test-reporter=junit --test-reporter-destination=../docs/poster-test-report.xml posters.test.js
npm.cmd run build
$env:BROWSER_CHANNEL = 'msedge'
$env:PLAYWRIGHT_JUNIT_OUTPUT_NAME = '../docs/browser-test-report.xml'
npm.cmd test -- --timeout=60000 --reporter=list,junit
```

## Deploy on Vercel

### Before deployment

- [ ] Run the tests and production build above.
- [ ] Check `git status`. Include the new source files and logo in the deployment commit.
- [ ] Keep `atlas-credentials.env` and real credentials out of Git.
- [ ] Configure [Atlas network access for Vercel](https://vercel.com/docs/networking/static-ips).
      Your laptop’s IP entry only covers your local connection.

### Project settings

Import the GitHub repository. Use the settings in [vercel.json](../vercel.json).

| Setting | Value |
| --- | --- |
| Root directory | Repository root |
| Framework preset | Other |
| Build output | `frontend/dist` |
| `MONGODB_URI` | Server-side Atlas connection secret |
| `TICKET_CLOUD_DATABASE` | Database name for this environment |
| `VITE_API_ORIGIN` | Leave unset. The website and API share a domain. |

Use separate data for preview deployments.
The [Python entry point](../api/index.py) handles requests under `/api/`.

### After deployment

1. Open `/api/health` on the deployed domain and check for `{"status":"ok"}`.
2. Sign in and check that the expected events appear.
3. Make and cancel a test booking. Verify that the seat count returns to its starting value.

## Photo credits

Additional photos from Unsplash include [football](https://images.unsplash.com/photo-1574629810360-7efbbe195018) and [cricket](https://images.unsplash.com/photo-1531415074968-036ba1b575da).
