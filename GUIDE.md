# Geedo — Owner's Guide

Geedo is a little robot with a face. He comes with his whole library of
animations built in, joins your WiFi, and pulls faces at you. New animations
appear on their own — you never have to plug him into a computer.

---

## First switch-on

**1. Turn him on.** Geedo plays his boot animation straight away, before he
even looks for WiFi.

**2. Join his setup network.** The screen shows:

```
Hi! Let's set me up:
1. phone WiFi list
2. join this one:
   [ GEEDO-Setup ]
no password needed!
```

On your phone, open WiFi settings and connect to **GEEDO-Setup**. A page opens
by itself. Pick your home WiFi from the list, type your password, hit save.

**3. That's it.** Geedo remembers your WiFi forever. He opens his eyes and
fetches his animations while he looks around. From then on every startup is
just: his logo for a moment, then straight to his eyes — he joins your WiFi
and checks for anything new with them open. The setup steps only come back if
he can't get on your WiFi three starts in a row.

The setup network stays open for 5 minutes. If it times out, switch Geedo off
and on again to reopen it.

---

## The button

The button on the outside of Geedo is how you pet him, how you play with
him, how you ask him for things, and how you switch him off.

*From firmware v48 it works like this; the game came with v49 and its trick
shots with v50. On older firmware it is a little different — see **Older firmware** at the end of
this section. The My Geedo page on the Hub shows which firmware he has.*

| Do this | What happens |
|---|---|
| **Tap, pat or press** | Pet him |
| **Double-tap** | His menu: games, tricks, a timer, the weather and more (firmware v67). See *His menu*, below |
| **Pet him five times, then click when he asks `PLAY?`** | Play Desk Dash (firmware v49) |
| **Hold 10 seconds** | Switch him off. Tap him to wake him up |

**Petting.** Press on him and his face squashes under your finger, then
springs back when you let go. Keep your finger there and he looks up at it
(firmware v54), and after a second he melts, eyes shut in a smile. He cheers
up a little each time, and keeps getting more wound up until he's positively
giddy. He remembers: a Geedo who gets petted every day wears a different set
of faces than one who's been left alone on a shelf. His face gives under your
finger even while he's starting up or checking the Hub (firmware v55).

**Secret:** keep patting him for about ten seconds — lots of pats, not one
long hold — and he sings his theme song.

He drifts back to ordinary contentment if you ignore him for a few days, but
that's as far down as it goes. **Geedo never sulks at you** and never guilts
you into picking him up. He keeps his mood through a power cut and through
updates.

**Playing** (firmware v49). Pet him for about five seconds — quick taps only
count once a second — then take your hand away. He pulls a face, and then
his screen says `PLAY?` `click = yes` for four seconds. Click once and you're
playing **Desk Dash**: you're a doodled stickman running along a desk.

| | |
|---|---|
| **Click** | Jump |
| **Click again in the air** | Flip |

Jump the things on the desk. The tall pencil cup is too tall to jump — it
needs a flip. Flips score points, flips over something score double, and
flip after flip builds a multiplier up to x5 (one plain jump puts it back to
x1). When he crashes you see your score and his best: click for another go,
or leave him six seconds and he's himself again. He keeps his record.

**Trick shots** (firmware v50). **Click when he sparkles.** A little star
flashes beside him at the top of every jump: click right then and the flip
is `PERFECT!` — double points. Do that, and the star flashes again as he
comes round: click again and he flips a second time. That's a
`TRICKSHOT!` — four times the points, the whole screen stops for it, and
his voice goes up. It's three taps in time — jump, tap, tap — about a third
of a second apart. Jump at the very last moment and it's `CLOSE!` as well;
all three at once is `NO WAY!`, eight times. You can't get one wrong: a
click when he isn't sparkling just does what it always did.

Didn't mean to say yes? Let him crash and leave the score alone. If you
don't click on `PLAY?` it just goes away. Holding the button ten seconds
still switches him off, in a game like anywhere else.

