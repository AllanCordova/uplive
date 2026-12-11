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
- Avoid duplication and boilerplate.
- Prefer readable direct code over clever complexity.
- Extract a new file when a unit grows or becomes hard to test.
- An interface at a boundary is required by dependency inversion. It is not an optional abstraction.

## Clean architecture

Code is decoupled by the dependency inversion principle. A module depends on an abstract interface. It does not depend on a concrete class, framework, database, or HTTP client.

### Dependency inversion

- High-level code and low-level code both depend on an abstraction. The abstraction does not depend on either of them.
- The caller receives the interface from outside (constructor or function argument). It does not instantiate the concrete adapter.
- The concrete adapter implements the interface. The composition root is the only place that binds an interface to a class.
- Domain code does not import HTTP, React, Ant Design, Axios, controllers, ActiveRecord, or database drivers.
- In Ruby the interface is a module with the method contract. In TypeScript the interface is a `type` or `interface`. Names end in a role: `TaskRepository`, `TaskGateway`, `ReorderTasks`.

### Boundaries in this repo

| Boundary | Implements | Depends on |
| --- | --- | --- |
| API controller | HTTP adapter: params, status, JSON | A use-case interface |
| Use case | The application rule | Repository or gateway interfaces |
| Repository | Persistence for one aggregate | The repository interface it implements |
| Web UI | Render state and forward user intent | Callbacks or a gateway interface |
| HTTP gateway | Axios calls and response parsing | The gateway interface it implements |
| Schema | Zod shapes at the boundary | Nothing from UI or HTTP clients |

- A controller action parses input, calls one use-case interface, and renders the result.
- A React component receives data and callbacks. It does not call Axios, and it does not construct a gateway.
- Validate untrusted input at the boundary (strong params, Zod). Pass typed values through the interface.

### Independence

- A use case must run in a test with a fake that implements the same interface. No request, no component, no browser, and no database.
- Replacing Rails, Axios, or a screen means writing a new adapter for the same interface. The use case stays untouched.
- One module changes for one reason: the interface it implements, or the interface it calls.

## Clean code

- Names say what the value is and what the function does. No abbreviations (`d`, `t`, `tmp`) and no types smuggled into the name (`taskArray`, `titleString`).
- A function does one thing, at one level of detail. The name and the body match.
- A function either answers a question or changes state. It does not do both.
- Side effects are visible in the name (`save`, `delete`, `reorder`). A function named as a query does not write.
- Do not pass a boolean that switches the function into a second behavior. Split it into two functions.
- Replace a magic number or string with a named constant next to the code that uses it.
- Express each fact once. Duplicate a few lines when extracting them would hide the meaning.
- Handle failures where the caller can act. Do not rescue, catch, or return a silent default that hides the failure.
- Comments explain why. The code explains what. Delete commented-out code.
- Change only the lines the task needs. Leave those lines cleaner than you found them: clearer names, a smaller function, a test for the branch you touched.

## Examples

```ruby
# bad — cryptic, and the controller owns the rule
def f(x); x; end

def reorder
  ids = Array(params.require(:ids)).map(&:to_i)
  ids.each_with_index { |id, index| Task.find(id).update!(position: index) }
  render json: Task.order(:position)
end

# good — controller depends on the interface; the composition root passes the adapter
def initialize(reorder_tasks:)
  @reorder_tasks = reorder_tasks
end

def reorder
  render json: @reorder_tasks.call(task_ids)
end
```

```ts
// bad — UI fetches, parses, and decides the rule
const d = (t) => t.t;

function TaskRow({ task }) {
  const save = async () => {
    const { data } = await axios.patch(`/tasks/${task.id}`, { task: { title: task.title } });
    if (data.title.trim().length === 0) return;
  };
}

// good — UI depends on a callback; the gateway implements TaskGateway
interface TaskGateway {
  update(id: number, input: TaskInput): Promise<Task>;
}

const getTaskTitle = (task: Task) => task.title;

function TaskRow({ task, onSave }: { task: Task; onSave: (task: Task) => void }) {
  return <button type="button" onClick={() => onSave(task)}>Save</button>;
}
```
