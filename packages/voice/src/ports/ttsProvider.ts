export interface TtsRequest {
  /** File name stem: the provider writes `<outDir>/<key>.wav`. Hex only. */
  key: string;
  text: string;
}

/** A text-to-speech engine. Each request is one phrase, synthesized on its own. */
export interface TtsProvider {
  readonly id: string;
  readonly voiceId: string;
  /** Writes one mono 16-bit WAV per request into `outDir`. Rejects if any phrase fails. */
  synthesize(requests: TtsRequest[], outDir: string): Promise<void>;
}
