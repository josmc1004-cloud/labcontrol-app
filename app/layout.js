import './globals.css';
import { AuthProvider } from '@/components/AuthProvider';
import { DataProvider } from '@/components/DataProvider';
import Shell from '@/components/Shell';
import RegisterSW from '@/components/RegisterSW';

export const metadata = {
  title: 'LabControl',
  description: 'Control de calidad para laboratorio clínico: Levey-Jennings y reglas de Westgard',
  applicationName: 'LabControl',
  appleWebApp: { capable: true, title: 'LabControl', statusBarStyle: 'default' },
  icons: { apple: '/icon-192.png' },
};

export const viewport = {
  themeColor: '#0f766e',
  width: 'device-width',
  initialScale: 1,
};

export default function RootLayout({ children }) {
  return (
    <html lang="es">
      <body>
        <AuthProvider>
          <DataProvider>
            <Shell>{children}</Shell>
          </DataProvider>
        </AuthProvider>
        <RegisterSW />
      </body>
    </html>
  );
}
