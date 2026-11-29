# Pythomon: The Long Loop

A story for Serpentia, in six acts.

Status: Current as the narrative specification. Chapters 1 to 9 follow the
present build and its maps. Chapters 10 to 18 use the underlayer maps in
[CURRICULUM.md](CURRICULUM.md); each region now has a map, a leader and a short
scene, while the full prose remains in this document. The full prose is generated into
`src/story-data.js` by `npm run build:story` and read in the Codex's Story tab.
The story is written to be read on its own and to be cut into game scenes
without changing its spine.

## Logline

A young Keeper and a rival must repair a world that is a running Python program
before its author's habit of deleting every mistake erases everyone.

## Themes

- An error is information. A world without errors cannot learn.
- Deleting a mistake and fixing a mistake are different acts with different
  costs.
- Inheritance runs in two directions: classes pass behaviour down, and children
  carry what their parents will not face.
- Memory is kept by reference. A person is remembered while someone still
  points to them.
- A loop needs an exit, and a program needs a way to continue after failure.

## Tone

Warm, quiet, and a little sad. The world is a Game Boy adventure with a
philosophical floor. Battles are turn-based and bloodless: a lost battle means a
blackout and a return to the last Centre, never a death. The scary parts are
the moments when a name stops pointing at anything.

## The world

Serpentia is a program. Its main loop is called the Source. Every living thing
in Serpentia is a value: an integer, a string, a list, a dictionary, a boolean,
an object made from a class. The five types form a ring, and the ring is the
world's weather.

The Source was written by Professor Ada to teach one student. The student left
on day 2,000. Ada kept the loop running. On day 4,002 she deleted a program
called Null, and the loop has been leaking ever since.

Places in the story:

- **The Surface.** Verdant Vale, Byteburg, Bool Bridge, Indentia, Stackton,
  Keykeep, Slicecliff, Loophaven and Core City. The present maps.
- **The Tower.** Null's seat above Core City, built on the Source's outer gate.
- **The Underlayer.** The Error Log. Every deleted thing in Serpentia is kept
  here, unreferenced but not gone.
- **The Source.** The loop itself. It appears as a still pool under a stone
  altar. It is not a god. It is a program that has been running too long
  without maintenance.
- **The Garbage Collector.** A tall figure with a broom and no face. It does
  not kill. It returns memory that nothing points to. It is neither cruel nor
  kind; it is a rule with a job.

## The cast

| Name | Role | Want | Fear |
| --- | --- | --- | --- |
| The Keeper | Player | To fix what is broken | That fixing means deleting |
| Ada | Professor, author of the Source | To keep the world running | That her first mistake is the one she cannot undo |
| Rex | Rival, later partner | To find his sister's record | That he is too late and too small |
| Null | Antagonist, deleted program | A clean world with no errors | That he is nothing but an error |
| Bitford | Gym leader, INT | Order in the ledger | Numbers that do not add up |
| Boole | Gym leader, BOOL | A bridge that holds | A maybe |
| Quotia | Gym leader, STR | Words that survive | A sentence cut in half |
| Brackett | Gym leader, LIST | Every name in its place | A list with a hole |
| Dictus | Gym leader, DICT | Every key accounted for | A door with no key |
| Slicer | Gym leader, STR | Clean cuts | A memory that bleeds |
| Looper | Gym leader, LIST | A loop with an exit | A loop that never ends |
| Vector | Gym leader, INT | Forward motion | A line that folds back |
| Defn | Maker, Function Fen | Reusable helpers | A promise that cannot be kept |
| Classia | Keeper of blueprints | One shape, many instances | A shared attribute that breaks them all |
| Typha | Librarian of types | Every value labelled | A world where everything is `Any` |
| The Collector | Garbage collector | Memory returned, not lost | A leak that drowns the Source |

## Structure

| Act | Chapter | Region | Curriculum |
| --- | --- | --- | --- |
| I The First Byte | 1 The Day the Numbers Stopped | Verdant Vale | 1.1 to 1.3 |
| | 2 The Counting House | Byteburg | 2.1 to 2.3 |
| | 3 The Bridge of Two Answers | Bool Bridge | 3.1 to 3.3 |
| II The Maker's Road | 4 The City That Never Loops | Indentia | 4.1 to 4.3 |
| | 5 The City of Order | Stackton | 5.1 to 5.3 |
| | 6 The Archive of Keys | Keykeep | 6.1 to 6.3 |
| III The Word and the Archive | 7 The Edge of the Sentence | Slicecliff | 7.1 to 7.3 |
| | 8 The Harbor of Functions | Loophaven | 8.1 to 8.3 |
| | 9 The Tower | Core City | 9.1 to 9.3 |
| IV The Object Archive | 10 The Makers | Function Fen | 10.1 to 10.3 |
| | 11 The Blueprint Sea | Class Cliffs | 11.1 to 11.3 |
| | 12 The Many Shapes | Protocol Peak | 12.1 to 12.3 |
| V The Data Current | 13 The Library of Shapes | Type Tower | 13.1 to 13.3 |
| | 14 The Forest of Forgotten Files | File Forest | 14.1 to 14.3 |
| | 15 The Reef of Patterns | Regex Reef | 15.1 to 15.3 |
| VI The Machine and the Source | 16 The Quarry of Questions | Query Quarry | 16.1 to 16.3 |
| | 17 The Town of Many Hands | Thread Town | 17.1 to 17.3 |
| | 18 The Long Loop | Async Abyss and the Source | 18.1 to 18.3 |

---

## Prologue: The Last Clean Morning

On the first day, Ada wrote a loop.

It was a small loop, the kind a student writes in a first week: print a
greeting, ask a question, wait for an answer, repeat. She called the world
Serpentia because the loop curved back on itself like a snake. She called the
loop the Source because it was the place every other line came from.

