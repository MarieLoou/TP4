export { bookLoader } from "./routes/book-loader";
export { bookQueries } from "./api/queries";
export { useBorrowBook, useReturnBook } from "./api/mutations";
export { Availability } from "./components/Availability";
export { GenreBadge } from "./components/GenreBadge";
export { NewReleasesPage } from "./routes/NewReleasesPage";
export type { Book } from "./api/schemas";
export const loadAdminPage = () => import("./routes/AdminPage");
