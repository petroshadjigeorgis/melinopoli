# MelinoPoli Online PRO UI

## Run locally

Requires Node.js 20+. No dependencies.

```sh
node server.js
```

Open http://localhost:3000. Other devices on the same LAN use `http://YOUR-LAN-IP:3000`.

## Deploy

GitHub stores the code. Multiplayer needs the Node server in `server.js`, so GitHub Pages cannot host a live game. `render.yaml` is a Render web service: build `npm install`, start `node server.js`, listen on `process.env.PORT`.

After the GitHub repo exists, open Render, connect the repo, and use the blueprint. Friends then open the Render URL, one person creates a room, and the others join with that room code. Rooms stay in memory and reset if the service restarts or sleeps.

## Important scope

This is a redesigned **online development prototype**, not a complete official Monopoly engine. It supports 40 spaces, synchronized rooms, server-controlled dice, turns, purchases, basic rent, simplified cards, jail, and simulated auctions. Houses, hotels, player-to-player trading, full title-deed rent schedules, and the complete traditional 32-card decks are not implemented on this online server. Rooms are in memory and reset when the server restarts. Use only for trusted testing until persistence, stronger security, and complete rules are added.

## Fast local UI testing

Double-click `local.html` directly (no server required) or visit `http://localhost:3000/local.html` while the server is running. Select 2, 3, or 4 players, start the game, and test the same premium board and action modals. Local quick test uses simplified mechanics, not the full classic rules. Refresh to start over.

## Game FX

Both `local.html` and `index.html` now have sound, Greek voice narration (when supported by the browser), dice/modal animations, and highlighted movement steps. The Game FX toolbar lets players turn sound, voice, or animation on/off and play a test sound. Audio starts after user interaction, as required by browser autoplay restrictions. Sounds are synthesized locally using Web Audio; speech uses the device/browser's speech synthesis voice and may vary by system. Reduced-motion OS preferences are respected.

## Automatic turns and dice update
Turns now advance automatically after the roll and any required purchase/auction, except doubles that grant another roll. The End Turn button is hidden. Dice settle on the actual server/local values with a smoother 1.25-second Web Animations sequence; the result modal dismisses itself after 1.85 seconds. Existing tokens, voice and action modals are retained.

## Modal dice controls and spoken game name

The active player's turn modal now contains the "Ρίξε ζάρια" action; the duplicate sidebar roll button is hidden. Doubles present a "Ρίξε ξανά" modal. The visible title stays MelinoPoli, while Greek text-to-speech says "Μελινοπόλη" for more natural pronunciation. The user's installed Greek speech voice still determines the final sound.

## Property cards and modal pacing
The dice result remains visible for about 2.85 seconds, followed by an 0.85-second transition before a purchase or doubles modal. Clicking any property shows its colour, purchase price, mortgage value, complete no-house/1–4-house/hotel rent schedule, and building costs. The purchase modal also shows colour and representative rents. Five houses are not a legal configuration: four houses are exchanged for one hotel. These title-deed figures are reference data; the online and local quick-test engines still calculate simplified rent and do not yet implement house/hotel purchasing.

## Board movement FX
After the dice result closes, the token now hops through each traversed square with an individual soft tick sound (235 ms per square when motion is enabled). Purchase and doubles modals wait until movement completes, then appear after a brief pause. Sound and motion toggles remain independent. Jail teleports are visually treated separately.

Movement speed: 480 ms per board square with motion enabled (previously 235 ms). Sound remains once per square.

## Dismissible game modals
All game dialogs have an X close button, Escape and backdrop dismissal. Closing a dialog does not cancel a pending purchase, double roll or turn. The sidebar displays a contextual Resume button to reopen the required action while keeping the board visible.

## Cleaner board UI

The game history no longer occupies the main sidebar. Use the "Ιστορικό παιχνιδιού" button to open the scrollable event-history modal. The center of the board now displays separate stylized Chance (Τύχη) and Community Chest (Κοινοτικό Ταμείο) deck backs. Clicking a deck opens an informational modal without drawing a card or changing game state. Actual card effects remain triggered by landing on their designated spaces.

## Corner art and card reveal

The four corners now have pictorial emoji illustrations for GO, Jail, Free Parking and Go to Jail. Landing on Chance or Community Chest displays a flipping card modal after the token finishes moving, with card sound and Greek narration. The existing local/online engines still use their simplified card effects. The corner visuals are emoji illustrations, not generated photorealistic artwork.