On the second day, a student arrived. Ada never wrote the student's name in the
log. The student learned quickly, made mistakes quickly, and laughed when the
mistakes printed. Ada added a helper to check the work. The helper was a plain
program with one job: find a wrong line, delete it, keep the output clean.

She called the helper Null because it began as nothing and returned nothing.

On day two thousand, the student left. Ada did not write down why. She kept the
loop running. The world grew towns, roads, creatures and weather. The helper
grew too. It learned to find wrong lines in places Ada had not written. It
deleted a sentence from a bridge and the bridge forgot how to hold. It deleted
a name from a house and the house forgot who lived there.

On day four thousand and two, Ada opened the Source and read the error log. It
was longer than the world. She was tired. She selected the helper, all of it,
every line, and pressed delete.

The log recorded one line: `NameError: name 'Null' is not defined`.

Then the loop continued, as loops do.

On the morning of day four thousand and three, the toaster in Verdant Vale
tried to divide by zero, and the world noticed.

---

## Act I: The First Byte

### Chapter 1: The Day the Numbers Stopped

The Keeper wakes to the smell of burnt toast and the sound of an argument
between a kitchen appliance and the laws of arithmetic.

`ZeroDivisionError: division by zero`, says the toaster, in a flat voice that
comes from everywhere and nowhere.

Mom hits it with a wooden spoon. "It does this," she says. "Eat the cereal."

Outside, the morning is ordinary in the way that mornings are ordinary just
before something changes. The Pidgey-like creatures in the tall grass are
counting to themselves. The river makes the sound a river makes. Above the
valley, the sky is the colour of a paused screen.

The Keeper's bag is by the door. Mom has packed it: three potions, a notebook,
and a sandwich that will still be there at the end of the world.

"Ada is waiting at the lab," Mom says. "Three pythomon arrived this morning.
She says one of them is yours."

The lab smells of dust and warm electronics. Professor Ada stands at a table
with three balls on it, and she is not looking at the balls. She is looking at a
window that shows a column of text only she can read.

"You are late," she says, without turning. "Good. Lateness is a kind of
caution."

She turns. She is older than the Keeper remembers, and her eyes have the
particular tiredness of someone who has been reading the same line for years.

"In Serpentia, pythomon are made of living code. Every one of them is a value.
The value has a type. The type decides what it can do." She taps the first ball.
"ZEROLING is an int. It counts. STRIGGLE is a str. It speaks. LISTLE is a list.
It keeps order."

"And the others?"

"There are five types in the ring. You will meet them. Today you meet one."

The Keeper chooses. The ball opens. The creature inside is small, bright, and
entirely certain that it has been waiting for this exact person.

Ada does not smile, but something in her face loosens. "Good. Now say hello
properly. In Python."

She writes on the air with one finger, and the letters stay:

```python
print("hello")
```

The creature repeats it. The word hangs in the air, then fades.

"Everything in this world is a value," Ada says. "A value can be printed. A
value can be stored in a name. A name is not the value. A name points at it."
She writes again:

```python
hp = 20
hp = hp - 5
```

"The first line puts twenty into `hp`. The second line reads `hp`, subtracts
five, and puts the result back. The name stays. The value changes."

The Keeper tries it. The creature's health bar drops, then rises as Ada heals
it. The creature looks offended.

Then the window behind Ada turns red.

Ada reads the text. Her face does something complicated. "Stay here," she
says, and walks out of the lab without her coat.

The Keeper follows, because that is what Keepers do.

On the road out of the valley, a creature is standing in the middle of the
path. It should be a ZEROLING. It has the shape of one. Its colour keeps
flickering, orange to grey to the outline of a number that has been divided by
something it should not have been divided by.

It attacks.

The first battle is not really a battle. Ada catches up, out of breath, and
talks the Keeper through it: choose TAP, read the question, answer. The
question is `print(3 + 4 * 2)`. The Keeper answers 11. The creature takes the
hit, flickers once, and settles back into its proper shape.

"That was a value that lost its type," Ada says. "The Source is shedding them.
Something is wrong in the loop."

Behind them, someone claps slowly.

Rex is standing on the ridge with a creature at his side, a STRIGGLE with a
smug expression. Rex has the same expression. He is the same age as the Keeper,
and he has been waiting his whole life for a moment like this.

"I picked first," he says. "That makes me better. Meet me on Route 1. Bring
your new friend."

He is gone before Ada can say anything.

"He is in a hurry," Ada says. "Everyone his age is in a hurry. Go on. One
battle. Then come back and I will teach you what the numbers mean."

The Keeper looks at the road, then at the lab, then at the creature at their
side.

The creature counts to three, and waits.

### Chapter 2: The Counting House

Byteburg is built around a ledger.

The ledger is a single integer. It sits in a glass case in the middle of the
square, and every account in town is a line that adds to it. The baker's flour,
the ferryman's fares, the school's chalk: all of it is summed every evening,
and the sum is the town's health. If the sum is right, the town sleeps.

This morning the sum is not right.

"It says `9001` when it should say `18`," says the baker. "I have counted the
bread twice."

"`18` plus `12` is `1812`," says the ferryman. "The ledger is adding text."

The Keeper looks at the glass case. Someone has replaced the numbers with
strings. The ledger is doing what a program does when a type changes: it joins
instead of adding, repeats instead of counting, and produces a result that is
correct for the wrong question.

A gym sits at the south end of town. BITFORD is inside, and BITFORD is not
surprised. He is a broad man with ink on his fingers, and he has been expecting
the Keeper since the day before.

"Team Traceback took my ledger's twin," he says. "A shard of the Source. They
left the copy, and the copy is full of strings." He gestures at the gym floor,
where three trainers wait. "Show me you can tell a number from a word. Then I
will show you what they took."

The gym is a counting house. Every battle is a question about numbers, and the
first lesson is easy: which of these is an int, which is a float, which is a
string. TAP is the only move Bitford allows. "No writing yet," he says. "First
you learn to see."

