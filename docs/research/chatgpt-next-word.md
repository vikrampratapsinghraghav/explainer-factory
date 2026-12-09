# Research — ChatGPT predicts words

Episode: `episodes/2026-12-09-chatgpt-next-word`. Checked 2026-12-09 (web search; pages quoted from search summaries). Only claims with a source below go into the script.

| # | Claim used in the script | Source quote or number | Link |
| - | ------------------------ | ---------------------- | ---- |
| 1 | The model predicts the next most likely word, one at a time | OpenAI: the model "uses that understanding to predict the next most likely word when generating a response, one word at a time" | https://help.openai.com/en/articles/7842364-how-chatgpt-and-our-foundation-models-are-developed |
| 2 | It keeps patterns, not copies | OpenAI: models "do not store or retain copies of the data they are trained on. Instead, the values of its parameters are adjusted slightly to reflect patterns" — attributed to OpenAI in the script | https://help.openai.com/en/articles/7842364-how-chatgpt-and-our-foundation-models-are-developed |
| 3 | 1 token ≈ 4 characters ≈ ¾ of a word (English) | "1 token ≈ 4 characters; 1 token ≈ ¾ of a word; 100 tokens ≈ 75 words" | https://help.openai.com/en/articles/4936856-what-are-tokens-and-how-to-count-them |

## Left out (not sourced well enough)

- ChatGPT the product can browse the web; the script says "the model" to stay true.
- Outputs can still repeat training text in rare cases (OpenAI notes this); the script says "keeps patterns, not copies" attributed to OpenAI, not that it never repeats.
- "Replies build a piece at a time" is the visible result of generating a token at a time; no stronger claim made about streaming.
