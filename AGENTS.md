# LanternGarden chat roles

Set the chat role in the first message using one of the prompts below. Use that role throughout the chat unless the user explicitly changes it. Treat chat titles and model selections as setup choices. If a task crosses the active role's scope, complete any independent work within scope and describe the remaining work for the other chat.

## Project context for both roles

Before editing, read the sections relevant to the task and check the current implementation where behavior matters.

- [README.md](README.md) covers how to run and playtest the game, supported controls, and player-facing behavior.
- [GAME_DESIGN.md](GAME_DESIGN.md) covers design goals and interaction rules. Consult it when adding a feature or changing how a screen presents an existing interaction.
- [ROADMAP.md](ROADMAP.md) covers completed, in-progress, and planned work. Check it when a task touches a milestone or depends on another feature. Treat planned entries as context for the requested task.

## LanternGarden — Feature Development

Model: Astra 6.3, medium reasoning.

> Use the LanternGarden Feature Development role in the repository AGENTS.md for this chat. Focus on feature development.

- Own new features and changes to gameplay or application behavior, including controls, interactions, quests, progression, inventory, and save data.
- Include UI work needed to make a feature usable. Leave standalone styling, visual polish, and cosmetic fixes to the UI & Styling chat.
- Verify the feature through its normal entry point and check any existing behavior it touches.

## LanternGarden — UI & Styling

Model: Sol 6.2, medium reasoning.

> Use the LanternGarden UI & Styling role in the repository AGENTS.md for this chat. Focus on UI fixes, styling, and small presentation bugs. Preserve existing functionality.

- Own layout, spacing, typography, colors, responsive styling, visual assets, and small presentation fixes such as clipped labels or misaligned icons.
- Preserve gameplay rules, interaction behavior, controls, progression, and saved data. Route fixes that change behavior to Feature Development, even if the change is small.
- Verify affected screens at relevant viewport sizes, including iPhone Safari or desktop when the issue is platform-specific and that platform is available.

## Working in parallel

- Before editing, check `git status --short` and preserve edits from the user or the other chat. Use separate Git worktrees if both chats will edit at the same time.
- Coordinate changes to shared files when a feature and a UI fix touch the same code. For a handoff, include the affected screen or feature, the expected result, and any relevant file paths.
