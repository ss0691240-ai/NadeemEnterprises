import { useState, useEffect } from "react";
import { db } from "@/lib/firebase";
import { doc, getDoc, setDoc } from "firebase/firestore";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import AdminLayout from "@/components/admin/AdminLayout";

const PromoBannerAdmin = () => {
  const [data, setData] = useState({
    title: "",
    subtitle: "",
    description: "",
    buttonText: "",
    buttonLink: "",
    active: true
  });

  useEffect(() => {
    const fetchData = async () => {
      const snap = await getDoc(doc(db, "settings", "promoBanner"));        
      if (snap.exists()) setData(snap.data());
    };
    fetchData();
  }, []);

  const handleSave = async () => {
    await setDoc(doc(db, "settings", "promoBanner"), data);
    alert("Promo Banner Updated!");
  };

  return (
    <AdminLayout>
    <div className="p-6 max-w-xl space-y-4">

      <Input
        value={data.title}
        placeholder="Title"
        onChange={(e) => setData({ ...data, title: e.target.value })}
      />

      <Input
        value={data.subtitle}
        placeholder="Subtitle"
        onChange={(e) => setData({ ...data, subtitle: e.target.value })}
      />

      <Input
        value={data.description}
        placeholder="Description"
        onChange={(e) => setData({ ...data, description: e.target.value })}
      />

      <Input
        value={data.buttonText}
        placeholder="Button Text"
        onChange={(e) => setData({ ...data, buttonText: e.target.value })}
      />

      <Input
        value={data.buttonLink}
        placeholder="Button Link"
        onChange={(e) => setData({ ...data, buttonLink: e.target.value })}
      />

      <div>
        <label className="mr-2">Active:</label>
        <input
          type="checkbox"
          checked={data.active}
          onChange={(e) => setData({ ...data, active: e.target.checked })}
        />
      </div>

      <Button onClick={handleSave}>Save Banner</Button>
    </div></AdminLayout>
  );
};

export default PromoBannerAdmin;
