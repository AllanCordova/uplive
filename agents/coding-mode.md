# Coding mode

## Language

- Use English for all code identifiers, comments, commits, docs, and PR text.
- Name functions, variables, classes, and files in clear descriptive English.

## File design

- Every file must be testable in isolation.
- Keep each file under 200 lines.
- Prefer small units with one clear responsibility.

## Code style

- Choose elegant solutions with few lines of code.
- Avoid unnecessary abstractions, duplication, and boilerplate.
- Prefer readable direct code over clever complexity.
- Extract a new file when a unit grows or becomes hard to test.

## Examples

```ruby
# bad
def f(x); x; end

# good
def reorder_tasks(tasks, from_index, to_index)
  tasks.insert(to_index, tasks.delete_at(from_index))
end
```

```ts
// bad
const d = (t) => t.t;

// good
const getTaskTitle = (task: Task) => task.title;
```
