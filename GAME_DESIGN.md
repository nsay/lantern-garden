# Lantern Garden — Game design

Lantern Garden is a little island players can make their own. The first time they light a path, they should be able to point to a flower and say, “I planted that one.” On their next visit, it should still be there.

[Run the game](README.md) · [Development roadmap](ROADMAP.md)

## Who we’re designing for

Lantern Garden welcomes cozy gamers of all ages. Give players interesting choices and funny dialogue. Keep each action simple enough to perform with one thumb on an iPhone.

A short visit should have a satisfying stopping point within about five minutes. The longer-term goal is enough variety for a 15–30 minute session when she wants to stay. A player who spends that time rearranging a room has had a successful session too.

## The island today

| Place | What draws the player there | What she can take home |
| --- | --- | --- |
| Lantern Meadow | Moth’s pond, two planting spots, Pip and the fireflies | A placeable lantern and picnic mat |
| Whispering Woods | Glowing acorns among the trees | Three acorns earn a bunny plush |
| Maple’s Market | A striped stall on the edge of Whispering Woods | Sell harvests and buy clothing and cottage lights |
| Moonbeam Creek | Crystals on both banks, a wooden bridge and stepping stones | Three crystals earn a crystal lamp |
| Hearth Hill | A cottage to decorate and the path to Bloom Isle | Three wild berries earn a berry stool |
| Bloom Isle | Four raised garden beds across a lantern bridge | Daisies, strawberries, and peaches |

### The first two stories

**Moth’s lantern.** Moth needs help finding the doorstep in the dark. The player finds a seed, picks one of two spots, waters the glowflower and returns to Moth. She places the lantern herself. That choice brings Pip to the garden.

**Pip’s picnic.** Two firefly guests are lost. Finding them brings a star seed for the other planting spot. The player waters the starflower, talks to Pip, then chooses a place for the picnic. She can move the picnic later and tap flowers to change their colors.

Moth notices tiny, magical details. Pip imagines practical uses for treasures, like turning an acorn cap into a teacup. Write their conversations in short turns. Give each character a reason to care about what the player found.

### Bloom Isle

A short path leads south from the cottage to a lantern bridge. The garden has its own island across the bridge, leaving room to explore around the cottage. Start with four beds and three free seed varieties. One watering starts a daisy (20 seconds), strawberry (40 seconds), or peach (60 seconds). The plant grows while the game is closed and stays ready until picked. Once planted, a crop stays in its bed until harvest.

Harvesting adds one item to the Backpack’s Harvest tab and frees the bed. Wild discoveries still count toward furniture and friendship rewards. Moth’s glowflower and Pip’s starflower stay in Lantern Meadow.

### Maple’s Market

Maple the squirrel buys daisies for 5 Glow Coins, strawberries for 12, and peaches for 20. Pick a crop to see the total for one item or the whole stack. The sale only goes through after confirmation. The Backpack and stall show the same balance.

Maple’s Garden tab sells permanent seed unlocks. Sunflowers cost 20 coins to unlock, grow in 75 seconds, and sell for 30. Blueberries cost 35 to unlock, grow in 90 seconds, and sell for 40. A single 50-coin upgrade opens the two side beds together.

The first three seeds remain free, so players can earn coins from an empty backpack. Selling leaves discoveries, furniture rewards, friendships, and story flowers intact.

One daisy buys a Daisy pin (5 coins). Players can also save for a Starlight dress (15), Mushroom hat (20), or Star lights (25). Each purchase is permanent in that garden. Players can try on clothing at the stall or change into it later at home. Star lights appear inside the cottage and can be switched off in Settings.

### Fern and Lark

Fern reads beside the market path in Whispering Woods. A pressed daisy marks the page where her dragon sneezes. Lark practices by Moonbeam Creek. A strawberry helps her find her voice for a first concert. Both stories are available from the start.

Each friend gives a heart for meeting, a second for a gift, and a third for reading the letter in Friends. The player chooses whether to hand over one harvested crop. A flower badge marks the visit on the neighbor’s scarf. Letters arrive immediately and can be reread until the player saves an outfit wearing the gift. The mail badge stays visible while any letters remain. Fern sends bunny ears and Lark sends a blue plumed cap. Both gifts stay in the wardrobe even if the player cancels the preview.

