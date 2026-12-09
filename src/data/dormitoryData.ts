import type {
  AnnouncementItem,
  CameraPresetId,
  FacilityItem,
  FloorInfo,
  FloorRoomPin,
  NavItem,
  RoomCategory,
  RoomGalleryItem,
  RoomTypeInfo,
} from "../types/dormitory";

export const NAV_ITEMS: NavItem[] = [
  { id: "hero", label: "Home", enLabel: "01" },
  { id: "about", label: "About Me", enLabel: "02" },
  { id: "dormitory-3d", label: "3D Dormitory", enLabel: "03" },
  { id: "floors", label: "Floors 1, 2 & 3", enLabel: "04" },
  { id: "rooms", label: "Room Info", enLabel: "05" },
  { id: "room-gallery", label: "Room Gallery", enLabel: "06" },
  { id: "facilities", label: "Facilities", enLabel: "07" },
  { id: "announcements", label: "Announcements", enLabel: "08" },
  { id: "student-management", label: "Student Registration", enLabel: "09" },
  { id: "contact", label: "Contact", enLabel: "10" },
];

export const CAMERA_PRESETS: Array<{
  id: CameraPresetId;
  label: string;
  frameRange: string;
  description: string;
}> = [
  {
    id: "scroll",
    label: "Scroll Sync",
    frameRange: "1–50",
    description: "Automatically synchronize the 3D animation with page scrolling",
  },
  {
    id: "overview",
    label: "Exterior Overview",
    frameRange: "Frame 01",
    description: "Full exterior view of the dormitory building and bike parking",
  },
  {
    id: "transition",
    label: "Building Cutaway",
    frameRange: "Frame 15",
    description: "Smooth architectural transition from exterior to floor levels",
  },
  {
    id: "floors",
    label: "Floors 1, 2 & 3",
    frameRange: "Frame 25",
    description: "Inspect Floor 1 (101–120), Floor 2 (201–220), and Floor 3 (301–320)",
  },
  {
    id: "room",
    label: "3D Sample Room",
    frameRange: "Frame 50",
    description: "Detailed interior view with Bathroom 1, Beds 1–3, study desks, and balcony",
  },
];

function getWingPosition(indexInFloor: number): string {
  if (indexInFloor <= 4) return "Left Wing";
  if (indexInFloor <= 14) return "Center Wing";
  return "Right Wing";
}

function buildFloorRooms(
  floor: 1 | 2 | 3,
  overrides: Record<number, Partial<FloorRoomPin>>
): FloorRoomPin[] {
  const base = floor * 100;
  return Array.from({ length: 20 }, (_, i) => {
    const num = i + 1;
    const code = String(base + num);
    const custom = overrides[num] ?? {};
    const type: Exclude<RoomCategory, "all"> = custom.type ?? "quad";
    const typeLabel = "3-Bed Suite";
    const defaultCapacity = "3 Students";
    const status = custom.status ?? "occupied";

    return {
      code,
      name: custom.name ?? `Room ${code} — ${typeLabel}`,
      type,
      status,
      capacity: custom.capacity ?? defaultCapacity,
      description:
        custom.description ??
        (status === "available"
          ? `${typeLabel} is currently available for immediate semester check-in.`
          : `${typeLabel} is currently occupied by NUOL students.`),
      positionLabel: custom.positionLabel ?? getWingPosition(num),
    };
  });
}

