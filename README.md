# Sealed & Sweet Invites

Demo collection of six interactive website invitations plus a showcase gallery.

- `/` showcase
- `/baptism` `/baby-shower` `/first-birthday` `/wedding` `/bridal-shower` `/quinceanera`
- Guest list for each invite: `/{invite}/guests`

Demo RSVPs are stored for the day, then cleared so shoppers can try the form again.

## Make a buyer invite in under 10 minutes

1. Copy one file in `invites/`, for example `invites/baptism.json`, to `invites/buyer-name.json`.
2. Change `slug` to the new file name, then edit the names, dates, venues, colors, and wording in that JSON file.
3. Add a matching theme only if you need a new look. Otherwise keep the copied `theme` value.
4. Set that invite's guest-list secret. The JSON field `guestListEnv` names the environment variable, such as `BAPTISM_GUEST_LIST`. Store the password as an app secret with that name. Do not put the password in the JSON or in the page.
5. Open `/{slug}` to preview the invitation and `/{slug}/guests` to open the guest list.

The invitation page, countdown, maps, calendar, and RSVP all read from that one JSON file.
