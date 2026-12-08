/** Renders one frame of a studio composition to a PNG. */
export interface StillRenderer {
  render(input: {
    compositionId: string;
    props: Record<string, unknown>;
    outFile: string;
  }): Promise<void>;
}
