import {
  FiHome,
  FiUpload,
  FiLogOut
} from "react-icons/fi";

import { Link } from "react-router-dom";

import { logout } from "../services/auth";


export default function Sidebar() {

  return (

    <div
      style={{

        width: "280px",

        background: "#0f172a",

        borderRight:
          "1px solid #1e293b",

        padding: "30px",

        display: "flex",

        flexDirection: "column",

        justifyContent: "space-between"
      }}
    >

      {/* TOP */}
      <div>

        {/* LOGO */}
        <div
          style={{
            marginBottom: "60px"
          }}
        >

          <h1
            style={{
              fontSize: "32px",
              fontWeight: "700",
              color: "white"
            }}
          >
            AI Workspace
          </h1>

          <p
            style={{
              color: "#94a3b8",
              marginTop: "10px"
            }}
          >
            Document Intelligence Platform
          </p>

        </div>


        {/* MENU */}
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            gap: "20px"
          }}
        >

          <Link
            to="/"
            className="sidebar-item"
          >
            <FiHome />
            Dashboard
          </Link>


          <Link
            to="/upload"
            className="sidebar-item"
          >
            <FiUpload />
            Upload
          </Link>

        </div>

      </div>


      {/* LOGOUT */}
      <button

        onClick={() => {

          logout();

          window.location.href =
            "/login";
        }}

        className="logout-btn"
      >

        <FiLogOut />

        Logout

      </button>

    </div>
  );
}