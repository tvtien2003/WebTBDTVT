import React, { useEffect, useState } from "react";
import { db } from "../../../firebase";
import { collection, getDocs, deleteDoc, doc, updateDoc, DocumentData, QueryDocumentSnapshot } from "firebase/firestore";
import { User } from "../../../types";

// Helper: convert Firestore doc -> User
const docToUser = (doc: QueryDocumentSnapshot<DocumentData>): User => {
  const data = doc.data();
  return {
    uid: doc.id,
    email: data.email || "",
    role: data.role || "customer"
  };
};

const UserList: React.FC = () => {
  const [users, setUsers] = useState<User[]>([]);

  useEffect(() => {
    const fetchUsers = async () => {
      const snapshot = await getDocs(collection(db, "users"));
      const list: User[] = snapshot.docs.map(docToUser);
      setUsers(list);
    };
    fetchUsers();
  }, []);

  const handleDelete = async (uid: string) => {
    if (!window.confirm("Bạn có chắc muốn xóa user này?")) return;
    await deleteDoc(doc(db, "users", uid));
    setUsers(users.filter(u => u.uid !== uid));
  };

  const handleRoleChange = async (uid: string, newRole: User["role"]) => {
    await updateDoc(doc(db, "users", uid), { role: newRole });
    setUsers(users.map(u => u.uid === uid ? { ...u, role: newRole } : u));
  };

  return (
    <div>
      <h3>User List</h3>
      <table border={1} cellPadding={5} cellSpacing={0}>
        <thead>
          <tr>
            <th>Email</th>
            <th>Role</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {users.map(user => (
            <tr key={user.uid}>
              <td>{user.email}</td>
              <td>
                <select value={user.role} onChange={e => handleRoleChange(user.uid, e.target.value as User["role"])}>
                  <option value="admin">Admin</option>
                  <option value="seller">Seller</option>
                  <option value="customer">Customer</option>
                </select>
              </td>
              <td>
                <button onClick={() => handleDelete(user.uid)}>Delete</button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

export default UserList;