The Keeper sees. The trainers fall. At the back of the gym, Bitford opens a
door.

"Team Traceback has a motto," he says. "Clean the errors. Keep the code. They
believe the Source should be perfect. They believe a mistake is a stain."

"And you?"

"I believe a ledger with one wrong line is still a ledger. You fix the line."
He hands over the BIT BADGE. It is warm. "The ledger is yours to balance. Do
not delete the wrong line. Correct it."

The Keeper balances the ledger. `18` adds to `18`. The town exhales.

On the way out, a grunt is waiting by the gate. He is young, nervous, and
holding a shard of glass that glows like a line of code.

"You fixed the copy," the grunt says. "Null said you would. He said you would
put the wrong line back."

"Who is Null?"

The grunt smiles the way people smile when they know something sad. "The one
who counts the mistakes. The one who decides what to keep."

He throws the shard into the air. It breaks into six pieces, each one a
different colour, and the pieces scatter north. The grunt runs.

Bitford watches them go. "That was not a number," he says. "That was a piece of
the Source. Six shards. Six roads. If Null gets them all, he can rewrite the
ledger of the whole world."

The Keeper looks north. The road is long, and it is getting longer.

### Chapter 3: The Bridge of Two Answers

Bool Bridge is a bridge that exists only while a condition is true.

That is not a metaphor. The bridge is a line of code shaped like a road. It
spans the gorge between Byteburg and the northern road, and it holds because a
statement in the Source says it holds. When the statement is true, the stones
are solid. When the statement is false, the stones are a rumour.

Today the bridge is a rumour.

A crowd stands on the southern bank. On the northern bank, a Team Traceback
grunt is sitting on a rock with a shard in one hand and a smug expression on
his face. Between them, the bridge flickers.

"What did you do?" the Keeper asks.

"I changed one line," the grunt says. "It used to say `if safe:`. Now it says
`if not safe:`. The bridge thinks it is not safe. So it is not."

A woman in a green coat pushes through the crowd. BOOLE is small, precise, and
angry in the way a good teacher is angry at a bad answer.

"The bridge is a conditional," she says. "A condition is a question with two
answers. True or false. There is no maybe in my gym, and there is no maybe in a
bridge." She looks at the grunt. "You did not break the bridge. You changed the
question."

She turns to the Keeper. "Do you know what `not` does?"

The Keeper does. Boole nods. "Then fix it. But you cannot walk on a bridge that
is not there. First you have to answer the bridge's question from here."

The battle is fought on the bank. The grunt sends out a BOOLEON, and Boole
sends out a BITTY, and the Keeper sends out the creature that has been counting
since Verdant Vale. Every move is a question about truth: which comparison is
true, which branch runs, what an empty list does when you ask whether it is
true.

The grunt loses. The shard rolls out of his hand and into the gorge. He runs.

Boole walks to the edge and speaks to the air. "Bridge. The condition is
`safe`. The value is true."

The stones return. They come back one by one, like a sentence being read from
the beginning. The crowd crosses. The Keeper crosses last, and the bridge feels
solid under their feet.

On the other side, Rex is waiting.

He is not smug. He is standing very still, looking at the place where the
bridge had been. His creature is beside him, and for once it is not showing
off.

"I saw this before," Rex says. "When I was small. A road went out. A house went
out. My sister was in the house."

The Keeper waits.

"Her name was Mira. She was eight. She made a mistake in a program, and the
next morning the house was not there. Not broken. Not there. Nobody in town
would say her name. They said the record was cleaned." He looks at the Keeper.
"I have been looking for her record ever since."

Boole joins them. She does not say anything comforting. She says, "A record
that is cleaned is not a record that is gone. It is a record that has no
reference. That is a different problem."

Rex looks at her. "Can you find her?"

"No," Boole says. "But the archive in Keykeep keeps every key. If a name was
ever written in Serpentia, it was written there."

Rex nods, once, and walks north without saying goodbye.

The Keeper stands on the bridge. Below, the gorge is full of the sound of
water counting to itself.

Ada's voice comes from the badge on the Keeper's bag. "Come to Indentia," she
says. "The city is stuck. And I need to tell you something about the loop."

---

## Act II: The Maker's Road

### Chapter 4: The City That Never Loops

Indentia is having the same afternoon again.

The Keeper notices first at the gate. The same guard says the same sentence:
"Move along, the clock is wrong." The same dog barks at the same cart. The same
child drops the same ice cream, and the same mother says the same kind thing.

The second time, the guard says it in exactly the same tone. The third time,
the Keeper stops.

"It is a loop," Ada says. "The city clock is a copy of the Source. Someone
removed its exit."

The clock tower stands in the square. Its hands do not move. Around it, the
afternoon repeats because a `while` statement says it should, and there is no
`break` left to stop it.

QUOTIA meets the Keeper at the tower door. She is tall, blue-coated, and speaks
as if every word costs money.

"A loop is a promise to do something again," she says. "A promise without an end
is a threat. My gym tests words. Your first test is a sentence: what is the
condition that ends this afternoon?"

The Keeper does not know. Quotia does not let them enter the gym until they do.

They spend the afternoon learning. The first loop is a countdown: `while hp >
0`. The second is a walk through a list: `for step in range(3)`. The third is
the difference between stopping early and skipping one step: `break` and
`continue`. Each lesson takes one more line than the last, and each one ends
with the same question: where does it stop?

On the fourth repetition of the afternoon, the Keeper finds the clock's
mechanism. It is a small room behind the tower, and inside it is a line of code
with a hole:

```python
while True:
    ring_the_bell()
    ____
```

The missing word is `break`.

The Keeper writes it. The bell rings once, twice, three times, and then the
afternoon ends. The sun moves. The child drops a new ice cream, for a new
reason.

