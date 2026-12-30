// Curated destination content. Every entry lists its sources; update here (or move to the database) as data is verified.
// Distances and times are indicative road figures from the cited guides. Coordinates are left null until verified through a maps provider.

export type Destination = {
  slug: string;
  name: string;
  state: string;
  lat: number | null;
  lng: number | null;
  bestTime: string;
  watchOut: string;
  summary: string;
  gettingThere: string[];
  knowBefore: string[];
  nearby: { name: string; note: string }[];
  sources: { label: string; url: string }[];
};

export const destinations: Destination[] = [
  {
    slug: "kolkata",
    name: "Kolkata",
    state: "West Bengal",
    lat: 22.5726,
    lng: 88.3639,
    bestTime: "October to March; November to February is the most comfortable window.",
    watchOut: "Monsoon runs from about mid-June to early October with heavy rain. Durga Puja brings very high crowds.",
    summary: "Bengal's cultural capital: colonial architecture, museums, College Street bookshops, the Kumartuli idol-makers and the home of Durga Puja.",
    gettingThere: ["Kolkata is the main air and rail gateway for West Bengal and the base for trips to the Sundarbans and Digha."],
    knowBefore: ["The Kolkata Book Fair is held in late January or early February.", "Winter (December to February) is the best season for rural trips such as the terracotta temples of Bishnupur."],
    nearby: [
      { name: "Sundarbans", note: "About 100 km, roughly 3 hours by road to the Godkhali or Sonakhali jetties." },
      { name: "Digha", note: "About 187 km, roughly 4 hours by car; trains from Howrah take around 3.5 hours." },
      { name: "Bishnupur", note: "Known for terracotta temples; best visited December to February." },
    ],
    sources: [
      { label: "Best time to visit Kolkata", url: "https://thingstodoinkolkata.com/when-to-visit/" },
      { label: "Kolkata weather and neighbourhoods", url: "https://www.imptkolkata.in/blogs/kolkata-weather-and-neighbourhoods-a-practical-guide-for-visitors/" },
      { label: "West Bengal Tourism", url: "https://wbtourism.gov.in/" },
    ],
  },
  {
    slug: "darjeeling",
    name: "Darjeeling",
    state: "West Bengal",
    lat: 27.041,
    lng: 88.2663,
    bestTime: "March to May and October to December are the dependable months; January is cold but often clear.",
    watchOut: "The monsoon brings mist and occasional landslips on hill roads.",
    summary: "Hill station at about 2,042 m with tea estates, the Darjeeling Himalayan Railway and sunrise views from Tiger Hill.",
    gettingThere: [
      "About 65 to 72 km from Siliguri, NJP station or Bagdogra airport; roughly 3 to 3.5 hours by road.",
      "The Darjeeling Himalayan Railway toy train from NJP takes around 7 to 8 hours.",
      "If you land after about 2 pm, staying overnight in Siliguri and driving up in the morning avoids hill roads in the dark.",
    ],
    knowBefore: [
      "Tiger Hill trips start around 4 am and sunrise is before 6 am, so a night in Darjeeling is needed. Views depend on cloud and are clearest from October to December and in spring.",
      "Two nights cover the main sights; three nights allow Mirik or a slower day.",
    ],
    nearby: [
      { name: "Siliguri", note: "Gateway city, about 65 to 70 km away." },
      { name: "Mirik", note: "Lake town, an optional extra day from Darjeeling." },
    ],
    sources: [
      { label: "Siliguri to Darjeeling guide", url: "https://www.darjeelingtourplan.com/routes/siliguri-to-darjeeling/" },
      { label: "Darjeeling tour plans from Siliguri", url: "https://www.himalayan-yatra.com/Blogs/darjeeling-tour-package-from-siliguri" },
    ],
  },
  {
    slug: "digha",
    name: "Digha",
    state: "West Bengal",
    lat: 21.626,
    lng: 87.509,
    bestTime: "October to February is the most comfortable; the seaside season runs about September to April.",
    watchOut: "Monsoon months (June to September) have rougher seas.",
    summary: "Bengal's most popular seaside town, with a long shallow beach suited to families and short weekend breaks.",
    gettingThere: [
      "From Kolkata it is about 187 km and roughly 4 hours by car.",
      "Trains from Howrah take about 3.5 hours; buses take around 3 to 4 hours.",
    ],
    knowBefore: ["Many visitors do it as a Friday-to-Monday trip from Kolkata."],
    nearby: [{ name: "Kolkata", note: "About 187 km, roughly 4 hours by car." }],
    sources: [
      { label: "Kolkata to Digha itinerary", url: "https://adigasyatra.com/Home/downloadItinerary/206" },
      { label: "Digha beach guide", url: "https://chandrawanshitourtravels.com/digha-beach-guide-kolkata/" },
      { label: "Traveller review of Digha", url: "https://www.tripadvisor.in/ShowUserReviews-g1432228-d866569-r378862630-Digha_Beach-Midnapore_West_Midnapore_District_West_Bengal.html" },
    ],
  },
  {
    slug: "sundarbans",
    name: "Sundarbans",
    state: "West Bengal",
    lat: null,
    lng: null,
    bestTime: "October to March; many guides rate November to February best, with cool dry weather and calmer rivers.",
    watchOut: "July to September is monsoon with rough water and some restrictions; March to May is hot and humid with cyclone risk.",
    summary: "The world's largest mangrove forest, a UNESCO World Heritage Site since 1987 and a tiger reserve, explored by boat.",
    gettingThere: [
      "About 100 km from Kolkata; roughly 3 hours by road to jetties such as Godkhali or Sonakhali. Canning and Jharkhali are other gateways.",
    ],
    knowBefore: [
      "Entry to the tiger reserve needs forest department permits, which operators normally arrange along with the forest guide.",
      "Boats may stay in the reserve only from sunrise to sunset.",
      "Confirm conditions at the jetty before travelling.",
    ],
    nearby: [{ name: "Kolkata", note: "About 100 km, roughly 3 hours by road." }],
    sources: [
      { label: "Sundarbans travel guide", url: "https://indialegacy.in/monuments/sundarbans-national-park-travel-guide/" },
      { label: "Sundarban travel guide: permits and best time", url: "https://gangasagarecotourism.com/sundarban-travel-guide/" },
      { label: "Best time to visit the Sundarbans", url: "https://www.sundarbans.co/best-time-to-visit-sundarbans" },
    ],
  },
  {
    slug: "dooars",
    name: "Dooars",
    state: "West Bengal",
    lat: null,
    lng: null,
    bestTime: "October to May; sightings are often best from late February to May, while October to February is greener and cooler.",
    watchOut: "Jaldapara, Gorumara, Chapramari, Chilapata and Buxa close to safaris from about 15 or 16 June to 15 September. Exact dates change, so confirm with the West Bengal Forest Department.",
    summary: "Foothill region of tea gardens, rivers and forest, known for rhino at Jaldapara and elephants at Gorumara.",
    gettingThere: ["Dooars packages commonly start from NJP, Bagdogra or Kolkata."],
    knowBefore: ["Tea-garden stays stay open through the monsoon even though the parks are closed."],
    nearby: [{ name: "Darjeeling", note: "Often combined with Dooars on a North Bengal circuit via Siliguri." }],
    sources: [
      { label: "Dooars in the monsoon", url: "https://dooars.travel/plan/dooars-in-monsoon/" },
      { label: "Rhinos at Jaldapara, elephants at Gorumara", url: "https://darjeelinghimalayas.com/journal/dooars-rhino-elephant-safari-season/" },
      { label: "Dooars tour packages", url: "https://visitsunderbans.com/dooars-tour-packages.html" },
    ],
  },
];

export function getDestination(slug: string): Destination | undefined {
  return destinations.find((d) => d.slug === slug);
}
