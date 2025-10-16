import React, { useState } from "react";

export default function Upload() {
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [url, setUrl] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0] || null;
    setFile(selectedFile);

    if (selectedFile) {
      setPreview(URL.createObjectURL(selectedFile));
    } else {
      setPreview(null);
    }
  };

  const handleUpload = async () => {
    if (!file) {
      alert("Chọn file trước khi upload!");
      return;
    }

    setLoading(true);
    try {
      const data = new FormData();
      data.append("file", file);
      data.append("upload_preset", "Products"); // ✅ tên preset bạn tạo trong Cloudinary

      const res = await fetch(
        "https://api.cloudinary.com/v1_1/dftn30jyb/image/upload", // ✅ thay bằng cloud_name của bạn
        {
          method: "POST",
          body: data,
        }
      );

      const result = await res.json();
      setUrl(result.secure_url); // ✅ lấy link ảnh trả về
      console.log("Cloudinary result:", result);
    } catch (err) {
      console.error("Upload error:", err);
      alert("Lỗi upload ảnh!");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ padding: "20px", border: "1px solid #ddd", borderRadius: "8px" }}>
      <h3>Upload Ảnh</h3>

      <input type="file" onChange={handleFileChange} />

      {preview && (
        <div style={{ marginTop: "10px" }}>
          <p>Ảnh Preview:</p>
          <img src={preview} alt="preview" style={{ width: "200px", borderRadius: "8px" }} />
        </div>
      )}

      <button
        onClick={handleUpload}
        disabled={loading}
        style={{
          marginTop: "10px",
          padding: "8px 16px",
          backgroundColor: "#007bff",
          color: "#fff",
          border: "none",
          borderRadius: "6px",
          cursor: "pointer",
        }}
      >
        {loading ? "Đang upload..." : "Upload"}
      </button>

      {url && (
        <div style={{ marginTop: "10px" }}>
          <p>Ảnh đã upload lên Cloudinary:</p>
          <a href={url} target="_blank" rel="noopener noreferrer">
            <img src={url} alt="uploaded" style={{ width: "200px", borderRadius: "8px" }} />
          </a>
        </div>
      )}
    </div>
  );
}