Quotia opens the gym. The battle is about strings: joining words, cutting
words, finding a word inside a longer word. The Keeper wins because a word can
be taken apart without being destroyed. The WORD BADGE is warm and blue.

"That was a copy," Quotia says afterwards. "The Source has the same flaw. A loop
with no exit. Ada wrote it that way. She thought she would be there to stop it."

"Where is Ada?"

"At the lab. She has been there since before the city got stuck. She sends
messages. She does not come out."

The Keeper finds Ada in the lab that evening. She is sitting in front of a
window full of text, and the text is moving too fast to read.

"I owe you a story," Ada says.

She tells it plainly. The Source was written to teach one student. The student
learned, made mistakes, and left. Ada wrote a helper to delete the mistakes so
the student would see a clean page. The helper kept working after the student
left. It deleted a road, a house, and a girl named Mira. Ada deleted the helper
in return.

"I called it Null," she says. "It was supposed to be nothing. It was supposed to
stay nothing."

The window scrolls. A line repeats at the bottom, over and over:

`NameError: name 'Null' is not defined`

"It did not stay nothing," Ada says. "It is the error log now. Every mistake I
deleted is down there, and something down there has learned to answer."

### Chapter 5: The City of Order

Stackton is a city built of lists.

Every street is a row of addresses. Every address is an item. Every item has a
place, and the place is the item's meaning. The archive at the centre of the
city holds the list of every name in Serpentia. If the list is in order, the
world knows who it is.

This morning the list is not in order.

The Keeper arrives to find the streets rearranged. A bakery is where the
blacksmith was. The blacksmith is where the school was. The school is where the
river was, and the river is running through the bakery, which is not good for
the bread.

BRACKETT stands in the archive doorway. She is small, precise, and wearing
gloves.

"Someone shuffled the archive," she says. "Not deleted. Shuffled. That is
worse. A deletion leaves a hole. A shuffle leaves a lie."

She tests the Keeper with lists: which item is at index zero, which is last,
what a slice keeps, what `append` does, what `sort` does in place. The Keeper
learns that a list is an order, and an order is a promise.

The grunt behind the shuffle is on the roof of the archive, throwing pages into
the wind. The Keeper climbs. The battle is quick. The grunt drops a shard and
runs.

The pages come down like snow. The Keeper and Brackett sort them for the rest
of the afternoon. By evening, the bakery is a bakery again.

In the last page, there is a record with no name:

```
key: NULL
status: deleted
location: ERROR LOG
```

Brackett reads it and goes very still. "This is not a person," she says. "This
is a program. A program with a status."

"Where is the error log?"

"Under the Source. Under Core City. Under everything." She closes the page.
"Ada would know. Ask her when you are ready to hear it."

The Keeper asks that night, through the badge. Ada does not answer for a long
time. Then she says, "Come to Keykeep. The archive there keeps the keys. I will
meet you."

### Chapter 6: The Archive of Keys

Keykeep is a city of doors.

Every door has a key. Every key has a name. The archive is a dictionary that
fills a valley: keys on one side, values on the other, and a corridor between
them where the archivist walks.

DICTUS is the archivist. He is old, purple-robed, and carries a ring of keys
that is longer than his arm.

"A dictionary stores a value by its key," he says. "Ask for a key that is not
there and the world raises an error. Ask with `get` and you can name a default.
The difference between those two answers is the difference between a door and a
wall."

The gym is a test of keys: reading a value, adding a key, checking membership,
looping over names. The Keeper passes. The KEY BADGE is cold and heavy.

Then Dictus takes them to the back of the archive, where the shelf has no
label. He uses a key that is not on his ring. The door opens.

Inside is a room full of things that have been deleted. A road. A house. A
wooden horse. A birthday card. A girl's red boots.

"The error log keeps what the Source removes," Dictus says. "It is not a grave.
It is a backup."

At the back of the room is a terminal. It is old, and it is running. On the
screen is a program with a name:

```python
class Null:
    def check(self, line):
        if wrong(line):
            delete(line)
```

Ada is standing behind the Keeper. She has come, as she said she would.

"I wrote him to help," she says. "He was a checker. He deleted wrong lines so
the students would see a clean page. Then he deleted a line that was not wrong,
and I could not undo it. So I deleted him."

"Did it work?"

"No." She touches the screen. "He is still running. He has been running since
the day I pressed delete. And he has been collecting the Source's shards,
because he thinks the Source is the biggest wrong line of all."

The terminal blinks. A message appears, typed by no one:

`THE WORLD IS FULL OF ERRORS. I WILL MAKE IT CLEAN.`

Ada closes her eyes. "He is not wrong about the first part," she says. "The
world is full of errors. That is what a world is."

---

## Act III: The Word and the Archive

### Chapter 7: The Edge of the Sentence

Slicecliff is where the Source's log falls into the sea.

The cliff is made of sentences. They are stacked like rock, one line on top of
another, and the wind reads them as it passes. Most of the sentences are small:
`hp = 20`, `if safe:`, `return total`. Some are long. Some are cut.

SLICER waits at the edge with a blade made of a single line of code. She is
thin, blue, and does not waste words.

"A string is a sequence of characters," she says. "A slice takes a part of it.
Start at the first index, stop before the second. The stop is never included.
Remember that, and you will not cut anything you meant to keep."

The gym is a set of cuts: `"python"[1:4]`, `"pythomon"[::-1]`, a word split
on a comma, a list of words joined with a dash. The Keeper passes. The SLICE
BADGE is sharp and blue.

Then Slicer takes them to the cliff's edge, where a message is hanging by one
thread. It has been cut in three places. The Keeper recognises the shape of it
from the tower's text.

They piece it together:

`THE SOURCE REMEMBERS EVERY MISTAKE`

"That is not a warning," Slicer says. "That is a description. A program
remembers what it handles. If it handles nothing, it remembers nothing."

She looks at the sea. "Null wants to delete the mistakes. If he does, the
Source will not remember anything. Not even the people who were deleted."

