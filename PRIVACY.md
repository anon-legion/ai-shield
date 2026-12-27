# Privacy Policy

AI Shield does not collect, transmit, sell or share any data. It makes no network requests,
has no analytics or telemetry, and uses no third-party services.

## What it handles

On the supported AI chat sites (ChatGPT, Claude, Gemini, Grok, Copilot, DeepSeek, Perplexity,
Mistral), AI Shield reads:

- text you paste, to replace sensitive values (matched by your filters) with placeholders;
- the clipboard after you copy or cut, or after the site itself writes to it (its "copy"
  buttons), to put the original values back;
- the text of the focused input, to show the unredacted prompt in the side panel;
- text you select, when you choose Redact or Whitelist from the right-click menu.

## What it stores

All data stays in your browser, on your device:

- **Redactions** (original value, placeholder, timestamp): IndexedDB.
- **Filters, whitelist, settings and the last mirrored prompt**: extension local storage. The
  mirrored prompt is deleted each time the browser starts.

Uninstalling the extension deletes this data.

## Permissions

- `clipboardRead` / `clipboardWrite`: read pasted text and restore original values on copy.
- `contextMenus`: add the Redact and Whitelist entries to the right-click menu on supported AI chat sites.
- `storage`: save filters, the whitelist, settings and the mirrored prompt locally.
- `sidePanel` (Chrome only): show the AI Shield side panel. Firefox needs no permission for its
  sidebar.
- Site access (supported AI chat sites only): run the paste/copy handlers on those pages.

## Contact

Questions: open an issue on this project's repository. Security problems: report them privately,
see [SECURITY.md](SECURITY.md).
