// Static mock data for Phase 4 — no network calls yet. Shapes here mirror
// what content_service (equipment/notices) and ai_assistant (FAQ) will
// eventually return, so wiring in live data later is a drop-in swap.

export const CATEGORIES = [
  { id: "all", label: "All" },
  { id: "equipment", label: "Equipment & Labs" },
  { id: "cafe", label: "Campus Café" },
  { id: "transit", label: "Library Shuttle" },
];

export const listings = [
  {
    id: "eq-1",
    category: "equipment",
    title: "Central Lab",
    subtitle: "Room 214 · Engineering Building",
    statusLabel: "Available",
    statusLevel: "good",
    meta: "Booked until 4:00 PM",
    updated: "Updated 12 min ago",
  },
  {
    id: "eq-2",
    category: "equipment",
    title: "3D Print Lab",
    subtitle: "Fabrication Wing",
    statusLabel: "Maintenance",
    statusLevel: "bad",
    meta: "Back online Friday",
    updated: "Updated 1 hr ago",
  },
  {
    id: "eq-3",
    category: "equipment",
    title: "Robotics Bench",
    subtitle: "Room 118 · Engineering Building",
    statusLabel: "Low Stock",
    statusLevel: "warn",
    meta: "3 of 8 seats open",
    updated: "Updated 26 min ago",
  },
  {
    id: "cafe-1",
    category: "cafe",
    title: "Campus Café",
    subtitle: "Main Counter · Student Center",
    statusLabel: "Open",
    statusLevel: "good",
    meta: "Kitchen closes 9:00 PM",
    updated: "Today's special: miso ramen",
  },
  {
    id: "cafe-2",
    category: "cafe",
    title: "Grab & Go Fridge",
    subtitle: "Library Annex",
    statusLabel: "Low Stock",
    statusLevel: "warn",
    meta: "Sandwiches running low",
    updated: "Restocks at 5:00 PM",
  },
  {
    id: "cafe-3",
    category: "cafe",
    title: "Late Night Cart",
    subtitle: "Dorm Quad",
    statusLabel: "Closed",
    statusLevel: "bad",
    meta: "Opens 6:00 PM tomorrow",
    updated: "Coffee & snacks only",
  },
  {
    id: "transit-1",
    category: "transit",
    title: "Shuttle Line A",
    subtitle: "Library ↔ North Dorms",
    statusLabel: "On Time",
    statusLevel: "good",
    meta: "Next arrival in 6 min",
    updated: "Every 20 min · 7 AM–11 PM",
  },
  {
    id: "transit-2",
    category: "transit",
    title: "Shuttle Line B",
    subtitle: "Library ↔ South Dorms",
    statusLabel: "Delayed",
    statusLevel: "warn",
    meta: "Running 8 min behind",
    updated: "Every 20 min · 7 AM–11 PM",
  },
  {
    id: "transit-3",
    category: "transit",
    title: "Night Loop",
    subtitle: "Campus Perimeter",
    statusLabel: "Arriving",
    statusLevel: "good",
    meta: "At your stop now",
    updated: "Every 30 min · 9 PM–2 AM",
  },
];

export const statTiles = [
  { label: "Spaces available", value: "7 / 9" },
  { label: "Live alerts", value: "2" },
  { label: "Next shuttle", value: "6 min" },
  { label: "New notices", value: "3 this week" },
];

// Mirrors database/test_seed.sql's notices rows, plus one extra for variety.
export const notices = [
  {
    id: 1,
    title: "Library extended hours",
    body: "The main library will stay open until midnight during finals week.",
    postedBy: "Aliza Ayaz",
  },
  {
    id: 2,
    title: "3D Print Lab maintenance",
    body: "The 3D Print Lab is offline for maintenance until Friday.",
    postedBy: "Ahmed Raza",
  },
  {
    id: 3,
    title: "Café menu refresh",
    body: "New rotating menu at the Main Counter starting Monday — check the board for allergens.",
    postedBy: "Campus Café",
  },
];

export const suggestedQuestions = [
  {
    category: "Campus Café",
    questions: [
      "What time does the café close?",
      "Can I bring outside food during lunch rush?",
    ],
  },
  {
    category: "Labs & Equipment",
    questions: [
      "How far in advance do I need to book the 3D Print Lab?",
      "What happens if equipment breaks while I'm using it?",
    ],
  },
  {
    category: "Library & Shuttle",
    questions: [
      "How many books can I borrow at once?",
      "How often does the night shuttle run?",
    ],
  },
];

export const initialChat = [
  {
    id: "m1",
    role: "user",
    text: "How far in advance do I need to book the 3D Print Lab?",
  },
  {
    id: "m2",
    role: "assistant",
    text: "The Central Lab and 3D Print Lab both require a booking through the dashboard at least 2 hours in advance. Walk-ins are only accommodated if a slot happens to be free, and each booking is capped at a 3-hour block.",
    sources: ["lab_equipment"],
  },
  {
    id: "m3",
    role: "user",
    text: "And what if I need it for longer than 3 hours?",
  },
  {
    id: "m4",
    role: "assistant",
    text: "Just submit a new booking once your current block ends — as long as no one else has reserved that slot, you can keep extending it that way.",
    sources: ["lab_equipment"],
  },
];

// Canned responses for the static demo — Phase 5 swaps this for the real
// streamed /api/faq/query call against services/ai_assistant.
const CANNED_RESPONSES = [
  {
    match: /café|coffee|food|lunch|menu/i,
    text: "The Campus Café is open 7:00 AM–9:00 PM Monday through Saturday. Outside food is welcome, just not between 12–1 PM so on-site diners keep their seating.",
    sources: ["cafeteria"],
  },
  {
    match: /book|lab|equipment|print|maintenance/i,
    text: "Equipment status updates live on the dashboard — anything marked \"Maintenance\" shouldn't be used. Bookings run in 3-hour blocks and need at least 2 hours' notice.",
    sources: ["lab_equipment"],
  },
  {
    match: /librar|book|shuttle|bus/i,
    text: "Books can be borrowed for 14 days with up to 2 renewals. The library shuttle runs every 20 minutes from 7 AM to 11 PM — live location's on the dashboard.",
    sources: ["library"],
  },
];

const DEFAULT_RESPONSE = {
  text: "I don't have that in the campus guidelines I've been given — you might want to check with campus staff directly.",
  sources: [],
};

export function getCannedResponse(question) {
  const match = CANNED_RESPONSES.find((r) => r.match.test(question));
  return match ?? DEFAULT_RESPONSE;
}

// Rotating queue for the toast simulation — cycles on an interval to show
// how live equipment/notice events from Redis would surface in the UI.
export const toastQueue = [
  { level: "bad", title: "Equipment update", body: "3D Print Lab status changed to Maintenance" },
  { level: "info", title: "New notice", body: "Library extended hours posted for finals week" },
  { level: "warn", title: "Café update", body: "Grab & Go Fridge running low on sandwiches" },
  { level: "good", title: "Shuttle update", body: "Line A back on schedule" },
];
