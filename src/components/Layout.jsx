import Header from './Header';
import Footer from './Footer';

export default function Layout({ user, onLogout, children }) {
  return (
    <div className="layout">
      <Header user={user} onLogout={onLogout} />
      <main className="main-content">
        <div className="container">{children}</div>
      </main>
      <Footer />
    </div>
  );
}