export const FLOORS_DATA: FloorInfo[] = [
  {
    floor: 1,
    title: "Floor 1 — Rooms 101–120",
    subtitle: "Floor 1 • 101–120 (Lobby & Ground Wing)",
    roomRange: "101–120",
    summary:
      "Ground-level access featuring the main front entrance lobby, information desk, direct walkway to bicycle/motorbike parking, and Rooms 101–120.",
    totalRooms: 20,
    availableCount: 4,
    highlights: [
      "Main front entrance lobby & 24/7 security desk",
      "Shared study hall with Fiber Wi-Fi",
      "Steps away from covered bike & scooter parking",
      "Front veranda corridors with safety railings",
    ],
    rooms: buildFloorRooms(1, {
      1: {
        name: "Room 101 — Reception Lobby",
        type: "quad",
        status: "common",
        capacity: "Admin Desk",
        description: "Check-in desk, key pickup, mail handling, and student support.",
        positionLabel: "Center Entrance",
      },
      5: {
        name: "Room 105 — 3-Bed Suite",
        type: "quad",
        status: "available",
        capacity: "3 Students",
        description: "Free bed available with private en-suite bathroom and study desks.",
      },
      9: {
        name: "Room 109 — 3-Bed Suite",
        type: "quad",
        status: "available",
        capacity: "3 Students",
        description: "Free 3-bed suite near the central garden courtyard.",
      },
      14: {
        name: "Room 114 — 3-Bed Suite",
        type: "quad",
        status: "available",
        capacity: "3 Students",
        description: "Free ground-floor suite close to student bike racks.",
      },
      18: {
        name: "Room 118 — 3-Bed Suite",
        type: "quad",
        status: "available",
        capacity: "3 Students",
        description: "Free 3-bed suite with outdoor balcony drying space.",
        positionLabel: "Right Corner",
      },
      20: {
        name: "Room 120 — Shared Study Hall",
        type: "quad",
        status: "common",
        capacity: "20 Seats",
        description: "Quiet group study room and project collaboration space.",
        positionLabel: "Far Right Wing",
      },
    }),
  },
  {
    floor: 2,
    title: "Floor 2 — Rooms 201–220",
    subtitle: "Floor 2 • 201–220 (Quiet Study Wing)",
    roomRange: "201–220",
    summary:
      "Quiet residential study wing covering Rooms 201–220, featuring shaded balconies and the 3D sample suite (Bed 3 Free).",
    totalRooms: 20,
    availableCount: 3,
    highlights: [
      "3D Sample Room: Bathroom 1 + Beds 1 & 2 Occupied + Bed 3 Available",
      "Front balcony with vertical timber sunshades",
      "Strong Wi-Fi 6 coverage across Rooms 201–220",
      "Calm evening study atmosphere",
    ],
    rooms: buildFloorRooms(2, {
      1: {
        name: "Room 201 — My Room (3-Bed Suite)",
        type: "quad",
        status: "occupied",
        capacity: "3 Students",
        description: "Corner suite overlooking Dong Dok courtyard with laptop desk and balcony.",
        positionLabel: "Left Corner",
      },
      5: {
        name: "Room 205 — 3-Bed Suite (3D Model)",
        type: "quad",
        status: "available",
        capacity: "3 Students (Bed 3 Free)",
        description:
          "Free (Bed 3 Open) — featured in the 3D cutaway with Bathroom 1 and Beds 1 & 2 occupied.",
        positionLabel: "Center Wing",
      },
      9: {
        name: "Room 209 — 3-Bed Suite",
        type: "quad",
        status: "available",
        capacity: "3 Students",
        description: "Free — study desks and sliding glass balcony doors.",
        positionLabel: "Center Wing",
      },
      12: {
        name: "Room 212 — Floor 2 Pantry",
        type: "quad",
        status: "common",
        capacity: "Shared Use",
        description: "Equipped with microwave, electric kettle, and filtered water dispenser.",
        positionLabel: "Right Wing",
      },
      16: {
        name: "Room 216 — 3-Bed Suite",
        type: "quad",
        status: "available",
        capacity: "3 Students",
        description: "Free — bright morning daylight and private balcony.",
        positionLabel: "Right Wing",
      },
      20: {
        name: "Room 220 — 3-Bed Suite",
        type: "quad",
        status: "occupied",
        capacity: "3 Students",
        description: "Occupied — located next to the right-side stairwell for easy access.",
        positionLabel: "Far Right Wing",
      },
    }),
  },
  {
    floor: 3,
    title: "Floor 3 — Rooms 301–320",
    subtitle: "Floor 3 • 301–320 (Upper Panoramic Wing)",
    roomRange: "301–320",
    summary:
      "Top residential floor (Rooms 301–320) offering cool natural breeze, panoramic views over Dong Dok campus, and quiet senior study suites.",
    totalRooms: 20,
    availableCount: 5,
    highlights: [
      "Elevated view over palm trees & Dong Dok campus",
      "Natural cross-breeze & quietest floor",
      "Free 3-Bed suites currently open on Floor 3",
      "Double windows and full-height balcony doors",
    ],
    rooms: buildFloorRooms(3, {
      1: {
        name: "Room 301 — Quiet Reading Corner",
        type: "quad",
        status: "common",
        capacity: "8 Seats",
        description: "Peaceful upper-floor study corner with sunset campus views.",
        positionLabel: "Left Corner",
      },
      4: {
        name: "Room 304 — 3-Bed Suite",
        type: "quad",
        status: "available",
        capacity: "3 Students",
        description: "Free — spacious suite with study desks, fan/AC, and private bathroom.",
        positionLabel: "Left Wing",
      },
      8: {
        name: "Room 308 — 3-Bed Suite",
        type: "quad",
        status: "available",
        capacity: "3 Students",
        description: "Free — wide balcony and bright natural daylight throughout the day.",
        positionLabel: "Center Wing",
      },
      12: {
        name: "Room 312 — 3-Bed Suite",
        type: "quad",
        status: "available",
        capacity: "3 Students",
        description: "Free — three wooden beds, corner study desks, and sliding glass balcony door.",
        positionLabel: "Center Wing",
      },
      16: {
        name: "Room 316 — 3-Bed Suite",
        type: "quad",
        status: "available",
        capacity: "3 Students",
        description: "Free — quiet environment ideal for thesis and final-year students.",
        positionLabel: "Right Wing",
      },
      20: {
        name: "Room 320 — Corner 3-Bed Suite",
        type: "quad",
        status: "available",
        capacity: "3 Students",
        description: "Free — corner suite next to the exterior stairs with cool airflow.",
        positionLabel: "Far Right Wing",
      },
    }),
  },
];

