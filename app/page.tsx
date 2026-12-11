import { AddTodoForm } from "./components/AddTodoForm";
import { Header } from "./components/Header";
import { TodoList } from "./components/TodoList";

export default function Home() {
  return (
    <main className="min-h-screen bg-background py-12 px-4">
      <div className="max-w-2xl mx-auto">
        <Header />
        <AddTodoForm />
        <TodoList />
      </div>
    </main>
  );
}
