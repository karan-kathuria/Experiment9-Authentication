const message = document.getElementById("message");

async function sendRequest(url, data) {
  const response = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data)
  });
  const result = await response.json();
  if (!response.ok) throw new Error(result.message || "Something went wrong.");
  return result;
}

async function registerUser() {
  try {
    const result = await sendRequest("/register", {
      name: document.getElementById("regName").value.trim(),
      email: document.getElementById("regEmail").value.trim(),
      password: document.getElementById("regPassword").value
    });
    message.textContent = result.message;
  } catch (error) {
    message.textContent = error.message;
  }
}

async function loginUser() {
  try {
    const result = await sendRequest("/login", {
      email: document.getElementById("loginEmail").value.trim(),
      password: document.getElementById("loginPassword").value
    });
    localStorage.setItem("authToken", result.token);
    message.textContent = result.message;
    document.getElementById("profileText").textContent = `Hello, ${result.name}. Click View Profile.`;
  } catch (error) {
    message.textContent = error.message;
  }
}

async function getProfile() {
  const token = localStorage.getItem("authToken");
  if (!token) {
    message.textContent = "Please log in first.";
    return;
  }
  const response = await fetch("/profile", {
    headers: { Authorization: `Bearer ${token}` }
  });
  const result = await response.json();
  message.textContent = result.message;
  if (response.ok) document.getElementById("profileText").textContent = result.message;
}

function logoutUser() {
  localStorage.removeItem("authToken");
  document.getElementById("profileText").textContent = "You are logged out.";
  message.textContent = "Logout successful.";
}
