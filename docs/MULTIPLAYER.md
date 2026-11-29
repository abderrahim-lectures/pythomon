# Multiplayer

Status: Current, Planned. A hotseat quiz duel, full versus hotseat, async challenge links, a Trystero challenge room and an experimental networked versus battle are current. Stronger-refereed browser-only P2P is planned. The project targets GitHub Pages only; server-based rooms are out of scope.

Pythomon is single-player today. This document describes multiplayer options
that fit its static GitHub Pages deployment, the deterministic randomness they
need, and an order in which to build them. Every multiplayer behaviour below
is planned. [ARCHITECTURE.md](ARCHITECTURE.md) describes the current game;
[TESTING.md](TESTING.md) describes the tests these features will need.

## The static-hosting constraint (Decision)

Pythomon ships as static files. GitHub Pages serves those files and runs no
application code, keeps no session and stores no repository secret.
[GITHUB_HOSTING.md](GITHUB_HOSTING.md) owns the deployment details. Multiplayer
starts from four facts:

- The browser can keep data in `pythomon.save.v1` and can make outbound
  connections.
- No project server can be assumed. A shared room needs either peer-to-peer
  transport or a service hosted outside Pages.
- The client bundle and the static question bank are public. A player can read
  any answer, rule or seed that ships in them.
- The AI key in `pythomon.ai.v1` is personal browser data and must never appear
  in a challenge link, room message, save or export;
  [PRIVACY_AND_SECURITY.md](PRIVACY_AND_SECURITY.md) owns that rule.

The options below run from least to most infrastructure; only the last adds a
server.

## Hotseat (Current, Planned)

A lightweight hotseat duel is current through `players=2` on a challenge link.
Two players share one device and alternate questions; the question screen title
names the active player and the result screen compares their scores.

Full versus hotseat is current through `2P VERSUS` on the title menu. Each
player brings a fixed three-creature party. On a turn the active player chooses
FIGHT, SWITCH or FORFEIT; FIGHT asks a Python question about the opponent's
type; a correct answer lands the move; a wrong answer spends the turn. The
battle labels PLAYER 1 and PLAYER 2, tracks both parties and ends when one party
faints or forfeits.

A shared co-op run is current through `2P CO-OP`: one party, alternating
question labels on every battle move. A fuller session screen with names and
custom parties is planned.

## Asynchronous seeded challenges (Current)

This is the lightest remote mode. A challenge link carries the topic, tier, kind, question count and seed in the query string. Each player opens the link and plays the same question sequence offline, at any time. The page needs no connection after it loads.

Example: `?challenge=1&topic=int&tier=novice&kind=mc&n=5&seed=42`

The challenge scene uses the built-in bank, not live AI. It shows one question at a time through the PC screen, then a result screen with the score, elapsed time and a share code such as `PYT-INT-4/5-38s-42`. The browser owns the result, so the code is evidence of play rather than proof; that suits a warm-up or homework. The token names the bank version implicitly, because a different bank can produce a different challenge.

## Trystero room (Current, experimental)

`src/net.js` adds a two-player room over Trystero's WebRTC data channels and
public signalling. The host opens a room and publishes the topic, tier, kind,
count and seed as shared room state; the peer joins by code, receives the same
configuration, and both play the same static-bank challenge. Each player
publishes a score, and the result screen shows the peer score when it arrives.

Host: `?room=ABC123&host=1&topic=int&tier=novice&kind=mc&n=4&seed=42`
Peer: `?room=ABC123`

The async challenge link remains the fallback when signalling, NAT or a school
firewall blocks the room. The room is experimental: public signalling is
outside the project's control, and the automated two-peer test is opt-in with
`ROOM_TEST=1`.

Networked versus is also experimental. Host:
`?room=CODE&host=1&mode=versus`; peer: `?room=CODE&mode=versus`. The host owns
the canonical party HP, turn and winner. Each side picks its own question in
its browser, grades it locally, and sends the action to the host; the host
applies damage, switching, forfeit and the turn toggle. The model is
host-refereed for state, with trusted peer grading; it is cooperative and not
cheat-proof. The automated test is opt-in with `NETBATTLE_TEST=1`. Stronger
refereeing, masked questions and a server-side Python runner are planned.