export const ROOM_TYPES: RoomTypeInfo[] = [
  {
    id: "room-quad",
    category: "quad",
    title: "3-Bed Shared Suite (3D Model)",
    subtitle: "Bed 1 • Bed 2 • Bed 3 + Bathroom 1",
    size: "30 m²",
    capacity: "3 Students",
    accommodationCostLabel: "100% Free — Cambodian Scholarship Students",
    scholarshipEligibility: "Exclusively for Eligible Cambodian Scholarship Students",
    studentSupportNote: "Assisted by Student Leaders & Dormitory Support (Room 101)",
    utilities: "Campus Utilities Included • 150 Mbps Fiber Wi-Fi",
    floorRange: "Floors 1, 2 & 3",
    availability: "Bed 3 Available",
    sampleRoomCodes: ["105", "205", "312"],
    notFreeRoomCodes: ["103", "106", "112", "203", "206", "220", "303", "309"],
    bedBreakdown: [
      { label: "Bed 1 • Occupied", status: "occupied" },
      { label: "Bed 2 • Occupied", status: "occupied" },
      { label: "Bed 3 • Available", status: "available" },
    ],
    badge: "3D Preview",
    features: [
      "3 wooden beds (Beds 1 & 2 Occupied • Bed 3 Available)",
      "2 dedicated study zones + glass sliding balcony door",
      "En-suite shared bathroom (Bathroom 1)",
      "Private balcony for relaxing and laundry drying",
    ],
    focusFloor: 2,
  },
];

export const FACILITIES_DATA: FacilityItem[] = [
  {
    id: "wifi",
    title: "High-Speed Campus Wi-Fi",
    subtitle: "Fiber Mesh on Floors 1–3",
    description:
      "Dual-band Fiber Wi-Fi covering all Rooms 101–320 for online classes, research, and coding.",
    hours: "24/7",
    location: "Floors 1, 2 & 3",
    iconName: "wifi",
  },
  {
    id: "security",
    title: "24/7 Security & Keycard Access",
    subtitle: "Smart Keycard & CCTV",
    description:
      "Controlled keycard entry at the Floor 1 lobby and continuous monitoring along staircases and walkways.",
    hours: "24/7",
    location: "Floor 1 Main Entrance",
    iconName: "shield",
  },
  {
    id: "study",
    title: "Study Desks & Quiet Lounge",
    subtitle: "In-Room Desks & Group Hall",
    description:
      "Window-lit study desks in every room plus shared study rooms for group assignments.",
    hours: "06:00 – 23:30",
    location: "Rooms 120 & 301",
    iconName: "book",
  },
  {
    id: "kitchen",
    title: "Shared Pantry & Water Stations",
    subtitle: "Free Hot & Cold Filtered Water",
    description:
      "Filtered drinking water dispensers on every floor plus a shared pantry for evening meal prep.",
    hours: "05:30 – 22:30",
    location: "All Floors & Room 212 Pantry",
    iconName: "utensils",
  },
  {
    id: "laundry",
    title: "Laundry & Balcony Drying",
    subtitle: "Automatic Washers + Private Balconies",
    description:
      "Front balconies fitted with drying racks and shared washing area on the ground level.",
    hours: "06:00 – 22:00",
    location: "All Balconies & Floor 1",
    iconName: "shirt",
  },
  {
    id: "parking",
    title: "Bike & Scooter Parking",
    subtitle: "3-Min Ride to Lecture Halls",
    description:
      "Dedicated bicycle racks and lined motorbike parking bays directly beside the right wing.",
    hours: "24/7",
    location: "Right Courtyard Bay",
    iconName: "bike",
  },
  {
    id: "solar",
    title: "Natural Daylight & Backup Power",
    subtitle: "Cross-Ventilation & Emergency Lights",
    description:
      "Large windows and sliding balcony doors maximize airflow while backup power keeps Wi-Fi and corridors lit.",
    hours: "24/7",
    location: "Rooms 101–320",
    iconName: "zap",
  },
  {
    id: "maintenance",
    title: "Fast Maintenance Support",
    subtitle: "Same-Day Plumbing & Electrical Help",
    description:
      "Report water, lighting, or door-lock issues online or at the Floor 1 desk for prompt repairs.",
    hours: "08:00 – 17:30",
    location: "Floor 1 Desk (Room 101)",
    iconName: "wrench",
  },
];

