---
order: 19
title: include
---

# x-include

`x-include` is used on a `<template>` for including, or embedding, another template element with `x-ref` from elsewhere on the page. This directive is useful for applying a template recursively. This may also be useful if you wish to reuse templates.

`x-include` includes one or two child elements, depending on whether one or two elements are found. This affords creating a chain of inclusions that extend as siblings.

```alpine
<template x-ref="greeting">
    <p>Hello</p>
    <p>World</p> <!-- Optional second child -->
</template>

<template x-include="$refs.greeting">
</template>
```
