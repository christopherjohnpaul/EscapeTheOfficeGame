# The Last Shift

A small, browser-based office escape game. The app is split into level data,
game state, storage, and UI modules. Vite discovers every level module matching
`src/levels/level-*.js`. Its explorable office is rendered in 3D with Three.js
and requires a browser with WebGL enabled.

Each floor gets its own deterministic furniture layout, room palette, window
and wall treatment, themed equipment, and keepsake model. New floors inherit
these visual variations from their room and keepsake descriptions.

## Run it

```sh
npm install
npm run dev
```

For a production build, run `npm run build`; use `npm run preview` to serve the
generated build locally.

Use the expand icon in the top bar to switch the game into full-screen mode.
Movement keys and touch controls are relative to the current view; the camera
turns to follow the character's walking direction.

## Add a floor

1. Add the next sequential file, for example `src/levels/level-31.js`.
2. Export a default object following this shape:

```js
export default {
  id: 31,
  title: "The New Office",
  room: "NEW OFFICE",
  difficulty: "NIGHT OWL",
  brief: "A short objective shown to the player.",
  type: "code",
  answer: "123",
  flavor: "A line of story text for the room.",
  keepsake: "Desk trinket",
  clues: ["First clue.", "Second clue."]
};
```

For a key level, set `type: "key"` and omit `answer`. Every level needs at
least one clue; key-level clue text is used as its search hint. Code answers
must contain digits only. IDs must be sequential, starting at 1.

The new file is automatically included in the level list and progression. No
registry or UI edits are needed.
