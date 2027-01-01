---
name: java-code-style
description: Follow our Java conventions when writing, editing, refactoring or reviewing Java code, even for small changes.
---

# Java code style

Match nearby code. Preserve names, visibility and signatures required by APIs, overrides and frameworks.

## Methods

Keep related statements together. Put one blank line between distinct steps. A lookup and its guard usually belong together.

Prefer `var` when the initializer makes the type clear. Spell out the type when the choice matters to the reader or compiler.

For a loop or an `if` without an `else`, put a single short statement on the same line without braces. Use braces otherwise.

## Classes

Keep state with the code that controls it. Split responsibilities that change independently.

Default to package-private classes and private methods. Use package-private methods for calls within the package and `public` for access across packages.

## When to use `static`

- Make private helpers `static` when they need no instance. Never pass a field just to make a helper static.
- Keep operations on an object as instance methods. Use `static` for factories such as `Color.fromHex` and utilities such as `Math.min`.
- Reserve static fields for constants and shared state.
- Make nested classes `static` unless they need the enclosing instance. Nested records, enums and interfaces are implicitly static.

## Names

Prefix event handlers with `handle` (`handleClick`). Reserve `on` for callback fields (`onClose`).

Omit redundant package words when the class name stays clear at the call site. Prefer `invoice.Printer` over `invoice.InvoicePrinter`.

Choose suffixes by the class's primary responsibility.

| Suffix       | Meaning                                                         |
| ------------ | --------------------------------------------------------------- |
| `Repository` | Reads or writes database records                                |
| `Store`      | Saves and loads data outside the database, such as in a file    |
| `Listener`   | Handles one event and takes its name from that event            |
| `Task`       | Runs one background job, once or repeatedly                     |
| `Result`     | Sealed interface with a record for each outcome of an operation |

## Fields

When a class logs, put `private static final Logger LOGGER` first.

Keep fields private and use record-style accessors such as `name()`. Keep values, collections, arrays and replaceable components behind methods.

Expose a fixed component as `public final` when callers use its methods directly, as in `player.screen.waitFor(...)`.

Use `Duration` for lengths of time. If a number is required, end its name with the unit, as in `TIMEOUT_SECONDS`.
