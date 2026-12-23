# Code from others

`ps_regex`: the package `regex` of Blood 0.0.19 (MIT, `ps_regex/LICENSE`) without its tests, for psychoscript alone, under a name of its own so that
both can be in one program. Taken from Blood's package cache with every `regex.` made `ps_regex.`. Changes, all in `pcre.blood` and `pcre/`:
`PcreMatcher.scratch_for`, `PcreScratch.allow` and `spent` say how much a search may take and how much it took, `PcreMatcher.size` how long a program
is. Upstream one search may take a quarter of a second or more, and tells nobody. Go back to Blood's own when it can do this.

`psychoscript`: the JavaScript engine pages, agents' programs and automations run in. The Blood sources of
[anomalyco/psychoscript](https://github.com/anomalyco/psychoscript) (`blood/psychoscript/src` at commit 430022e, without its tests), MIT. `interpreter-support.md`
lists what it supports. Change it only where Vampi needs it, and list each change here so that a newer version can be taken in.

Changes:

- `package.blood` takes `ps_regex` from here; the code says `ps_regex.` where upstream says `regex.`.
- `src/durable.blood` is new: `ps.hold`, `ps.Held.settle/save/fork/logs`, `ps.thaw`, `ps.trouble`. A run stops at host
  calls that are answered later, on the typed and labeled interface.
- `src/api.blood`, `src/host.blood`: `ps.Return.Later { id }` answers such a call.
- `src/api.blood`: a value too large to copy out to the host is refused. What did not fit was left out without a word.
- `src/snapshot.blood`, `src/snapshot/decode.blood`: a snapshot is read with the labels and TypeScript setting of its run
  (`snap_from_bytes_as`); with labels on, the program went on at the wrong instruction.
- `src/builtin/json.blood`: writing JSON checks the limits as it goes, so an object whose parts are shared cannot run for ever.
- `src/host.blood`: looking for forgotten promises in arguments visits shared parts once, and sees through labels.
- `src/vm.blood`: with a time limit, the clock is also looked at after every built-in that was given or made
  something large, and not only every 4,096 instructions.
- `src/vm/ops.blood`: with a heap limit, `+` on texts that together are too long throws "Invalid string length", as
  elsewhere. It cut the result without a word and spent the time to copy it again and again.
- Labels held on in more places, all proven by `packages/spell/washing_tests.blood`:
  - `src/labels.blood`: labels that a native cannot keep on its answer are reported to `Host.decide` as a `builtin`
    decision named `conversion` ("spilled"), before the next host call and at the end. Walks over shared parts visit each
    once. Values put into a `Map`, `includes` on a labeled array, `new Set(...)` and `new Map(...)` keep their labels.
  - `src/vm.blood`, `src/vm/ops.blood`: an engine error, a conversion to text or number, a loose comparison and a
    property that converts what it is given (`url.hash = x`, `bytes[0] = x`) report the labels they lose.
  - `src/builtin/array.blood`: `flat` and `flatMap` open labeled arrays.
  - `src/builtin/collections.blood`: keys are compared and kept without labels; their labels are reported.
- **Pages** (`packages/stage`). `src/page/` is new and holds nearly all of it: lowering of JSX, natives for `stage.js`, typed nodes, limits, time
  zones, and numbers, dates and words the way of a place. Everything it changes elsewhere asks `vm.page.on` first and is off for other programs,
  but for those marked with *.
  - `src/parser/expr.blood`, `src/parser/stmt.blood`: `Parser.page` turns on JSX and names hooks (`const [x] = useState(0)` becomes `$useState('x', 0)`).
  - `src/vm.blood`: the field `page`; natives from 2000 on go to `page_dispatch`, others through `page_builtin`, which counts what a built-in walks
    through as steps; setting a variable of a module is noticed (`page_cell_set`); texts are joined without measuring the heap, up to `text_cap`; the
    heap is measured where a collection may run; cells are used again (`page_new_cell`); the place of a stop is remembered (`page_stopped_at`).
  - `src/vm/heap.blood`: objects have a `mark`, closures `older`; with `heap.recycle`, freed arrays, closures and so on are used again.
  - `src/vm/gc.blood`: fills those free lists, and traces `bound_this_cell` and `older`.
  - `src/vm/ops.blood`: putting an object into an array does not look for a cycle.
  - `src/strings.blood`: `made` counts the bytes of texts that were made.
  - `src/builtin/date.blood`: local time has a zone (`page_local`, `page_utc`), and dates are read as V8 reads them (`page_date_words`); `src/builtin/core.blood`, `src/builtin/string.blood`: `toLocaleString`
    takes a place and options, `localeCompare` and `normalize` do what they say. Upstream has UTC, American English, and texts as they are.
  - * `src/compiler/compiled.blood`: a module put into a running VM interns all of its constants. Others were lost at the next collection.
  - * `src/builtin/array.blood`: `sort` asks the comparator about the later item first, as V8 does, so that `(a, b) => a < b ? -1 : 1` keeps equal
    items in their order. Fewer than 64 items are sorted the way V8 does it (`bi_arr_sort_short`), so a shuffle by `sort` is the same. Without a comparator pages sort by
    text, whatever is in the list; elsewhere numbers are still sorted by value and objects refused.
  - * `src/vm/value.blood`: `toString(2)` and the like write long numbers out, without a power, and end them in zeros as V8 does.
  - * `src/vm/gc.blood`: a cell that only `bound_this_cell` holds is reached.
  - * `src/builtin/core.blood`: `toFixed` goes by what a number is exactly, so `1.95.toFixed(1)` is `1.9`. `Math.round` does not
    round `x + 0.5` first, and `Math.hypot` sums as V8 does.
  - * `src/builtin/fdlibm.blood` is new: `Math.sin`, `exp`, `log` and the like by the formulas of fdlibm (Sun's licence is in the file), for
    `src/builtin/core.blood` and the short way in `src/vm.blood`. Every client gets the same digits, V8's own; a
    Node that was built to join multiplying and adding (FMA) differs in the last one now and then. `src/vm/ops.blood`: `x ** n` is no longer multiplied step by step.
  - **What costs steps.** A page is stopped by steps alone, so whatever takes long has to count: `heap.work` and `strs.made` hold what no instruction
    tells of (objects, properties, errors, collections, texts), and `vm_check_limits` adds them on pages (`page_work`). `page_builtin` counts what
    built-ins read and made, `page_compared` long comparisons, `bi_re_took` in `src/builtin/regexp.blood` patterns,
    `page_far_angle` sines of far numbers; reading dates and writing numbers in other bases count what they walk through. `reverse` of a list with holes counts ten steps for each pair, as it looks up four places. Whole numbers with `n` end at
    8,192 bits on pages. `push`, `pop` and `at` look at one end of a list and do not cost its length, so a list filled one by one costs what it holds;
    `push` puts an object in without the general path (`bi_arr_push_one_direct`). Looking for a text in a list costs the texts it is compared with.
  - **How deep.** `Vm.native_most` is 44 on pages, not 120 (`PAGE_NATIVE_MOST`), and calls that run in a loop of their own count too
    (`page_goes_deeper`): getters, spread calls, `super`, `toString`. At 120, or without a count for those, a page that called itself without end
    filled the 1 MiB stack of WebAssembly and ended the client.
  - * `src/strings.blood`: a text of more than 16 units is looked for in time that grows with both lengths, not their product (`str_find_long`).
  - * `src/strings.blood`: `str_concat_str_i64` remembers what it joined by ids, and an id may have been given to another text since; when that was a long
    text of digits, looking at it overflowed and ended the program.
  - * `src/vm.blood`: a field after a spread or a computed name (`{ ...a, x }`, `{ [k]: 1, x }`) was added a second time when the object had as many
    fields as the last time and `x` was one of them (`OP_DEFINE_FIELD`).
  - * `src/vm/iter.blood`, `src/vm/ops.blood`: `for in` and the keys of an object no longer look through all keys for each one.
  - `src/page/fast.blood`, `src/page/page.blood`, `src/vm.blood`: `Page.set_within(ms, clock)` ends a call by the time that really passes, where the host keeps a clock.
  - `src/page/read.blood`: `Reader.given`, what functions take. A method that is not known is no mistake there, unless it is a slip of the pen.
  - Pages have only the names of `docs/PAGES.md`, and nothing the language brings can be changed (`page_close`, `page_shut` in `src/page/`).
    `read.blood` and `check.blood` find names that do not exist without running a page; `names.blood` is made by `packages/stage_lab/names.mjs`.
