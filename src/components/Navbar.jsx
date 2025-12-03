import { useState } from "react";
// Users list with Query Paths
const users = [
  { id: "68338326fa30084396ed89bf", name: "user 1" },
  { id: "6833847bfa30084396ed89c7", name: "user 2" },
  { id: "692abd81657a2f718b9eb5d2", name: "user 3" },
];

export default function Navbar() {
  const [tabs, setTabs] = useState(users);
  const [tabsName, setTabName] = useState("");
  // function handleTabs(e) {
  //   const value = e.target.value;
  //   console.log("value:", value);
  //   setTabName(value);
  // }
  // function handleAddTabs() {
  //   setTabs([...tabs, { id: Date.now().toString(), name: tabsName }]);
  // }
  // function showMore() {
  //   const myDiv = document.getElementById("myDiv");
  //   const width = myDiv.offsetWidth;
  //   const height = myDiv.offsetHeight;
  //   console.log(`Width with padding and border: ${width}px`);
  //   console.log(`Height with padding and border: ${height}px`);
  // }
  return (
    <nav style={styles.nav} id="myDiv">
      <div style={styles.left}>Task Scheduler</div>

      <div style={styles.right}>
        {/* Admin Link */}
        <a
          href="/?role=admin&userId=692abd81657a2f718b9eb5d1"
          target="_blank"
          style={styles.link}
        >
          Admin Panel
        </a>

        {/* User Links */}
        {tabs?.map((user) => (
          <a
            key={user?.id}
            href={`/?role=user&userId=${user?.id}`}
            target="_blank"
            style={styles.link}
          >
            {user?.name}
          </a>
        ))}
      </div>
    </nav>
  );
}

const styles = {
  nav: {
    background: "#222",
    color: "white",
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    padding: "0 20px",
    flexWrap: "wrap",
  },
  left: { fontSize: "20px", fontWeight: "bold" },
  right: { display: "flex", gap: "15px", flexWrap: "wrap" },
  link: {
    color: "white",
    textDecoration: "none",
    fontSize: "16px",
  },
};
