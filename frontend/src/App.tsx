import AppRouter from "./AppRouter";
import Navbar from "./components/Navbar";

export default function App() {
  return (
    <div>
      <Navbar />
      <main>
        <AppRouter />
      </main>
    </div>
  );
}