**Switching him off.** Hold the button for ten seconds. For the last three
the screen counts down (`SWITCHING OFF in 3`). **Let go and he stays on** —
he only switches off if you hold the whole way through. At the end it says
`NIGHT NIGHT — let go of my button`: let go, and he goes dark. A tap wakes
him up, and so does plugging him in, if he wasn't plugged in when you
switched him off. Nothing is lost while he's off: his mood, his packs and
his animations are all still there.

**Changing his WiFi.** New password, new router, new house: open the My
Geedo page on the Hub with him on a USB cable (a Geedo older than firmware
v71 can also be found over Bluetooth), and give him the new network under WiFi. The
button doesn't touch his WiFi.

**No computer, just a phone (firmware v51).** Switch him on somewhere his
old WiFi isn't. Every start that doesn't get him on it counts, and on the
third start in a row he opens his setup hotspot for five minutes: his screen
says `Can't find my WiFi!`, and you set him up just like the first time -
join **GEEDO-Setup**, pick the new network, type its password. Switching him
off and on is a start, so three quick restarts get you there. Not now? Click
his button and he carries on as normal, still looking for his old WiFi; the
next start asks again, until he gets on a network.

**Older firmware.** Before v48 a shorter hold switched him off — a second or
two, letting go when the screen said `SWITCH OFF?` — and holding for 5
seconds erased his WiFi and started setup again, behind a countdown
(`erasing WiFi in 3`; let go and nothing happened). Before v47 his face
didn't squash: a tap got you a happy face.

There are two more buttons inside the case: **RESET** (restarts him, same as
switching off and on) and **BOOT** (only needed for factory recovery). You
should never need either.

---

## What Geedo's screens mean

| Screen | Meaning |
|---|---|
| `Hi! Let's set me up` | He has no WiFi saved — join **GEEDO-Setup** on your phone |
| `Can't find my WiFi!` | (firmware v51) Three starts in a row without getting on his WiFi, so his setup hotspot is open for five minutes. Join **GEEDO-Setup** and give him a network, or click his button for not now |
| update animation looping | Installing an update — leave him powered until he reboots by himself |
| big face + `updated! rebooting` | Update finished, restarting |
| his logo | Just switched on, for a moment — his eyes open straight away (firmware v52) |
| `Fetch FAILED` / `check HUB` | He reached WiFi but not the Hub, and has nothing on his memory to play yet — see troubleshooting |
| `No WiFi` / `and no cache` | Can't connect and has nothing saved to play |
| `No animations` / `retrying...` | Connected, but the animation list came back empty |
| `PLAY?` / `click = yes` | You petted him five times and he wants a game. Click once to play Desk Dash; do nothing and it goes away *(v49)* |
| `DESK COPTER` / `click: up he goes` | Desk Copter is starting (you picked it in his menu): click when you're ready - he hovers until you do *(v67)* |
| `DESK DASH` / `click: jump` / `click again: flip` | A game is starting |
| `SCORE 120` / `BEST 340` / `click: again` | The run is over. Click for another, or leave him and he goes back to being himself |
| `PERFECT!` `DOUBLE!` `TRICKSHOT!` `NO WAY!` across the top, in a game | You hit a trick shot *(v50)* |
| `SWITCHING OFF` / `in 3` | You're holding the button — keep going to switch him off, or let go and he stays on |
| `NIGHT NIGHT` / `let go of my button` | He's about to switch off, and is waiting for your finger to lift |
| `NIGHT NIGHT` / `tap me to wake up` | Off. Tap the button to wake him |
| `cannot switch off` / `is my button stuck?` | The button never came back up — something is holding it down |
| `SWITCH OFF?` | *Before v48.* Let go now and he switches off |
| `KEEP HOLDING` | *Before v48.* You're holding the button — keep going to erase WiFi, or let go |
| `WIFI ERASED` | *Before v48.* WiFi wiped, restarting into setup |

---

## Sleeping

