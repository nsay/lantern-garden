# Lantern Garden

Lantern Garden is a cozy 3D island game for iPhone Safari and desktop browsers. A sleepy moth keeps bumping into the doorstep. Grow a glowflower by the pond, choose where to hang your first lantern, and see who comes to visit.

The game is built with Three.js, JavaScript, and Vite. It runs in the browser and saves progress on the device.

## Play your first session

Start in Lantern Meadow and tap Moth by the pond. Follow the clues to find a seed, choose a planting spot, and water the flower. Return to Moth for your lantern. Once you place it, look for Pip the frog.

You can wander off at any time. Explore Whispering Woods, cross Moonbeam Creek by bridge or stepping stones, and visit your cottage on Hearth Hill. Collect three of a kind to earn furniture. After Pip’s picnic, show your finds to both friends to earn hearts.

| Action | How to play |
| --- | --- |
| Walk | Drag anywhere in the garden and release to stop, or tap the ground to walk to a spot. On desktop, use WASD or the arrow keys. |
| Interact | Tap a character, flower, or the cottage. Walk up to a collectible to pick it up. |
| Change the sky or weather | Open **Settings** outdoors. Tap **Night Time** or **Day Time** to switch the sky. Tap **Clear** or **Rain** to choose weather until you reload. On reload, weather follows your device’s local date. |
| Grow a harvest | From the cottage on Hearth Hill, follow the stones south across the lantern bridge to Bloom Isle. Tap an empty bed, choose a seed, and tap **Water** on clear days. Rain waters dry beds and newly planted seeds automatically. Each plant stays in its bed until harvest. Tap the bed to check growth or pick the crop. |
| Expand Bloom Isle | Visit **Maple’s Market → Garden**. Sunflower seeds cost 20 Glow Coins and blueberry seeds cost 35. Buy each once to replant freely. For 50 coins, unlock both beds marked with a lock sign. |
| Sell your harvest | Take the stone path northwest at the entrance to Whispering Woods. Tap Maple’s striped stall, press E nearby, or use A on the controller. Select a crop and confirm one item or the whole stack. You can cancel before selling. |
| Spend Glow Coins | Choose **Buy** at Maple’s stall. One daisy pays for a Daisy pin. After buying clothing, select **Try on** and **Save** to wear it. Star lights appear in your cottage automatically. Switch them on or off in Settings while inside. |
| Craft a daisy planter | Harvest a daisy to learn the recipe. Tap the workbench just left of the Bloom Isle bridge, press E nearby, or use A on a controller. Scroll through the recipe tiles and select one to see its ingredients. The daisy planter costs three daisies. Use **Crafted furniture** in the cottage to place or store your pieces. |
| Open Waterfall Grove | Ask Lark about the mist. Use two daisies and one peach to craft a lantern wick at the workbench. Follow the west bank of Moonbeam Creek north, light the lantern, and cross the wooden footbridge to find the Mistdrop. |
| Open Moonflower Hollow | After finding the Mistdrop, ask Lark for a moonflower seed. Plant it by the overgrown lantern across the Waterfall Grove bridge. Water it and wait 20 seconds for the bloom to open the path. Pick moonflowers in the hollow and use two at the workbench to craft a cottage lantern. |
| Catch a butterfly | Find the Goldenwing just north of the stone path across the Waterfall Grove bridge. Catch it when the ring appears under its flower. Tap the butterfly or **Catch butterfly**, press E, or use the controller’s interact button. Catching it fills its faded tile under **Collections** and removes it from the grove. |
| Check your backpack | Browse individual discoveries in **Collections** and crop counts in **Harvest**. Faded icons show missing discoveries or empty crop slots. Your Glow Coins appear in the Backpack header. |
| Find a friend | Open **Friends** to talk to Fern near Maple’s Market or Lark by Moonbeam Creek. Check **Quests** for their requests. Giving a crop uses one item. Tap the new letter in Friends for a wearable gift. Letters stay in Friends until you save the outfit with the gift equipped. |
| Get a clue | Open **Quests** for current objectives and collection rewards. The **Completed** tab keeps a record of finished quests. |
| Get your bearings | Open **Map** for your position, friend portraits, and landmarks. On desktop, Escape opens the map or closes a menu. |
| Dress up | Tap the pink wardrobe in the cottage or open Settings → Wardrobe while inside. Choose a name and look. Tap a shirt or pants to switch from a dress to separates. Turn rotates the preview. Save applies changes and Cancel discards them. |
| Decorate | Inside the cottage, tap furniture and then a glowing spot. Tap the rug to change colors or the green mat to leave. |
| Adjust the game | Open **Settings** for sound, day or night lighting outdoors, and available decorating options. Choose **Controls** for touch, keyboard and mouse, or controller help. |

