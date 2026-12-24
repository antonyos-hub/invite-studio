# Sealed & Sweet Invites

Interactive invitation websites. The gallery is at `/`. Most invitations open from a sealed envelope. `/arabic-wedding` opens from mashrabiya doors, `/nikkah` unfolds from a folio, `/iftar` opens a lantern cover, `/eid` unties a ribboned booklet, and `/primera-comunion` opens chapel doors. The earlier envelope Eid demo stays at `/eid-rahman`. Buyer invitations save RSVPs. Demo invitations show the same confirmation and store nothing.

## Colorways

Open `/{slug}?color=sage` or use the color names under the envelope. The default colorway opens without a query.

## Make a buyer invite

1. Copy the closest demo file in `invites/` to a new file, and set `slug` to that file name.
2. Keep `journey` set to the demo you copied, such as `"journey": "wedding"`. That keeps the same pages, theme, stationery, and music.
3. Set `"demo": false`.
4. Edit the names, date, venue, and `rsvpBy` deadline. Update the matching event `when`, `venue`, and `addr` lines so the details pages stay in step.
5. Create a password hash and put only the hash in the invite file as `guestListPasswordHash`. Do not put the password itself in the file.

```bash
node -e "const c=require('crypto'); const password=process.argv[1]; const salt=c.randomBytes(16).toString('hex'); console.log('scrypt$'+salt+'$'+c.scryptSync(password, salt, 32).toString('hex'))" 'choose-a-host-password'
```

6. Publish the site.
7. Send the buyer `/{slug}` for guests and `/{slug}/guests` for the host guest list. Give the host the password separately from the invite file.

The guest list shows attending, declined, and headcount, plus a table and a CSV download. A guest can update a reply from the confirmation screen on the same browser.

## Demo guest lists

Shoppers can open a demo and send a sample reply. The confirmation appears, and the reply is not stored. Each demo guest list stays empty of shopper replies.

Wedding demo guest list: `/wedding/guests`

That page asks for the host password. Guest-list password attempts lock for 15 minutes after five failures. Rate limits use a platform-set client address. A visitor-supplied `X-Forwarded-For` header is ignored.
