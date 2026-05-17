'use client';
import { useEffect, useState } from 'react';
import { ory, setAuthToken } from '../../lib/api';
import { useRouter } from 'next/navigation';

export default function LoginPage() {
  const [flow, setFlow] = useState<any>(null);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const router = useRouter();

  // 1. Sayfa açılınca Kratos'tan "Giriş Akışı" başlat
  useEffect(() => {
    ory.createBrowserLoginFlow().then(({ data }) => {
      setFlow(data);
    }).catch(err => console.error("Flow Hatası:", err));
  }, []);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!flow) return;

    try {
      // 2. Verileri Kratos'a gönder
      const { data } = await ory.updateLoginFlow({
        flow: flow.id,
        updateLoginFlowBody: {
          method: 'password',
          identifier: email,
          password: password,
          csrf_token: flow.ui.nodes.find((n: any) => n.attributes.name === 'csrf_token')?.attributes.value,
        },
      });

      // 3. Giriş Başarılı! Kimliği öğrenelim
      if (data.session) {
        const identity = data.session.identity;
        const role = identity.traits.role;
        const userId = identity.id;

        // Backend API için header ayarla (Geçici simülasyon)
        setAuthToken(userId, role);
        localStorage.setItem('user_role', role);
        localStorage.setItem('user_id', userId);

        // 4. Role göre yönlendir
        if (role === 'academic') router.push('/academic');
        else router.push('/student');
      }
    } catch (error) {
      alert("Giriş başarısız! Email veya şifre yanlış.");
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-gray-100">
      <form onSubmit={handleLogin} className="p-8 bg-white rounded shadow-md w-96">
        <h1 className="text-2xl font-bold mb-4 text-black">Giriş Yap</h1>
        
        <label className="block mb-2 text-sm font-bold text-gray-700">Email</label>
        <input 
          type="text" 
          className="w-full p-2 border rounded mb-4 text-black"
          value={email} 
          onChange={e => setEmail(e.target.value)} 
        />

        <label className="block mb-2 text-sm font-bold text-gray-700">Şifre</label>
        <input 
          type="password" 
          className="w-full p-2 border rounded mb-6 text-black"
          value={password} 
          onChange={e => setPassword(e.target.value)} 
        />

        <button type="submit" className="w-full bg-blue-600 text-white p-2 rounded hover:bg-blue-700">
          Giriş Yap
        </button>
        
        {/* Hızlı Kayıt Linki (Kratos UI sayfası) */}
        <a href="http://localhost:4433/self-service/registration/browser" className="block mt-4 text-sm text-blue-500 text-center">
          Hesabın yok mu? Kayıt Ol
        </a>
      </form>
    </div>
  );
}