## Play with a Switch Pro Controller

Pair the controller in Bluetooth settings. Open the HTTPS playtest or localhost in Chrome, click the game once to focus it and enable sound, then press **+**. The browser may wait for a button press before showing the controller. If A and B are reversed, click the layout button in Settings. That choice is saved for this controller in this browser.

| Control | Action |
| --- | --- |
| Left stick | Walk, run at full tilt, or aim a lantern or picnic |
| A / B | Interact or confirm / cancel or go back |
| D-pad | Navigate menus, switch between nearby targets, or choose a furniture spot |
| X / Y | Backpack / Quests |
| L / R | Friends / Map |
| + | Settings |

A gold ring shows what A will interact with. Move closer if no prompt appears. Use a keyboard for name entry. Touch, mouse and keyboard controls stay available. A secure connection or localhost is required for gamepad access in most browsers.

## Run on a computer

Install [Git](https://git-scm.com/downloads) and [Node.js 24 LTS](https://nodejs.org/) with npm. Use a recent browser with WebGL 2 support.

From a terminal, clone the repository and start the game.

```sh
git clone https://github.com/nsay/lantern-garden.git
cd lantern-garden
npm ci
npm run dev
```

Open the **Local** URL printed by Vite, usually `http://localhost:5173/`. Keep the terminal running while you play. Press Ctrl+C to stop it.

If you already have the project open, run the npm commands from the folder containing `package.json`. On later visits, `npm run dev` is enough unless dependencies have changed.

## Play on an iPhone over Wi-Fi

1. Connect the computer running the game and the iPhone to the same trusted Wi-Fi network.
2. From the project folder on that computer, start Vite with the following command.

   ```sh
   npm run dev -- --host 0.0.0.0
   ```

3. In Safari, open Vite’s **Network** URL, including the port. It will look like `http://192.168.1.25:5173/`. Use the address printed on your computer. On the phone, `localhost` refers to the phone itself.
4. Tap the garden to start audio. If the page times out, check that the computer’s firewall allows local connections and that the Wi-Fi network allows devices to reach each other.

When developing in a cloud workspace, use its hosted playtest URL on the phone. The Wi-Fi instructions apply to a server running on your own computer.

## Saves and playtesting

The game stores the gardener’s name and appearance, garden beds, harvest counts, Glow Coins, purchases, quests, inventory, friendships, cottage layout, and audio preferences in browser local storage. Refreshing resumes the saved garden. Use the same device, browser profile, and site address to return to it. A different hostname, port, or protocol has separate storage.

For a fresh playtest, open the game in a new private browsing session. Close all private tabs when finished to end that session. Clearing site data in your regular browser erases its local garden.

## Build and preview

```sh
npm run build
npm run preview
```

Open the URL Vite prints, usually `http://localhost:4173/`. Preview serves the latest build, so rebuild after edits. To publish, serve the contents of `dist/` at the root of a static website, including `assets/` and `audio/`. Updating the GitHub repository and publishing the private playtest site are separate steps.

## Project guides

- [Game design](GAME_DESIGN.md) covers the player experience, island, progression, and design decisions.
- [Roadmap](ROADMAP.md) tracks completed work, the market playtest, and proposed phases.

| Files | Purpose |
| --- | --- |
| [index.html](index.html), [style.css](src/style.css) | Game screen, icons, menus, and mobile layouts |
| [main.js](src/main.js), [controls.js](src/controls.js), [gamepad.js](src/gamepad.js), [walking.js](src/walking.js) | Game loop, camera, interactions, movement, and paths |
| [garden.js](src/garden.js), [island.js](src/island.js), [map.js](src/map.js) | 3D scenery, shared world coordinates, and illustrated map |
| [neighbors.js](src/neighbors.js), [visits.js](src/visits.js) | Neighbor models, harvest gifts, letters, and friendship progress |
| [quest.js](src/quest.js), [friends.js](src/friends.js), [backpack.js](src/backpack.js) | Story, conversations, and collections |
| [market.js](src/market.js) | Maple, the market stall, and buying and selling |
| [catalog.js](src/catalog.js) | Shop items, prices, and purchase checks |
| [patch.js](src/patch.js), [harvest.js](src/harvest.js) | Raised beds, plant interactions, growth, and supplies. Run `node --test` to check growth and save loading. |
| [gardener.js](src/gardener.js), [wardrobe.js](src/wardrobe.js) | Gardener model, movement, outfit preview, map portrait, and appearance save |
| [cottage.js](src/cottage.js), [audio.js](src/audio.js) | Cottage, furniture, music, and effects |