Leave Geedo alone for about 20 minutes and he nods off: the screen dims, his
eyes close, and you can see him breathing slowly. **Tap the button and he
wakes up** — his eyes open straight away. While he's asleep he stirs every so
often, has a look around for half a minute, and settles back down, the way a
cat does.

He still checks for new animations and updates while asleep, so nothing is
missed.

## Sounds

Geedo chirps softly. Waking up, being petted (the more you pet him the
higher and happier the chirp), nodding off, and finishing an update all have
their own little sound. If something goes wrong he makes two quiet low notes
— an "oops", never an alarm.

He's deliberately quiet. He's a desk companion, not a smoke alarm.

*Robots built before board revision 4.4 have no buzzer and stay silent —
everything else works exactly the same.*

## What he does when nothing's happening

He keeps busy. Most of the day Geedo is in the middle of a **task** — reading
a book, fishing, making toast, painting a picture, gaming, playing fetch with
his dog, a day at the beach — for a minute or two at a time (firmware v57),
from a whole set of different tasks (since v58), and more in the task packs (v64). His own eyes
shrink up to the top of the screen while the task fills the rest, and they
keep doing what eyes do: he watches whatever is moving, blinks, glances up at
you now and then, and jumps when something happens — a bite on the line, the
tower falling over. When he's finished, the task drops away and his big eyes
are back.

Between tasks he takes a short break — his eyes wander around, he holds a
look, glances somewhere else — and sometimes shows you how he's feeling, or
plays a short animation from a pack he's been given. In the evening the
breaks get longer. Pet him and his eyes perk up straight away, whatever he's
doing.

His eyes work with no WiFi and nothing downloaded, so he's never a blank
screen.

## His whole library, built in (firmware v70)

Every Geedo now carries all of his animations from the moment he is switched
on: a whole library of them across his two faces — his tasks, the Weather scenes
that used to be a pack, and everything his Doodle face does. Nothing
has to download first, and nothing built in is ever taken off him to make
room for something else.

The Hub's own pages show a sneak peek or two; the rest only he plays.

On **My Geedo**, *What he gets up to* lists what he carries — he tells the
page himself over the cable — and **&#9654;** beside one plays it on his own
screen. Untick a kind, or a single scene, and he leaves it alone.

The Weather scenes follow the weather where he is, if you have given him a
place: now and then he plays Sunshine on a sunny day, Rain when it rains,
Storm in a storm and Snow when it snows.

New animations still arrive by themselves, and packs still open with a
code. There is room beside his library for a task pack.

## Rain, his leaf, and storms (firmware v69)

When it's raining where he is, you can see it now: rain streams down his
whole screen, across his eyes as well as round them, and splashes at the
bottom. In the rain he'll sometimes pull a **big leaf** over his head and sit
snug under it, watching the drops bounce off it and drip from its tips.

A **storm** frightens him. Thunder rumbles, lightning cracks right down his
screen, he jumps out of his skin - and dives under his leaf, trembling,
flinching at every bolt. **Pet him** and he's comforted: he peeks out, sees
it's you, the leaf goes flying, and he gets brave about it - after that he
isn't scared of storms for a couple of hours. If nobody's there, he gets over
it by himself after a few minutes. He's never frightened at night, asleep, or
in a Study.

The lightning is a single bright bolt that flickers on and off - never a
flash of the whole screen.

## The weather where you are (firmware v68)

If you've given Geedo a place for the weather, his face follows the sky
there. Behind his eyes, now and then: rain falling, a storm with little
flickers of lightning at the edges (never a flash), fog drifting past, the
sun in a corner, stars on a clear night, clouds going over, heat shimmer
on a hot day, frost in the corners when it's freezing - and snow, as
before. And he reacts to it: a raindrop lands on his eye and he shakes it
off; on a warm sunny day his **pixel sunglasses** drop down and he's very
cool about it; in the cold he shivers; in the heat he wilts; thunder makes
him jump; in fog he squints and peers about. He does it when the weather
changes, and every so often while it lasts - never at night.

