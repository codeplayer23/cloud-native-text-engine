import { useEffect, useState } from "react";

import { useParams } from "react-router-dom";

import api from "../services/api";


export default function DocumentDetails() {

  const { id } = useParams();

  const [document, setDocument] =
    useState(null);

  const [loading, setLoading] =
    useState(true);

  const [question, setQuestion] =
    useState("");

  const [aiResponse, setAiResponse] =
    useState("");

  const [asking, setAsking] =
    useState(false);


  // =========================
  // FETCH DOCUMENT
  // =========================

  useEffect(() => {

    fetchDocument();

  }, []);


  const fetchDocument = async () => {

    try {

      const response = await api.get(
        `/document/${id}`
      );

      setDocument(
        response.data
      );

    } catch (error) {

      console.error(error);

    } finally {

      setLoading(false);
    }
  };


  // =========================
  // ASK AI
  // =========================

  const askAI = async () => {

    if (!question) return;

    try {

      setAsking(true);

      setAiResponse("");

      const response = await api.post(

        `/ask/${id}`,

        {
          question
        }
      );

      setAiResponse(
        response.data.answer
      );

    } catch (error) {

      console.error(error);

      setAiResponse(
        "AI failed to answer"
      );

    } finally {

      setAsking(false);
    }
  };


  // =========================
  // LOADING
  // =========================

  if (loading) {

    return (

      <div
        style={{
          color: "white"
        }}
      >
        Loading...
      </div>
    );
  }


  // =========================
  // NOT FOUND
  // =========================

  if (!document) {

    return (

      <div
        style={{
          color: "white"
        }}
      >
        Document not found
      </div>
    );
  }


  // =========================
  // MAIN UI
  // =========================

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
            fontSize: "48px",
            marginBottom: "14px",
            lineHeight: "1.4"
          }}
        >
          {document.file_name}
        </h1>

        <p
          style={{
            color: "#94a3b8",
            fontSize: "18px"
          }}
        >
          AI-powered document analysis
        </p>

      </div>


      {/* TOP GRID */}
      <div
        style={{

          display: "grid",

          gridTemplateColumns:
            "repeat(auto-fit, minmax(320px, 1fr))",

          gap: "25px",

          marginBottom: "35px"
        }}
      >

        {/* SENTIMENT */}
        <div className="card">

          <h2
            style={{
              marginBottom: "20px"
            }}
          >
            Sentiment
          </h2>

          <div
            style={{

              display: "inline-block",

              background:
                document.sentiment ===
                "POSITIVE"
                  ? "#14532d"
                  : "#7f1d1d",

              padding: "12px 22px",

              borderRadius: "999px",

              fontWeight: "600",

              marginBottom: "18px"
            }}
          >
            {document.sentiment}
          </div>

          <p
            style={{
              color: "#94a3b8"
            }}
          >
            Confidence Score:
            {" "}
            {
              document.score
                ?
                Number(
                  document.score
                ).toFixed(2)
                :
                "N/A"
            }
          </p>

        </div>


        {/* METADATA */}
        <div className="card">

          <h2
            style={{
              marginBottom: "20px"
            }}
          >
            Metadata
          </h2>

          <div
            style={{
              color: "#cbd5e1",
              lineHeight: "2"
            }}
          >

            <p>
              <strong>
                Document ID:
              </strong>

              <br />

              {document.document_id}
            </p>


            <p>
              <strong>
                Uploaded By:
              </strong>

              <br />

              {document.user_email}
            </p>

          </div>

        </div>

      </div>


      {/* SUMMARY */}
      <div
        className="card"
        style={{
          marginBottom: "35px"
        }}
      >

        <h2
          style={{
            marginBottom: "25px",
            fontSize: "32px"
          }}
        >
          AI Summary
        </h2>

        <p
          style={{

            color: "#cbd5e1",

            lineHeight: "2",

            fontSize: "17px"
          }}
        >
          {
            document.summary
              ?
              document.summary
              :
              "No summary available"
          }
        </p>

      </div>


      {/* PREVIEW */}
      <div
        className="card"
        style={{
          marginBottom: "35px"
        }}
      >

        <h2
          style={{
            marginBottom: "25px",
            fontSize: "32px"
          }}
        >
          Text Preview
        </h2>

        <div
          style={{

            background:
              "rgba(15,23,42,0.7)",

            border:
              "1px solid #1e293b",

            borderRadius: "18px",

            padding: "25px",

            maxHeight: "400px",

            overflowY: "auto"
          }}
        >

          <p
            style={{

              color: "#94a3b8",

              lineHeight: "2",

              whiteSpace: "pre-wrap"
            }}
          >
            {
              document.text_preview
                ?
                document.text_preview
                :
                "No preview available"
            }
          </p>

        </div>

      </div>


      {/* AI CHAT */}
      <div className="card">

        <h2
          style={{
            marginBottom: "25px",
            fontSize: "32px"
          }}
        >
          AI Chat
        </h2>

        <p
          style={{
            color: "#94a3b8",
            marginBottom: "25px"
          }}
        >
          Ask questions about this document
        </p>


        {/* INPUT */}
        <div
          style={{
            display: "flex",
            gap: "15px",
            marginBottom: "25px"
          }}
        >

          <input

            type="text"

            placeholder="Ask something about this document..."

            value={question}

            onChange={(e) =>
              setQuestion(
                e.target.value
              )
            }

            style={{
              flex: 1
            }}
          />


          <button

            onClick={askAI}

            disabled={asking}

            style={{

              background: "#2563eb",

              border: "none",

              color: "white",

              padding: "14px 22px",

              borderRadius: "14px",

              cursor: "pointer",

              fontWeight: "600"
            }}
          >

            {
              asking
                ?
                "Thinking..."
                :
                "Ask AI"
            }

          </button>

        </div>


        {/* RESPONSE */}
        <div
          style={{

            background:
              "rgba(15,23,42,0.7)",

            border:
              "1px solid #1e293b",

            borderRadius: "18px",

            padding: "25px",

            minHeight: "140px"
          }}
        >

          <p
            style={{
              color: "#cbd5e1",
              lineHeight: "1.9",
              whiteSpace: "pre-wrap"
            }}
          >

            {
              aiResponse
                ?
                aiResponse
                :
                "AI responses will appear here."
            }

          </p>

        </div>

      </div>

    </div>
  );
}