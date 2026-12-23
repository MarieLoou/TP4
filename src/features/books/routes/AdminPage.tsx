import { useState } from "react";
import { useNavigate } from "react-router";
import { Button } from "@/shared/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/shared/ui/dialog";
import { BookForm } from "../components/BookForm";
import type { Book } from "../api/schemas";

export default function AdminPage() {
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);

  const handleCreated = (book: Book) => {
    setOpen(false);
    navigate(`/catalogue/${book.id}`);
  };

  return (
    <section className="grid gap-4">
      <h1>Administration</h1>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogTrigger asChild>
          <Button type="button">Nouveau livre</Button>
        </DialogTrigger>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Nouveau livre</DialogTitle>
          </DialogHeader>
          <BookForm onCreated={handleCreated} />
        </DialogContent>
      </Dialog>
    </section>
  );
}
