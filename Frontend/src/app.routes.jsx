import { createBrowserRouter, Navigate } from "react-router-dom";
import Login from "./features/Auth/pages/Login";
import Register from "./features/Auth/pages/Register";
import Home from "./features/home/pages/Home";
import ScannerPage from "./features/home/pages/ScannerPage";
import Protected from "./features/Auth/components/Protected";
import AppShell from "./features/shared/AppShell";

export const router = createBrowserRouter([
  {
    element: <Protected><AppShell /></Protected>,
    children: [
      {
        path: "/",
        element: <Home />
      },
      {
        path: "/scanner",
        element: <ScannerPage />
      },
      {
        path: "*",
        element: <Navigate to="/" replace />
      }
    ]
  },
  {
    path: "/login",
    element: <Login />
  },
  {
    path: "/register",
    element: <Register />
  }
]);