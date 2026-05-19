import { useState } from "react";

import {
  useNavigate,
  Link
} from "react-router-dom";

import api from "../services/api";


export default function SignupPage() {

  const navigate = useNavigate();

  const [email, setEmail] = useState("");

  const [password, setPassword] = useState("");

  const [message, setMessage] = useState("");


  const handleSignup = async () => {

    try {

      const response = await api.post(
        "/signup",
        {
          email,
          password
        }
      );

      setMessage(
        response.data.message
      );

      if (
        response.data.message ===
        "User created successfully"
      ) {

        setTimeout(() => {

          navigate("/login");

        }, 1200);
      }

    } catch (error) {

      console.error(error);

      setMessage(
        "Signup failed"
      );
    }
  };


  return (

    <div
      style={{

        minHeight: "100vh",

        display: "flex",

        justifyContent: "center",

        alignItems: "center",

        background:
          "linear-gradient(to bottom right, #020617, #0f172a)",

        padding: "30px"
      }}
    >

      <div
        className="card"
        style={{
          width: "100%",
          maxWidth: "520px"
        }}
      >

        {/* TITLE */}
        <div
          style={{
            marginBottom: "40px",
            textAlign: "center"
          }}
        >

          <h1
            style={{
              fontSize: "48px",
              marginBottom: "10px"
            }}
          >
            Create Account
          </h1>

          <p
            style={{
              color: "#94a3b8"
            }}
          >
            Start your AI-powered workspace
          </p>

        </div>


        {/* EMAIL */}
        <div
          style={{
            marginBottom: "20px"
          }}
        >

          <p
            style={{
              marginBottom: "10px",
              color: "#cbd5e1"
            }}
          >
            Email
          </p>

          <input
            type="email"

            placeholder="Enter your email"

            value={email}

            onChange={(e) =>
              setEmail(e.target.value)
            }
          />

        </div>


        {/* PASSWORD */}
        <div
          style={{
            marginBottom: "30px"
          }}
        >

          <p
            style={{
              marginBottom: "10px",
              color: "#cbd5e1"
            }}
          >
            Password
          </p>

          <input
            type="password"

            placeholder="Create a password"

            value={password}

            onChange={(e) =>
              setPassword(e.target.value)
            }
          />

        </div>


        {/* BUTTON */}
        <button

          onClick={handleSignup}

          style={{

            width: "100%",

            padding: "16px",

            background: "#16a34a",

            border: "none",

            borderRadius: "14px",

            color: "white",

            fontWeight: "600",

            fontSize: "16px",

            cursor: "pointer"
          }}
        >
          Create Account
        </button>


        {/* MESSAGE */}
        {
          message && (

            <p
              style={{
                marginTop: "20px",
                color: "#22c55e"
              }}
            >
              {message}
            </p>
          )
        }


        {/* LOGIN */}
        <p
          style={{
            marginTop: "30px",
            color: "#94a3b8",
            textAlign: "center"
          }}
        >

          Already have an account?

          <Link
            to="/login"
            style={{
              color: "#60a5fa",
              marginLeft: "8px"
            }}
          >
            Login
          </Link>

        </p>

      </div>

    </div>
  );
}