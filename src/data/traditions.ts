export type TraditionCategory =
  | 'Winter Lights'
  | 'Folklore'
  | 'Feast'
  | 'Music & Carols'
  | 'Gift-Givers';

export interface AdventTradition {
  day: number; // 0 = Workshop Welcome (Nov), 1..24 = Dec 1..24
  dateLabel: string;
  country: string;
  city: string;
  region: string;
  lat: number;
  lng: number;
  category: TraditionCategory;
  traditionTitle: string;
  greetingPhrase: string;
  summary: string;
  funFact: string;
}

export const WORKSHOP_WELCOME: AdventTradition = {
  day: 0,
  dateLabel: 'Pre-Flight Briefing',
  country: 'Finland',
  city: 'Rovaniemi',
  region: 'Arctic Circle',
  lat: 66.5039,
  lng: 25.7294,
  category: 'Winter Lights',
  traditionTitle: 'North Pole Workshop Preparations',
  greetingPhrase: 'Hyvää joulunodotusta!',
  summary:
    'In late November, the Arctic twilight settles over Lapland as navigators calibrate the 24-hour global sleigh route. Each December day unlocks a real holiday tradition from around the world—or switch on Preview All Days to explore every destination right now.',
  funFact:
    'Rovaniemi sits right on the Arctic Circle; during polar twilight in December, the snow reflects a soft cobalt-blue glow even at noon.',
};

