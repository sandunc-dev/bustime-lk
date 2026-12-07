export const STOPS = [
  { id: "pettah", name: "Pettah (පිටකොටුව)", lat: 6.9355, lng: 79.8543 },
  { id: "townhall", name: "Town Hall (ටවුන් හෝල්)", lat: 6.9157, lng: 79.8636 },
  { id: "thummulla", name: "Thummulla (තුම්මුල්ල)", lat: 6.8967, lng: 79.8594 },
  { id: "kirulapone", name: "Kirulapone (කිරුළපන)", lat: 6.8789, lng: 79.8768 },
  { id: "nugegoda", name: "Nugegoda (නුගේගොඩ)", lat: 6.8649, lng: 79.8997 },
  { id: "maharagama", name: "Maharagama (මහරගම)", lat: 6.8480, lng: 79.9265 },
  { id: "pannipitiya", name: "Pannipitiya (පන්නිපිටිය)", lat: 6.8475, lng: 79.9482 },
  { id: "kottawa", name: "Kottawa (කොට්ටාව)", lat: 6.8412, lng: 79.9654 },
  { id: "homagama", name: "Homagama (හෝමාගම)", lat: 6.8440, lng: 80.0024 },
  { id: "avissawella", name: "Avissawella (අවිස්සාවේල්ල)", lat: 6.9522, lng: 80.2126 }
];

export const ROUTES = [
  {
    id: "138",
    number: "138",
    name: "Pettah - Kottawa / Homagama",
    stops: [
      { stopId: "pettah", offsetMins: 0 },
      { stopId: "townhall", offsetMins: 10 },
      { stopId: "thummulla", offsetMins: 18 },
      { stopId: "kirulapone", offsetMins: 25 },
      { stopId: "nugegoda", offsetMins: 32 },
      { stopId: "maharagama", offsetMins: 45 },
      { stopId: "pannipitiya", offsetMins: 52 },
      { stopId: "kottawa", offsetMins: 60 },
      { stopId: "homagama", offsetMins: 72 }
    ]
  },
  {
    id: "122",
    number: "122",
    name: "Pettah - Avissawella",
    stops: [
      { stopId: "pettah", offsetMins: 0 },
      { stopId: "townhall", offsetMins: 10 },
      { stopId: "nugegoda", offsetMins: 30 },
      { stopId: "maharagama", offsetMins: 42 },
      { stopId: "kottawa", offsetMins: 55 },
      { stopId: "homagama", offsetMins: 68 },
      { stopId: "avissawella", offsetMins: 135 }
    ]
  }
];

export const INITIAL_SCHEDULES = [
  { id: "s1", routeId: "138", direction: "forward", startTime: "06:30", serviceType: "Normal", isLimitedStop: false },
  { id: "s2", routeId: "138", direction: "forward", startTime: "07:15", serviceType: "Normal", isLimitedStop: true },
  { id: "s3", routeId: "122", direction: "forward", startTime: "08:00", serviceType: "Semi-Luxury", isLimitedStop: true },
  { id: "s4", routeId: "138", direction: "forward", startTime: "16:30", serviceType: "Luxury", isLimitedStop: false },
  { id: "s5", routeId: "122", direction: "forward", startTime: "17:00", serviceType: "Super-Luxury", isLimitedStop: true },
  { id: "s6", routeId: "138", direction: "forward", startTime: "17:30", serviceType: "Normal", isLimitedStop: false },
  { id: "s7", routeId: "138", direction: "reverse", startTime: "06:45", serviceType: "Normal", isLimitedStop: true },
  { id: "s8", routeId: "122", direction: "reverse", startTime: "07:30", serviceType: "Semi-Luxury", isLimitedStop: false },
  { id: "s9", routeId: "138", direction: "reverse", startTime: "16:45", serviceType: "Luxury", isLimitedStop: true },
  { id: "s10", routeId: "138", direction: "reverse", startTime: "17:45", serviceType: "Super-Luxury", isLimitedStop: false }
];