import { useEffect, useState } from "react";
import api from "./services/api";

function App() {
  const [status, setStatus] = useState("Connecting...");

  useEffect(() => {
    async function checkBackend() {
      try {
        const response = await api.get("/health");

        if (response.data.status === "ok") {
          setStatus("Backend connected successfully");
        }
      } catch (error) {
        console.error(error);
        setStatus("Backend connection failed");
      }
    }

    checkBackend();
  }, []);

  return (
    <div>
      <h1>Sweety</h1>
      <h2>Blood Glucose Tracker</h2>
      <p>{status}</p>
    </div>
  );
}

export default App;