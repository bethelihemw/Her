// DEMO ONLY: fake professionals, already "registered".
// Real sign-up, login and verification will replace this list later.
// Languages: am = Amharic, om = Afaan Oromoo, ti = Tigrinya, en = English

export const PROFESSIONALS = [
  {
    id: 'p1',
    name: 'Dr. Selamawit Bekele',
    type: 'psychologist',
    organization: 'Addis Wellbeing Clinic (demo)',
    region: 'Addis Ababa',
    languages: ['am', 'en'],
    hours: 'Mon–Fri 08:30–17:30',
    bio: 'Clinical psychologist working with survivors of online harassment and sextortion. Calm, confidential, judgement-free.',
  },
  {
    id: 'p2',
    name: 'Lensa Gudeta',
    type: 'psychologist',
    organization: 'Oromia Counselling Centre (demo)',
    region: 'Adama',
    languages: ['om', 'am'],
    hours: 'Mon–Sat 09:00–18:00',
    bio: 'Counsellor focused on trauma, anxiety and rebuilding confidence after abuse.',
  },
  {
    id: 'p3',
    name: 'Att. Hiwot Tesfaye',
    type: 'lawyer',
    organization: 'Women’s Legal Aid Desk (demo)',
    region: 'Addis Ababa',
    languages: ['am', 'en'],
    hours: 'Mon–Fri 09:00–17:00',
    bio: 'Lawyer handling cyber harassment, threats and image-based abuse. Explains your legal options and prepares cases.',
  },
  {
    id: 'p4',
    name: 'Att. Ruta Gebremedhin',
    type: 'lawyer',
    organization: 'Tigray Legal Support (demo)',
    region: 'Mekelle',
    languages: ['ti', 'am', 'en'],
    hours: 'Mon–Fri 08:00–16:00',
    bio: 'Free legal advice for women facing online abuse, defamation and blackmail.',
  },
  {
    id: 'p5',
    name: 'Insp. Meseret Alemu',
    type: 'police',
    organization: 'Women & Children Protection Desk (demo)',
    region: 'Addis Ababa',
    languages: ['am'],
    hours: 'Every day 08:00–20:00',
    bio: 'Police officer at a women and children protection desk. Helps you file a report and explains what happens next.',
  },
  {
    id: 'p6',
    name: 'Sgt. Chaltu Abdisa',
    type: 'police',
    organization: 'Cyber Crime Unit (demo)',
    region: 'Adama',
    languages: ['om', 'am'],
    hours: 'Mon–Sat 08:00–18:00',
    bio: 'Investigates online threats, fake accounts and sextortion. Can guide you on the evidence police need.',
  },
  {
    id: 'p7',
    name: 'Mahlet Girma',
    type: 'ngo',
    organization: 'Safe Haven Women’s Network (demo)',
    region: 'Bahir Dar',
    languages: ['am', 'en'],
    hours: 'Every day 07:00–22:00',
    bio: 'Case worker who connects survivors to shelters, medical help and community support.',
  },
  {
    id: 'p8',
    name: 'Feven Haile',
    type: 'ngo',
    organization: 'Hawassa Women’s Support Group (demo)',
    region: 'Hawassa',
    languages: ['am', 'ti', 'en'],
    hours: 'Mon–Fri 08:00–18:00',
    bio: 'Peer supporter. Listens, helps you plan your next steps and can go with you to the police or a lawyer.',
  },
]

// Who is "online" when the server starts for the first time
export const ONLINE_AT_START = ['p1', 'p3', 'p5', 'p7']

export const findPro = (id) => PROFESSIONALS.find((p) => p.id === id)
