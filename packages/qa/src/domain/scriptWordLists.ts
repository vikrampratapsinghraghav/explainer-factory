// Word lists for `qa script` (English scripts). Rules come from docs/ideas/script-formula.md.
// AI_TELLS and WEAK_OPENERS are adapted from vargHQ/skills video-script/scripts/check_script.py
// (MIT, Copyright 2026 vargai Inc., commit edc1d4fbe91cf0f114f8666391c0ce375cbbda67).

/** Never in a script: greetings and channel filler (formula §7: no "follow for more"). */
export const BANNED_PHRASES = [
  'follow for more',
  'in this video',
  'like and subscribe',
  "don't forget to subscribe",
  'smash that like',
  'link in bio',
  'hey guys',
  'hi guys',
  'hello everyone',
  'hi everyone',
  'hey everyone',
  'welcome back',
  "what's up",
];

/** Openers everybody uses; the hook should start on the subject instead. */
export const WEAK_OPENERS = [
  'have you ever wondered',
  'did you know',
  "today we're going to",
  "today i'm going to",
  "let's talk about",
  'so, ',
];

/** Phrases that mark machine-written copy: each one is a reason to say the concrete thing instead. */
export const AI_TELLS = [
  'delve',
  'tapestry',
  'testament to',
  "in today's fast-paced",
  "in today's world",
  'ever-evolving',
  'game-changer',
  'game changer',
  'revolutionize',
  'unlock the power',
  'unleash',
  'seamless',
  'seamlessly',
  'cutting-edge',
  'next level',
  'look no further',
  "whether you're",
  'imagine a world',
  'buckle up',
  "let's dive in",
  'dive into',
  'without further ado',
  "it's not just",
  "isn't just",
  'more than just',
  "here's the thing",
  'picture this',
  'say goodbye to',
  'transform the way',
  'embark',
  'journey',
  'realm',
  'landscape',
];

/** Phrases that say the wrong guess out loud (formula §8 B2: "Most people think…"). */
export const MYTH_MARKERS = [
  'most people think',
  'most people believe',
  'people think',
  'you think',
  'you probably think',
  "you'd think",
  'everyone thinks',
  'we all think',
  'you might think',
];

/**
 * Tech words a non-technical viewer may not know, each with the everyday pictures that explain it.
 * The phrase where a word first appears must also contain one of its pictures (formula §10).
 */
export const JARGON: Record<string, string[]> = {
  server: ['computer'],
  encryption: ['lock', 'key'],
  encrypted: ['lock', 'key'],
  'end-to-end': ['lock', 'key'],
  algorithm: ['recipe', 'rule', 'step'],
  protocol: ['rule', 'language'],
  bandwidth: ['pipe', 'lane', 'road'],
  latency: ['delay', 'wait'],
  packet: ['envelope', 'parcel', 'piece'],
  api: ['menu', 'waiter', 'door'],
  database: ['list', 'book', 'cabinet'],
  cache: ['copy', 'shelf', 'nearby'],
  router: ['box', 'traffic'],
  'ip address': ['home address', 'street'],
  metadata: ['envelope', 'label'],
  dns: ['phone book', 'contacts'],
  firewall: ['guard', 'gate'],
  'load balancer': ['traffic', 'queue'],
};
