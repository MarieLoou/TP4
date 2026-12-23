import { useId } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { HttpError } from "@/shared/api/http";
import { Button } from "@/shared/ui/button";
import { Field } from "@/shared/ui/Field";
import { useCreateBook } from "../api/mutations";
import {
  BookInputSchema,
  GENRES,
  GENRE_LABELS,
  type Book,
  type BookInput,
} from "../api/schemas";
import { toast } from "sonner";

type BookFormProps = {
  onCreated: (book: Book) => void;
};

export function BookForm({ onCreated }: BookFormProps) {
  const createBook = useCreateBook();
  const genreId = useId();
  const genreErrorId = `${genreId}-error`;
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<BookInput>({
    resolver: zodResolver(BookInputSchema),
    defaultValues: { genre: "roman" },
  });

  const onSubmit = async (input: BookInput) => {
    try {
      const book = await createBook.mutateAsync(input);
      toast.success("Livre créé")
      onCreated(book);
    } catch (error) {
      if (error instanceof HttpError && error.code === "isbn_taken") {
        setError("isbn", { message: "Cet ISBN est déjà au catalogue" });
      } else {
        setError("root", {
          message: "L'enregistrement a échoué, réessayez.",
        });
      }
    }
  };

  return (
    <form
      noValidate
      onSubmit={handleSubmit(onSubmit)}
      className="grid gap-4"
    >
      <Field
        label="Titre"
        error={errors.title?.message}
        {...register("title")}
      />
      <Field
        label="Auteur"
        error={errors.author?.message}
        {...register("author")}
      />
      <Field
        label="ISBN"
        inputMode="numeric"
        error={errors.isbn?.message}
        {...register("isbn")}
      />
      <Field
        label="Année"
        type="number"
        error={errors.year?.message}
        {...register("year", { valueAsNumber: true })}
      />
      <div className="grid gap-1">
        <label htmlFor={genreId}>Genre</label>
        <select
          id={genreId}
          aria-invalid={errors.genre ? true : undefined}
          aria-describedby={errors.genre ? genreErrorId : undefined}
          className="rounded-md border px-3 py-2"
          {...register("genre")}
        >
          {GENRES.map((genre) => (
            <option key={genre} value={genre}>
              {GENRE_LABELS[genre]}
            </option>
          ))}
        </select>
        {errors.genre?.message && (
          <p id={genreErrorId} role="alert">
            {errors.genre.message}
          </p>
        )}
      </div>
      {errors.root?.message && <p role="alert">{errors.root.message}</p>}
      <Button type="submit" disabled={isSubmitting}>
        {isSubmitting ? "Enregistrement…" : "Ajouter le livre"}
      </Button>
    </form>
  );
}
