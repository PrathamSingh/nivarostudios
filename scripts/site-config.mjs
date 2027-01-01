/**
 * Facts about the studio that appear on more than one page.
 *
 * After changing anything here run `npm run chrome`, which rewrites the header
 * and footer of every page, and then `npm run check`.
 */

/**
 * Social profiles. An empty `url` means the icon is not shown anywhere.
 *
 * That is deliberate: a link to a handle nobody has registered yet is an
 * invitation for somebody else to register it and inherit our visitors. Paste
 * the address in once the account exists and the icon appears on every page,
 * along with the matching `sameAs` entry search engines read.
 */
export const SOCIAL = [
  {
    name: 'X (Twitter)',
    url: '',
    icon: '<path fill="currentColor" d="M18.9 1.15h3.68l-8.04 9.19L24 22.85h-7.41l-5.8-7.59-6.64 7.59H.47l8.6-9.83L0 1.15h7.59l5.24 6.93ZM17.61 20.64h2.04L6.49 3.24H4.3Z"/>',
  },
  {
    name: 'LinkedIn',
    url: '',
    icon: '<path fill="currentColor" d="M4.98 3a2.5 2.5 0 1 1 0 5 2.5 2.5 0 0 1 0-5ZM3 9.75h4V21H3zM9.5 9.75h3.8v1.6c.55-1 1.9-1.95 3.9-1.95 4 0 4.8 2.5 4.8 5.9V21h-4v-5.1c0-1.3 0-3-1.85-3S14 14.3 14 15.8V21H9.5z"/>',
  },
  {
    name: 'Instagram',
    url: '',
    icon: '<g fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4.2"/></g><circle cx="17.2" cy="6.8" r="1.3" fill="currentColor"/>',
  },
  {
    name: 'Facebook',
    url: '',
    icon: '<path fill="currentColor" d="M13.5 21.5v-8.1h2.7l.4-3.2h-3.1V8.2c0-.9.3-1.5 1.6-1.5h1.6V3.9c-.3 0-1.3-.1-2.4-.1-2.4 0-4 1.4-4 4.1v2.3H7.6v3.2h2.7v8.1z"/>',
  },
  {
    name: 'YouTube',
    url: '',
    icon: '<path fill="currentColor" d="M23 7.5a3 3 0 0 0-2.1-2.1C19 4.9 12 4.9 12 4.9s-7 0-8.9.5A3 3 0 0 0 1 7.5 31 31 0 0 0 .5 12c0 1.5.2 3 .5 4.5a3 3 0 0 0 2.1 2.1c1.9.5 8.9.5 8.9.5s7 0 8.9-.5a3 3 0 0 0 2.1-2.1c.3-1.5.5-3 .5-4.5s-.2-3-.5-4.5ZM9.7 15.4V8.6l5.9 3.4z"/>',
  },
];

/** Every app on the home page, in the order the cards appear there. */
export const APPS = [
  ['blinksave', 'BlinkSave'],
  ['citizenready', 'CitizenReady'],
  ['dayvault', 'DayVault'],
  ['metro-maps', 'Metro Maps'],
  ['dubai-metro', 'Dubai Metro'],
  ['sg-metro', 'Singapore MRT'],
  ['nyc-subway', 'New York Subway'],
  ['snaptext-ai', 'SnapText AI'],
  ['universe-alerts', 'Universe Alerts'],
  ['utsav', 'Utsav'],
  ['artistlane', 'ArtistLane'],
  ['newspulse', 'NewsPulse'],
];