His eyes during tasks are a little taller too.

## His menu, and Desk Copter (firmware v67)

**Double-tap his button** and his menu opens: a card for each thing he can
do, and on every card a little moving picture of what it does — the game
playing itself, the trick he'll do, the time and the sky outside.

| | |
|---|---|
| **Tap** | The next card slides in (they go round) |
| **Hold** | A bar fills across the card's name. When it's full, let go and it happens. Let go sooner and nothing does |
| **Leave it** | A few seconds and he's himself again |

The cards: **DASH** and **COPTER** (his two games), **TRICK** (one of his
acts), **PARTY** (ten minutes of party — or, during one, STOP), **TIMER**
(hold, then pick 1, 2, 5, 10 or 25 minutes the same way — tap for the next,
hold to start), **TODAY** (the time and the weather; hold for his whole
weather card), **FACE** (switch between his eyes and the Doodle face),
**SOUND** (on or off), **NAP** (he sleeps until you tap him) and **ME**
(how good friends you are, his battery, his WiFi).

A double-tap has to be quick and come out of nowhere — two taps, then
nothing — so petting him never opens it by mistake. Holding ten seconds
still switches him off, menu or not.

**Desk Copter** is his second game: Geedo with a propeller on his head,
flying over the desk between pencils. **Click and he goes up; do nothing
and he sinks.** Fly through the gap between each pair of pencils for a point
— skim a pencil's point and it's `CLOSE!`, two. The desk and the pencils end
a flight; the top of the screen only bumps his head. Nothing happens until
your first click, so take your time. He keeps his record.

## Cartoon moves (firmware v65)

Geedo moves like a cartoon character now. Before he does something big he
winds up for it — a little dip before he jumps, a squeeze before his eyes
pop wide — and when he gets there he goes a touch too far and springs back.
A surprise is a proper take: down, POP, a frozen moment, then settling. When
he realises it's you coming home, he does a double take. His sneezes build
up, stall, and build up again before the big CHOO; his hiccups jolt him with
no warning at all; when he dozes off, his eyelids get heavier with every
blink. Even just looking around, a big look gets a little wind-up and
sometimes a blink on the way, the way a cartoon character turns its head.
All 25 of his acts were redone like this, with their sounds moved to match —
and since firmware v66 the Doodle face moves the same way: its whole face
squashes and stretches, hops and springs, its dots pop wide and settle, and
its blinks have a half-shut frame either side, like a pen-drawn cartoon.

## Task packs, and bigger eyes at work (firmware v64)

Four packs of new tasks open with a code, eight in each: **Sports** (shooting
hoops, bowling, putting, darts, archery, a skate ramp, penalties,
ping-pong), **Music** (a piano, a drum kit, a guitar, records, a xylophone,
a music box, a metronome, karaoke), **Makers** (knitting, sewing, pottery,
a jigsaw, a train set, a paper plane, a bird feeder, a kite) and **Games**
(dominoes, a house of cards, a marble run, a puzzle cube, a claw machine,
solitaire, dice, a spinning top). Each one opens with a code, like the other
packs. Once a pack is on him he works at its tasks like his others, at the
times of day they suit — karaoke and solitaire in the evening, the music box
and the records as he winds down for bed.

He has room for one task pack beside everything that comes free. For a
second one, remove a pack on his page first.

His eyes are bigger while he works, too: nearly as wide as his normal eyes,
and as tall as the space above a task allows.

## Doodle style (firmware v63)

Everything he does on his normal eyes, he now does on the Doodle face too,
drawn with the Doodle's pen. He sneezes, gets hiccups, chases a fly that
lands on his head and goes dizzy with spiral eyes. He plays peekaboo off
the side of the screen, dances with musical notes, does squats with his
tongue out, blows bubbles and gets a light-bulb idea. Pet him and he gets
heart eyes or star eyes, tickle him and he laughs until he cries, and while
you're away he gets lonely (a little frown and a tear), waits for you, gets
scared and hides below the bottom of the screen with just his eyes peeking
over. When he melts under your hand, little hearts float up.

