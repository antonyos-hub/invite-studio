# Sealed & Sweet Invites

Interactive invitation websites. The gallery is at `/`. Each invitation opens from a sealed envelope, stores RSVPs, and has a host guest list at `/{slug}/guests`.

New designs are mostly a JSON file in `invites/`: copy, palette, envelope construction, art, and colorways. Shared rendering lives in `lib/render-invite.js`.

## Colorways

Open `/{slug}?color=sage` or use the color names under the envelope. The default colorway opens without a query.

## Make a buyer invite

1. Copy one file in `invites/` and set `slug` to the new file name.
2. Edit the names, dates, venues, colorways, and wording.
3. Set `guestListEnv` to the environment variable that holds the host password. The original six demos use their own secrets. Newer demos fall back to `HOST_GUEST_LIST`.
4. Open `/{slug}` and `/{slug}/guests`.

Demo RSVPs are stored for the day, then cleared. Guest-list password attempts lock for 15 minutes after five failures.
