import {router} from "./app.routes";
import {RouterProvider} from "react-router-dom";
import "./features/shared/styles/global.scss";
import { AuthProvider } from "./features/Auth/auth.context";
import { SongProvider } from "./features/home/song.context";

function App() {
  return (
    <AuthProvider>
      <SongProvider>
        <RouterProvider router={router} />
      </SongProvider>
    </AuthProvider>
  )
}

export default App