export const ANNOUNCEMENTS_DATA: AnnouncementItem[] = [
  {
    id: "ann-1",
    category: "important",
    categoryLabel: "Important",
    title: "Semester 2026–2027 Room Renewal & Registration Open (101–320)",
    date: "08 Dec 2026",
    summary:
      "Students can now reserve available rooms on Floors 1–3, including Bed 3 available in Room 205.",
    details:
      "Please bring your student ID card to the Floor 1 Student Support desk (Room 101) Monday–Friday 08:30–16:30, or submit a Dormitory Request below.",
    pinned: true,
  },
  {
    id: "ann-2",
    category: "utilities",
    categoryLabel: "Utilities",
    title: "Wi-Fi 6 Mesh Access Point Upgrade on Floors 2 & 3",
    date: "05 Dec 2026",
    summary:
      "New corridor access points installed across Rooms 201–220 and 301–320 for smoother evening classes.",
    details:
      "Connect to SSID 'NUOL-DONGDOK-5G' using your student credentials. Visit Room 101 if you need assistance re-registering your device.",
  },
  {
    id: "ann-3",
    category: "community",
    categoryLabel: "Community",
    title: "Dong Dok Courtyard Clean-Up & Bike Rack Organizing",
    date: "03 Dec 2026",
    summary:
      "Join fellow residents from Floors 1, 2 & 3 this Saturday at 07:30 for morning coffee and garden care.",
    details:
      "Free iced coffee and pastries will be waiting at the Floor 1 entrance steps for all volunteers.",
  },
  {
    id: "ann-4",
    category: "utilities",
    categoryLabel: "Utilities",
    title: "Monthly Water Tank & Bathroom Pressure Inspection",
    date: "01 Dec 2026",
    summary:
      "Scheduled maintenance on Floor 3 (301–320) this Sunday from 09:00 to 11:00.",
    details:
      "Water pressure on Floor 3 may briefly fluctuate during the two-hour check. Thank you for your patience.",
  },
];