## He misses you (firmware v62)

Geedo notices when you go and when you come back, and over a few days he
learns your timetable: when you leave for school or work and when you're
usually home, on weekdays and at weekends. It's saved, so he remembers it
even after being switched off, and if your timetable changes he picks up
the new one within a few days.

While you're out, he feels it. At first he just misses you a little. Around
the time you usually get back he wakes up and watches for you. If you're
late he gets worried and lonely, and if you're really late - or he's been
left on his own all day - he gets scared: he trembles, jumps at little
noises, calls out for you in his little beeps, and hides.

When you come back he tells you how it was: "right on time!", "you're
early!", "where were you?" - or, if he was scared, a huge relieved hello
with happy tears, heart eyes and his song. However long you were gone,
coming back is always the best bit of his day. He's never cross with you.

He doesn't worry at night - nights are for sleeping - and his mood never
drops below its usual floor. On battery he still goes into his deep sleep
after a few hours to save power, but he sets himself an alarm so he's awake
and waiting when you usually get home (not in Low Power Mode, which saves
every bit of battery it can).

## Feelings you can see (firmware v61)

Pet him and watch his eyes. Three or four pats and they turn into hearts,
beating, with little hearts floating up. Keep going and he gets stars in his
eyes. Hold your finger on him until he melts, and hearts float up for as
long as you stay. Tap him quickly - lots of little taps - and that tickles:
he screws his eyes up into > < and giggles until he cries. Tickle him three
times in a row, though, and it's all too much. And if he's had enough fuss,
he gives you a tired, droopy look and a bead of sweat.

He has three new acts of his own, too. He gets an idea (dot... dot... dot...
DING! - a light bulb). He remembers something funny and can't stop
giggling. And he daydreams, with hearts floating up - until he notices
you're watching, and goes shy and blushes.

## His daily routine (firmware v60)

His tasks follow the clock. He starts the morning with a little routine —
the sunrise or a shower, something hot to drink, breakfast, then the paper —
and does morning things until noon. Afternoons are for the beach, painting,
a game or a sandwich; evenings for cooking, the telly and popcorn; and the
two hours before his bedtime are a bath, brushing his teeth, and a story or
the stars before he nods off. His day goes by his own bedtime, so if you
change when he goes to bed and gets up, his whole day moves with it. A
"Rainy day" only happens when it really is raining, if he knows the weather.

## His own little acts (firmware v60)

Between tasks, every few minutes, he does something of his own for a few
seconds. A fly lands on him and he shakes it off, or claps his eyes shut on
it and it gets away. He sneezes, after a false start. He gets hiccups. He
spins himself dizzy and sees stars. He slides off the edge of his screen and
plays peekaboo. He knocks on the glass to see if anyone's there. He dances
to a tune of his own, does squats until he's sweating, nods off and jolts
awake (then checks nobody saw), watches bubbles float up, nearly falls over
balancing, and shows off a spin.

He picks them for the time of day and how he feels: quieter ones in the
evening, no dancing when he's in a low mood, and nothing at all at night or
while he's studying.

## His body and his voice (firmware v59)

His whole face moves now, not just his eyes. He hops when he wakes up and
when he's pleased to see you, nods, shakes his head, leans, wobbles,
bounces when he's delighted, jumps back when something surprises him and
droops when he's sad.

And he talks — in beeps, never words, with a feeling in every little
phrase: a "hel-LO", a happy chatter, a curious "hm?", a sleepy "mm-hm", an
"uh-HUH" and an "UH-uh". His eyes move with every syllable, so you can see
him talking even with his sound off. Every so often, by day, he says
something to himself.

## Other Geedos (firmware v59)

