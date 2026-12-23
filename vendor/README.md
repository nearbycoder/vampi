# Code from others

`psychoscript`: the JavaScript engine pages, agents' programs and automations run in. The Blood sources of
[anomalyco/psychoscript](https://github.com/anomalyco/psychoscript) (`blood/psychoscript/src` at commit 430022e, without its tests), MIT. `interpreter-support.md`
lists what it supports. Change it only where Vampi needs it, and list each change here so that a newer version can be taken in.

Changes:

- `package.blood` takes `regex` from Blood itself.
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
