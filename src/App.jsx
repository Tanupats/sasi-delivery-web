
import 'bootstrap/dist/css/bootstrap.min.css';
import './App.css'
import './ChristmasTheme.css'
import NavbarMenu from './components/Navbar';
import { ToastContainer } from 'react-toastify';

function App() {
  return (
    <div className="theme-christmas">
      <NavbarMenu />
      <ToastContainer
        position="top-right"
        autoClose={5000}
        hideProgressBar={false}
        newestOnTop={false}
        closeOnClick
        rtl={false}
        pauseOnFocusLoss
        draggable
        pauseOnHover
        theme="light"
      />
    </div>
  )
}

export default App
