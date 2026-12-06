# 🚌 Ticket Yatra

A modern, cross-platform **React Native (Expo)** ticket booking and reservation mobile application backed by **Supabase (PostgreSQL & Auth)**. Built for commuters to search routes, compare schedules, interactively pick seats, generate digital PNR boarding passes, and manage bookings.

---

## ✨ Features

- **Multi-Mode Route Search:** Search across **Bus**, **Aeroplane**, and **Train** schedules with origin/destination validation, date picker, and automatic recent search history saved locally via `AsyncStorage`.
- **Smart Results & Sorting:** View operator details, bus/vehicle types, calculated arrival times, amenities, and sort results by **Departure**, **Lowest Price**, or **Duration**.
- **Interactive 2+2 Cabin Seat Map:** Visual seat layout with a center aisle showing **Available**, **Selected**, and **Booked** seats, enforcing a 6-seat booking limit with live dynamic fare calculation.
- **Checkout & PNR Generation:** Collects passenger details (Name, Age, Gender, Phone), generates a unique `TY` alphanumeric PNR code, locks selected seats in PostgreSQL, and displays a notched boarding-pass confirmation modal.
- **Authentication & Security:** Powered by **Supabase Auth** (Email/Password login & signup with persistent sessions) and **PostgreSQL Row Level Security (RLS)** to isolate user booking records.
- **My Tickets Dashboard:** Filter bookings by **All**, **Upcoming**, and **Completed**, view full boarding passes, **Download/Share PDF Tickets** (`expo-print` & `expo-sharing`), and **Cancel Bookings** (automatically releasing seats back to available).

---

## 🛠️ Tech Stack

- **Frontend:** React Native, Expo, Expo Router, TypeScript
- **UI & Icons:** Custom Navy/Electric Blue theme, `lucide-react-native`, `react-native-safe-area-context`
- **Backend & Database:** Supabase (PostgreSQL, Auth, Auto-generated REST APIs, Row Level Security)
- **Local Persistence & Utilities:** `@react-native-async-storage/async-storage`, `@react-native-community/datetimepicker`, `expo-print`, `expo-sharing`

---

## 🗄️ Database Schema (Supabase PostgreSQL)

The backend uses five relational tables with RLS policies enabled:
- `routes` — Origin city, destination city, distance, and estimated duration.
- `buses` — Operator name, vehicle type, transport mode (`Bus` / `Aeroplane` / `Train`), departure time, and fare.
- `seats` — Seat numbers linked to each vehicle with `is_booked` status.
- `bookings` — Unique `pnr_code`, `user_id`, `bus_id`, `seat_numbers[]`, passenger details, total fare, and `booking_status` (`CONFIRMED` / `CANCELLED`).
- `profiles` — Extended user profile details linked to `auth.users`.

---

## 🚀 Getting Started

### 1. Clone the repository
```bash
git clone [https://github.com/YOUR_USERNAME/ticket-yatra.git](https://github.com/YOUR_USERNAME/ticket-yatra.git)
cd ticket-yatra
```

### 2. Install dependencies
```bash
npm install
```

### 3. Configure environment variables
Create a `.env` file in the root directory and add your Supabase credentials:
```env
EXPO_PUBLIC_SUPABASE_URL=[https://your-project-id.supabase.co](https://your-project-id.supabase.co)
EXPO_PUBLIC_SUPABASE_ANON_KEY=your-supabase-publishable-key
```

### 4. Run the app
```bash
npx expo start
```
Scan the QR code with **Expo Go** on Android/iOS, or press `a` to launch on an Android emulator.

---

## 📦 Building an Android APK (EAS)

1. Push your environment variables to EAS:
   ```bash
   eas env:push --environment preview --path .env
   ```
2. Build the installable `.apk`:
   ```bash
   eas build -p android --profile preview
   ```

---

## 📂 Project Structure

```text
ticket-yatra/
├── app/
│   ├── _layout.tsx          # Root Stack & SafeAreaProvider
│   ├── auth.tsx             # Login / Sign Up modal
│   ├── about.tsx            # Developer & Project Info modal
│   ├── results.tsx          # Search results & sorting
│   ├── seats.tsx            # 2+2 Interactive seat selection grid
│   ├── checkout.tsx         # Passenger form & PNR boarding pass modal
│   └── (tabs)/
│       ├── _layout.tsx      # Custom floating pill bottom tab bar
│       ├── index.tsx        # Home screen & Route search
│       └── trips.tsx        # My Tickets, PDF export & cancellation
├── lib/
│   ├── supabase.ts          # Supabase client configuration
│   └── AuthContext.tsx      # Auth session provider
└── .env                     # Environment variables (git-ignored)
```

---