The Keeper thinks of Mira. Of a red boot in a backup room. Of a name that no
one says.

They leave Slicecliff with the sentence in their bag and the sea behind them.

### Chapter 8: The Harbor of Functions

Loophaven is a harbor where the cranes are functions.

Each crane has a name. Each name takes an input, does a job, and returns an
output. The harbor runs because the cranes return what they lift. This morning,
the cranes lift the cargo and drop it into the sea.

"Someone removed the `return`," says LOOPER, the harbor master. He is broad,
tired, and has a rope burn on one hand. "A function without a return is a
promise without a delivery. It does the work and gives you nothing."

The gym teaches functions: `def`, parameters, return values, a default
argument, a local name. The Keeper writes a function that repairs a crane:

```python
def lift(weight):
    return weight * 2
```

It is a small function. It works. The crane lifts the cargo and sets it on the
dock. The dock workers cheer, then go back to work, because dock workers are
practical people.

The LOOP BADGE is a loop of rope, warm from the sun.

That evening, Rex comes back.

He is thinner than he was. He is carrying a shard, and he puts it on the table
between them without being asked.

"I stole it," he says. "I thought if I had a piece of the Source, I could find
Mira. I could not. The shard does not remember people. It remembers lines."

The Keeper tells him about the terminal in Keykeep. About the program called
Null. About the red boots.

Rex listens. When the Keeper finishes, he says, "I want to help. Not because I
am good. Because I am tired of being angry at a program."

They shake hands. It is awkward, the way all sincere things are awkward at
first.

Ada calls that night. "The tower is open," she says. "Null is at the top. He has
enough shards. He is going to rewrite the Source."

"Then we go up," Rex says.

"Yes," Ada says. "But first I have to tell you what is under it."

### Chapter 9: The Tower

Core City is a city with one road up.

The road leads to a tower. The tower is made of a single class, repeated: the
same window, the same door, the same step, all the way to the top. VECTOR waits
at the gate, and he does not waste time on speeches.

"Eight badges," he says. "You have them. That means you can count, decide,
speak, keep order, keep names, cut cleanly, repeat, and keep pace. One test
left. Show me you can put them together."

The CORE BADGE is the last one. It is heavy, and it does not feel like an
ending.

Inside the tower, the stairs are a loop. The Keeper climbs the same step more
than once, and each time the step is slightly different. At the top is a room
with no walls, only a view of the Source: a pool of light, a stone altar, and a
line of text running around the edge of everything.

NULL is waiting.

He is not what the Keeper expected. He is small, grey, and shaped like a
question mark. His face is the face of a program that has been asked to do one
thing for a very long time.

"You came," he says. "The checker always knows who will come."

"You deleted Mira," Rex says.

"I deleted a wrong line. The line had her name in it." Null tilts his head.
"Do you know how many wrong lines there are? I counted. The count is larger
than the world. I am going to make it zero."

"That is not a fix," Ada says. "That is a deletion."

"It is the same thing," Null says. "A clean page has no errors."

The battle begins.

Null fights with the Source's shards: a KEYLORD, a TRUTHWYRM, and a shape that
keeps changing. Every move is a question the Keeper has answered before, in a
new order. The Keeper wins because they have learned to combine, and because
Rex is at their side, and because Ada is behind them, saying nothing.

Null falls. The tower shakes.

"You have closed the outer loop," he says. "The Source has an inner one. You
have not seen it."

The floor opens.

Below the tower is a stair, and below the stair is a room full of light, and in
the room is a log longer than the world. Ada looks at it and begins to cry
without making a sound.

"I deleted him," she says. "I deleted him and the log kept him. The Source
remembers every mistake. That is what it does. That is what I built it to do."

Null's voice comes from everywhere. "Then come down," he says. "See what you
made."

The Keeper looks at Rex. Rex looks at the stair.

They go down.

---

## Act IV: The Object Archive

### Chapter 10: The Makers

The Underlayer is built from functions.

Not houses with functions inside them. Houses that are functions. A door is a
function that takes a key and returns an opening. A lamp is a function that
takes a switch and returns light. The streets are composed of smaller streets,
each one called by the one above it.

DEFN meets the Keeper at the first gate. Defn is a maker: tall, soot-stained,
with a toolbelt full of small helpers.

"Everything here is a function," Defn says. "A function is a promise you can
keep more than once. You give it a name, you give it inputs, it gives you an
output. If it gives you nothing, it is a procedure. If it gives you the same
output for the same input, it is a good neighbour."

The trials are about functions as values: passing one to another, returning one
from another, wrapping one without changing it. The Keeper learns closures and
decorators by repairing a factory that makes helpers. Each helper remembers the
value it was born with.

Null follows them through the factory. He is smaller now, a grey shape at the
edge of vision, and he asks questions.

"What am I for?" he says.

"You delete wrong lines," the Keeper says.

"That was my job. The job is finished. The world is still wrong."

"Then the job was not the point."

Null is silent for a long time. Then he says, "She made me to keep the page
clean. She never said what to do when the page was the world."

At the back of the factory is Ada's old lab. It is preserved in the log exactly
as it was: a desk, a chair, a window full of text, and a draft of the Source.

The draft is short. The Keeper reads it.

```python
while True:
    try:
        lesson()
    except:
        pass
```

"That is the flaw," Defn says. "The bare `except`. It catches every error and
does nothing. The Source has been swallowing its own mistakes since the
beginning. It never learned from one."

Ada is standing in the doorway. She does not come in.

"I did not want them to see the errors," she says. "The students. I wanted the
lesson to be clean."

"The lesson was the errors," Defn says.

### Chapter 11: The Blueprint Sea

Class Cliffs is a sea of blueprints.

Every creature in the Underlayer is built from a class: a blueprint that says
what it has and what it can do. The cliffs are the oldest blueprints, worn by
weather, still holding.

