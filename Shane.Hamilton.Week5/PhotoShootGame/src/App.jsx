import { useEffect, useState } from "react";
import "./App.css";

const Animals = ["hedgehog.png", "bear.png", "weasel.png"];

function getRandomAnimal() {
  const index = Math.floor(Math.random() * Animals.length);
  return Animals[index];
}



function App() {
  const [score, setScore] = useState(0);
  const [rounds, setRounds] = useState(0);
  const [currentAnimal, setCurrentAnimal] = useState(() => getRandomAnimal());

  const [xPos, setXPos] = useState(-15);
  const [photoTaken, setPhotoTaken] = useState(false);
  const [shotStatus, setShotStatus] = useState(null);

  const [bIsPaused, setbIsPaused] = useState(false);
  const [bGameOver, setbGameOver] = useState(false);


  useEffect(() => {
  if(bIsPaused || bGameOver) return;
  
  const interval = setInterval(() => {
  

    setXPos((n) => n + 0.5 + rounds * 0.01);
  }, 30);
  return () => clearInterval(interval);
}, [rounds, bIsPaused, bGameOver]);

useEffect(() => {
  if (xPos >= 105) {

  setShotStatus("miss");

  if(score -1 <0) 
  {
    setbGameOver(true);
  } else
  {
    setScore((n) => n-1);
    handleNewRound();
  }
  
  }
}, [xPos]);

useEffect (() => {
  if(!shotStatus) return;
  const timer = setTimeout(() => setShotStatus(null), 800);
  return () => clearTimeout(timer);
}, [shotStatus]);


function handleTakePhoto(e) {
  e.stopPropagation()
  if (bIsPaused || bGameOver) return;
  const shutter = new Audio("/assets/Sounds/camera.mp3");
  shutter.play();

  setShotStatus("hit");

  if (!photoTaken) {
    setScore((n) => n + 1);
    setPhotoTaken(true);
    handleNewRound();
  }
}

function handleMiss(){
  if(bIsPaused || bGameOver) return;
  const shutter = new Audio("/assets/Sounds/camera.mp3");
  shutter.play();

  setShotStatus("miss");

  if(score -1 <0) {
    setbGameOver(true);
  } else
   {
    setScore((n) => n-1)
  }

}
function handleNewRound(reset = false){
  if(reset) {
    setScore(0);
    setRounds(0);
  }else{setRounds((n) => n+1)}
  setPhotoTaken(false)
  setCurrentAnimal(getRandomAnimal());
  setXPos(-15)
  
}


  return (
    <>
      <div className="relative h-screen w-screen overflow-hidden cursor-crosshair select-none" onClick={handleMiss}>
        <button onClick={(e) =>{
          e.stopPropagation();
          setbIsPaused((prev) => !prev);
        }}
        className="absolute top-6 right-6 z-20 bg-black/70 hover:bg-black/90 text-white text-3xl px-6 py-3.5 
        rounded-full font-semibold shadow-lg cursor-pointer transition"
        >  {bIsPaused ? "▶ Resume" : "⏸ Pause"}
        </button>
        {bIsPaused && (
          <div className="absolute inset-0 z-10 bg-black/45 flex items-center justify-center">
            <div className="bg-black/80 text-white px-10 py-5 rounded-2xl text-4xl font-bold tracking-wide shadow-2xl">
              PAUSED
            </div>
          </div>
        )}
        {bGameOver && (
          <div className="absolute inset-0 z-30 bg-black/45 flex items-center justify-center">
            <div className="bg-red-500/90 text-white px-10 py-5 rounded-2xl text-4xl font-bold tracking-wide shadow-2xl">
              <h2 className="text-4xl font-bold tracking-wide">Game Over</h2>
              <p className="text-xl">Rounds Completed: {rounds}</p>
             
              <button onClick={(e)=>{
                e.stopPropagation();
                setbGameOver((prev)=>!prev);
                handleNewRound(true);
              }}
              className="bg-green-400/45 hover:bg-green-600 text-white text-xl font-semibold px-6 py-2.5 
              rounded-full cursor-pointer transition">
                Restart?
                </button>
            </div>
          </div>
        )}
        <header className="flex flex-col items-center pt-4 gap-3" onClick={(e) => e.stopPropagation()}>
          <h1 className="text-5xl md:text-7xl font-bold text-blue-900 text-outline text-center">
            Photo Shoot Game
          </h1>
          <div className="flex gap-8 bg-black/65 text-white px-8 py-3 rounded-full text-xl font-semibold shadow-lg">
            <span> Score: {score}</span>
            <span> Rounds Completed: {rounds}</span>
          </div>
        </header>
        {shotStatus && (<div
          className={`pointer-events-none absolute top-44 left-1/2 -translate-x-1/2 px-6 py-2 rounded-full
            text-2xl font-bold text-white shadow-lg animate-bounce ${
              shotStatus === "hit" ? "bg-green-600/90" : "bg-red-700/90"
            }`}
            >
              {shotStatus ==="hit" ? "Nice Shot!" : "Missed!"}
              </div>
        )}
        <img
        src ={`assets/images/${currentAnimal}`}
        alt={`"cartoon ${currentAnimal} by Kuraplan"`}
        onClick={handleTakePhoto}
        draggable = {false}
        style={{ left: `${xPos}%`}}
        className="absolute bottom-50 w-40 md:w-52 cursor-pointer transition-transform active:scale-95">  
        </img>
      </div>
    </>
  );
}

export default App;
