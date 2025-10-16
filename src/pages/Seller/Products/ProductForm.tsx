import React, { useState } from "react";
import { db, storage, auth } from "../../../firebase";
import { addDoc, collection } from "firebase/firestore";
import { ref, uploadBytes, getDownloadURL } from "firebase/storage";

const ProductForm: React.FC = () => {
  const [name, setName] = useState("");
  const [price, setPrice] = useState<number>(0);
  const [desc, setDesc] = useState("");
  const [file, setFile] = useState<File | null>(null);

  const handleSubmit = async () => {
    if(!file) return alert("Chọn hình ảnh");
    const storageRef = ref(storage, `products/${file.name}`);
    await uploadBytes(storageRef, file);
    const imageUrl = await getDownloadURL(storageRef);
    await addDoc(collection(db, "products"), {
      name,
      price,
      description: desc,
      imageUrl,
      sellerId: auth.currentUser?.uid,
      createdAt: new Date()
    });
    alert("Thêm sản phẩm thành công");
    setName(""); setPrice(0); setDesc(""); setFile(null);
  };

  return (
    <div>
      <h3>Add Product</h3>
      <input placeholder="Name" value={name} onChange={e=>setName(e.target.value)} />
      <input type="number" placeholder="Price" value={price} onChange={e=>setPrice(Number(e.target.value))} />
      <input placeholder="Description" value={desc} onChange={e=>setDesc(e.target.value)} />
      <input type="file" onChange={e=>setFile(e.target.files?.[0] || null)} />
      <button onClick={handleSubmit}>Add Product</button>
    </div>
  );
};

export default ProductForm;
