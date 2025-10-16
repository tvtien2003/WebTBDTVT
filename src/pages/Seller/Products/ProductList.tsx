import React, { useEffect, useState } from "react";
import { db, storage, auth } from "../../../firebase";
import { collection, query, where, getDocs, deleteDoc, doc } from "firebase/firestore";
import { ref, deleteObject } from "firebase/storage";
import { Product } from "../../../types";

const ProductList: React.FC = () => {
  const [products, setProducts] = useState<Product[]>([]);
  const user = auth.currentUser;

  useEffect(() => {
    const fetchProducts = async () => {
      if(!user) return;
      const q = query(collection(db, "products"), where("sellerId","==",user.uid));
      const snapshot = await getDocs(q);
      setProducts(snapshot.docs.map(doc=>({ id: doc.id, ...(doc.data() as Product) })));
    };
    fetchProducts();
  }, [user]);

  const handleDelete = async (id: string, imageUrl: string) => {
    await deleteDoc(doc(db, "products", id));
    await deleteObject(ref(storage, imageUrl));
    setProducts(products.filter(p=>p.id!==id));
  };

  return (
    <ul>
      {products.map(p=>(
        <li key={p.id}>
          <img src={p.imageUrl} alt={p.name} width={100} />
          <p>{p.name} - ${p.price}</p>
          <p>{p.description}</p>
          <button onClick={()=>handleDelete(p.id!, p.imageUrl)}>Delete</button>
        </li>
      ))}
    </ul>
  );
};

export default ProductList;
