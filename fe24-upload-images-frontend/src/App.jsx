import { useState } from "react";
import "./App.css";

function App() {
  const [imageFile, setImageFile] = useState();
  const [imageURL, setImageURL] = useState(null);
  const [imageName, setImageName] = useState("");

  function handleFileChange(event) {
    console.log(event.target.files);

    setImageFile(event.target.files[0]);
  }

  async function uploadImage(url) {
    const response = await fetch(url, {
      method: "PUT",
      headers: { "Content-Type": imageFile.type },
      body: imageFile,
    });

    console.log(response);
  }

  async function getImage() {
    const response = await fetch(
      `https://91qpg5hsd3.execute-api.eu-north-1.amazonaws.com/images/${imageName}`
    );
    const data = await response.json();
    setImageURL(data.url);
  }

  async function getSignedUrl() {
    if (imageFile) {
      try {
        const response = await fetch(
          "https://91qpg5hsd3.execute-api.eu-north-1.amazonaws.com/upload",
          {
            method: "POST",
            body: JSON.stringify({
              filename: imageFile.name,
              filetype: imageFile.type,
            }),
          }
        );

        const data = await response.json();
        console.log(data);

        await uploadImage(data.url);
      } catch (error) {}
    }
  }

  return (
    <main>
      <h2>Ladda upp en bild</h2>
      <section>
        <input
          type="file"
          onChange={handleFileChange}
          id="image"
          accept=".png, .jpg, .jpeg"
        />
        <button onClick={getSignedUrl}>Ladda upp</button>
        <input
          type="text"
          onChange={(event) => {
            setImageName(event.target.value);
          }}
        />
        <button onClick={getImage}>Hämta bild</button>
        <img src={imageURL} />
      </section>
    </main>
  );
}

export default App;
