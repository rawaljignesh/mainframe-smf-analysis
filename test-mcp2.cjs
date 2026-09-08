(async () => {
  try {
    const res = await fetch("http://192.168.169.2:8088/mcp/");
    console.log("Fetch success");
  } catch (err) {
    console.error("Fetch error:", err.message);
  }
})();
