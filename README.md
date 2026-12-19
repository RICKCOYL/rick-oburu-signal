# Signal · Rick Oburu

A responsive software engineer profile with an interactive demonstration of idempotency. Send the same order twice and compare how two receivers handle the retry.

![Signal in dark mode after retrying an order](preview.png)

## Run locally

Open index.html in a browser. The profile, simulation, SVG artwork and Inter Tight font are packaged together. No build, server or network connection is needed. The font license is included at the end of the HTML.

## Try it

1. Start with one order. Both receivers issue one receipt.
2. Press **Retry event**. The first receiver issues a second receipt. The second recognizes the event ID and skips it.
3. Press **New order**. Both accept the new ID, so the totals become three and two. Retry again to confirm that the latest order is the one repeated.
4. Reset to one order. Switch themes at any time. The page follows the system until you choose a theme. Saving that choice depends on browser storage, which can vary for local files.

The counters show exact totals. Receipt drawings are illustrative and capped at two so repeated clicks cannot displace the controls. On phones the diagram branches down instead of across.

## Implementation

The simulation counts every delivery and tracks unique sequential event IDs in a Set. Each click updates the model synchronously, then renders both counts. Animation never decides whether a delivery succeeds. A polite status region announces the result. Reloading clears the simulation. Only theme preference is saved.

The first visual pass left extra space above and below the desktop flow and compressed the name. Reducing flow padding and loosening headline tracking brought both views closer to the design.

## Development tests

With Node.js and Google Chrome installed, run these commands from this directory.

    npm ci
    npx playwright install firefox webkit
    npm test
    npm run interactions

Tests open the local file and a temporary loopback server. They cover retries, new orders, reset, 20 rapid retries, keyboard activation, system theme, manual override, denied storage, unexpected network requests and horizontal overflow at 320, 390, 760, 768, 1120 and 1440 CSS pixels. Axe scans Chrome in both themes at 390 and 1120 pixels. Set SHOTS to an existing directory to capture those previews.

Browser automation passed on Chrome, Firefox and WebKit. The four axe scans returned no violations. This does not establish full WCAG conformance. Physical phones, screen readers and enlarged text still need manual verification.

## Motion

The source pulses, then a packet travels the shared track and splits. After 1.12 seconds the receivers update. A rejected duplicate leaves the protected count unchanged and shows a message for 2.1 seconds. A new action settles the previous event immediately. Reset cancels active motion. Reduced motion skips the travel and preserves the result.

Run `node motion.cjs` from this directory to check both moving packets, rejection, a new order and a mid-flight reset in Chrome at desktop and phone widths.

## Monogram

Move the pointer across the artwork or drag sideways on a touch screen. Each letter has 19 contours. The renderer projects them at different depths, with a small local lift near the pointer. Time-based easing lets the layers settle at different speeds. The animation stops when settled and restores the original SVG transforms on release. Vertical touch scrolling and pinch zoom remain available.

Run `node monogram.cjs` for Chrome checks covering mouse input, simulated touch, scrolling, reduced motion and restoration of the original geometry.

## Theme reveal

The selected icon anchors a circular clip on the new view. Its radius reaches the farthest viewport corner in 740 ms. Browsers without document.startViewTransition and users who prefer reduced motion get an instant change. Run `node theme.cjs` to check both directions, keyboard and simulated touch input, rapid changes and reduced motion in Chrome.

## Page entrance

On load, 38 SVG strokes alternate between the two letters at 18 ms intervals. The profile, simulation and controls fade in over the same 1.43 seconds. Pointer presses, keyboard use, focus or wheel scrolling immediately reveal the full page. Reduced motion skips the sequence. Run `node intro.cjs` for Chrome checks at desktop and mobile sizes.

## Button feedback

Retry lifts on hover and compresses on press. New order gets a soft accent tint. Reset tilts and turns on activation. Only the inner surfaces move, keeping the hit areas and divider fixed. Each action takes effect without waiting for the animation. Run `node buttons.cjs` for Chrome checks of hover, press, simulated touch, keyboard activation, button positions and reduced motion.

## Printing and counters

When an event arrives, each accepting receiver feeds a new SVG receipt through a temporary slot in three advances. Only the changed totals roll. The delivery count rolls at dispatch, receipt counts roll at arrival and reset rolls the totals back to one. The previous number is decorative and the current total is immediately available to assistive technology. Reduced motion shows the final result directly.

Run `node print.cjs` to check the number of active print animations, final counts and reset cleanup in desktop and mobile Chrome layouts.
