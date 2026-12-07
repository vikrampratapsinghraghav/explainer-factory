// Sample episode for previewing in Remotion Studio (no audio). Real episodes come in as input props.
// Data copied from the original theme sample (docs/reference/theme-sample.mp4).
import { ScriptSchema, StoryboardSchema, TimingSchema } from '@ef/core';
import type { EpisodeProps } from '../Episode';

export const sampleEpisode: EpisodeProps = {
  script: ScriptSchema.parse({
    episodeId: '2026-12-07-sample-whatsapp',
    title: 'What happens when you hit Send?',
    language: 'en',
    sections: [
      {
        kind: 'hook',
        phrases: [
          {
            id: 'p1',
            caption: 'What really happens when you hit Send on WhatsApp?',
            tts: 'What really happens when you hit send on WhatsApp?',
            highlight: 'hit Send',
          },
        ],
      },
      {
        kind: 'rule',
        phrases: [
          {
            id: 'p2',
            caption: "Your phone keeps a live connection open to WhatsApp's servers.",
            tts: "Your phone keeps a live connection open to WhatsApp's servers.",
            highlight: 'live connection',
          },
          {
            id: 'p3',
            caption: 'Your message reaches the server first. One grey tick.',
            tts: 'Your message reaches the server first. One grey tick.',
            highlight: 'One grey tick.',
          },
          {
            id: 'p4',
            caption: "The server pushes it to your friend's phone. Two ticks.",
            tts: "The server pushes it to your friend's phone. Two ticks.",
            highlight: 'Two ticks.',
          },
          {
            id: 'p5',
            caption: 'When they open the chat, the ticks turn blue.',
            tts: 'When they open the chat, the ticks turn blue.',
            highlight: 'turn blue.',
          },
        ],
      },
    ],
    sources: [
      {
        claim: 'Tick meanings: one = sent, two = delivered, blue = read',
        url: 'https://faq.whatsapp.com/665923838265756',
      },
    ],
  }),
  timing: TimingSchema.parse({
    sampleRate: 22050,
    durationMs: 15292,
    phrases: [
      {
        id: 'p1',
        caption: 'What really happens when you hit Send on WhatsApp?',
        startMs: 150,
        endMs: 2304.9,
      },
      {
        id: 'p2',
        caption: "Your phone keeps a live connection open to WhatsApp's servers.",
        startMs: 2704.9,
        endMs: 6048.6,
      },
      {
        id: 'p3',
        caption: 'Your message reaches the server first. One grey tick.',
        startMs: 6448.6,
        endMs: 9335.1,
      },
      {
        id: 'p4',
        caption: "The server pushes it to your friend's phone. Two ticks.",
        startMs: 9735.1,
        endMs: 12321,
      },
      {
        id: 'p5',
        caption: 'When they open the chat, the ticks turn blue.',
        startMs: 12721,
        endMs: 14892,
      },
    ],
  }),
  storyboard: StoryboardSchema.parse({
    episodeId: '2026-12-07-sample-whatsapp',
    tag: 'HOW WHATSAPP WORKS',
    scenes: [
      {
        id: 's1',
        type: 'hook',
        phraseIds: ['p1'],
        title: { text: 'What happens when you hit Send?', highlight: 'Send' },
        props: {
          visual: 'chat-send',
          messages: [
            { from: 'them', text: 'dinner at 8?' },
            { from: 'me', text: 'on my way 👋' },
          ],
        },
      },
      {
        id: 's2',
        type: 'diagram',
        phraseIds: ['p2', 'p3', 'p4'],
        title: { text: 'From your phone to theirs', highlight: 'theirs' },
        props: {
          nodes: [
            { id: 'you', kind: 'phone', label: 'You', at: 'bottom-left' },
            { id: 'srv', kind: 'server', label: 'WhatsApp server', at: 'top' },
            { id: 'friend', kind: 'phone', label: 'Friend', at: 'bottom-right' },
          ],
          links: [
            { id: 'l1', from: 'you', to: 'srv', style: 'live' },
            { id: 'l2', from: 'srv', to: 'friend', style: 'live' },
          ],
          beats: [
            { phrase: 'p2', at: 0, do: 'bubble', node: 'you', text: 'on my way' },
            { phrase: 'p3', at: 0.05, do: 'send', link: 'l1', packet: 'message' },
            { phrase: 'p3', at: 0.05, do: 'highlight', node: 'srv' },
            { phrase: 'p3', at: 0.6, do: 'ticks', node: 'you', count: 1 },
            { phrase: 'p4', at: 0.05, do: 'send', link: 'l2', packet: 'message' },
            { phrase: 'p4', at: 0.05, do: 'state', node: 'srv', state: 'normal' },
            { phrase: 'p4', at: 0.6, do: 'bubble', node: 'friend', text: 'on my way', mine: false },
            { phrase: 'p4', at: 0.6, do: 'ticks', node: 'you', count: 2 },
          ],
        },
      },
      {
        id: 's3',
        type: 'recap',
        phraseIds: ['p5'],
        title: { text: 'Read!', highlight: 'Read' },
        props: {
          items: [
            { text: 'Live connection', kind: 'phone' },
            { text: 'Server first: ✓', kind: 'server' },
            { text: 'Friend gets it: ✓✓' },
          ],
          next: 'Blue ticks explained',
        },
      },
    ],
  }),
  audio: null,
};
