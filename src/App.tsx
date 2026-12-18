
import { Panel } from "@/components/Panel";
import { BookGrid } from "@/components/BookGrid";
import { SAMPLE_BOOKS } from "@/data/sample";

function App() {
  return (
    <main>
      <Panel title="Catalogue">
        <BookGrid books={SAMPLE_BOOKS} />
      </Panel>
    </main>
  );
}

export default App
