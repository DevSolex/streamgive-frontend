# Plain language writing guide

How to write the text people read in the interface: labels, buttons, errors, hints, toasts and empty states. Many contributors have written these strings, so tone and reading level have drifted. Follow these rules for new text and use the checklist when you review a change.

All interface text lives in `messages/en.json` (with `es.json` and `fr.json` beside it). See [I18N.md](./I18N.md) for how to add a key. Write the English first in the style below, then translate it, keeping the same rules.

The goal is text that a first-time donor, on a phone, in a second language, can understand on one read.

## Rules

### 1. Use short sentences

Aim for 20 words or fewer. One idea per sentence. If a sentence needs a dash or a semicolon to hold together, split it in two.

### 2. Use everyday words

Say "send" not "transmit", "cancel" not "terminate", "try again" not "retry the operation". Avoid blockchain and developer terms where a plain word exists. When you must use a term such as "wallet" or "network fee", use the same one everywhere (see [GLOSSARY.md](./GLOSSARY.md)).

### 3. Say what to do next

An error that only says what failed leaves people stuck. After the problem, add the action that can fix it: "Try again", "Check your connection", "Enter a smaller amount".

### 4. Say what happened, not who is to blame

Write "We couldn't load your streams", not "Failed to load streams" or "You entered an invalid value". Avoid "invalid", "illegal" and "error" as the whole message.

### 5. Put the important part first

Lead with the outcome or the action. Keep background and reasons for after.

### 6. Be specific

Name the thing: "Enter an amount greater than 0" rather than "Invalid input". Include the number or limit when there is one.

### 7. Keep a calm, direct tone

Use "you" and "your". Use contractions ("couldn't", "isn't"). No exclamation marks, no humour in errors, no ALL CAPS. Use "Please" at most once, and only when asking for something that takes effort.

### 8. Cut filler

Drop "successfully", "please note that", "in order to" and "currently". "Application approved." says the same as "Application approved successfully."

### 9. Make buttons and links say what they do

Start with a verb: "Cancel stream", "Top up". Never "Click here" or "Read more" on its own, because screen reader users hear links out of context (see [ACCESSIBILITY.md](./ACCESSIBILITY.md)).

### 10. Do not show raw technical messages

Never put a raw exception, contract code or hash in the main message. Map it to a sentence, as the contract errors in `messages/en.json` do, and keep the raw detail for the error log.

## Examples from the app

### Good

| Text | Why it works |
| ---- | ------------ |
| "Enter a valid amount." | Short, and it tells you what to do. |
| "Use at most {decimals} decimal places." | Specific, with the exact limit. |
| "Nothing to withdraw yet — funds accrue as the stream runs." | Says what is true, then why. |
| "The deposit is too small to stream over this duration. Try a larger amount or a shorter duration." | Names the problem and gives two ways out. |
| "Couldn't load your streams. Please check your connection and try again." | Says what happened and what to do. |
| "Your wallet is on a different network. Switch it to {network} before making transactions." | Plain words, in the order you need them. |

### Needs work

| Current text | Problem | Better |
| ------------ | ------- | ------ |
| "Something went wrong." | Says nothing and gives no next step. | "We couldn't submit your application. Check your connection and try again." |
| "Failed to approve application." | Blames no one but gives no next step. | "We couldn't approve the application. Try again." |
| "Application approved successfully." | "Successfully" is filler. | "Application approved." |
| "Could not register on-chain: {message}" | Jargon, and shows a raw message. | "We couldn't register your NGO. Try again." (log the raw message) |
| "Must be a Stellar contract address starting with C followed by 55 uppercase letters or digits 2–7." | Long and technical. | "Enter a token address. It starts with C and is 56 characters long." |
| "Failed to copy snippet." | No next step. | "Couldn't copy the snippet. Select it and copy it by hand." |

## Reviewer checklist

Use this when reviewing a change that adds or edits interface text.

- [ ] Every sentence is 20 words or fewer.
- [ ] There is no jargon that a plain word could replace, and terms match the [glossary](./GLOSSARY.md).
- [ ] Every error says what happened and what to do next.
- [ ] The most important part comes first.
- [ ] No "successfully", "invalid" or "Failed to ..." used on its own.
- [ ] No raw error messages, codes, or addresses shown in the main text.
- [ ] Buttons and links start with a verb and make sense out of context.
- [ ] The tone is calm: no exclamation marks, no all caps, at most one "Please".
- [ ] The text is added to `en.json`, `es.json` and `fr.json`, and the translations follow the same rules.
- [ ] Text is read aloud once. If you stumble, rewrite it.
