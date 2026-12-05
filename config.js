// PROTOTYPE - NOT FOR PRODUCTION
// Question: Does a snake-run harvest plus a tap-and-upgrade orchard keep people coming back at home?
// Date: 2026-12-01
// Every tuning value lives here, each with value, min, max and step. The game reads them live
// through tune.<name> (index.html); the tweak panel, an add-on, writes them back here.
window.CONFIG = {
  seed: 1, // every gameplay random call reads rng(), seeded from this (or ?seed= in the address)
  volume: { value: 0.5, min: 0, max: 1, step: 0.05 },

  // ---- Screen and touch
  max_pixel_ratio: { value: 2, min: 1, max: 4, step: 0.5 },     // draw at most this many device pixels per screen pixel (3x phones draw at 2x)
  button_guard: { value: 0.2, min: 0, max: 1, step: 0.05 },      // seconds a fresh screen ignores button touches (a finger already there)
  hold_delay: { value: 0.35, min: 0.1, max: 2, step: 0.05 },     // holding a buy button: seconds before it starts repeating
  hold_every: { value: 0.08, min: 0.03, max: 0.5, step: 0.01 },  // ...then it buys again every this many seconds

  // ---- Tapping the tree
  tap_base: { value: 1, min: 1, max: 10, step: 1 },              // apples per tap before upgrades and vitamins
  bites_per_level: { value: 1, min: 1, max: 10, step: 1 },       // Bigger Bites: apples added per tap per level
  milestone_first: { value: 10, min: 2, max: 100, step: 1 },     // Bigger Bites level of the first tap-power jump
  milestone_second: { value: 25, min: 3, max: 200, step: 1 },    // ...the second jump; after it each jump is at milestone_step times the last level
  milestone_step: { value: 2, min: 1.2, max: 5, step: 0.1 },     // 10, 25, 50, 100, 200 ...
  milestone_mult: { value: 2, min: 1, max: 5, step: 0.5 },       // tap power multiplier of the first two jumps
  milestone_mult_big: { value: 3, min: 1, max: 10, step: 0.5 },  // ...of the third
  milestone_mult_huge: { value: 3, min: 1, max: 20, step: 0.5 }, // ...of every jump after that
  crit_chance: { value: 0.01, min: 0, max: 0.2, step: 0.005 },   // chance a tap (yours or a helper's) is a critical crunch
  crit_mult: { value: 50, min: 2, max: 500, step: 1 },           // ...paying this many taps

  // ---- Prices: each buy costs (growth) times the last
  cost_growth: { value: 1.14, min: 1.02, max: 2, step: 0.01 },   // shared price growth for upgrades and helpers
  early_growth: { value: 1.07, min: 1.01, max: 2, step: 0.01 },  // ...but the first early_levels buys of Bigger Bites and helpers grow only this much
  early_levels: { value: 10, min: 0, max: 100, step: 1 },
  bites_cost: { value: 5, min: 1, max: 1000, step: 1 },          // Bigger Bites first price
  juicy_cost: { value: 150, min: 1, max: 5000, step: 5 },        // Juicier Runs first price
  juicy_max_level: { value: 5, min: 1, max: 50, step: 1 },       // Juicier Runs levels at most
  juicy_growth: { value: 1.6, min: 1.02, max: 3, step: 0.01 },   // Juicier Runs price growth
  slow_cost: { value: 400, min: 1, max: 50000, step: 10 },       // Steady Pace first price (loop 2)
  life_cost: { value: 1500, min: 1, max: 100000, step: 50 },     // Extra Life first price (loop 2)
  life_growth: { value: 6, min: 1.5, max: 20, step: 0.5 },       // Extra Life price growth (it is strong)
  help_cost: { value: 5000, min: 1, max: 500000, step: 100 },    // Longer Help first price (loop 3)

  // ---- Helpers: bought bursts that auto-tap for a few seconds (one burst of each at a time)
  snacklet_cost: { value: 25, min: 1, max: 1000, step: 1 },      // Snacklet first price
  snacklet_rate: { value: 8, min: 1, max: 60, step: 1 },         // Snacklet taps per second
  snacklet_time: { value: 4, min: 1, max: 20, step: 0.5 },       // Snacklet burst seconds
  carus_cost: { value: 600, min: 1, max: 50000, step: 10 },      // Carus with a basket first price (loop 2)
  carus_rate: { value: 16, min: 1, max: 80, step: 1 },           // Carus taps per second
  carus_time: { value: 5, min: 1, max: 20, step: 0.5 },          // Carus burst seconds
  cart_cost: { value: 8000, min: 1, max: 500000, step: 100 },    // Apple Cart first price (loop 3)
  cart_rate: { value: 32, min: 1, max: 150, step: 1 },           // Apple Cart taps per second
  cart_time: { value: 6, min: 1, max: 20, step: 0.5 },           // Apple Cart burst seconds
  help_per_level: { value: 1, min: 0.5, max: 5, step: 0.5 },     // Longer Help: seconds added to every burst per level
  helper_max_stack: { value: 3, min: 1, max: 20, step: 1 },      // buying a working helper stacks it: up to this many layers, each tapping its full rate
  helper_level_every: { value: 10, min: 2, max: 100, step: 1 },  // every this many buys of a helper (in a loop) is a new helper level...
  helper_level_mult: { value: 1.5, min: 1, max: 10, step: 0.5 },   // ...multiplying its taps by this

  // ---- Golden apple: falls now and then; a tap starts a frenzy
  golden_first: { value: 20, min: 1, max: 300, step: 1 },       // seconds before the first golden apple of a visit
  golden_every_min: { value: 40, min: 5, max: 300, step: 5 },    // seconds before the next golden apple, at least
  golden_every_max: { value: 70, min: 5, max: 600, step: 5 },    // seconds before the next golden apple, at most
  golden_stay: { value: 7, min: 2, max: 20, step: 0.5 },         // seconds it waits on the lawn
  frenzy_mult: { value: 5, min: 2, max: 20, step: 1 },           // tap value multiplier during a frenzy
  frenzy_time: { value: 8, min: 2, max: 30, step: 1 },           // frenzy seconds

  // ---- Appetite: taps (yours and helpers') fill it; full opens a Snack Run
  appetite_first: { value: 15, min: 1, max: 200, step: 1 },      // taps to fill it the very first time
  appetite_taps: { value: 40, min: 1, max: 500, step: 1 },       // taps to fill it for the first run of a loop after that
  appetite_growth: { value: 1.6, min: 1, max: 4, step: 0.05 },   // each run in a loop needs this many times the taps of the last
  appetite_cap_bursts: { value: 5, min: 1, max: 50, step: 1 },   // ...but from late_from_loop on, never more taps than this many bursts of the best helper unlocked

  // ---- Snack Run (the snake)
  run_cols: { value: 12, min: 8, max: 20, step: 1 },             // board width in cells (portrait)
  run_rows: { value: 17, min: 10, max: 28, step: 1 },            // board height in cells
  start_speed: { value: 6, min: 2, max: 14, step: 0.5 },         // cells per second at the start
  speed_per_apple: { value: 0.35, min: 0, max: 2, step: 0.05 },  // cells per second added per whole apple
  max_speed: { value: 12, min: 4, max: 25, step: 0.5 },          // cells per second, the cap
  slow_per_level: { value: 0.06, min: 0.01, max: 0.35, step: 0.01 }, // Steady Pace: speed gained per apple taken off per level
  slow_max_level: { value: 4, min: 1, max: 10, step: 1 },        // Steady Pace levels at most
  life_max_level: { value: 2, min: 1, max: 5, step: 1 },         // Extra Life levels at most (lives per run)
  start_length: { value: 4, min: 2, max: 10, step: 1 },          // segments Sera starts with
  ready_time: { value: 0.8, min: 0, max: 3, step: 0.1 },         // seconds before Sera moves
  // A run multiplies the pool: apples the tree gave (taps, helpers) since the last run (the club version's values)
  bite_share: { value: 0.015, min: 0, max: 0.5, step: 0.005 },   // each bite pays this share of the pool
  apple_share: { value: 0.035, min: 0, max: 1, step: 0.005 },     // finishing an apple adds this share of the pool
  big_apple_mult: { value: 3, min: 1, max: 10, step: 0.5 },      // finishing a big apple pays this many times more
  run_floor_taps: { value: 60, min: 0, max: 1000, step: 5 },     // the pool is never smaller than this many taps' worth
  run_floor_secs: { value: 120, min: 0, max: 600, step: 5 },      // ...and never smaller than this many seconds of the current apples per second
  juicy_per_level: { value: 0.25, min: 0.05, max: 3, step: 0.05 }, // Juicier Runs: run harvest multiplier added per level
  run_combo: { value: 1.2, min: 1, max: 2, step: 0.05 },         // each snack of a run pays this many times the one before (apple 10 pays x5.2)
  golden_run_chance: { value: 0.1, min: 0, max: 1, step: 0.01 }, // chance a run (from the third) is a golden run
  golden_run_mult: { value: 5, min: 1, max: 50, step: 0.5 },     // ...where everything pays this many times
  big_apple_size: { value: 3, min: 2, max: 4, step: 1 },         // the 10th and 20th apples are this many cells across
  no_corner_until: { value: 5, min: 0, max: 50, step: 1 },       // apples eaten up to which no apple lands in a corner
  corner_margin: { value: 3, min: 1, max: 6, step: 1 },          // cells from two walls that count as a corner
  swipe_px: { value: 12, min: 4, max: 40, step: 1 },             // finger travel (CSS px) that registers a turn
  revive_time: { value: 1.6, min: 0.5, max: 5, step: 0.1 },      // seconds of the Carus-to-the-rescue card
  revive_safe: { value: 1.2, min: 0.3, max: 3, step: 0.1 },      // seconds Sera waits after reviving
  crash_delay: { value: 0.7, min: 0.2, max: 2, step: 0.1 },      // seconds of crash before the harvest card

  // ---- The big snack (jackpot) and club tokens
  jackpot_at: { value: 10, min: 3, max: 30, step: 1 },           // the big snack is this run's Nth and 2Nth (Sweet Tooth brings it sooner)
  // Club tokens and the claim card, single run, as in Sera's Apple Snack (for everyone)
  award_silver_at: { value: 10, min: 1, max: 50, step: 1 },      // apples in one run for Silver Tier Gamer: Apple Snacker
  award_gold_at: { value: 20, min: 1, max: 50, step: 1 },        // apples in one run for Gold Tier Gamer: Doctor Chaser
  award_diamond_at: { value: 30, min: 1, max: 80, step: 1 },     // apples in one run for Diamond Tier Gamer (and diamond snacklets for good)

  // ---- Carus's check-up (the reset) and the loops
  max_loops: { value: 24, min: 3, max: 99, step: 1 },            // final loop: the game ends with a completion card after check-up 24
  loop_goal: { value: 1000000000, min: 100, max: 1e15, step: 100 },  // apples earned in loop 1 to open the check-up
  loop_goal_mult: { value: 12, min: 2, max: 100, step: 1 },      // each loop's goal is this many times the last
  // Loops before late_from_loop play exactly like the club version; from it on the goals grow more gently
  late_from_loop: { value: 5, min: 2, max: 20, step: 1 },        // first loop with the gentler goal, the bigger check-ups (into it) and the run cap
  loop_goal_mult_late: { value: 3, min: 1.5, max: 100, step: 0.5 }, // from late_from_loop on, each loop's goal is this many times the last
  vitamin_power: { value: 0.5, min: 0.3, max: 1, step: 0.05 },   // check-ups leading into late loops: vitamins = floor((apples this loop / vitamin_div) ^ this); square root before
  vitamin_div: { value: 40000, min: 10, max: 1e7, step: 10 },   // vitamins gained = floor(sqrt(apples this loop / this))
  vitamin_bonus: { value: 0.2, min: 0.05, max: 5, step: 0.05 },  // each vitamin adds this to the multiplier on everything
  keep_bites_share: { value: 0.2, min: 0, max: 1, step: 0.05 },  // a check-up keeps this share of Bigger Bites levels: a head start for the next loop
  // Loops never end: after the last new content, each loop is a bigger goal for more vitamins.

  // ---- The clinic (stage 2): opens at this loop; patients are the snacks, the blue heart replaces the golden apple
  clinic_from_loop: { value: 6, min: 2, max: 20, step: 1 },      // loop the clinic opens: stage 1 is loops 1-5, the clinic (stage 2) is 7 loops, 6-12
  patient_scale: { value: 0.8, min: 0.4, max: 1.2, step: 0.05 },  // patient size in runs, against an apple
  // Patient Crew (helper): a crow hides the stethoscope in the tree; patients arrive one by one and shake it
  crew_cost: { value: 500000, min: 1, max: 1e12, step: 1000 },  // Patient Crew first price
  crew_rate: { value: 100, min: 1, max: 300, step: 1 },           // taps per second with all five shaking
  crew_size: { value: 5, min: 1, max: 5, step: 1 },              // patients who come
  crew_crow: { value: 1, min: 0.2, max: 3, step: 0.1 },          // seconds of the crow flying in, before any shaking
  crew_arrive: { value: 0.7, min: 0.1, max: 3, step: 0.1 },      // seconds between patients arriving
  crew_time: { value: 8, min: 2, max: 30, step: 0.5 },           // burst seconds
  crew_bonus_taps: { value: 150, min: 0, max: 2000, step: 10 },  // "Got it!": the falling stethoscope pays this many taps' worth
  // The teddy and the blue heart
  teddy_throw: { value: 0.9, min: 0.2, max: 3, step: 0.1 },      // seconds the heart flies from the teddy's window
  bigheart_cost: { value: 3e7, min: 1, max: 1e15, step: 1000 },  // Big Heart first price (clinic loop +1)
  bigheart_wait_cut: { value: 0.15, min: 0, max: 0.3, step: 0.01 }, // Big Heart: heart waits shorter by this share per level
  bigheart_frenzy_add: { value: 2, min: 0, max: 10, step: 0.5 },  // Big Heart: frenzy seconds added per level
  bigheart_max_level: { value: 3, min: 1, max: 6, step: 1 },
  // Find the Teddy (clinic loop +2): it hides once a loop; finding it gives every helper a free burst
  teddy_after_min: { value: 90, min: 5, max: 1200, step: 5 },    // seconds into the loop it hides, at least
  teddy_after_max: { value: 300, min: 5, max: 1800, step: 5 },   // ... at most
  teddy_stay: { value: 8, min: 2, max: 30, step: 0.5 },          // seconds it peeks before slipping away
  teddy_retry: { value: 60, min: 5, max: 600, step: 5 },         // seconds before it peeks again if missed (until found)
  second_cost: { value: 4e8, min: 1, max: 1e16, step: 1000 },    // Second Opinion first price (clinic loop +2)
  second_per_level: { value: 0.1, min: 0.02, max: 0.25, step: 0.01 }, // Second Opinion: share fewer taps for each run
  second_max_level: { value: 4, min: 1, max: 8, step: 1 },
  // Sweet Tooth and the mystery patient (clinic loop +3)
  sweet_cost: { value: 5e9, min: 1, max: 1e17, step: 1000 },     // Sweet Tooth first price
  sweet_max_level: { value: 2, min: 1, max: 5, step: 1 },        // each level brings the big snack one sooner (10/20 -> 9/18 -> 8/16)
  mystery_mult: { value: 3, min: 1, max: 20, step: 0.5 },        // the mystery patient (the big snack from then on) pays this many times more
  // Double Dose (clinic loop +4): every Nth snack of a run pays more
  dose_cost: { value: 6e10, min: 1, max: 1e18, step: 1000 },     // Double Dose first price
  dose_every: { value: 5, min: 2, max: 10, step: 1 },            // every this-many-th snack is a double dose
  dose_per_level: { value: 1, min: 0.5, max: 5, step: 0.5 },     // ... paying x(1 + this per level)
  dose_max_level: { value: 3, min: 1, max: 6, step: 1 },
  // Check-up Plus (clinic loop +5): more vitamins
  checkplus_cost: { value: 7e11, min: 1, max: 1e19, step: 1000 }, // Check-up Plus first price
  checkplus_per_level: { value: 0.1, min: 0.02, max: 0.5, step: 0.01 }, // vitamins from a check-up +this share per level
  checkplus_max_level: { value: 5, min: 1, max: 10, step: 1 },
  clinic_growth: { value: 4, min: 1.5, max: 20, step: 0.5 },     // price growth of the clinic upgrades
  // Team Call (clinic loop +6): every idle helper at once, cheaper
  team_discount: { value: 0.2, min: 0, max: 0.8, step: 0.05 },   // share off the sum of their prices

  // ---- The garden (stage 3): the awareness path, loops 13-20. Pink ribbons on the left (October),
  // blue moustache ribbons on the right (November). The clinic's upgrades and gates stay on.
  garden_from_loop: { value: 13, min: 2, max: 40, step: 1 },     // loop the garden opens: bare at +0, decorated from +1, golden from +4
  // Ribbon pops in the bushes: pink = stronger taps and appetite, blue = faster helpers, both = the United Stand
  pop_first: { value: 15, min: 1, max: 120, step: 1 },           // seconds into a garden visit before the first pop
  pop_every_min: { value: 7, min: 1, max: 60, step: 0.5 },       // seconds between pops, at least
  pop_every_max: { value: 14, min: 1, max: 120, step: 0.5 },     // ... at most
  pop_stay: { value: 4.5, min: 1, max: 15, step: 0.5 },          // seconds a pop waits in the bushes
  pop_pair_chance: { value: 0.4, min: 0, max: 1, step: 0.05 },   // chance pink and blue pop together (a United Stand chance)
  pink_time: { value: 8, min: 1, max: 30, step: 0.5 },           // pink rose: seconds of stronger taps
  pink_tap_mult: { value: 3, min: 1, max: 20, step: 0.5 },       // ... taps (yours and helpers') pay this many times
  pink_appetite: { value: 0.25, min: 0, max: 1, step: 0.05 },    // ... and this share of Sera's appetite fills at once
  blue_time: { value: 8, min: 1, max: 30, step: 0.5 },           // blue moustache: seconds of supercharged helpers
  blue_helper_mult: { value: 3, min: 1, max: 20, step: 0.5 },    // ... helpers tap this many times as fast
  united_window: { value: 3, min: 0.5, max: 10, step: 0.5 },     // tap pink and blue within this many seconds: the United Stand
  united_time: { value: 6, min: 1, max: 30, step: 0.5 },         // United Stand: frenzy seconds
  united_taps: { value: 200, min: 0, max: 5000, step: 10 },      // ... a shower worth this many taps
  united_run_mult: { value: 2, min: 1, max: 10, step: 0.5 },     // ... and the next run pays this many times
  // Ribbon Booth (helper, garden loop +0): taps, and catches the pops you miss while it works
  booth_cost: { value: 3e7, min: 1, max: 1e15, step: 1000 },     // Ribbon Booth first price
  booth_rate: { value: 150, min: 1, max: 1000, step: 1 },        // taps per second
  booth_time: { value: 6, min: 1, max: 30, step: 0.5 },          // burst seconds
  // Weeds in runs: bump one and Sera stops; eating a treat turns the nearest weed into flowers
  weed_after: { value: 8, min: 1, max: 40, step: 1 },            // the first weed sprouts after this many treats in a run, then one after each treat
  weed_after_late: { value: 5, min: 1, max: 40, step: 1 },       // ... from garden loop +2, sooner
  weed_spread_every: { value: 7, min: 1, max: 60, step: 0.5 },   // from garden loop +2, a weed spreads to a cell beside it this often (seconds)
  weed_max: { value: 6, min: 1, max: 20, step: 1 },              // weeds on the board at most
  weed_bonus: { value: 0.5, min: 0, max: 5, step: 0.05 },        // flowers pay this share of the treat's bonus
  // Early Screening (garden loop +1): shows where the next treat grows; treats pay more
  screen_cost: { value: 3e12, min: 1, max: 1e22, step: 1000 },   // first price
  screen_bonus: { value: 0.25, min: 0, max: 2, step: 0.05 },     // treats pay +this share per level
  screen_max_level: { value: 3, min: 1, max: 10, step: 1 },
  // Stronger Together (garden loop +2): a bigger, longer United Stand
  together_cost: { value: 1e13, min: 1, max: 1e22, step: 1000 },
  together_per_level: { value: 0.5, min: 0, max: 5, step: 0.1 }, // United Stand shower and seconds +this share per level
  together_max_level: { value: 4, min: 1, max: 10, step: 1 },
  // Blooming Orchard (garden loop +3): the check-up keeps more Bigger Bites; more crunches
  blooming_cost: { value: 3e13, min: 1, max: 1e22, step: 1000 },
  blooming_keep_add: { value: 0.05, min: 0, max: 0.3, step: 0.01 }, // Bigger Bites kept at a check-up +this per level (20% -> 35% at 3)
  blooming_crit_add: { value: 0.005, min: 0, max: 0.05, step: 0.001 }, // critical crunch chance +this per level
  blooming_max_level: { value: 3, min: 1, max: 10, step: 1 },
  // Stache Power (garden loop +4): golden runs come more often; helper levels multiply more
  stache_cost: { value: 1e14, min: 1, max: 1e22, step: 1000 },
  stache_golden_add: { value: 0.035, min: 0, max: 0.2, step: 0.005 }, // golden run chance +this per level (1 in 10 -> about 1 in 6 at 2)
  stache_level_add: { value: 0.25, min: 0, max: 2, step: 0.05 }, // helper level multiplier +this per level
  stache_max_level: { value: 2, min: 1, max: 6, step: 1 },
  // Awareness Walk (helper, garden loop +5): a parade that calls another helper now and then
  walk_cost: { value: 3e10, min: 1, max: 1e18, step: 1000 },     // first price
  walk_rate: { value: 250, min: 1, max: 2000, step: 1 },         // taps per second
  walk_time: { value: 8, min: 1, max: 30, step: 0.5 },           // burst seconds
  walk_call_every: { value: 3, min: 0.5, max: 20, step: 0.5 },   // seconds between its calls (each starts one other helper's burst)
  // Spread the Word (garden loop +6): more vitamins for every run this loop
  spread_cost: { value: 1e15, min: 1, max: 1e22, step: 1000 },
  spread_per_run: { value: 0.01, min: 0, max: 0.2, step: 0.005 }, // vitamins +this share per run this loop, per level
  spread_max_runs: { value: 50, min: 1, max: 500, step: 1 },     // runs counted at most
  spread_max_level: { value: 3, min: 1, max: 10, step: 1 },
  garden_growth: { value: 4, min: 1.5, max: 20, step: 0.5 },     // price growth of the garden upgrades

  // ---- Coming back
  away_rate: { value: 0.25, min: 0, max: 5, step: 0.05 },        // taps' worth per second earned while away
  away_cap: { value: 7200, min: 60, max: 86400, step: 60 },      // seconds of away time counted at most
  away_min: { value: 60, min: 0, max: 3600, step: 10 },          // seconds away before the gift shows
};