### Conversations

Moth, Pip, Fern, and Lark share a portrait dialog. Three hearts beneath the friend’s name show current friendship. Keep each requested item’s icon beside its name in the request and the action. Closing a story request leaves it available. Showing a discovery keeps it in the Backpack. Giving a harvest removes one crop after confirmation.

### Collections and friendships

- Walking close to a find adds it to the backpack. Each named color counts once. The three collections contain nine unique items.
- A completed set adds its reward to a free cottage spot. Existing furniture stays where the player placed it.
- After the picnic, each of the two meadow friends awards one heart per type shown. An acorn, a crystal, and a berry earn all three hearts with one friend. Showing an item keeps it available for the other friend.
- At three hearts, Moth wears a pink blossom and Pip wears a golden one. Both still have things to say after the reward.

## Interaction rules

| Surface | Design decision |
| --- | --- |
| Garden | Drag anywhere to steer. Release to stop. Tapping a spot or an object is also supported. Keep the walking area clear of permanent movement controls. |
| Backpack | Show one named tile per item in Harvest and Collections. Fade the icons for missing discoveries and crops with zero stock. Show harvest counts on the tiles and Glow Coins in the header. |
| Friends | Match portraits across the garden, menu, and map. Open with neutral cards. Show **Talk** when a conversation is available. |
| Quests | Show quest titles and objectives in In Progress and Completed tabs. Keep collection progress and reward hints with their quests. |
| Map | Show the island’s actual geography. Match character portraits to the legend and keep the player marker readable near friends. Let the player plan her own route. |
| Wardrobe | Open the pink wardrobe in the cottage to name the gardener and try on clothes. Preview changes while walking in place. Save updates the gardener and map together. Cancel keeps the last saved look. |
| Settings | Keep music and effects independently adjustable. Make lighting and decorating actions available in the places where they work. |

Use large tap targets, short verbs, and a clear way back. Support portrait and landscape, respect screen cutouts, and avoid requiring two simultaneous touches. Pair sound cues with visible feedback. Check new animations with reduced motion enabled.

## Where the story goes next

The island once had a network of magical lanterns. Over time, their lights faded. Helping neighbors, growing plants, and exploring will gradually restore them. Each light should change something the player can find again later.

The current game introduces this idea through Moth’s movable lantern. Future restoration sites should have their own saved progress so moving a decoration never closes a path or takes away a friend.

**Example future story.** Pip sees a faint glow across the creek. The player follows the stepping stones and finds a lantern tangled in vines. She grows a moonflower nearby. At dusk, its petals open, the lantern lights, and moths gather along a newly visible trail. On later visits the trail is still lit. The player can choose night sky to see the moment immediately.

## Reasons to return

The next stretch of development should connect choices the player already enjoys. She can dress her gardener, grow something, harvest it, and decide what to do with it. She can sell a harvest to Maple. She can also give a crop to a neighbor. Later she might use it in a recipe.

Keep the nine permanent discoveries distinct from harvest supplies. A player should be able to use a berry in a pie and still see credit for finding that color.

### An example future visit

She checks a letter from Pip, picks yesterday’s sunflowers, and buys a dress with Glow Coins. On her way home, she notices a new butterfly near the creek. She follows it, finds a lantern, and decides to return after decorating her cottage. The game remembers where she left things.

## Rules for new features

- Give the player a choice she can see in the world. Make outfit and decorating experiments easy to undo.
- Let players leave mid-task and resume later. Plants stay healthy, friends keep their hearts, and a missed day carries no penalty.
- Keep progress free of losing states, mandatory streaks, and real-money purchases. Always provide a way to try again.
- Introduce a new activity through a character or a place. Give a visual clue, let the player try, and put extra help in Quests.
- Preserve older gardens. Give new save fields safe defaults and test a returning player alongside a fresh start.

## What to watch during playtests

Watch the first attempt before giving instructions. Can she find her next task, identify a missing item, and use the map to reach a friend? Where does she tap twice? What does she choose to do after the reward? Record the exact action or question and use it to prioritize the next change.
