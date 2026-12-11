"use client";

import { useTodoStore } from "@/app/lib/store/StoreProvider";
import { searchTodos } from "@/app/lib/logic/todoLogic";
import { TodoItem } from "./TodoItem";

export function TodoList() {
  const todos = useTodoStore((state) => state.todos);
  const search = useTodoStore((state) => state.search);

  if (todos.length === 0) {
    return (
      <div className="text-center py-12 text-muted">
        No todos yet. Add one to get started!
      </div>
    );
  }

  const matchingTodos = searchTodos(todos, search);

  if (matchingTodos.length === 0) {
    return (
      <div className="text-center py-12 text-muted">
        No todos match your search.
      </div>
    );
  }

  return (
    <ul className="border border-border rounded overflow-hidden">
      {matchingTodos.map((todo) => (
        <TodoItem key={todo.id} todo={todo} />
      ))}
    </ul>
  );
}