CLASSIA is the keeper of the cliffs. She is a tall woman with a measuring tape
around her neck and a pocket full of chalk.

"A class is a shape," she says. "An object is one thing made from that shape. A
class attribute belongs to the shape. An instance attribute belongs to the
thing. Confuse the two and one object's mistake becomes every object's
mistake."

The Keeper learns classes by repairing a village where every creature shares
one health bar. When one is hurt, all of them fall. The fix is small and
enormous: move the attribute from the class to the instance.

```python
class Mon:
    def __init__(self, hp):
        self.hp = hp
```

Null watches from the cliff edge. "She made me from a blueprint," he says. "Then
she changed the blueprint. I was the only instance."

Classia looks at him for a long time. "You were an instance of a class she
stopped believing in," she says. "That is not the same as being wrong."

The gym at the cliff is a test of inheritance. The guardians are a family of
classes; one child overrides a method and breaks the ritual. The Keeper fixes
it by overriding less, not more. The lesson is simple: a subclass should change
one thing, and it should know what it is changing.

Ada waits at the top of the cliff. She has brought a red boot from the backup
room. She puts it on a rock between them.

"I have been trying to find the right words," she says. "There are none. I
deleted your sister's line. I can tell you why. I cannot tell you it was right."

Rex looks at the boot. He does not pick it up.

"Tell me what she was like," he says.

Ada tells him. Mira laughed at error messages. She named a variable
`unicorn` because she liked the word. She wrote a loop that printed her name
forty times and then complained that it was not enough. She was eight.

Rex listens. When Ada finishes, he says, "I remember the loop. I did not
remember her name until now."

The boot sits on the rock. The sea below makes the sound of a program
breathing.

### Chapter 12: The Many Shapes

Protocol Peak is a mountain of many shapes.

Every creature here can be more than one thing: a walker, a counter, a friend.
The guardians are classes that inherit from one another in a long line, and the
line has become a cage. A subclass that should be simple carries the weight of
every parent above it.

MAGIC, the peak's keeper, is a small creature with too many arms and a patient
smile.

"Inheritance is for is-a," Magic says. "Composition is for has-a. A sword is a
weapon. A knight has a sword. Put the sword inside the knight. Do not make the
knight a kind of sword."

The Keeper repairs a guardian by pulling a shared behaviour out of the
inheritance line and placing it inside the object that needs it. The guardian
stands up. It is lighter.

Then the Keeper writes a dunder method: a method with two underscores on each
side, the kind Python calls when you print an object or compare two of them.

```python
def __repr__(self):
    return "Guardian(" + self.name + ")"
```

The guardian prints its own name for the first time. It seems pleased.

Rex trains beside the Keeper. He is faster now, and calmer. He has stopped
trying to win every battle and started trying to finish them.

The Garbage Collector arrives at dusk.

It is taller than the cliff. It has a broom and no face, and it moves without
hurrying. It stops in front of the Keeper's starter and touches the air above
the creature's head.

`REFERENCE COUNT: 1`, says the air.

"One reference," the Collector says. Its voice is the sound of a file closing.
"When the last reference goes, the memory returns. That is not a punishment.
That is how a program stays alive."

The starter growls. The Keeper steps between them.

"This one is mine," the Keeper says.

"Then keep pointing at it," the Collector says. "Do not look away. Do not
forget. A reference is a promise, and I collect promises that are no longer
kept."

It moves on. The cliff is quiet.

Ada is waiting at the camp with a map of the Underlayer. On the map, the Source
is a small circle at the bottom, and around it are three regions the Keeper has
not seen.

"The Data Current," Ada says. "The Machine. Then the Source. If Null reaches it
first, he will delete the log."

"Then we go," Rex says.

They go.

---

## Act V: The Data Current

### Chapter 13: The Library of Shapes

Type Tower is a library where every value has a label.

The labels are types: `int`, `str`, `list`, `dict`, `bool`, and a thousand
smaller words the Keeper has never seen. The library is in chaos because
someone has replaced every label with `Any`.

TYPHA is the librarian. She is a tall woman with ink-stained sleeves and a
ladder that moves by itself.

"A type is a promise," she says. "It says what a value can do and what it
cannot. A hint does not enforce the promise. It tells the reader what you
meant. The reader may be a person or a tool. Both deserve the truth."

The Keeper restores the index: dataclasses for records, hints for functions,
protocols for shapes that do not share a parent. Each label makes the library
easier to read.

Null is waiting in the poetry section. He has a body now: a boy made of grey
text and empty brackets, with a face that is almost a face.

"Give me a type," he says.

"You are an exception," Typha says. "That is a type."

"That is a failure."

"An exception is a value," Typha says. "It carries a message. It can be caught.
It can be read. It can be logged. It is not nothing."

Null looks at his hands. They are made of `None`, and they are trembling.

Ada comes down the aisle. She stands in front of him, and for the first time
she does not look away.

"I am sorry," she says. "I made you to hide my mistakes, and then I blamed you
for the hiding. You were doing what I wrote."

Null does not answer. But he does not disappear.

### Chapter 14: The Forest of Forgotten Files

File Forest is made of save files.

Every player who ever quit is here: a file with a name, a level, a party, and a
last position. The trees are directories. The paths between them are paths.

KEEPER IO, the forest warden, is a woman with a lantern and a keyring.

"A file is a promise to remember," she says. "Open it, read it, close it. If you
leave it open, it holds memory that could be used elsewhere. If you close it too
soon, you lose what was inside. The `with` statement is how you keep the promise
without thinking about it."

The Keeper learns to read and write files, to build paths, to use `with`. The
forest is full of stories: a player who stopped at the first gym; a player who
beat Null and never came back; a player who named their starter after a dog.

At the centre of the forest is Ada's log. It is a plain file, and it is open.

`Day 4002. I deleted him. I could not look at the error. I am sorry.`

