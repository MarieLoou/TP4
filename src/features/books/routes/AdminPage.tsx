import { useNavigate } from "react-router";
import { BookForm } from "../components/BookForm";
import type { Book } from "../api/schemas";

export default function AdminPage() {
  const navigate = useNavigate();

  const handleCreated = (book: Book) => {
    navigate(`/catalogue/${book.id}`);
  };

  return (
    <section className="grid gap-4">
      <h1>Administration</h1>
      <BookForm onCreated={handleCreated} />
    </section>
  );
}
