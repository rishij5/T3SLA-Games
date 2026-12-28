# T3SLA Games

Browser games for the Tesla screen. PhonePad, included here, turns an iPhone into a controller for a web page open in the Tesla browser. No server, no app, no adapter.

## Put it on GitHub Pages

1. Add these files to a repository and turn on Settings > Pages for the branch.
2. Open the Pages address in the car and scan the QR code with the iPhone camera.

`index.html` is the menu. `rush.html` is a small driving game that uses the phone controller.

## Add it to your own game

Keep `phonepad.js` and `controller.html` in the same folder and add one line to the game's page, before the game's own script:

    <script src="phonepad.js"></script>

Phones then show up in `navigator.getGamepads()` with the standard button layout, up to four at once. If the game only reads the keyboard, use `data-keys="arrows"` or `data-keys="wasd"` on that tag. A is Space, B is Escape, X is Shift and Start is Enter.

It only works in pages you add it to. It can't control other websites.

## How it connects

The phone and car first meet through two free public MQTT relays (EMQX and HiveMQ), listed at the top of the PhonePad code in `phonepad.js`, or through PeerJS (`peerjs.min.js`) if a network blocks those. They then switch to a direct WebRTC link when the network allows it. Everything sent through the relays is encrypted with a key that exists only in the QR link. Anyone who has that link can control the game.

If the phone locks or loses signal, all buttons release after about a second.

## Canyon Flip

`bike.html` is an original stunt bike game with eight levels. It shows its own controller on the phone: Lean back, Lean forward, Brake and Gas. Levels are at the end of `bike-sim.js`, one line each.

A page picks its controller with `data-layout` on the script tag. `bike` is the only special one so far. Without it, phones show the full gamepad.

## Flash games

Open `flash.html`. It runs old Flash games with the Ruffle emulator, loaded from the jsDelivr CDN, and sends the phone's buttons to them as keyboard keys.

1. Put a `.swf` file in the `games` folder. A public Pages site shares that file with everyone, so only add games you made or have permission to host.
2. Add it to the `GAMES` list near the top of the script in `flash.html`.
3. Set `keys` to `arrows` or `wasd`. If the game uses other keys, change them with `map`, as in the commented example.

"Controller test" is a small Flash file for checking the link: the square moves left and right with the stick and up while A is held.

## Moto X3M

`moto.html` plays three Moto X3M games through GameDistribution's embed links. They show ads and a privacy prompt. The phone controller can't reach them, because they run inside another site's frame.

## Keeping lag low

- Put the phone and car on the same network and check that the controller says Direct.
- Use 5 GHz Wi-Fi if the car will join it.
- Stay in Park. The direct link may not start otherwise.


## After changing phonepad.js or bike-sim.js

Change the `?v=` tag on those files in the HTML pages. Browsers keep the old copy for about 10 minutes otherwise.
