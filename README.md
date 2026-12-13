# SeatMela

**Discover events. Book memories.**

SeatMela is an event ticket booking app for the Incubyte assessment.
Organizers publish events. Attendees reserve tickets and manage their bookings.
Prices are in Indian rupees (₹). SeatMela does not process payments.

## How it works

| Who | What they can do |
| --- | --- |
| Visitor | Browse **Explore**, search by name or venue and filter by category, date or price. |
| Attendee | Sign in, choose a quantity, confirm the total and view **My bookings**. |
| Admin | Create events, edit details, add seats and track reservations in **Manage events**. |

![SeatMela showing upcoming events](docs/explore.png)

MongoDB saves a booking and reduces the seat count in one transaction.
Only one person can book the last seat. Cancelling twice returns seats only once.

[Booking rules and project structure](docs/guide.md) · [Screenshots](docs/guide.md#screenshots)

## Run locally

Use Python 3.14, Node.js 22, npm and a MongoDB Atlas database.
Open the repository root in VS Code. Run these commands in PowerShell.

### 1. Install dependencies

For a fresh checkout, run once from the folder containing `requirements.txt`.

```powershell
python -m venv .venv
.\.venv\Scripts\python.exe -m pip install -r requirements.txt
npm.cmd ci --prefix frontend
```

### 2. Connect MongoDB Atlas

1. Create a database user with read and write access.
2. Add your current IP to the [Atlas access list](https://www.mongodb.com/docs/atlas/security/ip-access-list/).
3. Create `atlas-credentials.env` beside `requirements.txt`.
4. Replace the example URI with your [Atlas connection string](https://www.mongodb.com/docs/atlas/driver-connection/).

```dotenv
MONGODB_URI=mongodb+srv://USERNAME:PASSWORD@YOUR-CLUSTER.mongodb.net/
TICKET_CLOUD_DATABASE=ticket_book_render
```

The API loads this file automatically. Keep it private.

### 3. Start the app

Open two terminals at the repository root. Keep both running.

**Terminal 1 · FastAPI**

```powershell
.\.venv\Scripts\python.exe -m uvicorn backend.app:app --reload
```

**Terminal 2 · React and Vite**

```powershell
npm.cmd run dev --prefix frontend
```

[Website](http://127.0.0.1:5173) · [API docs](http://127.0.0.1:8000/docs) · [Database check](http://127.0.0.1:8000/api/health)

### 4. Create the first admin

Register with your full name, email and password. In a third terminal, enter the same email when prompted.

```powershell
$email = Read-Host "Registered email"
.\.venv\Scripts\python.exe -m backend.admin "$email"
```

Refresh the website. Open **Manage events → Create event**.

## Tests and deployment

The saved reports show **31 passing tests**.

[Test reports and commands](docs/guide.md#tests) · [Vercel setup](docs/guide.md#deploy-on-vercel)

## My AI Usage

I used **OpenAI Codex** to help write tests, implement FastAPI routes and React screens,
move storage to Atlas, troubleshoot setup and document the project.

My first registration test failed with a 404. I implemented registration, then extracted password hashing.
A browser test caught a booking that succeeded but did not appear immediately.
That taught me to verify what users see alongside the API response.

[Chat transcript](prompts/conversation.md) · [Message export](prompts/codex-messages.jsonl)

The export covers the December 12 correctness review. Later work is outside that snapshot.
AI-assisted commits `f8e0fdb`, `4da92f0` and `e718f97` lack co-author trailers.
