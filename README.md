# Angel, Soul and Demon

An anime character with demon horns, a halo, angel wings and butterfly wings. She follows your face through the camera: head turns, gaze, blinks, brows, smiles and speech.

- The butterfly wings react to emotion.
- The angel wings sweep rarely, mostly on anger or another strong emotion.
- Without a camera she moves on her own.

## Privacy

Camera video stays on your device. The page never sends or records it.

- Face tracking runs in your browser, on your own phone or computer. After the page has loaded it needs no internet connection.
- The page blocks connections to any address other than its own (Content-Security-Policy in `index.html`).
- There are no cookies and no analytics.
- The server that hosts the page sees that it was opened, as with any website.

## Running it

Open the page over `https`, for example with GitHub Pages: Settings, Pages, Branch: main, Save. Opening `index.html` directly from disk does not work.

The first visit downloads about 18 MB.

## Third-party parts

- Face tracking: MediaPipe Tasks Vision 0.10.21, Google, Apache License 2.0 (`licenses/`).
- Alegreya font, SIL Open Font License 1.1 (`licenses/`).
