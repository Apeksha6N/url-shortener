import { useEffect, useState } from "react";
import "./App.css";

function App() {
  const [url, setUrl] = useState("");
  const [data, setData] = useState([]);

  const fetchUrls = async () => {
    const res = await fetch("/api/urls");
    const result = await res.json();
    setData(result);
  };

  useEffect(() => {
    fetchUrls();
  }, []);

  const shorten = async () => {
    await fetch("/api/shorten", {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({ url })
    });

    setUrl("");
    fetchUrls();
  };

  const deleteUrl = async (code) => {
    await fetch(`/api/delete/${code}`, {
      method: "DELETE"
    });
    fetchUrls();
  };

  return (
    <div className="container">
      <h1>🔗 URL Shortener Dashboard</h1>

      <input
        value={url}
        onChange={(e) => setUrl(e.target.value)}
        placeholder="Enter URL"
      />
      <button onClick={shorten}>Shorten</button>

      <table>
        <thead>
          <tr>
            <th>Short</th>
            <th>Original</th>
            <th>Clicks</th>
            <th>Created</th>
            <th>Action</th>
          </tr>
        </thead>

        <tbody>
          {data.map((item) => (
            <tr key={item.code}>
              <td>
                <a href={`/${item.code}`} target="_blank" rel="noreferrer">
                  {item.code}
                </a>
              </td>
              <td>{item.url}</td>
              <td>{item.count}</td>
              <td>{item.time}</td>
              <td>
                <button onClick={() => deleteUrl(item.code)}>Delete</button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default App;