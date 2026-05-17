'use client';
import { useEffect, useState } from 'react';
import { ory } from '../../lib/api';
import { useRouter } from 'next/navigation';

export default function RegisterPage() {
  const [flow, setFlow] = useState<any>(null);
  const [formData, setFormData] = useState({
    email: '',
    password: '',
    name: '',
    role: 'student' // Varsayılan
  });
  const router = useRouter();

  useEffect(() => {
    ory.createBrowserRegistrationFlow().then(({ data }) => {
      setFlow(data);
    }).catch(err => console.error(err));
  }, []);

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!flow) return;

    try {
      await ory.updateRegistrationFlow({
        flow: flow.id,
        updateRegistrationFlowBody: {
          method: 'password',
          csrf_token: flow.ui.nodes.find((n: any) => n.attributes.name === 'csrf_token')?.attributes.value,
          traits: {
            email: formData.email,
            name: formData.name,
            role: formData.role
          },
          password: formData.password,
        },
      });
      alert("Kayıt başarılı! Şimdi giriş yapabilirsin.");
      router.push('/login');
    } 
    catch (error: any) {
      console.error("Tam Hata Objesi:", error);

      if (error.response && error.response.data) {
        // Kratos'un döndüğü hatayı yakalayalım
        const uiNodes = error.response.data.ui?.nodes;
        
        // 1. Validasyon hatası var mı? (Örn: Şifre kısa, email geçersiz)
        if (uiNodes) {
           // Hata mesajlarını topla
           const messages = uiNodes
             .filter((node: any) => node.messages.length > 0)
             .map((node: any) => node.messages[0].text)
             .join("\n");
           
           if (messages) {
             alert("HATA:\n" + messages);
             return; 
           }
        }
        
        // 2. Genel hata mesajı var mı?
        if (error.response.data.error?.message) {
            alert("GENEL HATA: " + error.response.data.error.message);
            return;
        }
      }
      
      alert("Bilinmeyen bir hata oluştu! (Detay için F12 -> Console)");
    }
  };
  

  return (
    <div className="flex min-h-screen items-center justify-center bg-gray-100">
      <form onSubmit={handleRegister} className="p-8 bg-white rounded shadow-md w-96 text-black">
        <h1 className="text-2xl font-bold mb-4">Kayıt Ol</h1>

        <label className="block mb-1 text-sm font-bold">Tam İsim</label>
        <input 
          className="w-full p-2 border rounded mb-3"
          onChange={e => setFormData({...formData, name: e.target.value})}
        />

        <label className="block mb-1 text-sm font-bold">Email</label>
        <input 
          type="email"
          className="w-full p-2 border rounded mb-3"
          onChange={e => setFormData({...formData, email: e.target.value})}
        />

        <label className="block mb-1 text-sm font-bold">Şifre</label>
        <input 
          type="password"
          className="w-full p-2 border rounded mb-3"
          onChange={e => setFormData({...formData, password: e.target.value})}
        />

        <label className="block mb-1 text-sm font-bold">Rol</label>
        <select 
          className="w-full p-2 border rounded mb-6 bg-white"
          onChange={e => setFormData({...formData, role: e.target.value})}
          value={formData.role}
        >
          <option value="student">Öğrenci</option>
          <option value="academic">Akademisyen</option>
        </select>

        <button type="submit" className="w-full bg-green-600 text-white p-2 rounded hover:bg-green-700">
          Hesap Oluştur
        </button>
        
        <a href="/login" className="block mt-4 text-sm text-center text-blue-500">Giriş Yap</a>
      </form>
    </div>
  );
}