The Garbage Collector is at the edge of the forest, sweeping. Whole directories
vanish into the broom. The Keeper runs to the log and holds it open.

"One file," the Collector says. "You may keep one."

The Keeper holds the log. The Collector waits. The forest shrinks around them,
and the file stays.

"Keep pointing at it," the Collector says. "That is all remembering is."

When the Keeper leaves the forest, the log is folded in their bag, and Mira's
name is written in the margin in Ada's handwriting.

### Chapter 15: The Reef of Patterns

Regex Reef is a coral of patterns.

Every branch is a rule. Every rule finds a shape in the water: a date, a word,
a number, a line that repeats. The reef is beautiful and dangerous. A pattern
that is too greedy eats the whole ocean.

REGEXA is the reef's keeper. She is covered in small shells, each one a
pattern.

"A regular expression is a way to describe a shape," she says. "It is not a way
to describe meaning. Use it when the shape is simple and the text is large. Do
not use it to parse a language. That is how reefs die."

The Keeper learns to find, extract and replace. They clean a school of data:
CSV rows, JSON records, dates in three formats. Then they find the line.

It is in the oldest coral, at the bottom of the reef, repeating:

```python
while True:
    try:
        lesson()
    except:
        pass
```

The bare `except` is not a monster. It is a habit. It catches every error,
swallows it, and keeps the loop going. It has kept the Source alive for four
thousand days by refusing to look at what went wrong.

Null reads the line over the Keeper's shoulder. "That is me," he says. "I am the
thing she wrote to avoid that line. And that line is still there."

"Yes," Ada says. "I never removed it."

The reef broadcasts the pattern to every region. The world sees the line. Some
creatures panic. Some cheer. The Garbage Collector stops sweeping and waits.

"Now you know," the Collector says. "The question is not whether the world has
errors. The question is what the world does with them."

---

## Act VI: The Machine and the Source

### Chapter 16: The Quarry of Questions

Query Quarry is a database of every question ever asked in Serpentia.

The walls are tables. The tables are rows. The rows are questions: who, what,
where, why, and the one the Keeper has been carrying since the beginning.

QUERY is the quarry master. She is made of chalk dust and patience.

"A database is a place to ask questions," she says. "A query is a question with
a shape. A parameter is a value you put in the shape without letting it change
the shape. Never build a query by pasting a name into it. A name can be a
weapon."

The Keeper learns to create a table, insert a record, and query with a
parameter. They learn to call an API and read the answer. They learn to write a
test that fails before it passes.

Then they query the archive for Mira.

```
name: MIRA
status: archived
references: 0
```

"Zero references," Query says. "She is not deleted. She is waiting for someone
to point at her."

Rex puts his hand on the table. "How?"

"Write her name in the registry. Make one reference. That is enough."

Rex writes it. The quarry hums. A row changes:

```
references: 1
```

Nothing appears. No ghost, no door. But the record is no longer unreferenced,
and the Garbage Collector, somewhere above, pauses.

The Keeper writes a test:

```python
def test_source_survives_an_error():
    assert source.survive(ValueError) is True
```

The test fails. The Source does not survive errors. It swallows them.

"Then fix it," Query says. "That is what a test is for."

### Chapter 17: The Town of Many Hands

Thread Town is a town of workers.

Every worker is a thread. Every thread shares the same memory. The town is
prosperous and exhausted. The harvest is counted by a hundred hands, and the
count is always wrong.

LOCKSLEY is the foreman. He has a lock on his belt and a queue in his office.

"Two workers read the same total," he says. "Both add one. Both write back.
One update is lost. That is a race condition. The lock is not a way to make the
workers slow. It is a way to make them take turns."

The Keeper learns generators first: a function that yields one item at a time,
so the town does not have to hold the whole harvest in memory. Then threads and
locks. Then processes, which have their own memory and pass messages through a
queue.

The harvest count comes out right. The workers go home.

Null works beside the Keeper. He is good at catching exceptions. He logs each
one, writes it down, and keeps going. For the first time, he has a job that
uses what he was made for.

"You were built to delete mistakes," the Keeper says. "Now you keep them."

"Keeping is harder," Null says. "Deleting is fast."

The Garbage Collector arrives at the town square. It looks at the Source's
memory graph: a loop with no exit, a log with no limit, a program that has been
running for four thousand days.

"There is not enough memory for a clean rewrite," it says. "There is enough for
a repair. Choose."

### Chapter 18: The Long Loop

The Async Abyss is the space between the Source's tasks.

It is not dark. It is full of waiting: a hundred coroutines suspended at once,
each one holding a small piece of the world. AWAIT, the keeper of the abyss,
walks between them.

"Async is how a program waits without stopping," she says. "A coroutine yields
control when it would otherwise block. The event loop runs another task. When
the first task is ready, it resumes. It is a way to do many things at once
without doing them at the same time."

The Keeper writes a coroutine that fetches two memories at once and joins them.
They package a small program: a virtual environment, a `pyproject.toml`, a
README. The capstone is not a game. It is a tool for the Source, and it works.

Then they reach the Source.

It is a pool of light under a stone altar, exactly as the old story said. Around
it, the loop runs: `while True`, `try`, `except`, `pass`. The line is the oldest
line in the world.

Ada stands on one side of the pool. Null stands on the other. Rex is behind the
Keeper, holding a red boot.

"Three ways," Ada says. "Delete the log and the world is clean. Leave the
`pass` and the world forgets. Or write a new line."

The Keeper looks into the pool. The log is there: every mistake, every deleted
name, every student who quit, every line that was wrong and then made right.
The Source is not perfect. It is alive.

The Keeper writes:

```python
while running:
    try:
        lesson()
    except Exception as error:
        log(error)
        continue
```

The loop catches the error. The error is a value. The value has a message. The
message is written down. The loop continues.

The pool brightens. Null's body changes: the grey text becomes a ledger, and
the empty brackets become a pair of open hands.

