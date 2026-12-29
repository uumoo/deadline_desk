# DeadlineDesk

A station departure board for your deadlines: scholarships, universities, internships and jobs. It shows what closes next, how many days are left and which papers are ready.

**Live page:** https://uumoo.github.io/deadline-desk/

![The board with four example applications](app.png)

*The applications in the picture are made up.*

## What it does

- Puts the next deadline at the top. The last seven days are shown in yellow.
- Keeps a list of papers for each application, such as transcript, CV and recommendation letters.
- Saves your deadlines as a calendar file, with reminders 7 days and 1 day before.
- Saves and opens backups, so you can move your list to another computer.
- Brings an application back if you delete it by mistake.

## Run it

Open the live page, or download the files and open `index.html`. There is nothing to install and no account to make.

To run the tests, use `node --test`.

## Privacy

Your list stays in your own browser. The page is blocked from sending data out.

## Limits

- **Clearing your browser data erases the list.** Save a backup now and then.
- It does not move between your phone and computer by itself. Use a backup file for that.
- The page cannot remind you by itself. The calendar file does that, through your calendar app. If a date changes, save the calendar file again.
- Days are counted by the date on your device. Many foreign deadlines close in another time zone, so aim to finish a day early.

## Files

| File | Contents |
|---|---|
| `index.html` | The page and its design |
| `desk.js` | Dates, sorting, backups and the calendar file |
| `desk.test.js` | Tests for all of that |

## Design

It looks like the painted departure board of an old railway station, and the form is a card ticket with notched edges. A deadline is like a train: it leaves whether you are ready or not.

## Licence

The code is MIT. The Barlow Condensed font has its own licence, the SIL Open Font License, in `FONT-LICENSE.txt`. Built by [Uma Datta](https://github.com/uumoo).
