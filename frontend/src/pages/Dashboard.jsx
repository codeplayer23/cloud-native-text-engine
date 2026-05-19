import { useEffect, useState } from "react";

import { Link } from "react-router-dom";

import api from "../services/api";


export default function Dashboard() {

  const [documents, setDocuments] = useState([]);


  useEffect(() => {

    fetchDocuments();

  }, []);


  const fetchDocuments = async () => {

    try {

      const response = await api.get(
        "/documents"
      );

      setDocuments(
        response.data.documents || []
      );

    } catch (error) {

      console.error(error);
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
            marginBottom: "12px"
          }}
        >
          AI Workspace
        </h1>

        <p
          style={{
            color: "#94a3b8",
            fontSize: "20px"
          }}
        >
          Your private AI-powered document intelligence system
        </p>

      </div>


      {/* DOCUMENT GRID */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns:
            "repeat(auto-fit, minmax(380px, 1fr))",

          gap: "25px"
        }}
      >

        {
          documents.map((doc) => (

            <Link

              key={doc.document_id}

              to={`/document/${doc.document_id}`}
            >

              <div className="card">

                <h2
                  style={{
                    color: "white",
                    marginBottom: "20px",
                    lineHeight: "1.4"
                  }}
                >
                  {doc.file_name}
                </h2>


                {/* TAGS */}
                <div
                  style={{
                    display: "flex",
                    gap: "12px",
                    marginBottom: "20px",
                    flexWrap: "wrap"
                  }}
                >

                  <div
                    style={{

                      background:
                        doc.sentiment === "POSITIVE"
                          ? "#14532d"
                          : "#7f1d1d",

                      padding: "8px 16px",

                      borderRadius: "999px",

                      fontSize: "14px"
                    }}
                  >
                    {doc.sentiment}
                  </div>


                  <div
                    style={{

                      background: "#1e293b",

                      padding: "8px 16px",

                      borderRadius: "999px",

                      fontSize: "14px",

                      color: "#cbd5e1"
                    }}
                  >

                    Score: {

                      doc.score
                        ? Number(doc.score).toFixed(2)
                        : "N/A"
                    }

                  </div>

                </div>


                {/* SUMMARY */}
                <p
                  style={{
                    color: "#94a3b8",
                    lineHeight: "1.8"
                  }}
                >

                  {
                    doc.summary
                      ?
                      doc.summary.slice(0, 220)
                      :
                      "No summary available"
                  }

                  ...

                </p>

              </div>

            </Link>
          ))
        }

      </div>

    </div>
  );
}