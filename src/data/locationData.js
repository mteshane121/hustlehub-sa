// Mock Location Hierarchy (4-level)
// Province -> Municipality -> Area -> Street/Ward

const generateFallback = (municipalityName) => ({
  [`${municipalityName} Central`]: ['Main Road', 'First Avenue', 'Second Avenue'],
  'Surrounding Areas': ['General Ward', 'Extension 1']
});

export const LOCATION_HIERARCHY = {
  'KwaZulu-Natal': {
    'eThekwini Metropolitan Municipality': {
      'Durban North': ['Umhlanga Rocks Drive', 'Kensington Drive (Ward 36)', 'Broadway (Ward 36)'],
      'Umlazi': ['V Section (Ward 79)', 'W Section'],
      'Hillcrest': ['Old Main Road', 'Inanda Road (Ward 9)']
    },
    'Amajuba District Municipality': {
      'Newcastle': ['Madadeni (Ward 20)', 'Osizweni (Ward 15)', 'Allen Street']
    },
    'uMngeni-uThukela Water': {
      'Pietermaritzburg Central': ['Church Street', 'Chief Albert Luthuli Road'],
      'Hilton': ['Dennis Shepstone Drive']
    },
    'iLembe District Municipality': {
      'Ballito': ['Compensation Beach Road', 'Leonora Drive'],
      'KwaDukuza': ['King Shaka Street']
    },
    'Harry Gwala District Municipality': generateFallback('Harry Gwala'),
    'Ugu District Municipality': generateFallback('Ugu'),
    'uMgungundlovu District Municipality': generateFallback('uMgungundlovu'),
    'uMzinyathi District Municipality': generateFallback('uMzinyathi'),
    'uThukela District Municipality': generateFallback('uThukela'),
    'King Cetshwayo District Municipality': generateFallback('King Cetshwayo'),
    'Zululand District Municipality': generateFallback('Zululand'),
    'uMkhanyakude District Municipality': generateFallback('uMkhanyakude')
  },
  'Gauteng': {
    'City of Johannesburg Metropolitan Municipality': {
      'Soweto East': ['Vilakazi Street', 'Klipspruit Valley Road'],
      'Sandton': ['Rivonia Road', 'Grayston Drive']
    },
    'City of Tshwane Metropolitan Municipality': {
      'Pretoria Central': ['Paul Kruger Street', 'Church Square'],
      'Centurion': ['Lenchen Avenue South']
    },
    'City of Ekurhuleni Metropolitan Municipality': generateFallback('Ekurhuleni'),
    'Sedibeng District Municipality': generateFallback('Sedibeng'),
    'West Rand District Municipality': generateFallback('West Rand')
  },
  'Western Cape': {
    'City of Cape Town Metropolitan Municipality': {
      'Cape Town Metro': ['Long Street', 'Bree Street'],
      'Bellville': ['Voortrekker Road']
    },
    'Stellenbosch Municipality': {
      'Stellenbosch Central': ['Dorp Street', 'Bird Street']
    },
    'Cape Winelands District Municipality': generateFallback('Cape Winelands'),
    'Central Karoo District Municipality': generateFallback('Central Karoo'),
    'Garden Route District Municipality': generateFallback('Garden Route'),
    'Overberg District Municipality': generateFallback('Overberg'),
    'West Coast District Municipality': generateFallback('West Coast')
  },
  'Eastern Cape': {
    'King Sabata Dalindyebo Municipality': {
      'Mthatha Central': ['Nelson Mandela Drive', 'Sutherland Street']
    },
    'Nelson Mandela Bay Metropolitan Municipality': generateFallback('Nelson Mandela Bay'),
    'Buffalo City Metropolitan Municipality': generateFallback('Buffalo City'),
    'Alfred Nzo District Municipality': generateFallback('Alfred Nzo'),
    'Amathole District Municipality': generateFallback('Amathole'),
    'Chris Hani District Municipality': generateFallback('Chris Hani'),
    'Joe Gqabi District Municipality': generateFallback('Joe Gqabi'),
    'OR Tambo District Municipality': generateFallback('OR Tambo'),
    'Sarah Baartman District Municipality': generateFallback('Sarah Baartman')
  },
  'Free State': {
    'Mangaung Metropolitan Municipality': {
      'Bloemfontein West': ['Nelson Mandela Drive', 'Zastron Street']
    },
    'Fezile Dabi District Municipality': generateFallback('Fezile Dabi'),
    'Lejweleputswa District Municipality': generateFallback('Lejweleputswa'),
    'Thabo Mofutsanyana District Municipality': generateFallback('Thabo Mofutsanyana'),
    'Xhariep District Municipality': generateFallback('Xhariep')
  },
  'Limpopo': {
    'Polokwane Local Municipality': {
      'Polokwane CBD': ['Landdros Mare Street', 'Thabo Mbeki Street']
    },
    'Capricorn District Municipality': generateFallback('Capricorn'),
    'Mopani District Municipality': generateFallback('Mopani'),
    'Sekhukhune District Municipality': generateFallback('Sekhukhune'),
    'Vhembe District Municipality': generateFallback('Vhembe'),
    'Waterberg District Municipality': generateFallback('Waterberg')
  },
  'Mpumalanga': {
    'City of Mbombela': {
      'Mbombela CBD': ['Samora Machel Drive', 'Brown Street']
    },
    'Ehlanzeni District Municipality': generateFallback('Ehlanzeni'),
    'Gert Sibande District Municipality': generateFallback('Gert Sibande'),
    'Nkangala District Municipality': generateFallback('Nkangala')
  },
  'Northern Cape': {
    'Sol Plaatje Municipality': {
      'Kimberley North': ['Du Toitspan Road', 'Mac Dougal Street']
    },
    'Frances Baard District Municipality': generateFallback('Frances Baard'),
    'John Taolo Gaetsewe District Municipality': generateFallback('John Taolo Gaetsewe'),
    'Namakwa District Municipality': generateFallback('Namakwa'),
    'Pixley ka Seme District Municipality': generateFallback('Pixley ka Seme'),
    'ZF Mgcawu District Municipality': generateFallback('ZF Mgcawu')
  },
  'North West': {
    'Mahikeng Local Municipality': {
      'Mahikeng Central': ['Nelson Mandela Drive', 'Carrington Street']
    },
    'Bojanala Platinum District Municipality': generateFallback('Bojanala Platinum'),
    'Dr Kenneth Kaunda District Municipality': generateFallback('Dr Kenneth Kaunda'),
    'Dr Ruth Segomotsi Mompati District Municipality': generateFallback('Dr Ruth Segomotsi Mompati'),
    'Ngaka Modiri Molema District Municipality': generateFallback('Ngaka Modiri Molema')
  }
};

export const getAllProvinces = () => Object.keys(LOCATION_HIERARCHY);

export const getMunicipalities = (province) => {
  if (!province || !LOCATION_HIERARCHY[province]) return [];
  return Object.keys(LOCATION_HIERARCHY[province]);
};

export const getAreas = (province, municipality) => {
  if (!province || !municipality || !LOCATION_HIERARCHY[province]?.[municipality]) return [];
  return Object.keys(LOCATION_HIERARCHY[province][municipality]);
};

export const getStreets = (province, municipality, area) => {
  if (!province || !municipality || !area || !LOCATION_HIERARCHY[province]?.[municipality]?.[area]) return [];
  return LOCATION_HIERARCHY[province][municipality][area];
};
