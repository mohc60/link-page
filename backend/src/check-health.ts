const response = await fetch("http://127.0.0.1:3000/api/health");
const data = await response.json();
console.log(response.status, data);