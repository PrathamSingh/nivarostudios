/**
 * Content for the generated app pages.
 *
 * Every number and claim here was read out of that app's own
 * `~/AndroidApps/store-listings/<slug>/listing.md`, which in turn says where
 * it came from. Nothing in this file is estimated. If a listing changes, this
 * changes with it — not the other way round.
 *
 * None of these apps is published yet, so none of them has an install link,
 * a rating, a download size or a price. Pages say "not out yet" and stop
 * there, because a Play button that 404s is worse than no button.
 */

export const ICONS = {
  phone: '<rect x="5" y="2" width="14" height="20" rx="2"/><path d="M12 18h.01"/>',
  check: '<path d="M20 6 9 17l-5-5"/>',
  wifiOff: '<path d="m3 3 18 18"/><path d="M5 12.5a10 10 0 0 1 4-2.4M2 8.8a15 15 0 0 1 5-3M9.5 16.5a5 5 0 0 1 5.3-.8"/><path d="M12 20h.01"/>',
  globe: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3a15 15 0 0 1 0 18 15 15 0 0 1 0-18Z"/>',
  map: '<path d="m9 4-6 2.5v13L9 17l6 3 6-2.5v-13L15 7Z"/><path d="M9 4v13M15 7v13"/>',
  clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  coins: '<circle cx="12" cy="12" r="9"/><path d="M15 9.5a3 3 0 0 0-3-1.5c-1.7 0-3 .9-3 2s1.3 2 3 2 3 .9 3 2-1.3 2-3 2a3 3 0 0 1-3-1.5M12 6.5v11"/>',
  search: '<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/>',
  route: '<circle cx="6" cy="6" r="2.5"/><circle cx="18" cy="18" r="2.5"/><path d="M8.5 6H14a4 4 0 0 1 0 8H10a4 4 0 0 0 0 8h.5"/>',
  exit: '<path d="M10 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5"/><path d="m15 16 5-4-5-4M20 12H9"/>',
  bell: '<path d="M18 9a6 6 0 0 0-12 0c0 6-2 7-2 7h16s-2-1-2-7"/><path d="M13.7 20a2 2 0 0 1-3.4 0"/>',
  mic: '<rect x="9" y="2" width="6" height="12" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v4"/>',
  type: '<path d="M4 6V4h16v2M12 4v16M9 20h6"/>',
  layers: '<path d="m12 2 9 5-9 5-9-5 9-5Z"/><path d="m3 12 9 5 9-5M3 17l9 5 9-5"/>',
  shield: '<path d="M12 2.5 4 6v6c0 5 3.4 8.3 8 9.5 4.6-1.2 8-4.5 8-9.5V6l-8-3.5Z"/>',
  cloudOff: '<path d="M18 10h1a4 4 0 0 1 0 8H6a4 4 0 0 1-.9-7.9A6 6 0 0 1 17 8"/><path d="m3 3 18 18"/>',
  battery: '<rect x="2" y="7" width="16" height="10" rx="2"/><path d="M22 11v2"/><path d="M5 11v2"/>',
  key: '<circle cx="8" cy="15" r="4"/><path d="m11 12 8-8 3 3-2 2-2-2-2 2-2-2"/>',
  languages: '<path d="M3 5h10M8 3v2c0 4-2 7-5 8M5 10c0 3 3 5 7 5"/><path d="m14 21 4-10 4 10M15.5 17.5h5"/>',
  alert: '<path d="M12 3 2 20h20L12 3Z"/><path d="M12 10v4M12 17h.01"/>',
};

const S = (key) =>
  `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" ` +
  `stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICONS[key]}</svg>`;

export const icon = S;