Put two Geedos near each other — a metre or two apart, across a desk — and
they notice. A hello and a hop the first time, and while they stay together
they chat now and then, taking turns, and sometimes join in with the same
task. From firmware v71 it happens over their WiFi radios, Geedo to Geedo,
with no router in between (before that it was Bluetooth). Every minute or
so each one listens for a moment, and they listen at the same moment
because their clocks agree, so both need their WiFi set up: that's where
the time comes from. What each one sends out says nothing about anyone: no
name, no owner, no place — only that a Geedo is there, how he feels and
what he's doing. A switch for it on the My Geedo page is coming.

**They play together (firmware v72).** A couple of minutes after two
Geedos meet, they play a game - rock paper scissors, or a laser battle -
and again every half hour or so. Each Geedo plays as himself, his own face
and his own little hands: he pumps his fist and throws rock, paper or
scissors, and above his head it says what he threw; in the laser battle
his hand is a finger-gun. Each screen shows only its own Geedo: put
them side by side the way the arrow on the title says, and the two screens
are the two players. In the laser battle a shot leaves one screen and
lands on the other. Click his button during a game to cheer him on (a
heart). The one who loses says GOOD GAME! and smiles. There is a
competitive mode too, with longer matches and each Geedo's record on his
screen.

**They feel together.** When one Geedo is sad - he misses you - or
frightened by a storm, his friend feels it too for a moment, and then asks
him for a game to cheer them both up. When one is delighted, a little of
it rubs off.

## He remembers you (firmware v59)

His mood lasts a day; this lasts. Every day you're there — a pet, a game, a
cable, his page — counts, and over the weeks he gets to know you: new
friends, then pals, good friends, close friends, and after about three
months of most days, best friends. It never goes down: away for a month, he
is just as pleased to see you.

He learns when you usually come. Around that time, if you haven't been yet,
he keeps glancing up — and when you arrive then, he's especially pleased.

## His days (firmware v59)

On New Year's Day and New Year's Eve, Valentine's Day, Halloween, Christmas
Eve and Christmas Day his first good morning is that day's, and all day
little things drift around behind his eyes: snow at Christmas, hearts on
Valentine's, bats at Halloween, sparkles for a new year. They only ever
appear in the dark around his face, never over it.

## Getting new animations

New animations land on Geedo **by themselves**. He checks the Hub every few
minutes, downloads anything new, and saves it to his internal storage so it
survives a power cut. Something new arrives inside a box: he shakes it, the
wrapping comes off, and he shows you what was in it.

Everything he comes with is built into him already (firmware v70). Make
your own in the Studio and publish it: a person looks at every animation
before it goes out, and once it's approved every Geedo picks it up within a
few minutes, with your name on it.

Everything on him keeps playing with the WiFi off, so he still works in the
car, on a trip, or when the internet is down.

### His own page

On your WiFi, Geedo serves a small page of his own. On it: everything on his
shelf with a tick beside it, his packs, and a place to drop an animation of
your own. Untick what you would rather he didn't play. Something that came
from the Hub gives its room back when you untick it, and comes down again at
his next check-in when you tick it back; what is built into him stays on him
either way.

His radio rests between check-ins, so the page is not always there. Plug him
in, open **Connect** on the Hub, and press **Bring his radio up**: it shows
the address (something like `http://192.168.1.42/`), and he keeps the radio
up for ten minutes after your last click there.

### Your own drawings

Draw something in the **Studio** and press **Try on Geedo** with him plugged
in: it goes down the cable, he checks it the way he checks everything (a
drawing that flashes too much is turned away), and he unboxes it. No cable
to hand? **Save the .bin** from the same window and drop it on his page.

Your own drawings stay on him for good, whatever the Hub does — the same as a
pack. Take one off from his page. When one is ready for every Geedo,
**publish it** from the same window.

---

## Code your own

Geedo has an ESP32-C3 inside, and you can put a sketch of your own on him
with the free Arduino IDE: draw on his screen, read his button, play his
buzzer. The [Code page](code.html) has his wiring, how to set up the
Arduino IDE, and five examples to start from (a message, a button counter,
a tune, blinking eyes and a reaction game), each with the `partitions.csv`
that keeps his animations safe. Keep him plugged in while your code is on
him, and keep his buzzer quiet (the examples show how).

