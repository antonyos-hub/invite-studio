# Sealed & Sweet Invites

Interactive invitation websites. The gallery is at `/`. Each invitation opens from a sealed envelope. Buyer invitations save RSVPs. Demo invitations show the same confirmation and store nothing.

## Colorways

Open `/{slug}?color=sage` or use the color names under the envelope. The default colorway opens without a query.

## Make a buyer invite

1. Copy the closest demo file in `invites/` to a new file, and set `slug` to that file name.
2. Keep `journey` set to the demo you copied, such as `"journey": "wedding"`. That keeps the same pages, theme, stationery, and music.
3. Set `"demo": false`.
4. Edit the names, date, venue, and `rsvpBy` deadline. Update the matching event `when`, `venue`, and `addr` lines so the details pages stay in step.
5. Set `guestListPassword` to the host password for that order. Keep it only in this JSON file. The guest list reads it on the server.
6. Set `guestListToken` to a long random value, for example the output of `node -e "console.log(require('crypto').randomBytes(18).toString('base64url'))"`.
7. Publish the site.
8. Send the buyer `/{slug}` for guests, `/{slug}/guests` for the password page, and `/{slug}/guests/{guestListToken}` as the private guest-list link.

The guest list shows attending, declined, and headcount, plus a table and a CSV download. A guest can update a reply from the confirmation screen on the same browser.

## Demo guest lists

Shoppers can open a demo and send a sample reply. The confirmation appears, and the reply is not stored. Each demo guest list stays empty of shopper replies.

Wedding demo guest list: `/wedding/guests/l_1aJf3BkN48p--4INxyRuT0`

Guest-list password attempts lock for 15 minutes after five failures. Rate limits use a platform-set client address. A visitor-supplied `X-Forwarded-For` header is ignored.