WebRTC crosses many home networks through STUN, but symmetric NAT, school
firewalls and some VPNs need a TURN relay. That relay is a server, with
bandwidth cost and a privacy trade: relayed traffic hides peer addresses,
direct traffic exposes them. Host migration is out of scope; when the host
leaves, the room ends.

## Server-based rooms (Out of scope)

Pythomon targets GitHub Pages, and the project does not deploy or operate an
application server. PartyKit, Colyseus and similar authoritative rooms are
listed here only as alternatives a different project might consider. They
would require a second deployment target, monitoring, a server-side Python
runner and anti-cheat policy, all outside this project's scope.

The in-browser host model already covers the cooperative case: the host keeps
the public battle state, and peers send actions. Stronger refereeing for
competitive play would need masked questions and host-side grading, still in
the browser; a trusted server is not part of the plan.

## Deterministic randomness (Current)

A shared seed only works when every random choice is reproducible. `src/core.js` now exposes `PM.rng` with `seed`, `next`, `int`, `pick`, `chance` and `fork`. Every gameplay draw goes through it, including the encounter roll, species weight and level in `src/world.js`, the damage roll and enemy move in `src/battle.js`, option shuffling in `src/pc.js`, and question selection. The only remaining `Math.random()` call is the initial seed in `src/core.js`.

The challenge link seeds `PM.rng` before it builds the question list. AI-generated questions are excluded from seeded play, because a live batch cannot be reproduced. Render-only effects keep frame-based motion, so a water animation cannot change a battle.

## Turn protocol and host authority (Planned)

The host keeps the canonical state: seed, turn number, active player, party HP,
question queue and grading result. A first protocol would use these messages:

- `hello`: a joining client sends name and game version.
- `start`: the host sends seed, roster and mode.
- `question`: the host sends the turn number and a masked question: no answer
  index, accepted fills or test expectations.
- `answer`: the active client sends turn number, sequence number and answer.
- `grade`: the host sends correctness, explanation, damage and the public
  state after the turn.
- `sync`: the host sends a full public snapshot to a joining client.
- `end`: the host sends the result.

The host rejects an answer for the wrong turn, wrong player or stale sequence
number, and ignores duplicates. For a code question it runs the submission
through `PM.py.run` and sends the result. Clients never apply damage or choose
the next question locally. A per-question deadline would let the host pass a
stalled turn; the exact limit is open.

Host authority is software trust. The host browser can still cheat, and a
modified client can read the public bank. The protocol prevents accidental
desynchronisation and casual tampering between honest players.

## Cheating and network limits (Planned)

- On Pages the client code and static bank are readable, so a determined
  player can find an answer without solving the question.
- Peer host authority stops a client from moving another player's turn or
  editing damage. It does not stop a modified host from inventing a result.
- Asynchronous result codes are honour-system evidence. They suit formative
  classroom use and should not carry a grade.
- Only an authoritative server can referee a competitive match. It still needs
  a private item pool or fresh variants, because the public bank is readable,
  and a sandboxed runner for code.
- WebRTC may fail behind symmetric NAT, school firewalls or VPNs. TURN relaying
  fixes many of those cases and adds a server and bandwidth cost.
- Room messages carry only the public state needed to render a turn: names,
  answers and results, with no account ids, keys or local save contents.

## Recommendation (Current, Planned)

Build in this order:

1. **Current:** the seeded generator replaced `Math.random()` in gameplay.
2. **Current:** the hotseat quiz duel, co-op battle labels and full versus mode.
3. **Current:** asynchronous seeded challenge links.
4. **Current, experimental:** the Trystero challenge room and networked versus,
   with the asynchronous link as the fallback.
5. **Out of scope:** a PartyKit or Colyseus server. The project stays on GitHub
   Pages and uses browser-only rooms.

All implemented stages fit the static build. Trystero adds real-time play
without changing hosting. No server is part of the project.
