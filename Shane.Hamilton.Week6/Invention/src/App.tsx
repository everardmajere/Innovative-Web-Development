import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import { NavBar } from "./components/Navbar";
import { HomePage } from "./pages/home";
import {  InventorPage } from "./pages/inventor";
import {  HistoryPage } from "./pages/history";

function App(){
    return(

       
      <BrowserRouter>
      <div className='min-h-screen bg-slate-950 text-slate-100'>
        <NavBar />
        <main className='mx-auto max-w-6xl px-4 py-8 sm:px-6'>
          <Routes>
           <Route path="/" element={<Navigate to="/home" replace />} />
            <Route path="/home" element={<HomePage />} />
            <Route path="/inventor" element={<InventorPage />} />
            <Route path="/history" element={<HistoryPage />} />
          </Routes>
        </main>
      </div>
        <footer className=" text-sm text-center text-slate-100 bg-slate-950/60 "> Shane Hamilton | Week 6 router pages | December 2026 </footer>
      </BrowserRouter>

    
  
    )
}


export default App