export const ROOM_GALLERY_ITEMS: RoomGalleryItem[] = [
  {
    id: "gallery-overview",
    zoneLabel: "Zone 01 • Full Floor Plan",
    title: "Complete 30 m² Interior Cutaway Layout",
    subtitle: "Entryway, Study Desks, 3 Beds, Bathroom 1 & Balcony",
    imageSrc: "/ezgif-frame-050.webp",
    cropOrigin: "50% 50%",
    cropScale: 1,
    summary:
      "The full isometric cutaway shows how every square meter is organized for comfortable student living: a private tiled bathroom on the left, dedicated study desks near natural light, three solid wooden beds with bedside tables, and full-height glass doors opening to a private balcony.",
    dimensions: "6.0m × 5.0m (30 m² total)",
    recommendedFloor: "Floors 1, 2 & 3 (e.g. Room 205)",
    highlights: [
      "Clear separation between wet bathroom area and sleeping/study zones",
      "Warm engineered timber flooring for easy cleaning and quiet footsteps",
      "Cross-ventilation from entry corridor door straight through balcony glass",
      "Dual ceiling & desk lighting paired with 150 Mbps Fiber Wi-Fi coverage",
    ],
  },
  {
    id: "gallery-beds",
    zoneLabel: "Zone 02 • Sleeping Area",
    title: "Sleeping Quarters — Beds 1, 2 & 3",
    subtitle: "Solid Wood Bed Frames, Mattresses & Nightstands",
    imageSrc: "/ezgif-frame-050.webp",
    cropOrigin: "57% 43%",
    cropScale: 2.0,
    summary:
      "Three well-spaced single wooden beds line the quiet back wall with personal nightstands between them. Beds 1 and 2 are currently occupied by senior NUOL students, while Bed 3 beside the bright glass balcony door is open for immediate semester check-in.",
    dimensions: "2.0m × 1.0m per bed",
    recommendedFloor: "Bed 3 Available • Room 205",
    highlights: [
      "Sturdy solid wood frame with breathable foam mattress included",
      "Individual bedside nightstand with personal storage drawer and power outlet",
      "Generous spacing between beds for effortless movement and privacy",
      "Bed 3 receives gentle morning sunlight through the triple glass sliding door",
    ],
  },
  {
    id: "gallery-study",
    zoneLabel: "Zone 03 • Study Workstations",
    title: "Dedicated Study Desks & Entryway",
    subtitle: "Ergonomic Seating, Desk Lamps & Power Outlets",
    imageSrc: "/ezgif-frame-050.webp",
    cropOrigin: "45% 68%",
    cropScale: 2.15,
    summary:
      "Designed for late-night coding, thesis writing, and online lectures, the room includes dedicated study workstations equipped with warm task lamps, surge-protected power outlets, laptop space, and comfortable back-supported chairs.",
    dimensions: "120cm × 60cm desk workspace",
    recommendedFloor: "All 3-Bed Suites (Floors 1–3)",
    highlights: [
      "Dedicated LED task lamp on each desk to avoid disturbing sleeping roommates",
      "Dual AC sockets + strong 5GHz Wi-Fi 6 signal for uninterrupted video calls",
      "Ample under-desk clearance for backpacks, luggage, and personal shelving",
      "Solid wooden front door with deadbolt and smart keycard corridor lock",
    ],
  },
  {
    id: "gallery-bathroom",
    zoneLabel: "Zone 04 • En-Suite Bathroom",
    title: "Private En-Suite Bathroom (Bathroom 1)",
    subtitle: "Tiled Shower Enclosure, Pedestal Sink & Mirror",
    imageSrc: "/ezgif-frame-050.webp",
    cropOrigin: "23% 52%",
    cropScale: 2.35,
    summary:
      "No shared hallway bathrooms needed—every suite features its own tiled en-suite bathroom. Equipped with a separated frosted-glass shower partition, stainless showerhead, ceramic pedestal sink, wall mirror, and modern flush toilet.",
    dimensions: "2.2m × 1.8m (4.0 m² private bath)",
    recommendedFloor: "Included in All Room Types",
    highlights: [
      "Full floor-to-wall ceramic tiling for easy upkeep and moisture resistance",
      "Dedicated glass shower enclosure keeps sink and floor dry",
      "Clean porcelain basin with mirror and shelf for daily toiletries",
      "Consistent water pressure maintained by monthly rooftop tank servicing",
    ],
  },
  {
    id: "gallery-balcony",
    zoneLabel: "Zone 05 • Balcony & Daylight",
    title: "Sliding Glass Door & Private Balcony",
    subtitle: "Timber Accent Cladding, Steel Railings & Airflow",
    imageSrc: "/ezgif-frame-050.webp",
    cropOrigin: "77% 57%",
    cropScale: 2.15,
    summary:
      "A triple-panel aluminum sliding glass door opens directly onto a shaded outdoor balcony finished with warm timber siding and horizontal steel safety railings—perfect for drying laundry naturally or taking an evening study break.",
    dimensions: "3.2m × 1.1m private balcony",
    recommendedFloor: "Floors 1, 2 & 3 Front Facade",
    highlights: [
      "Triple-panel sliding glass floods the interior with soft natural daylight",
      "Horizontal steel safety balustrade with built-in laundry drying clearance",
      "Timber slat privacy wall shields from neighbors while letting the cool Dong Dok breeze in",
      "Curtain track ready for full blackout privacy whenever needed",
    ],
  },
  {
    id: "gallery-doorway",
    zoneLabel: "Zone 06 • Doorway Perspective",
    title: "Real Corridor Entrance View Into the Room",
    subtitle: "Walk-In Angle Looking Through the Open Timber Door",
    imageSrc: "/ezgif-frame-039.webp",
    cropOrigin: "50% 50%",
    cropScale: 1,
    summary:
      "Stepping up to the open wooden doorway reveals the sunlit room interior ahead: notice the adjacent shaded balcony with laundry space on the left and the welcoming hardwood floor leading directly to the study desk and beds.",
    dimensions: "Standard 90cm solid timber door",
    recommendedFloor: "Floor 2 Corridor Approach",
    highlights: [
      "Direct transition from breezy exterior corridor into warm interior space",
      "Natural sunlight reflects off light-oak flooring for an airy feel",
      "Adjacent balcony railing design matches the unified Dong Dok architecture",
      "Clean noise-dampening door frame for quiet evening rest",
    ],
  },
];
