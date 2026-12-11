# Research — Your keyboard learns without uploading your texts

Episode: `episodes/2026-12-11-keyboard-learns`. Checked 2026-12-11 (web search summaries; the publisher pages could not be opened from the writer session). Only claims with a source below go into the script.

| # | Claim used in the script | Source quote or number | Link |
| - | ------------------------ | ---------------------- | ---- |
| 1 | Raw typing data stays on the device; phones train together | Google white paper "Private Federated Learning in Gboard": federated learning "enabled mobile devices to collaboratively train models while keeping raw training data such as typing content on each user's device" | https://arxiv.org/abs/2306.14793 |
| 2 | Server averages updates; secure aggregation hides individual updates | Same paper: "The server aggregates model updates by averaging them"; SecAgg lets the server compute the mean update but not see updates of individual devices | https://arxiv.org/abs/2306.14793 |
| 3 | Differential privacy limits memorizing one person | Same paper: Gboard uses DP-FTRL "to bound how much the model parameters can memorize content unique to a particular individual" | https://arxiv.org/abs/2306.14793 |
| 4 | Setting is on by default and can be turned off | Gboard Help, "Learn how Gboard gets better": federated learning is on by default and can be turned off at any time | https://support.google.com/gboard/answer/12373137 |

## Hook

viral-hooks variants: (1) negation "Your keyboard learns from you without uploading your texts." (chosen: true, sourced); (2) contrarian "Your keyboard isn't reading your texts to learn."; (3) question "How does Gboard learn without seeing your messages?"

## Left out (not sourced well enough)

- No headline number: the sourced figures (clients per round, privacy parameters) are too technical; none claimed.
- "Designed to see only the combined result": matches the secure-aggregation wording, not "can never".
- Not claimed: that Gboard sends nothing at all. Other Gboard features (e.g. voice typing, search) are outside this script.
- Charging and Wi-Fi only condition not used: the exact support page was not confirmed.
