// @ts-nocheck
export const autocryptLessons = [
  ['autocrypt-1', 'Introduction to Autocrypt 1'],
  ['autocrypt-alice-email', 'Alice shares her public key'],
  ['autocrypt-bob-reply', 'Bob shares his public key'],
  ['autocrypt-encrypted-message', 'The apps can encrypt messages']
];

export const courses = [
  {
    title: 'Introduction to Delta Chat',
    description: 'Install the app, create your first profile, and connect with a friend.',
    icon: 'delta-chat.svg',
    theme: 'intro',
    lessons: [
      ['start', 'Lets talk on DeltaChat'],
      ['what-is', 'What is Delta Chat?'],
      ['install', 'Where to download'],
      ['profile', 'Open Delta Chat from the launcher'],
      ['new-profile', 'Start a new profile'],
      ['profile-name', 'Choose your name'],
      ['profile-photo', 'Choose a profile photo'],
      ['profile-photo-gallery', 'Tap Gallery'],
      ['photo-crop', 'Crop and confirm the photo'],
      ['finish-setup', 'Finish setup'],
      ['friends', 'Talk with another person']
    ]
  },
  {
    title: 'Using a custom server',
    description: 'Create a profile on a chatmail server and try Madmail’s button, QR code, and setup link.',
    icon: 'madmail-logo.svg',
    theme: 'server',
    lessons: [
      ['server-relays', 'How Delta Chat relays work'],
      ['server', 'Start a profile on a custom server'],
      ['server-picker', 'Tap Use Other Server'],
      ['server-invitation', 'Use a specific chatmail server'],
      ['server-public', 'No invitation? Pick a public relay'],
      ['madmail', 'Three ways to join Madmail'],
      ['madmail-safe', 'Random accounts are safe'],
      ['madmail-button', 'Use the Open DeltaChat button'],
      ['madmail-check', 'Check the server'],
      ['madmail-random', 'The random name is normal'],
      ['madmail-scan', 'Scan the setup QR code'],
      ['madmail-link', 'Copy and paste the setup link'],
      ['server-complete', 'Custom server setup complete']
    ]
  },
  {
    title: 'Introduction to Autocrypt 1',
    description: 'Step through a public-key exchange and see how email clients learn to encrypt replies.',
    icon: 'koboyo-key.svg',
    theme: 'autocrypt',
    locked: true, // Shown but not openable until the content is verified
    lessons: autocryptLessons
  }
];

export const lessonIds = new Set(courses.flatMap(course => course.lessons.map(([id]) => id)));
lessonIds.add('more-lessons');
export const lessonUrl = id => '/university/' + id;