export const APPS = [
  /* ------------------------------------------------------------------ */
  {
    slug: 'sg-metro',
    hero: 'home',
    heroAlt:
      'The Singapore MRT home screen, with the journey search and the network below it.',
    name: 'Singapore MRT Map & Routes',
    short: 'Singapore MRT',
    tint: 'tint-singapore',
    title: 'Singapore MRT map, routes and station exits, offline',
    description:
      'An offline map of all 184 MRT and LRT stations with journey planning, ' +
      'distance fares and 179 station exits. No account, no signal needed.',
    h1: [['184', 'stations.'], ['No', 'signal', 'needed.']],
    lede:
      'The entire rail network is built into the app. Routes, fares and station exits ' +
      'work in flight mode, underground, and on a foreign SIM with no data — because ' +
      'the one place you need a metro map is the one place with no reception.',
    spec: [
      ['wifiOff', 'Works with the radio off'],
      ['languages', 'English and 中文'],
      ['shield', 'No account, no sign-up'],
    ],
    stats: [
      { to: '184', label: 'stations across MRT and LRT' },
      { to: '13', label: 'lines, both LRT loops included' },
      { to: '30', label: 'interchanges, each one named' },
      { to: '179', label: 'station exits, so you leave by the right one' },
    ],
    features: [
      {
        shot: 'journey', kicker: 'Planning',
        h2: 'It names the terminus, not "towards your stop"',
        body: [
          'Every route gives the fastest path between any two of 184 stations, every ' +
          'interchange named, and the walking time between platforms.',
          'Direction is given as the terminus written on the platform sign, because that ' +
          'is what you actually read when you are standing under it.',
        ],
        pills: ['Fastest route', 'Walking times', 'Platform directions'],
      },
      {
        shot: 'fares', kicker: 'Fares',
        h2: 'What it costs, before you tap in',
        body: [
          'Singapore prices by distance travelled, and the app estimates in SGD from the ' +
          'published fare table rather than guessing from the number of stops.',
        ],
        pills: ['SGD estimates', 'Distance-based', 'From the fare table'],
      },
      {
        shot: 'stations', kicker: 'Arriving',
        h2: '179 exits, because the wrong one costs you ten minutes',
        body: [
          'In Singapore the exit you pick is the difference between arriving at the mall ' +
          'and arriving across a six-lane road. Every station lists its exits alongside the ' +
          'lines it serves and its station code.',
          'Search reads names, codes and Chinese names, so NS1, Jurong East and 裕廊东 all ' +
          'reach the same station. This is the one thing the sibling apps cannot say.',
        ],
        pills: ['Every exit listed', 'Search by code', 'Chinese names']
      },
      {
        shot: 'interchanges', kicker: 'Interchanges',
        h2: 'Thirty interchanges, each one named',
        body: [
          'Which lines meet where, and the walking time between the platforms — so a change ' +
          'is a decision you make before you are standing in the corridor.',
        ],
        pills: ['All 30 named', 'Walking times'],
      },
      {
        shot: 'map', kicker: 'The map',
        h2: 'A network diagram you can actually read',
        body: [
          'Pinch, pan and trace a single line. Station names appear as you zoom — termini ' +
          'first, then interchanges, then everything, which is the order you ask for them in.',
        ],
        pills: ['Pinch and pan', 'Progressive labels'],
      },
    ],
    limits: {
      kicker: 'Before it ships',
      h2: 'What it does not do',
      intro:
        'Three of these are deliberate, and the fourth is simply not possible with the ' +
        'data Singapore publishes.',
      panels: [
        {
          wide: true, icon: 'clock',
          h3: 'It will not tell you when the next train comes',
          p: 'LTA publishes no timetable to answer that from, so the app refuses the ' +
             'question rather than inventing a number. The Dubai app does answer it, ' +
             'because RTA publishes a real timetable — the difference is the data, not ' +
             'the effort.',
        },
        {
          icon: 'coins', h3: 'Fares are estimates, not receipts',
          p: 'They come from the published fare table and are accurate to it, but card ' +
             'type, concessions and through-fares can change what you are actually charged.',
        },
        {
          icon: 'cloudOff', h3: 'There is no live service status',
          p: 'The app holds the network, not the day. Disruptions are not in it, and it ' +
             'does not pretend to know about them.',
        },
        {
          wide: true, icon: 'shield',
          h3: 'It does not know who you are',
          p: 'No account, no sign-up, nothing to create. Location is optional and only ' +
             'used to find stations near you, on the phone, when you turn it on.',
        },
      ],
    },
    close: {
      h2: 'Singapore MRT is not out yet',
      p: 'It is built and being prepared for Google Play. There is no download link ' +
         'here until there is a real one to give you.',
    },
    siblings: ['nyc-subway', 'dubai-metro', 'metro-maps'],
    dataNote: 'Station names, codes and exits come from LTA via data.gov.sg.',
  },

  /* ------------------------------------------------------------------ */
  {
    slug: 'nyc-subway',
    hero: 'home',
    heroAlt:
      'The NYC Subway home screen, with the trip search above the service list.',
    name: 'New York Subway Map & Routes',
    short: 'NYC Subway',
    tint: 'tint-nyc',
    title: 'New York subway map, routes and live service status',
    description:
      'All 496 subway stations and 29 services offline, with MTA live service status ' +
      'when you have signal. No account, no sign-up.',
    h1: [['Current', 'when', 'you', 'have', 'signal.'], ['Complete', 'when', 'you', 'do', 'not.']],
    lede:
      'The whole system is built into the app, so routes, transfers and fares work in ' +
      'the tunnels and on a foreign SIM. Live delays come from the MTA when there is a ' +
      'connection — and that is the only screen that needs one.',
    spec: [
      ['wifiOff', 'Offline except live status'],
      ['route', '150 named transfers'],
      ['shield', 'No account, no sign-up'],
    ],
    stats: [
      { to: '496', label: 'stations, shuttles included' },
      { to: '29', label: 'services across the system' },
      { to: '150', label: 'transfers between stations' },
      { to: '1555', label: 'connections in the network graph' },
    ],
    features: [
      {
        shot: 'service', kicker: 'Live status',
        h2: 'Delays and planned work, straight from the MTA',
        body: [
          'Delays, planned work and suspensions come from the MTA\'s own public feed. ' +
          'Pin the lines you ride and they come first.',
          'This one screen needs a connection. Everything else in the app does not, and ' +
          'the app says which is which rather than failing quietly underground.',
        ],
        pills: ['MTA public feed', 'Pin your lines', 'The only online screen'],
      },
      {
        shot: 'journey', kicker: 'Planning',
        h2: 'Which way to ride, in the words on the sign',
        body: [
          'The fastest route between any two of 496 stations, every transfer named with ' +
          'the walking time between platforms.',
          'Direction is given as the terminal written on the platform sign — that is what ' +
          'you read when a train pulls in, not "northbound".',
        ],
        pills: ['Fastest route', 'Named transfers', 'Terminal names'],
      },
      {
        shot: 'map', kicker: 'The map',
        h2: 'Trace one service through the whole system',
        body: [
          'Pinch, pan, and follow a single service without losing it in the tangle. All ' +
          '29 services including the shuttles.',
        ],
        pills: ['All 29 services', 'Single-line tracing'],
      },
      {
        shot: 'stations', kicker: 'Stations',
        h2: 'Every station, and what actually stops there',
        body: [
          'Which services call, which transfers exist, and what it costs — the flat fare ' +
          'takes you anywhere, with free transfers between subway lines.',
          'OMNY capping is explained plainly: after 12 paid rides Monday to Sunday, the ' +
          'rest of the week is free.',
        ],
        pills: ['Flat fare', 'OMNY capping', 'Reduced fare 65+'],
      },
    ],
    limits: {
      kicker: 'Before it ships',
      h2: 'What it does not do',
      intro: 'The honest list, written before launch rather than after the first review.',
      panels: [
        {
          wide: true, icon: 'cloudOff',
          h3: 'Live status is the one thing that needs a connection',
          p: 'Everything else — routes, transfers, the map, fares — is built in and works ' +
             'with the radio off. The app tells you which screen is which rather than ' +
             'spinning forever in a tunnel.',
        },
        {
          icon: 'clock', h3: 'It does not give countdown times',
          p: 'No "next train in 4 minutes". The app plans the trip; the countdown clock on ' +
             'the platform is better at being a countdown clock.',
        },
        {
          icon: 'map', h3: 'Subway only — no buses',
          p: 'Buses are a different network with different data, and bolting them on badly ' +
             'would make both worse.',
        },
        {
          wide: true, icon: 'shield',
          h3: 'It does not know who you are',
          p: 'No account, no sign-up, nothing to create. The pinned lines are stored on ' +
             'the phone, and there is no server holding anything about your trips.',
        },
      ],
    },
    close: {
      h2: 'NYC Subway is not out yet',
      p: 'It is built and being prepared for Google Play. There is no download link ' +
         'here until there is a real one to give you.',
    },
    siblings: ['sg-metro', 'dubai-metro', 'metro-maps'],
    dataNote: 'Service status comes from the MTA\'s public feed.',
  },

  /* ------------------------------------------------------------------ */
  {
    slug: 'dubai-metro',
    hero: 'home',
    heroAlt:
      'The Dubai Metro home screen, showing the network and the journey search.',
    name: 'Dubai Metro Map & Routes',
    short: 'Dubai Metro',
    tint: 'tint-dubai',
    title: 'Dubai Metro times, zone fares and offline map',
    description:
      'First and last train times from RTA, zone fares in AED and an offline map of ' +
      'all 64 Dubai Metro stations. Arabic and English.',
    h1: [['Have', 'I', 'missed', 'it?'], ['This', 'one', 'can', 'answer.']],
    lede:
      'RTA publishes a real timetable, so this app can tell you whether trains are still ' +
      'running — a question the Singapore app deliberately refuses, because LTA publishes ' +
      'nothing to answer it from. Everything else works with the radio off.',
    spec: [
      ['clock', 'First and last train times'],
      ['languages', 'Arabic and English throughout'],
      ['wifiOff', 'Works on a visitor SIM with no data'],
    ],
    stats: [
      { to: '64', label: 'stations across the network' },
      { to: '4', label: 'lines, end to end' },
      { to: '2', label: 'interchanges, with walking times' },
      { to: '2', label: 'languages, interface and station names' },
    ],
    features: [
      {
        shot: 'times', kicker: 'The differentiator',
        h2: 'First and last train, by the actual day of the week',
        body: [
          'Separate times for Monday–Thursday, Friday, Saturday and Sunday, taken from ' +
          'RTA\'s published timetable rather than averaged into one number.',
          'The app also just tells you whether trains are running right now, which is the ' +
          'form the question is usually asked in.',
        ],
        pills: ['RTA timetable', 'Per-day times', 'Running right now'],
      },
      {
        shot: 'journey', kicker: 'Planning',
        h2: 'Both interchanges named, with the walk between them',
        body: [
          'The fastest route between any two of 64 stations, which direction to travel, ' +
          'and what the trip costs in AED before you set off.',
          'Direction is the terminus on the platform sign, not a compass bearing.',
        ],
        pills: ['Fastest route', 'Walking times', 'Cost before you travel'],
      },
      {
        shot: 'arabic', kicker: 'Arabic',
        h2: 'Translated, not transliterated',
        body: [
          'The whole interface is in Arabic, not only the station names. Those names come ' +
          'from RTA\'s own Arabic, which is what the platform sign actually says.',
          'Where a station was renamed after the feed was published, the app shows the ' +
          'former name rather than pairing a current name with an out-of-date one.',
        ],
        pills: ['Full interface', 'RTA\'s own Arabic', 'Honest about renames'],
      },
      {
        shot: 'stations', kicker: 'Fares',
        h2: 'Zones crossed, not distance travelled',
        body: [
          'Dubai prices by the number of zones you cross, and the app does the same rather ' +
          'than approximating from stops.',
          'Silver, Gold and concession fares, with the number of zones shown next to the ' +
          'price so the figure can be checked against the machine.',
        ],
        pills: ['Zone-based', 'Silver and Gold', 'Zones shown with the price'],
      },
      {
        shot: 'map', kicker: 'The map',
        h2: 'The whole network, offline',
        body: [
          'Pinch, pan and trace a line. Built in, so it opens underground and on a visitor ' +
          'SIM with no data plan.',
        ],
        pills: ['Offline', 'Pinch and pan'],
      },
    ],
    limits: {
      kicker: 'Before it ships',
      h2: 'What it does not do',
      intro: 'Written before launch, because these are the things worth knowing first.',
      panels: [
        {
          wide: true, icon: 'clock',
          h3: 'Timetable times, not live departures',
          p: 'The times are RTA\'s published schedule. They are the real timetable, but ' +
             'they are not a live feed, and a delayed train will not move them. The app ' +
             'says which it is showing.',
        },
        {
          icon: 'map', h3: 'Metro only — no tram or bus',
          p: 'The Tram and the bus network are separate systems with separate data. They ' +
             'are not in here.',
        },
        {
          icon: 'coins', h3: 'Fares are the published table',
          p: 'Nol card type and concessions change what you are charged. The app shows the ' +
             'zones so the number can be checked.',
        },
        {
          wide: true, icon: 'shield',
          h3: 'It does not know who you are',
          p: 'No account, no sign-up. Nothing about your journeys leaves the phone, ' +
             'because there is no server for it to leave to.',
        },
      ],
    },
    close: {
      h2: 'Dubai Metro is not out yet',
      p: 'It is built and being prepared for Google Play. There is no download link ' +
         'here until there is a real one to give you.',
    },
    siblings: ['sg-metro', 'nyc-subway', 'metro-maps'],
    dataNote: 'Times, fares and station names come from RTA\'s published data.',
  },

  /* ------------------------------------------------------------------ */
  {
    slug: 'metro-maps',
    hero: 'home',
    heroAlt:
      'The Metro Maps home screen, showing the saved city and its network.',
    name: 'Metro Maps: Offline Subway',
    short: 'Metro Maps',
    tint: 'tint-metro',
    title: 'Four European metro networks in one offline app',
    description:
      'Vienna, Rotterdam, Prague and Amsterdam — 266 stations and 18 lines in one ' +
      'offline metro app, in eight languages.',
    h1: [['Four', 'cities.'], ['One', 'app.', 'No', 'signal.']],
    lede:
      'Vienna, Rotterdam, Prague and Amsterdam, each a self-contained pack that works ' +
      'with the radio off. Search reaches into the networks, not just the city list: ' +
      'type a station name you saw on a ticket and the app tells you which city it is in.',
    spec: [
      ['layers', 'Four self-contained city packs'],
      ['languages', 'Eight interface languages'],
      ['wifiOff', 'Works with the radio off'],
    ],
    stats: [
      { to: '4', label: 'cities, each a complete pack' },
      { to: '266', label: 'stations between them' },
      { to: '18', label: 'lines across the four networks' },
      { to: '8', label: 'languages in the interface' },
    ],
    features: [
      {
        shot: 'cities', kicker: 'Four cities',
        h2: 'Vienna 99, Rotterdam 71, Prague 57, Amsterdam 39',
        body: [
          'Each city is a self-contained pack — its own stations, lines, interchanges and ' +
          'fare rules — so switching city does not mean waiting for a download.',
        ],
        pills: ['Vienna', 'Rotterdam', 'Prague', 'Amsterdam'],
      },
      {
        shot: 'journey', kicker: 'Planning',
        h2: 'Every interchange named, every change counted',
        body: [
          'The fastest route between any two stations in a city, step by step, with every ' +
          'stop along the way rather than just the ends.',
        ],
        pills: ['Step by step', 'Changes counted', 'Every stop listed'],
      },
      {
        shot: 'map', kicker: 'The maps',
        h2: 'Names appear in the order you ask for them',
        body: [
          'Pinch, pan, double-tap to zoom, with zoom and full-screen controls. Station ' +
          'names appear as you zoom — termini first, then interchanges, then everything.',
          'Switch between the network diagram and a street map when you need to know where ' +
          'a station actually is.',
        ],
        pills: ['Diagram or street map', 'Progressive labels', 'Full screen'],
      },
      {
        shot: 'stations', kicker: 'Search',
        h2: 'Type a name off a ticket and find the city',
        body: [
          'Search reaches into the networks, not just the city list. If you have a station ' +
          'name and no idea which network it belongs to, that is the case this handles.',
        ],
        pills: ['Cross-city search', 'By station, not city'],
      },
      {
        shot: 'interchanges', kicker: 'Interchanges',
        h2: 'Where the lines actually meet',
        body: [
          'Every interchange in each network, with the lines that meet there — so a change ' +
          'is a decision you make before you are standing in the corridor.',
        ],
        pills: ['All interchanges', 'Lines that meet'],
      },
    ],
    limits: {
      kicker: 'Before it ships',
      h2: 'What it does not do',
      intro:
        'One of these is unusual enough to say twice: in two of the four cities the app ' +
        'shows no fare at all, on purpose.',
      panels: [
        {
          wide: true, icon: 'coins',
          h3: 'Amsterdam and Rotterdam show no price, and the app says why',
          p: 'Those networks price by distance and publish no table to compute it from. ' +
             'Prague shows duration-based fares from the operator\'s own table and Vienna ' +
             'shows its flat fare. A wrong fare is the one mistake a traveller discovers ' +
             'at a ticket machine, so the app would rather show nothing than a guess.',
        },
        {
          icon: 'map', h3: 'Metro and subway only',
          p: 'Trams, buses and regional rail are separate networks. Four metro networks ' +
             'done properly beats forty done approximately.',
        },
        {
          icon: 'cloudOff', h3: 'No live times or disruptions',
          p: 'The app holds the network, not the day. It does not know about today\'s ' +
             'engineering works.',
        },
        {
          wide: true, icon: 'shield',
          h3: 'It does not know who you are',
          p: 'No account, no sign-up, no server. The city you last used is remembered on ' +
             'the phone and nowhere else.',
        },
      ],
    },
    close: {
      h2: 'Metro Maps is not out yet',
      p: 'It is built and being prepared for Google Play. There is no download link ' +
         'here until there is a real one to give you.',
    },
    siblings: ['sg-metro', 'nyc-subway', 'dubai-metro'],
    dataNote: 'Each city pack is built from that operator\'s own published data.',
  },

  /* ------------------------------------------------------------------ */
  {
    slug: 'snaptext-ai',
    hero: 'extract',
    heroAlt:
      'SnapText AI extracting speech and on-screen captions from a video at once.',
    name: 'SnapText AI',
    short: 'SnapText AI',
    tint: 'tint-snaptext',
    title: 'SnapText AI — pull every word out of a video',
    description:
      'Transcribe what is said in a video and read every caption on screen, as clean ' +
      'copyable text. No account, and your history stays on your phone.',
    h1: [['Everything', 'that', 'was', 'said.'], ['Everything', 'on', 'screen.']],
    lede:
      'Pick a clip and get what was said — transcribed by Whisper — plus every caption, ' +
      'title and on-screen line, as clean text you can copy. Two different jobs, run at ' +
      'the same time, on one video.',
    spec: [
      ['mic', 'Speech in 50+ languages'],
      ['type', 'On-screen text in 10'],
      ['shield', 'No account, history stays local'],
    ],
    stats: [
      { to: '50', suffix: '+', label: 'languages transcribed from speech' },
      { to: '10', label: 'languages read off the screen' },
      { to: '0', label: 'accounts, sign-ins or passwords' },
      { to: '4', label: 'rewrite styles, with one-tap undo' },
    ],
    features: [
      {
        shot: 'detail', kicker: 'Cleaning it up',
        h2: 'Rewrite in your style, undo in one tap',
        body: [
          'Clean, Message, Email or Notes. Each is a different shape of the same text, and ' +
          'undo is one tap away because an automatic rewrite is a suggestion, not a verdict.',
          'A personal dictionary keeps names and brands spelled your way, and snippets turn ' +
          'a short phrase into the full text.',
        ],
        pills: ['Four styles', 'One-tap undo', 'Personal dictionary'],
      },
      {
        shot: 'audio', kicker: 'Audio and recording',
        h2: 'Audio files, live recording, and a polish that needs no server',
        body: [
          'Upload an audio file, or record straight into it and watch the transcript appear ' +
          'as you talk.',
          'The quick polish removes "um" and "uh" and fixes capitals and punctuation — ' +
          'entirely on the phone. With AI off, on-screen text is read on the device too.',
        ],
        pills: ['Audio files', 'Record live', 'On-device polish']
      },
      {
        shot: 'history', kicker: 'Keeping it',
        h2: 'History you can search, on the phone only',
        body: [
          'Everything you extract stays in History — searchable, with your own notes, ready ' +
          'to copy, share or save as a .txt file.',
          'It is stored on this phone and nowhere else, and Help & Support has a single ' +
          'button that deletes all of it.',
        ],
        pills: ['Searchable', 'Export .txt', 'Delete everything'],
      },
    ],
    limits: {
      kicker: 'Before it ships',
      h2: 'What it does not do',
      intro:
        'The AI is the part worth being precise about, so the first panel is the long one.',
      panels: [
        {
          wide: true, icon: 'cloudOff',
          h3: 'The AI is optional, and it asks first',
          p: 'When you turn it on, only the audio, a few still frames, or the text you ' +
             'chose is sent — never the whole video — and it is not kept afterwards. With ' +
             'AI off, on-screen text is read entirely on the device. The app asks before ' +
             'the first time rather than burying it in a policy.',
        },
        {
          icon: 'globe', h3: 'Reading the screen covers ten languages',
          p: 'English, Spanish, French, German, Portuguese, Hindi, Marathi, Chinese, ' +
             'Japanese and Korean. Speech transcription covers far more — these are ' +
             'different numbers and the app does not blur them.',
        },
        {
          icon: 'coins', h3: 'Free extractions are capped each day',
          p: 'You get a number of them daily. Need more the same day, watch a short ad and ' +
             'get more immediately. There is no subscription.',
        },
        {
          wide: true, icon: 'shield',
          h3: 'It does not have an account, so it cannot sync',
          p: 'Your history, notes, dictionary and snippets live on this phone. No sign-up ' +
             'means no second device, and that is the trade.',
        },
      ],
    },
    close: {
      h2: 'SnapText AI is not out yet',
      p: 'It is built and being prepared for Google Play. There is no download link ' +
         'here until there is a real one to give you.',
    },
    siblings: ['universe-alerts'],
    dataNote: 'Speech transcription uses Whisper. AI features are off until you turn them on.',
  },

  /* ------------------------------------------------------------------ */
  {
    slug: 'universe-alerts',
    hero: 'create',
    heroAlt:
      'Creating an alert in Universe Alerts: the four alert types, the time, the days, ' +
      'and the next three arrivals listed before it is saved.',
    name: 'Universe Alerts',
    short: 'Universe Alerts',
    tint: 'tint-universe',
    title: 'Universe Alerts — daily alerts and notification rules',
    description:
      'Daily alerts for reminders, weather, crypto and currency, plus notification rules ' +
      'that ring a real alarm for the messages that matter.',
    h1: [['Your', 'phone', 'buzzes', 'all', 'day.'], ['One', 'of', 'them', 'mattered.']],
    lede:
      'Set one alert once — your own reminder, the weather, the price of Bitcoin, a ' +
      'currency rate from the European Central Bank — and it arrives every morning, or on ' +
      'the days you pick, even with the app closed. And when the message that matters does ' +
      'arrive, a rule makes it ring like an alarm instead of looking exactly like the ' +
      'other forty.',
    spec: [
      ['bell', 'Reminders, weather, crypto, currency'],
      ['alert', 'Rules that ring a real alarm'],
      ['shield', 'No account, no server'],
    ],
    stats: [
      { to: '4', label: 'kinds of alert in one place' },
      { to: '3', label: 'next arrival times shown before you save' },
      { to: '0', label: 'accounts, sign-ins or passwords' },
      { to: '1', label: 'small banner, and no full-screen ads ever' },
    ],
    features: [
      {
        shot: 'alerts', kicker: 'First run',
        h2: 'It opens empty, and that is the whole point',
        body: [
          'No account to make, no sign-up to get through, and no sample data planted to ' +
          'make the app look busy. There is nothing here until you put something here.',
          'Everything that fires afterwards is kept in Updates, so an alert you swiped ' +
          'away at 7am is still readable at lunch — and every value carries the time it ' +
          'was taken, never a price or a temperature without one.',
        ],
        pills: ['No account', 'Nothing to delete', 'Kept in Updates'],
      },
      {
        shot: 'settings', kicker: 'Notification rules',
        h2: 'Make the one that matters sound different',
        body: [
          'Pick the apps to watch and the words to watch for — "OTP", "delivered", your ' +
          'manager\'s name. A match rings a real alarm: your sound, your volume, your ' +
          'vibration, for as long as you choose. Add words to ignore so promotions from ' +
          'the same app stay quiet.',
          'It needs Android\'s notification access, which you grant by hand. What it reads ' +
          'stays on the phone, and the counts keep only which app and when — never what a ' +
          'notification said.',
        ],
        pills: ['Watch words', 'Ignore words', 'Real alarm', 'Interruption report'],
      },
    ],
    limits: {
      kicker: 'Before it ships',
      h2: 'Honest about limits',
      intro:
        'Alerts are a category where apps routinely overpromise. These four are the ones ' +
        'that would otherwise become one-star reviews.',
      panels: [
        {
          wide: true, icon: 'battery',
          h3: 'On some phones, delivery can be a few minutes late',
          p: 'Alerts fire through Android\'s own scheduler. Phones with aggressive battery ' +
             'saving — and several popular brands are — can hold them back. The app cannot ' +
             'fix that, so it says so here rather than letting you find out.',
        },
        {
          icon: 'key', h3: 'The voice assistant needs your own key',
          p: 'Jarvis runs on a free Google Gemini key you bring. No subscription and no ' +
             'server of ours in between. On Google\'s free tier Google uses what is sent to ' +
             'improve its products, and the app says so before you start.',
        },
        {
          icon: 'coins', h3: 'Currency rates move on working days only',
          p: 'They come from the European Central Bank, which does not publish at weekends. ' +
             'A Saturday rate is Friday\'s, and it is labelled as such.',
        },
        {
          wide: true, icon: 'shield',
          h3: 'It does not know who you are',
          p: 'No account, no sign-up, no tracking of what your alerts say. Notification ' +
             'access and the microphone are both optional, off until you turn them on, and ' +
             'explained before you do. One tap in Settings deletes everything.',
        },
      ],
    },
    close: {
      h2: 'Universe Alerts is not out yet',
      p: 'It is built and being prepared for Google Play. There is no download link ' +
         'here until there is a real one to give you.',
    },
    siblings: ['snaptext-ai'],
    dataNote: 'Exchange rates come from the European Central Bank.',
  },
];