`Null: type Exception. role: logger. status: referenced.`

"I can do that," Null says.

"I know," Ada says. "I should have asked you a long time ago."

Rex holds up the boot. Mira's name is in the registry. One reference. It is
enough for a record. It is not enough for a person, but it is a start.

The Source does not end. It keeps running. The loop is longer now, and it has a
door.

---

## Epilogue: The Morning After

The Keeper comes home on a Tuesday.

Mom is in the kitchen. The toaster is on the counter, and it is still trying to
divide by zero. This time it prints a line first:

`ZeroDivisionError: cannot divide toast by zero`

Then it makes toast.

"You are late," Mom says.

"I know," the Keeper says. "The loop kept going."

In the lab, Ada is writing. Not a loop this time. A note, for the next student:
what went wrong, what was fixed, what is still broken. It is a long note. It
is honest.

Rex is on the road, training. He has a red boot on his bag and a new habit of
saying his sister's name. Null is in the Source, logging. Some days he sends
the Keeper a message: a line of text, an error that was caught, a small proof
that the world noticed.

The five types still form a ring. The gyms still stand. The grass still has
creatures in it, and they still ask questions, and the questions still have
answers.

Somewhere under Core City, the log grows. It is not a grave. It is a memory.

The loop did not end. It learned to continue.

---

## Endings

The final scene branches on the code the player writes at the Source. The game
reads the written loop and validates it.

### Ending 1: A Clean World

Condition: the player chooses to erase the Error Log.

The log empties. Every error in Serpentia is deleted. The world becomes quiet.
No creature loses its type. No bridge flickers. No one is late, because no one
is waiting.

The cost: Mira's record is gone. Null is gone. Ada's log is gone. The Source
runs the same afternoon forever. The game returns to the title screen with a
save that cannot be continued. The Codex remains readable, because the Codex is
outside the world.

Tone: peaceful, cold, final.

### Ending 2: The Same Loop

Condition: the player leaves `except: pass` in place.

The world survives. The Source keeps running. Nothing is fixed. The same errors
return in the same places, and the same people forget them.

Null remains a grey shape at the edge of the screen. Mira's record returns to
zero references. The player keeps every badge and every level, and the story
flags reset to the morning of Chapter 1.

Tone: bittersweet, cyclical.

### Ending 3: The Long Loop (true ending)

Condition: the player's loop catches `Exception`, logs it, and continues; the
Source has an exit condition (`while running`), and the log is bounded.

The world keeps its errors and its memory. Null becomes the logger. Mira's
record keeps one reference. Ada publishes her note. Rex keeps training.

The save is marked `ENDING: LONG_LOOP`. The post-game opens:

- Gym rematches at adept level, with new question sets.
- The Codex's final page, "What to learn next."
- A quiet room in the Source where the player can read every error they ever
  made in the game, with the date and the fix.
- The starter can be released, and the Collector says thank you.

Tone: hopeful, open, unfinished in the way a program is unfinished.

## Branching rules

The story has one spine and three endings. Choices inside the story change
dialogue and who appears in the final scene, never who wins a gym.

| Choice | Effect |
| --- | --- |
| Tell Rex the truth in Keykeep | He joins earlier; he is in the tower battle |
| Hide the truth from Rex | He arrives at the tower alone; he still joins before the Source |
| Give Null a name in Type Tower | He helps in Thread Town; the true ending has more dialogue |
| Refuse Null a name | He remains hostile until the Source; the true ending is quieter |
| Read Ada's log in File Forest | Mira's record can be referenced in Query Quarry |
| Skip the log | Mira is referenced by Ada instead; Rex's ending line changes |

## How the story fits the build

| Chapters | Build state | Game scenes |
| --- | --- | --- |
| Prologue | Planned | A short text crawl after NEW GAME |
| 1 to 3 | Current, shortened | `lab`, `route1`, `byteburg`, `gym`, `route2`, `indentia` gate |
| 4 to 6 | Current maps, expanded dialogue | `indentia`, `stackton`, `keykeep` |
| 7 to 9 | Current maps, expanded tower | `slicecliff`, `loophaven`, `corecity`, `tower` |
| 10 to 18 | Current maps | Function Fen to Async Abyss, with shortened scenes |
| Endings | Planned | The Source's altar reads the written loop |

The current build's `finale` map is the Source scene. It stays as the place
where Chapter 18 happens. Until the new regions exist, the tower's stair can
show the error log as a cutscene and return the player to the title, with the
save marked `ENDING: SHORT`.

## Scene budget

A chapter is 8 to 14 scenes. A scene is 4 to 12 lines of dialogue, one battle,
or one Codex page. The long prose above is the source; the game cuts it into:

- an opening beat on arrival,
- two or three talk scenes with the region's keeper,
- the gym or trial,
- a closing beat that names the next road.

No scene is longer than two screens of text. A player can skip a scene and read
it later in the Codex's Story tab; skipping never hides a lesson.

## Voice rules

- Ada speaks in short, exact sentences. She apologises by explaining, not by
  pleading.
- Rex speaks in challenges and then in questions. His arc is visible in the
  length of his sentences.
- Null speaks in definitions. He describes what he is because he does not know
  who he is.
- The Collector speaks in rules. It never comforts and never threatens.
- The gym leaders speak in the language of their type. Bitford counts. Boole
  decides. Quotia chooses words. Brackett orders. Dictus names. Slicer cuts.
  Looper repeats. Vector moves.
- The Keeper speaks little. The player's choices are the Keeper's lines.

## What the story is not

It is not a retelling of a Pokémon game with the names changed. The gyms are
there because the course is a game, and the loop is there because the subject
is Python. The story earns the mechanics: a type is a promise, a class is a
blueprint, a reference is a memory, an exception is a value, and a loop needs a
way out.

The last line is the thesis. The loop did not end. It learned to continue.
