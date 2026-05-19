import { useState } from "react";

import { useNavigate, Link } from "react-router-dom";

import api from "../services/api";

import { saveToken } from "../services/auth";


export default function LoginPage() {

  const navigate = useNavigate();

  const [email, setEmail] = useState("");

  const [password, setPassword] = useState("");

  const [message, setMessage] = useState("");


  const handleLogin = async () => {

    try {

      const response = await api.post(
        "/login",
        {
          email,
          password
        }
      );

      saveToken(
        response.data.access_token
      );

      navigate("/");

    } catch (error) {

      console.error(error);

      setMessage(
        "Login failed"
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
            Welcome Back
          </h1>

          <p
            style={{
              color: "#94a3b8"
            }}
          >
            Login to your AI workspace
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

            placeholder="Enter your password"

            value={password}

            onChange={(e) =>
              setPassword(e.target.value)
            }
          />

        </div>


        {/* LOGIN BUTTON */}
        <button

          onClick={handleLogin}

          style={{

            width: "100%",

            padding: "16px",

            background: "#2563eb",

            border: "none",

            borderRadius: "14px",

            color: "white",

            fontWeight: "600",

            fontSize: "16px",

            cursor: "pointer"
          }}
        >
          Login
        </button>


        {/* MESSAGE */}
        {
          message && (

            <p
              style={{
                marginTop: "20px",
                color: "#ef4444"
              }}
            >
              {message}
            </p>
          )
        }


        {/* SIGNUP */}
        <p
          style={{
            marginTop: "30px",
            color: "#94a3b8",
            textAlign: "center"
          }}
        >

          Don’t have an account?

          <Link
            to="/signup"
            style={{
              color: "#60a5fa",
              marginLeft: "8px"
            }}
          >
            Signup
          </Link>

        </p>

      </div>

    </div>
  );
}