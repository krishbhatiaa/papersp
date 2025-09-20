async function uploadAndOrder() {
  const fileInput = document.getElementById("docUpload");
  const file = fileInput.files[0];
  const printType = document.getElementById("printType").value;
  const sideType = document.getElementById("sideType").value;
  const binding = document.getElementById("binding").value;
  const notes = document.getElementById("notes").value;
  const reader = new FileReader();
  reader.onload = async () => {
    const base64String = reader.result.split(',')[1];
    const res = await fetch("http://localhost:5000/api/order", {
      method: "POST",
      headers: {"Content-Type": "application/json"},
      body: JSON.stringify({fileName: file.name, fileBase64: base64String, printType, sideType, binding, notes, address: {}})
    });
    const data = await res.json();
    document.getElementById("statusBox").textContent = "Order placed: " + data.id;
  };
  reader.readAsDataURL(file);
}