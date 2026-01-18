import { db } from "@/db";
import { todos } from "@/db/schema";
import { revalidatePath } from "next/cache";
import { eq, desc, isNull } from "drizzle-orm"; // Tambah 'desc' untuk urutan terbaru di atas

export default async function Home() {
  // 1. Fetch Data (Diurutkan dari yang terbaru)
  const todoList = await db
    .select()
    .from(todos)
    .where(isNull(todos.deletedAt))
    .orderBy(desc(todos.createdAt));

  // --- ACTION 1: CREATE ---
  async function addTodo(formData: FormData) {
    "use server";
    const title = formData.get("title") as string;
    if (!title) return;

    await db.insert(todos).values({ title });
    revalidatePath("/");
  }

  // --- ACTION 2: UPDATE (TOGGLE) ---
  async function toggleTodo(formData: FormData) {
    "use server";
    const id = formData.get("id") as string;
    const currentStatus = formData.get("completed") === "true"; // Baca status saat ini

    // Update ke database (kebalikan dari status saat ini)
    await db
      .update(todos)
      .set({ completed: !currentStatus })
      .where(eq(todos.id, Number(id)));

    revalidatePath("/");
  }

  // --- ACTION 3: DELETE ---
  async function deleteTodo(formData: FormData) {
    "use server";
    const id = formData.get("id") as string;

    await db.delete(todos).where(eq(todos.id, Number(id)));
    revalidatePath("/");
  }

  return (
    <main className="min-h-screen p-8 font-[family-name:var(--font-geist-sans)] max-w-xl mx-auto">
      <h1 className="text-3xl font-bold mb-6">Todos (Next 16 + Drizzle)</h1>

      {/* Form Input */}
      <form action={addTodo} className="flex gap-2 mb-8">
        <input
          name="title"
          type="text"
          placeholder="Tugas baru..."
          className="flex-1 p-2 border rounded text-white"
          required
        />
        <button
          type="submit"
          className="bg-foreground text-background px-4 py-2 rounded"
        >
          Add
        </button>
      </form>

      {/* List */}
      <div className="flex flex-col gap-3">
        {todoList.map((todo) => (
          <div
            key={todo.id}
            className={`flex justify-between items-center p-4 border rounded shadow-sm transition-colors ${
              todo.completed
                ? "bg-gray-100 dark:bg-gray-900 border-gray-200"
                : ""
            }`}
          >
            <div className="flex items-center gap-3">
              {/* Form untuk Toggle Status */}
              <form action={toggleTodo}>
                <input type="hidden" name="id" value={todo.id} />
                <input
                  type="hidden"
                  name="completed"
                  value={String(todo.completed)}
                />

                <button
                  type="submit"
                  className={`w-6 h-6 rounded border flex items-center justify-center ${
                    todo.completed
                      ? "bg-green-500 border-green-500 text-white"
                      : "border-gray-400 hover:border-gray-600"
                  }`}
                >
                  {todo.completed && "✓"}
                </button>
              </form>

              {/* Judul Todo */}
              <span
                className={todo.completed ? "line-through text-gray-500" : ""}
              >
                {todo.title}
              </span>
            </div>

            {/* Form untuk Delete */}
            <form action={deleteTodo}>
              <input type="hidden" name="id" value={todo.id} />
              <button
                type="submit"
                className="text-red-500 text-sm hover:underline px-2"
              >
                Delete
              </button>
            </form>
          </div>
        ))}
        {todoList.length === 0 && (
          <p className="text-gray-400 text-center">Tidak ada tugas.</p>
        )}
      </div>
    </main>
  );
}
