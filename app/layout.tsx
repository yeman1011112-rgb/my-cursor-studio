import type { Metadata } from 'next';
import './globals.css';
export const metadata: Metadata = { title: 'My Cursor Studio', description: '캐릭터 이미지로 Windows 커서 세트 만들기' };
export default function RootLayout({children}:{children:React.ReactNode}) { return <html lang="ko"><body>{children}</body></html>; }