## Compact property cards
Title deeds now use a compact two-column layout with the complete rent schedule, house/hotel costs, mortgage and owner information. The card fits tested desktop (1365x900, 1280x720) and mobile (390x844) viewports without inner scrolling; the Close button remains visible. Very small or unusually zoomed screens may still require adaptation.

## GO and card payment announcements
Passing GO awards 200€ and now logs the transaction by player name. After the animated move, a bank-to-player money overlay and Greek voice announce the payment. When a Chance/Community Chest card is revealed, its actual cash change triggers a corresponding collection or payment overlay with Greek voice. These are UI effects: money is changed once by the existing local or online game engine, not by the animation. The current card decks remain simplified in development mode.

## Mobile pass (Dec 2026)
Responsive fixes for 360x800, 375x812, 390x844, 412x915 and 768x1024 simulated touch viewports. Modal headers and footer actions stay visible; only modal details scroll. Purchase has compact summary and a Show More control, with Buy and Auction always in a fixed footer. UI changes do not upgrade the simplified online/local gameplay rules.


## Android voice setting (December 2026)
Android browsers: voice is permanently disabled, hidden from the Settings panel, and voice test plays sound effects only. Windows/laptop retains voice. Game FX settings are accessed from a Settings button below History. No Python is required to run the delivered application.

## Laptop board auto-follow
During animated movement, the page scrolls smoothly when the active square would otherwise be outside the laptop viewport (85 px top and 100 px bottom safety margins). This does not change the board, token movement speed, game logic, or Android settings. On narrow mobile screens (<700 px), automatic page following is disabled to avoid unwanted jumps.

## Online multiplayer turn-cycle fix
The server now increments a turnId each time the active player changes. Online clients use that identifier to announce every new turn, including when play returns to the first player after a full round. Old turn/doubles modals and dismiss flags are cleared on a new turn. This fixes the first player becoming unable to roll again after player two finishes. Redeploy the updated server.js and index.html together on Render; existing rooms will reset on deployment.

## Jail and declined purchase (December 2026)
Go To Jail teleports the token directly to square 10, without stepping through intervening spaces. An unsuccessful jail doubles attempt displays «Μένεις ακόμα στη φυλακή». Purchase offers include «Δεν αγοράζω · Συνέχεια», which skips the purchase and automatically advances the turn without spending money; this is a development-mode house rule rather than a classic Monopoly auction. Auction remains available separately.

## Deterministic dice faces
The 3D dice tumble is retained, but the settled visible face is now constructed directly from each actual die value (1–6) received from the server or local roll. This prevents GPU rotation from displaying the wrong face. Doubles and movement rules are unchanged.

## Doubles modal: static previous roll
When doubles occur, a modal displays the previous actual values (for example 3 + 3) as stationary dice, with a single “Διπλές · Ρίξε ξανά” action. The previous dice do not tumble again. Clicking the action requests exactly one fresh roll; no dice rules or server randomness are changed.

## House rule: Free Parking jackpot
Taxes and negative Chance/Community Chest card payments are collected in a shared central parking pot. Landing on Free Parking (space 20) awards the entire pot to that player and resets it to zero. Rent, property purchases, jail bail, and payments to other players do not enter this pot. This is a MelinoPoli house rule, not official Monopoly. The pot is server-authoritative online and displayed at the board center.

## Property card rents and buildings
City rents now use the exact DEED_RENTS schedule displayed on the property card: base rent, double base for an unmortgaged complete color group without houses, 1–4 houses, and one hotel (building level 5). Players can build through the owned property title modal after owning the complete group, subject to even building, cash, and 32-house/12-hotel supply limits. Railways and utilities retain their separate rent rules. No rent is charged on mortgaged property. Online server is authoritative.

## Euro coin parking pot animation
Whenever taxes or negative cards deposit money into the Free Parking pot, a gold euro coin flies from the paying player to the board center. On collection, the coin flies from the center to the player. The total pot is prominently displayed beside a euro coin illustration and animates when updated. Only server/local game logic changes money; the animation does not change balances.

## Doubles control cleanup
No separate doubles/reroll button is displayed in the sidebar. The only action that rolls again is “🎲 Διπλές · Ρίξε ξανά” inside the doubles modal. If the modal is dismissed to inspect the board, the neutral “Άνοιγμα παραθύρου” control reopens it without rolling.

## Negative card payments / parking pot fix
Fixed the Local engine: negative Chance and Community Chest cards and tax squares now call localParkingPay, not localPay, so their payments increase the central Free Parking pot. The Online server continues to use addToParking for negative cards and sends parkingPot/parkingEvent to all players. Positive cards do not increase the pot.
