# Writing component docs

A component page has a preview, Installation, Usage or Composition (or both), Examples, any setup a component needs in a section of its own (Code Block's Syntax Highlighting), Design and API Reference. This guide covers everything except the Design block, which has its own guide: [writing-design-docs.md](writing-design-docs.md).

The reader is a developer or an agent who wants the component working. Give them what the code can't show them, once, and stop.

## Rules

- **Code first.** A code sample or preview that shows something replaces the sentence that would describe it. Don't describe what's on screen or in the snippet.
- **Say it once, where it belongs.** Usage and setup sections cover getting it running, Examples cover the option each one shows, API Reference covers props and methods, and Design covers when and how to use the component. Link to another section instead of repeating it. Advice on when to use something goes to Design: move it there, don't drop it.
- **Leave out built-in behavior the reader can't change:** sizing, stacking, animation, focus handling, keyboard support. The preview shows it. Keep it when it changes what the reader writes (a title that truncates) or would otherwise look like a bug (a button that hides when there's nothing to expand).
- **Usage is code, plus a sentence only for what the code can't show.** "Add `<Toast />` once, at the root of your app": "once" isn't visible in a snippet. No sentence that walks through the code.
- **Composition is the parts tree.** No prose unless a part's place in the tree needs explaining.
- **An example gets one sentence at most:** the prop or part that makes it work, or a link to a component it uses. Skip it when the code shows that at a glance. If a demo does something the reader shouldn't copy, such as six managers to show six positions, say so.
- **A values table earns its place only when each description says something the value doesn't.** "`top-left` | Top left corner" doesn't. The API Reference already lists the values.
- **API Reference is a table per part, then a sentence or two only for what the table can't say.** Name every prop, method and option the reader can use. For how Base UI's own ones behave, link Base UI once, at the top, instead of explaining them. Do say where Stera UI differs from Base UI or adds to it.
- **Stay aligned with Base UI.** Document Base UI's behavior as it is, even when it surprises, rather than papering over it in the component. Base UI's docs should still apply.
- **Examples show the recommended use.** The top preview shows the component the way the Design guidance recommends, and an option the guidance discourages gets no button there. If an example doesn't, fix the example rather than explaining it away.
- **Every claim is true.** Check it against the code: every prop, part, data attribute and class you name exists, and every API works where you say it does. Two that didn't: a client-only manager that "works in server actions", and `useToastManager()` "in a component" when it only works inside `ToastProvider`.
- **No filler.** Cut "simply", "drop-in", "just", "e.g. in your layout", implementation details the reader can't act on, and lists of use cases the reader would think of anyway.

## Example

Toast's Usage section before:

> Add `<Toast />` once at the root of your app (e.g. in your layout), then trigger toasts with `toastManager.add(...)` from anywhere in your code. `toastManager` is a singleton, so it works in event handlers, server actions, or any module — no hook required.
>
> _(two code samples)_
>
> A toast sizes to its text, up to 24rem, then wraps. While the stack is collapsed, the toasts behind take the front toast's size; hovering the stack expands it, and each toast takes its own width.
>
> Inside a React component, you can also use `useToastManager()` to access the same API along with the live list of toasts.
>
> If you need an isolated manager — for example, multiple `<Toast />` viewports, scoped state in tests, or keeping a feature's toasts separate from the app-wide queue — create one with `createToastManager()` and pass it via the `toastManager` prop.

After:

> Add `<Toast />` once, at the root of your app.
>
> _(the same two code samples)_

The layout snippet shows where `<Toast />` goes, and the second shows the call. The server action claim was false. Sizing and stacking are built in. `useToastManager()` only works inside `ToastProvider`, so it moved to the API Reference, under the lower-level parts. The API Reference already covered `createToastManager()`.

## Check before publishing

- Each sentence says something the code and preview don't.
- Nothing is said in two sections.
- Every name you mention exists in the code, and every claim matches it.
