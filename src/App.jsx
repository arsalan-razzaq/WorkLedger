import { BrowserRouter } from "react-router-dom";
import { Toaster } from "react-hot-toast";
import { AuthProvider } from "./context/AuthContext";
import { AppDataProvider } from "./context/AppDataContext";
import AppRoutes from "./routes/AppRoutes";

export default function App() {
  return <BrowserRouter><AuthProvider><AppDataProvider><AppRoutes /><Toaster position="top-right" /></AppDataProvider></AuthProvider></BrowserRouter>;
}
