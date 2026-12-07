import { Config } from '@remotion/cli/config';

Config.setEntryPoint('src/index.ts');

// Optional: some sandboxed macOS shells can't run Chrome from inside ~/Documents.
const browser = process.env.REMOTION_BROWSER_EXECUTABLE;
if (browser) Config.setBrowserExecutable(browser);