export const ADVENT_TRADITIONS: AdventTradition[] = [
  {
    day: 1,
    dateLabel: 'December 1',
    country: 'Iceland',
    city: 'Reykjavik',
    region: 'North Atlantic',
    lat: 64.1466,
    lng: -21.9426,
    category: 'Folklore',
    traditionTitle: 'Jólabókaflóð & the 13 Yule Lads',
    greetingPhrase: 'Gleðileg jól!',
    summary:
      'December in Iceland opens with Jólabókaflóð—the "Christmas Book Flood"—when families gift books on Christmas Eve and spend the night reading with hot chocolate. Thirteen playful Yule Lads also visit children’s shoes placed on windowsills.',
    funFact:
      'Icelanders publish more books per capita in November and December than at any other time of the year.',
  },
  {
    day: 2,
    dateLabel: 'December 2',
    country: 'Philippines',
    city: 'San Fernando',
    region: 'Southeast Asia',
    lat: 15.0286,
    lng: 120.6898,
    category: 'Winter Lights',
    traditionTitle: 'Giant Parol Star Lanterns',
    greetingPhrase: 'Maligayang Pasko!',
    summary:
      'Across the Philippines, towns illuminate windows and plazas with Parol—kaleidoscopic star-shaped lanterns inspired by the Star of Bethlehem. San Fernando hosts the Giant Lantern Festival with towering spinning light sculptures.',
    funFact:
      'Originally crafted from bamboo strips and Japanese rice paper in 1908, modern giant parols feature thousands of synchronized bulbs.',
  },
  {
    day: 3,
    dateLabel: 'December 3',
    country: 'Austria',
    city: 'Vienna',
    region: 'Central Europe',
    lat: 48.2082,
    lng: 16.3738,
    category: 'Feast',
    traditionTitle: 'Historic Christkindlmarkt Squares',
    greetingPhrase: 'Frohe Weihnachten!',
    summary:
      'Vienna’s cobblestone squares transform into glowing evening markets dating back to 1298. Artisans sell hand-blown glass ornaments while visitors warm their hands around mugs of spiced punch and roasted chestnuts.',
    funFact:
      'Austria’s beloved carol "Silent Night" (Stille Nacht) was first performed on guitar in Oberndorf near Salzburg on Christmas Eve 1818.',
  },
  {
    day: 4,
    dateLabel: 'December 4',
    country: 'Czechia',
    city: 'Prague',
    region: 'Central Europe',
    lat: 50.0755,
    lng: 14.4378,
    category: 'Folklore',
    traditionTitle: 'St. Barbara’s Cherry Twigs',
    greetingPhrase: 'Veselé Vánoce!',
    summary:
      'On December 4, Czech households cut bare cherry or apple twigs—called barborky—and place them in water inside warm rooms. If the buds blossom by Christmas Eve, tradition promises good fortune in the coming year.',
    funFact:
      'The tradition honors St. Barbara and has been practiced in Central European homes for centuries.',
  },
  {
    day: 5,
    dateLabel: 'December 5',
    country: 'Netherlands',
    city: 'Amsterdam',
    region: 'Western Europe',
    lat: 52.3676,
    lng: 4.9041,
    category: 'Gift-Givers',
    traditionTitle: 'Sinterklaas Pakjesavond',
    greetingPhrase: 'Fijne Sinterklaasavond!',
    summary:
      'On the evening of December 5, families gather for Pakjesavond to exchange playfully disguised gifts ("surprises") accompanied by clever rhyming poems poking gentle fun at each recipient.',
    funFact:
      'Dutch settlers brought the name Sinterklaas to New Amsterdam (modern New York), helping inspire the English name "Santa Claus."',
  },
  {
    day: 6,
    dateLabel: 'December 6',
    country: 'Germany',
    city: 'Nuremberg',
    region: 'Central Europe',
    lat: 49.4521,
    lng: 11.0767,
    category: 'Gift-Givers',
    traditionTitle: 'St. Nicholas Boots & Lebkuchen',
    greetingPhrase: 'Fröhlichen Nikolaustag!',
    summary:
      'On the night of December 5, children polish their cleanest boots and leave them outside bedroom doors. By morning on St. Nicholas Day, they find clementines, walnuts, and spiced Nuremberg Lebkuchen.',
    funFact:
      'The 16th-century glassmakers of Lauscha in Germany crafted the first silvered glass Christmas baubles.',
  },
  {
    day: 7,
    dateLabel: 'December 7',
    country: 'Colombia',
    city: 'Bogotá',
    region: 'South America',
    lat: 4.711,
    lng: -74.0721,
    category: 'Winter Lights',
    traditionTitle: 'Día de las Velitas',
    greetingPhrase: '¡Feliz Navidad!',
    summary:
      'On December 7, neighborhoods across Colombia glow with millions of paper lanterns and candles arranged along sidewalks, balconies, and parks to mark the official start of the Christmas season.',
    funFact:
      'Medellín and Bogotá light up entire river corridors with millions of golden bulbs synchronized to music.',
  },
  {
    day: 8,
    dateLabel: 'December 8',
    country: 'France',
    city: 'Lyon',
    region: 'Western Europe',
    lat: 45.764,
    lng: 4.8357,
    category: 'Winter Lights',
    traditionTitle: 'Fête des Lumières',
    greetingPhrase: 'Joyeux Noël!',
    summary:
      'In Lyon every December 8, residents place small colored glass candles called lumignons on every windowsill while monumental light projections turn historic cathedrals and plazas into living canvases.',
    funFact:
      'The Festival of Lights dates back to 1852 and draws millions of visitors beneath Lyon’s illuminated hills.',
  },
  {
    day: 9,
    dateLabel: 'December 9',
    country: 'New Zealand',
    city: 'Auckland',
    region: 'Oceania',
    lat: -36.8485,
    lng: 174.7633,
    category: 'Folklore',
    traditionTitle: 'Crimson Pohutukawa Summer',
    greetingPhrase: 'Meri Kirihimete!',
    summary:
      'Because December falls in early summer in the Southern Hemisphere, Kiwis celebrate beneath native coastal Pohutukawa trees bursting with bright crimson blossoms, often sharing beach barbecues and pavlova.',
    funFact:
      'The Pohutukawa is fondly known as New Zealand’s Christmas Tree because it blooms right around mid-December.',
  },
  {
    day: 10,
    dateLabel: 'December 10',
    country: 'Greece',
    city: 'Thessaloniki',
    region: 'Mediterranean',
    lat: 40.6401,
    lng: 22.9444,
    category: 'Winter Lights',
    traditionTitle: 'Karavaki Decorated Boats',
    greetingPhrase: 'Kala Christougenna!',
    summary:
      'Honoring Greece’s deep seafaring heritage, families and harbor towns string wooden model sailboats—karavaki—with golden lights to welcome sailors safely home for the winter holidays.',
    funFact:
      'Children carry small glowing boats door-to-door while singing traditional kalanda carols accompanied by metal triangles.',
  },
  {
    day: 11,
    dateLabel: 'December 11',
    country: 'South Africa',
    city: 'Cape Town',
    region: 'Southern Africa',
    lat: -33.9249,
    lng: 18.4241,
    category: 'Music & Carols',
    traditionTitle: 'Kirstenbosch Candlelight Carols',
    greetingPhrase: 'Geseënde Kersfees!',
    summary:
      'On warm December evenings below Table Mountain, families spread picnic blankets across botanical lawns for open-air Carols by Candlelight beneath the southern stars.',
    funFact:
      'Instead of snowy firs, South African holiday desserts often feature malva pudding and fresh summer berries.',
  },
  {
    day: 12,
    dateLabel: 'December 12',
    country: 'Mexico',
    city: 'Oaxaca',
    region: 'North America',
    lat: 17.0732,
    lng: -96.7266,
    category: 'Feast',
    traditionTitle: 'Ponche Navideño & Buñuelos',
    greetingPhrase: '¡Felices Posadas!',
    summary:
      'Markets fill with tejocotes, hibiscus flowers, cinnamon sticks, and sugar cane to brew steaming mugs of ponche navideño alongside crispy cinnamon-dusted buñuelos.',
    funFact:
      'On December 23 in Oaxaca, artisans carve elaborate figurines entirely out of giant radishes for La Noche de Rábanos.',
  },
  {
    day: 13,
    dateLabel: 'December 13',
    country: 'Sweden',
    city: 'Stockholm',
    region: 'Scandinavia',
    lat: 59.3293,
    lng: 18.0686,
    category: 'Music & Carols',
    traditionTitle: 'St. Lucia’s Day Procession',
    greetingPhrase: 'God Jul!',
    summary:
      'During the darkest week of the Nordic winter, choirs dressed in white robes and glowing candle crowns lead dawn processions singing "Sankta Lucia," serving warm saffron lussekatter buns.',
    funFact:
      'Sweden’s famous Gävle Goat—a giant straw Yule goat—has been erected each Advent since 1966.',
  },
  {
    day: 14,
    dateLabel: 'December 14',
    country: 'Italy',
    city: 'Naples',
    region: 'Mediterranean',
    lat: 40.8518,
    lng: 14.2681,
    category: 'Folklore',
    traditionTitle: 'Via San Gregorio Armeno Presepi',
    greetingPhrase: 'Buon Natale!',
    summary:
      'Naples’ historic artisan street overflows with intricate miniature nativity villages—presepi—complete with tiny bakeries, glowing lanterns, waterfalls, and hand-painted terracotta figures.',
    funFact:
      'Many Neapolitan presepi workshops stay open 365 days a year, crafting new miniature figures each season.',
  },
  {
    day: 15,
    dateLabel: 'December 15',
    country: 'Australia',
    city: 'Melbourne',
    region: 'Oceania',
    lat: -37.8136,
    lng: 144.9631,
    category: 'Music & Carols',
    traditionTitle: 'Carols by Candlelight at Sidney Myer',
    greetingPhrase: 'Merry Christmas!',
    summary:
      'Since 1938, Melbourne residents have gathered under twilight skies holding thousands of glowing candles to sing classic carols together on warm December nights.',
    funFact:
      'Australian kids often leave out cold milk and cookies—or even an ice-cold drink—for Santa in the December heat.',
  },
  {
    day: 16,
    dateLabel: 'December 16',
    country: 'Mexico',
    city: 'Mexico City',
    region: 'North America',
    lat: 19.4326,
    lng: -99.1332,
    category: 'Folklore',
    traditionTitle: 'Las Posadas & Seven-Pointed Piñatas',
    greetingPhrase: '¡Feliz Navidad!',
    summary:
      'Beginning December 16, nine nights of candlelit Posadas re-enact Mary and Joseph’s search for shelter, culminating in songs, neighborhood hospitality, and breaking traditional star piñatas.',
    funFact:
      'Traditional Mexican Christmas piñatas are crafted with seven bright points symbolizing positive virtues overcoming temptation.',
  },
  {
    day: 17,
    dateLabel: 'December 17',
    country: 'United Kingdom',
    city: 'London',
    region: 'Western Europe',
    lat: 51.5074,
    lng: -0.1278,
    category: 'Feast',
    traditionTitle: 'Stir-Up Sunday & Christmas Crackers',
    greetingPhrase: 'Happy Christmas!',
    summary:
      'British families prepare rich Christmas puddings weeks in advance—each member stirring the bowl from east to west while making a wish—and set colorful paper crackers at every holiday place setting.',
    funFact:
      'London confectioner Tom Smith invented the snapping Christmas cracker in 1847 after being inspired by a crackling fireplace log.',
  },
  {
    day: 18,
    dateLabel: 'December 18',
    country: 'Japan',
    city: 'Tokyo',
    region: 'East Asia',
    lat: 35.6762,
    lng: 139.6503,
    category: 'Feast',
    traditionTitle: 'Kurisumasu Kēki & Winter Illuminations',
    greetingPhrase: 'Merī Kurisumasu!',
    summary:
      'Tokyo boulevards like Marunouchi and Roppongi transform into tunnels of champagne-gold LEDs, while bakeries craft delicate sponge cakes topped with whipped cream and fresh red strawberries.',
    funFact:
      'In Japan, Christmas Eve is celebrated much like a romantic twilight festival alongside sparkling winter light parks.',
  },
  {
    day: 19,
    dateLabel: 'December 19',
    country: 'Canada',
    city: 'Quebec City',
    region: 'North America',
    lat: 46.8139,
    lng: -71.208,
    category: 'Winter Lights',
    traditionTitle: 'Snow-Capped Old Quebec',
    greetingPhrase: 'Joyeux Noël!',
    summary:
      'Snow blankets Petit-Champlain’s 17th-century stone lanes while maple taffy is poured onto fresh snow and golden wreaths frame every dormer window.',
    funFact:
      'Canada Post volunteers answer over a million letters addressed to Santa Claus at postal code H0H 0H0 each year.',
  },
  {
    day: 20,
    dateLabel: 'December 20',
    country: 'Ethiopia',
    city: 'Addis Ababa',
    region: 'East Africa',
    lat: 9.032,
    lng: 38.7469,
    category: 'Music & Carols',
    traditionTitle: 'Ganna White Robes & Processions',
    greetingPhrase: 'Melkam Ganna!',
    summary:
      'Ethiopian Orthodox traditions prepare for Ganna with dawn candlelit processions where worshippers wear white cotton shamma shawls woven with vibrant striped borders.',
    funFact:
      'Following the ancient Ethiopian calendar, Ganna is celebrated on January 7 with communal feasts of doro wat and injera.',
  },
  {
    day: 21,
    dateLabel: 'December 21',
    country: 'Norway',
    city: 'Tromsø',
    region: 'Arctic Circle',
    lat: 69.6492,
    lng: 18.9553,
    category: 'Folklore',
    traditionTitle: 'Solstice Stars & Julebord',
    greetingPhrase: 'God Jul!',
    summary:
      'At the winter solstice above the Arctic Circle, families light hearth candles, bake seven varieties of crisp holiday cookies ("sju slag"), and leave a bowl of warm rice porridge for the barn nisse.',
    funFact:
      'Norway gifts Trafalgar Square in London a towering spruce tree every December as a symbol of friendship since 1947.',
  },
  {
    day: 22,
    dateLabel: 'December 22',
    country: 'Spain',
    city: 'Madrid',
    region: 'Western Europe',
    lat: 40.4168,
    lng: -3.7038,
    category: 'Feast',
    traditionTitle: 'El Gordo & Almond Turrón',
    greetingPhrase: '¡Feliz Navidad!',
    summary:
      'On December 22, school choirs sing out winning numbers for Spain’s centuries-old Christmas lottery while families stock up on honeyed almond turrón and marzipan figurines.',
    funFact:
      'Spain’s festive season stretches all the way to January 6 for Día de los Reyes Magos parades.',
  },
  {
    day: 23,
    dateLabel: 'December 23',
    country: 'Brazil',
    city: 'Gramado',
    region: 'South America',
    lat: -29.3746,
    lng: -50.8764,
    category: 'Music & Carols',
    traditionTitle: 'Natal Luz Highland Pageant',
    greetingPhrase: 'Feliz Natal!',
    summary:
      'In Brazil’s southern highlands, Gramado hosts Natal Luz—weeks of lakeside symphonies, choirs, and tree-lighting parades before families gather for late-night Ceia de Natal feasts.',
    funFact:
      'Brazilian holiday tables often pair savory dishes with sweet rabanada (cinnamon French toast) and tropical fruits.',
  },
  {
    day: 24,
    dateLabel: 'December 24',
    country: 'Poland',
    city: 'Kraków',
    region: 'Central Europe',
    lat: 50.0647,
    lng: 19.945,
    category: 'Feast',
    traditionTitle: 'Wigilia & the First Evening Star',
    greetingPhrase: 'Wesołych Świąt!',
    summary:
      'On Christmas Eve, families watch the twilight sky for the very first star—Gwiazdka—before sharing unleavened opłatek wafers, twelve traditional dishes, and setting one extra plate for an unexpected guest.',
    funFact:
      'An empty seat at the Wigilia table is a centuries-old Polish symbol of hospitality and remembrance.',
  },
];
