'use client';
import { useEffect, useState } from 'react';
import { backend, setAuthToken } from '@/lib/api';

export default function AcademicPage() {
  const [apps, setApps] = useState<any[]>([]);

  useEffect(() => {
    // Giriş kontrolü (Header simülasyonu)
    const uid = localStorage.getItem('user_id');
    setAuthToken(uid || 'admin', 'academic');

    // Listeyi çek
    backend.get('/academic/submissions').then(res => {
      setApps(res.data);
    });
  }, []);

  const openFile = async (filename: string) => {
    // MinIO'dan geçici link al
    const res = await backend.get(`/file-url/${filename}`);
    window.open(res.data.url, '_blank');
  };

  return (
    <div className="min-h-screen bg-gray-50 p-10">
      <h1 className="text-3xl font-bold mb-6 text-black">Gelen Başvurular</h1>
      
      <div className="bg-white rounded shadow overflow-hidden">
        <table className="min-w-full">
          <thead className="bg-gray-200">
            <tr>
              <th className="p-4 text-left text-black">Öğrenci ID</th>
              <th className="p-4 text-left text-black">İsim</th>
              <th className="p-4 text-left text-black">Dosya</th>
              <th className="p-4 text-left text-black">İşlem</th>
            </tr>
          </thead>
          <tbody>
            {apps.map((app) => (
              <tr key={app.user_id} className="border-t">
                <td className="p-4 text-black">{app.user_id}</td>
                <td className="p-4 text-black">{app.data.name}</td>
                <td className="p-4">
                   {app.file_path && (
                     <button onClick={() => openFile(app.file_path)} className="text-blue-500 underline">
                       Belgeyi Gör
                     </button>
                   )}
                </td>
                <td className="p-4">
                  <button className="bg-green-500 text-white px-3 py-1 rounded mr-2">Onayla</button>
                  <button className="bg-red-500 text-white px-3 py-1 rounded">Reddet</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {apps.length === 0 && <div className="p-4 text-gray-500">Henüz başvuru yok.</div>}
      </div>
    </div>
  );
}
