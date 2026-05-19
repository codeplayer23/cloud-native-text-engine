import Sidebar from "./Sidebar";

export default function Layout({
  children
}) {

  return (

    <div
      style={{
        display: "flex",
        minHeight: "100vh",
        background: "#020617"
      }}
    >

      <Sidebar />

      <main
        style={{
          flex: 1,
          padding: "50px",
          overflowY: "auto"
        }}
      >

        {children}

      </main>

    </div>
  );
}