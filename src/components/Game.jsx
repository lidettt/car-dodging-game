import { useEffect, useState } from "react";

function Game() {
  const lanePositions = [50, 125, 200];
  const [lane, setLane] = useState(1);
  const [obstacles, setObstacles] = useState([]); // add obstacles
  const [gameOver, setGameOver] = useState(false); // check if the car hit the obstacle
  // to make it game over or not
  const [paused, setPaused] = useState(false);
  const [score, setScore] = useState(0); // to track score whenever dodged the obstacle
  const [speed, setSpeed] = useState(5);
  const [highScore, setHighScore] = useState(
    () => parseInt(localStorage.getItem("highscore")) || 0
  );
  const [isFading, setIsFading] = useState(false);
  const [touchStartX, setTouchStartX] = useState(null);
  function moveLeft() {
    setLane((prev) => Math.max(prev - 1, 0));
  }
  function moveRight() {
    setLane((prev) => Math.min(prev + 1, 2));
  }
  function togglePause() {
    setPaused((prev) => !prev);
  }
  useEffect(() => {
    function handleKeyDown(e) {
      if (e.key === "ArrowLeft" || e.key.toLowerCase() === "a") {
        moveLeft();
      } else if (e.key === "ArrowRight" || e.key.toLowerCase() === "d") {
        moveRight();
      }
    }
    window.addEventListener("keydown", handleKeyDown);
    return () => {
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, []);
  // create a new obstacles object every seconds
  useEffect(() => {
    if (gameOver || paused) return;
    const baseRate = Math.max(500, 1200 - speed * 20); // slower ramp-up
    const spawnRate = baseRate + Math.random() * 400;
    const intervalId = setInterval(() => {
      const newObstacles = {
        // new obstacles object that has properties like below
        id: Math.random(),
        lane: Math.floor(Math.random() * 3),
        y: 0,
      };
      setObstacles((prevObstacles) => [...prevObstacles, newObstacles]);
    }, spawnRate);
    return () => clearInterval(intervalId);
  }, [gameOver, paused, speed]);
  // Make the obstacles fall
  useEffect(() => {
    if (gameOver || paused) return;

    const intervalId = setInterval(() => {
      setObstacles((prev) => {
        const newObstacles = prev.map((ob) => ({
          ...ob,
          y: ob.y + speed,
        }));
        const stillOnScreen = newObstacles.filter((ob) => ob.y < 500);
        const dodged = newObstacles.length - stillOnScreen.length;
        if (dodged > 0) {
          setScore((prev) => prev + dodged);
        }
        return stillOnScreen;
      });
    }, 50);

    return () => clearInterval(intervalId);
  }, [gameOver, paused, speed]);

  //check for collusion if it happens set the game to gameOver
  useEffect(() => {
    for (let ob of obstacles) {
      if (ob.lane === lane && ob.y > 400) {
        setGameOver(true);
        setHighScore((prevHighScore) => {
          if (score > prevHighScore) {
            localStorage.setItem("highscore", score);
            return score;
          }
          return prevHighScore;
        });

        break;
      }
    }
  }, [obstacles, lane, score]);

  useEffect(() => {
    if (gameOver || paused) return;
    const speedInterval = setInterval(() => {
      setSpeed((prev) => Math.min(prev + 1, 20));
    }, 5000); // Increase speed every 5 seconds
    return () => clearInterval(speedInterval);
  }, [gameOver, paused]);

  function restartGame() {
    setIsFading(true);
    setTimeout(() => {
      setLane(1);
      setScore(0);
      setObstacles([]);
      setGameOver(false);
      setIsFading(false);
      setSpeed(5);
    }, 500);
  }

  function handleTouchStart(e) {
    setTouchStartX(e.touches[0].clientX);
  }
  function handleTouchEnd(e) {
    const touchEndX = e.changedTouches[0].clientX;
    if (touchStartX === null) return;
    const deltaX = touchEndX - touchStartX;
    if (Math.abs(deltaX) > 50) {
      if (deltaX > 0) {
        moveRight();
      } else {
        moveLeft();
      }
    }
    setTouchStartX(null);
  }
  return (
    <div className="game-container">
      <div
        className={`road-container ${isFading ? "fade" : ""}`}
        onTouchStart={handleTouchStart}
        onTouchEnd={handleTouchEnd}
      >
        <div className="score-container">
          <div className="score">Score: {score}</div>
          <div className="high-score">High Score : {highScore}</div>
        </div>

        <button className="pause-button" onClick={togglePause}>
          {paused ? "▶" : "||"}
        </button>
        <button className="reset-button" onClick={restartGame}>
          🔁
        </button>

        {paused && !gameOver && <div className="paused">Paused</div>}
        {gameOver && (
          <div className="game-over">
            Game Over <button onClick={restartGame}>Restart</button>
          </div>
        )}

        <div className="car" style={{ left: `${lanePositions[lane]}px` }}></div>
        {/* loop through every obstacle */}
        {obstacles.map((op) => {
          return (
            <div
              key={op.id}
              className="obstacle"
              style={{ left: `${lanePositions[op.lane]}px`, top: `${op.y}px` }}
            ></div>
          );
        })}
      </div>

      {!gameOver && !paused && (
        <div className="buttons-container">
          <button className="left-button" onClick={moveLeft}>
            Left
          </button>
          <button className="right-button" onClick={moveRight}>
            Right
          </button>
        </div>
      )}
    </div>
  );
}
export default Game;