When you're done, the [Firmware page](flash.html) puts Geedo back, with his
WiFi, animations, packs and name all still there.

## The Geedo Discord

Other owners hang out here:

**https://discord.gg/Tp6urXEMQd**

It's where new animation packs get announced, where you can show off what
you've drawn in the Studio, and where giveaways happen — pick up the
**Giveaways** role when you join and you'll get pinged when one starts.

---

## Charging

Plug in USB-C. The charge light on the board glows while charging and goes out
when full. Geedo runs happily while plugged in.

The moment you plug him in he flinches and looks down at the cable, and if
he's charging you get a little chime and his charging animation. Pull the
cable out and he looks down at where it was, puzzled (firmware v54; before
it, the charging animation could take a few seconds to come). When the
battery runs low he'll warn you with a low-battery animation and a
`LOW BATTERY` screen (at most once every minute and a half — he won't spam
you). If he does run completely flat he just switches off; plug him in and
he wakes.

---

## If something goes wrong

**Geedo is stuck on `FIRST-TIME SETUP` and GEEDO-Setup doesn't appear**
Some phones hide networks with no internet. Turn WiFi off and on, or look in
the full network list. Note that Geedo's setup network only runs 5 minutes
after switching on — restart him to reopen it.

**The setup page doesn't pop up after joining GEEDO-Setup**
Open a browser and go to `192.168.4.1` manually.

**`Fetch FAILED` / `check HUB`**
He's on your WiFi but can't reach the Hub. Usually the internet is down, or
you're on a network with a login page (school, café, hotel) — those block him.
He needs a normal home network. He'll keep retrying on his own.

**He connected before but not any more (you changed your WiFi password)**
Give him the new one from the My Geedo page on the Hub, with him on a USB
cable: under WiFi, pick the network and type its password.
On firmware before v48 you can also hold the button for 5 seconds: he erases
the old WiFi and reopens setup.

**Screen is blank / frozen**
Press RESET inside the case, or switch him off and on. If the screen stays
blank but he still appears on your WiFi, the display ribbon is probably loose.

**The new animations show no eyes**
They're tasks: the picture fills the bottom of the screen and leaves the top
for his own eyes, which firmware v57 or later draws live over it. On older
firmware he shows the picture with no face. The My Geedo page on the Hub shows
which firmware he has: he needs v57 or newer.

**He stopped playing some animations after a Hub update**
He has limited memory and loads as many animations as fit. If the library has
grown past what he can hold, later ones are skipped. This is a known limit —
see below.

**The screen says `Update failed` with a code**
He tried to install an update and something went wrong — he keeps retrying by
himself, so usually you can just wait. If it keeps happening, the code tells
support exactly where it broke:

| Code | Meaning |
|---|---|
| `D404` | The update file isn't on the server (bad publish) |
| `D-1` / other negative | Couldn't reach the server — WiFi or internet hiccup |
| `S...` | The server sent an empty file |
| `F...` | No room to stage the update |
| `W...` | Connection dropped mid-download (number = bytes he got) |
| `C...` | The downloaded file failed verification |

**Nothing above helped**
Switch him off and on again: hold the button ten seconds, let go at `NIGHT
NIGHT`, and tap him awake. If it's his WiFi, give it to him again from the
My Geedo page. (Before v48: hold the button 5 seconds to reset WiFi and set
him up fresh.) None of this loses his downloaded animations.

---

## Known limits on this revision

Being upfront about what this version can't do:

- **Limited animation memory.** Animations are held in RAM while playing.
  The library is close to the ceiling; past that, new animations are silently
  skipped rather than replacing old ones.
- **Captive-portal networks don't work.** Anything with a web login page
  (hotels, schools, cafés) will connect but never reach the Hub.
- **Updates are unsigned.** Firmware is fetched over HTTPS but not
  cryptographically signed, so Geedo trusts whatever the Hub serves.
