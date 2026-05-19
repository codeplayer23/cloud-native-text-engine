import { useState } from "react";

import api from "../services/api";


export default function UploadPage() {

  const [file, setFile] = useState(null);

  const [message, setMessage] = useState("");

  const [uploading, setUploading] =
    useState(false);


  const handleUpload = async () => {

    if (!file) {

      setMessage(
        "Please select a PDF"
      );

      return;
    }

    try {

      setUploading(true);

      const formData = new FormData();

      formData.append(
        "file",
        file
      );

      const response = await api.post(

        "/upload",

        formData,

        {
          headers: {
            "Content-Type":
              "multipart/form-data"
          }
        }
      );

      setMessage(
        response.data.message
      );

      setFile(null);

    } catch (error) {

      console.error(error);

      setMessage(
        "Upload failed"
      );

    } finally {

      setUploading(false);
    }
  };


  return (

    <div>

      {/* HEADER */}
      <div
        style={{
          marginBottom: "50px"
        }}
      >

        <h1
          style={{
            fontSize: "56px",
            marginBottom: "10px"
          }}
        >
          Upload Documents
        </h1>

        <p
          style={{
            color: "#94a3b8",
            fontSize: "20px"
          }}
        >
          Upload PDFs and let AI analyze them instantly
        </p>

      </div>


      {/* UPLOAD CARD */}
      <div
        className="card"
        style={{
          maxWidth: "700px"
        }}
      >

        {/* DROP ZONE */}
        <div
          style={{

            border:
              "2px dashed #334155",

            borderRadius: "24px",

            padding: "70px 30px",

            textAlign: "center",

            background:
              "rgba(15,23,42,0.5)",

            marginBottom: "30px"
          }}
        >

          <h2
            style={{
              marginBottom: "15px",
              fontSize: "32px"
            }}
          >
            Drag & Drop PDF
          </h2>

          <p
            style={{
              color: "#94a3b8",
              marginBottom: "30px"
            }}
          >
            Upload research papers, reports,
            notes, or documents
          </p>


          {/* FILE INPUT */}
          <input

            type="file"

            accept=".pdf"

            onChange={(e) =>
              setFile(
                e.target.files[0]
              )
            }

            style={{
              marginBottom: "25px"
            }}
          />


          {/* FILE NAME */}
          {
            file && (

              <p
                style={{
                  color: "#60a5fa",
                  marginBottom: "25px"
                }}
              >
                Selected:
                {" "}
                {file.name}
              </p>
            )
          }


          {/* BUTTON */}
          <button

            onClick={handleUpload}

            disabled={uploading}

            style={{

              background:
                uploading
                  ? "#475569"
                  : "#2563eb",

              border: "none",

              color: "white",

              padding:
                "16px 34px",

              borderRadius: "14px",

              fontSize: "16px",

              fontWeight: "600",

              cursor: "pointer"
            }}
          >

            {
              uploading
                ?
                "Uploading..."
                :
                "Upload & Analyze"
            }

          </button>

        </div>


        {/* STATUS */}
        {
          message && (

            <div
              style={{

                background:
                  "rgba(37,99,235,0.15)",

                border:
                  "1px solid #2563eb",

                padding: "18px",

                borderRadius: "14px",

                color: "#bfdbfe"
              }}
            >
              {message}
            </div>
          )
        }

      </div>

    </div>
  );
}