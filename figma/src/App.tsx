import { useState } from 'react';
import { Sidebar } from './components/Sidebar';
import { MenuItem } from './components/MenuItem';
import { Block } from './components/Block';
import { GameBoard } from './components/GameBoard';
import { Modal } from './components/Modal';
import { InputField } from './components/InputField';
import { MenuButton } from './components/MenuButton';
import { ScoreRow } from './components/ScoreRow';
import { SegmentedControl } from './components/SegmentedControl';
import { TouchControls } from './components/TouchControls';
import { Logo } from './components/Logo';
import { InfoDisplay } from './components/InfoDisplay';

type Screen = 'menu' | 'gameplay' | 'gameover' | 'highscores' | 'about';

const mockHighScores = [
  { name: 'Player1', score: 16260 },
  { name: 'Player2', score: 14230 },
  { name: 'Player3', score: 13426 },
  { name: 'Player4', score: 11272 },
  { name: 'Player5', score: 11232 },
  { name: 'Player6', score: 10105 },
  { name: 'Player7', score: 9891 },
  { name: 'Player8', score: 9757 },
  { name: 'Player9', score: 9679 },
  { name: 'Player10', score: 9525 },
];

export default function App() {
  const [currentScreen, setCurrentScreen] = useState<Screen>('menu');
  const [level, setLevel] = useState(2);
  const [score, setScore] = useState(1850);
  const [playerName, setPlayerName] = useState('Player1');
  const [scoreType, setScoreType] = useState('LOCAL');

  const handleMove = (direction: 'left' | 'right' | 'down') => {
    console.log('Move:', direction);
  };

  const handleRotate = () => {
    console.log('Rotate');
  };

  const handleDrop = () => {
    console.log('Drop');
  };

  const renderMainMenu = () => (
    <div className="flex flex-col w-full h-full">
      {/* Mobile Layout */}
      <div className="md:hidden flex flex-col h-full justify-center px-4">
        <div className="flex-1 flex flex-col justify-center max-w-[400px] mx-auto w-full">
          <div className="mb-8">
            <Logo />
          </div>

          <div
            className="rounded-[var(--radius-container)] p-8 border mb-8"
            style={{
              borderColor: '#333',
              backgroundColor: 'rgba(26, 26, 26, 0.5)',
            }}
          >
            <div className="flex flex-col items-center gap-6">
              <MenuItem onClick={() => setCurrentScreen('gameplay')}>new game</MenuItem>
              <MenuItem onClick={() => setCurrentScreen('highscores')}>high scores</MenuItem>
              <MenuItem onClick={() => setCurrentScreen('about')}>about</MenuItem>

              {/* Decorative blocks */}
              <div className="flex flex-wrap gap-1 justify-center mt-4">
                <Block color="cyan" size={14} />
                <Block color="cyan" size={14} />
                <div className="flex gap-1">
                  <Block color="yellow" size={14} />
                  <Block color="yellow" size={14} />
                </div>
                <Block color="purple" size={14} />
                <Block color="purple" size={14} />
                <Block color="green" size={14} />
                <div className="w-full flex gap-1 justify-center mt-1">
                  <Block color="red" size={14} />
                  <Block color="red" size={14} />
                  <Block color="blue" size={14} />
                  <Block color="blue" size={14} />
                  <Block color="orange" size={14} />
                  <Block color="orange" size={14} />
                  <Block color="cyan" size={14} />
                </div>
              </div>
            </div>
          </div>

          <div className="flex gap-4">
            <InfoDisplay label="LEVEL" value={level} />
            <InfoDisplay label="SCORE" value={score} />
          </div>
        </div>
      </div>

      {/* Desktop/Tablet Layout */}
      <div className="hidden md:flex md:flex-row w-full h-full max-w-[900px] mx-auto gap-4 p-4">
        {/* Game Preview Area */}
        <div className="flex-1 flex items-center justify-center">
          <div
            className="w-full max-w-[400px] rounded-[var(--radius-container)] p-12 border"
            style={{
              borderColor: '#333',
              backgroundColor: 'rgba(26, 26, 26, 0.5)',
            }}
          >
            <div className="flex flex-col items-center gap-12">
              <MenuItem onClick={() => setCurrentScreen('gameplay')}>new game</MenuItem>
              <MenuItem onClick={() => setCurrentScreen('highscores')}>high scores</MenuItem>
              <MenuItem onClick={() => setCurrentScreen('about')}>about</MenuItem>

              {/* Decorative blocks */}
              <div className="flex flex-wrap gap-1 justify-center mt-4">
                <Block color="cyan" size={14} />
                <Block color="cyan" size={14} />
                <div className="flex gap-1">
                  <Block color="yellow" size={14} />
                  <Block color="yellow" size={14} />
                </div>
                <Block color="purple" size={14} />
                <Block color="purple" size={14} />
                <Block color="green" size={14} />
                <div className="w-full flex gap-1 justify-center mt-1">
                  <Block color="red" size={14} />
                  <Block color="red" size={14} />
                  <Block color="blue" size={14} />
                  <Block color="blue" size={14} />
                  <Block color="orange" size={14} />
                  <Block color="orange" size={14} />
                  <Block color="cyan" size={14} />
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Sidebar */}
        <div className="w-[270px]">
          <Sidebar
            level={level}
            score={score}
            showNextPiece={true}
            onMenuClick={() => setCurrentScreen('menu')}
          />
        </div>
      </div>
    </div>
  );

  const renderGameplay = () => {
    const isMobile = typeof window !== 'undefined' && window.innerWidth < 768;
    const cellSize = isMobile ? 30 : 28;

    return (
      <div className="flex flex-col w-full h-full">
        {/* Mobile Layout */}
        <div className="md:hidden flex flex-col h-full">
          {/* Top bar - ultra compact */}
          <div className="flex-shrink-0 px-2 py-1.5" style={{ backgroundColor: 'rgba(0,0,0,0.3)' }}>
            <div className="flex justify-between items-center">
              <div className="flex items-center gap-2.5 text-[11px]">
                <div className="flex items-baseline gap-1">
                  <span style={{ color: 'var(--text-secondary)', fontWeight: 400 }}>L</span>
                  <span style={{ fontWeight: 300, fontSize: '16px' }}>{level}</span>
                </div>
                <div className="flex items-baseline gap-1">
                  <span style={{ color: 'var(--text-secondary)', fontWeight: 400 }}>S</span>
                  <span style={{ fontWeight: 300, fontSize: '16px' }}>{score}</span>
                </div>
                <div className="flex items-center gap-1">
                  <span style={{ color: 'var(--text-secondary)', fontWeight: 400 }}>N</span>
                  <div className="flex gap-0.5">
                    <Block color="cyan" size={7} />
                    <Block color="cyan" size={7} />
                    <Block color="cyan" size={7} />
                    <Block color="cyan" size={7} />
                  </div>
                </div>
              </div>
              <button
                onClick={() => setCurrentScreen('menu')}
                className="px-2.5 py-1 rounded text-[10px]"
                style={{
                  backgroundColor: 'var(--bg-secondary)',
                  color: 'var(--text-primary)',
                  fontWeight: 400,
                  border: '1px solid #333'
                }}
              >
                MENU
              </button>
            </div>
          </div>

          {/* Game Board - full screen maximized */}
          <div className="flex-1 flex items-center justify-center min-h-0 px-1">
            <GameBoard cellSize={cellSize} />
          </div>
        </div>

        {/* Desktop/Tablet Layout */}
        <div className="hidden md:flex md:flex-row w-full h-full max-w-[900px] mx-auto gap-4 p-4">
          {/* Game Board Area */}
          <div className="flex-1 flex items-center justify-center">
            <GameBoard cellSize={28} />
          </div>

          {/* Sidebar */}
          <div className="w-[270px]">
            <Sidebar
              level={level}
              score={score}
              showNextPiece={true}
              onMenuClick={() => setCurrentScreen('menu')}
            />
          </div>
        </div>
      </div>
    );
  };

  const renderGameOver = () => (
    <>
      <div className="flex flex-col md:flex-row w-full h-full max-w-[900px] mx-auto gap-4 p-4">
        {/* Game Board Area (dimmed) */}
        <div className="hidden md:flex flex-1 items-center justify-center opacity-30">
          <GameBoard cellSize={28} />
        </div>

        {/* Desktop/Tablet: Sidebar (dimmed) */}
        <div className="hidden md:block md:w-[270px]">
          <Sidebar
            level={level}
            score={score}
            showNextPiece={true}
            onMenuClick={() => setCurrentScreen('menu')}
            dimmed={true}
          />
        </div>
      </div>

      {/* Game Over Modal */}
      <Modal>
        <div className="text-center space-y-6">
          <h2
            className="text-4xl tracking-[4px] uppercase"
            style={{ fontWeight: 300 }}
          >
            GAME OVER
          </h2>

          <div className="text-2xl" style={{ fontWeight: 600 }}>
            Score: {score}
          </div>

          <div className="space-y-2">
            <label className="block text-left text-sm" style={{ fontWeight: 400 }}>
              Enter your name:
            </label>
            <InputField
              value={playerName}
              onChange={setPlayerName}
              placeholder="Player name"
              maxLength={12}
            />
          </div>

          <div className="space-y-3">
            <MenuButton onClick={() => setCurrentScreen('highscores')}>
              SAVE SCORE
            </MenuButton>
            <MenuButton onClick={() => setCurrentScreen('gameplay')} variant="outline">
              PLAY AGAIN
            </MenuButton>
            <div className="md:hidden">
              <MenuButton onClick={() => setCurrentScreen('menu')} variant="outline">
                MAIN MENU
              </MenuButton>
            </div>
          </div>
        </div>
      </Modal>
    </>
  );

  const renderHighScores = () => (
    <div className="flex flex-col w-full h-full">
      {/* Mobile Layout */}
      <div className="md:hidden flex flex-col h-full px-4 py-6 overflow-y-auto">
        <div className="mb-6">
          <Logo />
        </div>

        <h2
          className="text-3xl tracking-[4px] uppercase mb-6 text-center"
          style={{ fontWeight: 300 }}
        >
          HIGH SCORES
        </h2>

        <div className="w-full max-w-[400px] mx-auto rounded-[var(--radius-container)] overflow-hidden mb-6">
          {mockHighScores.map((entry, index) => (
            <ScoreRow
              key={index}
              rank={index + 1}
              name={entry.name}
              score={entry.score}
            />
          ))}
        </div>

        <div className="mb-6 flex justify-center">
          <SegmentedControl
            options={['LOCAL', 'GLOBAL']}
            selected={scoreType}
            onChange={setScoreType}
          />
        </div>

        <div className="w-full max-w-[400px] mx-auto">
          <MenuButton onClick={() => setCurrentScreen('menu')}>M E N U</MenuButton>
        </div>
      </div>

      {/* Desktop/Tablet Layout */}
      <div className="hidden md:flex md:flex-row w-full h-full max-w-[900px] mx-auto gap-4 p-4">
        {/* High Scores Area */}
        <div className="flex-1 flex flex-col items-center py-8">
          <h2
            className="text-[32px] tracking-[4px] uppercase mb-8"
            style={{ fontWeight: 300 }}
          >
            HIGH SCORES
          </h2>

          <div className="w-full max-w-[400px] rounded-[var(--radius-container)] overflow-hidden mb-8">
            {mockHighScores.map((entry, index) => (
              <ScoreRow
                key={index}
                rank={index + 1}
                name={entry.name}
                score={entry.score}
              />
            ))}
          </div>

          <div className="mb-8">
            <SegmentedControl
              options={['LOCAL', 'GLOBAL']}
              selected={scoreType}
              onChange={setScoreType}
            />
          </div>
        </div>

        {/* Sidebar */}
        <div className="w-[270px]">
          <Sidebar
            level={0}
            score={0}
            showNextPiece={false}
            onMenuClick={() => setCurrentScreen('menu')}
          />
        </div>
      </div>
    </div>
  );

  const renderAbout = () => (
    <div className="flex flex-col w-full h-full">
      {/* Mobile Layout */}
      <div className="md:hidden flex flex-col h-full px-4 py-6 overflow-y-auto">
        <div className="flex-1 flex flex-col items-center justify-center max-w-[400px] mx-auto w-full">
          <div className="mb-6">
            <Logo />
          </div>

          {/* App Icon */}
          <div
            className="w-20 h-20 rounded-[16px] mb-6 flex items-center justify-center gap-1"
            style={{ backgroundColor: 'var(--bg-secondary)' }}
          >
            <div className="flex flex-col gap-1">
              <div className="flex gap-1">
                <Block color="cyan" size={8} />
                <Block color="yellow" size={8} />
              </div>
              <div className="flex gap-1">
                <Block color="purple" size={8} />
                <Block color="green" size={8} />
              </div>
              <div className="flex gap-1">
                <Block color="red" size={8} />
                <Block color="blue" size={8} />
              </div>
            </div>
          </div>

          <h2
            className="text-5xl mb-2"
            style={{ fontWeight: 300 }}
          >
            TRIS
          </h2>

          <p
            className="text-sm mb-6"
            style={{
              fontWeight: 400,
              color: 'var(--text-muted)'
            }}
          >
            version 1.0
          </p>

          <p
            className="text-center max-w-[300px] mb-8"
            style={{ fontWeight: 400 }}
          >
            A Tetris clone for the browser
          </p>

          <div
            className="text-left space-y-2 mb-8 w-full"
            style={{ fontWeight: 400 }}
          >
            <p className="mb-3" style={{ fontWeight: 500 }}>Controls:</p>
            <p><span className="inline-block w-16" style={{ fontFamily: 'monospace' }}>← →</span> : Move piece</p>
            <p><span className="inline-block w-16" style={{ fontFamily: 'monospace' }}>↑</span> : Rotate</p>
            <p><span className="inline-block w-16" style={{ fontFamily: 'monospace' }}>↓</span> : Soft drop</p>
            <p><span className="inline-block w-16" style={{ fontFamily: 'monospace' }}>Space</span> : Hard drop</p>
          </div>

          <div className="w-full max-w-[300px]">
            <MenuButton onClick={() => setCurrentScreen('menu')}>M E N U</MenuButton>
          </div>
        </div>
      </div>

      {/* Desktop/Tablet Layout */}
      <div className="hidden md:flex md:flex-row w-full h-full max-w-[900px] mx-auto gap-4 p-4">
        {/* About Content */}
        <div className="flex-1 flex flex-col items-center justify-center py-8 px-4">
          {/* App Icon */}
          <div
            className="w-20 h-20 rounded-[16px] mb-6 flex items-center justify-center gap-1"
            style={{ backgroundColor: 'var(--bg-secondary)' }}
          >
            <div className="flex flex-col gap-1">
              <div className="flex gap-1">
                <Block color="cyan" size={8} />
                <Block color="yellow" size={8} />
              </div>
              <div className="flex gap-1">
                <Block color="purple" size={8} />
                <Block color="green" size={8} />
              </div>
              <div className="flex gap-1">
                <Block color="red" size={8} />
                <Block color="blue" size={8} />
              </div>
            </div>
          </div>

          <h2
            className="text-5xl mb-2"
            style={{ fontWeight: 300 }}
          >
            TRIS
          </h2>

          <p
            className="text-sm mb-6"
            style={{
              fontWeight: 400,
              color: 'var(--text-muted)'
            }}
          >
            version 1.0
          </p>

          <p
            className="text-center max-w-[300px] mb-8"
            style={{ fontWeight: 400 }}
          >
            A Tetris clone for the browser
          </p>

          <div
            className="text-left space-y-2"
            style={{ fontWeight: 400 }}
          >
            <p className="mb-3" style={{ fontWeight: 500 }}>Controls:</p>
            <p><span className="inline-block w-16" style={{ fontFamily: 'monospace' }}>← →</span> : Move piece</p>
            <p><span className="inline-block w-16" style={{ fontFamily: 'monospace' }}>↑</span> : Rotate</p>
            <p><span className="inline-block w-16" style={{ fontFamily: 'monospace' }}>↓</span> : Soft drop</p>
            <p><span className="inline-block w-16" style={{ fontFamily: 'monospace' }}>Space</span> : Hard drop</p>
          </div>
        </div>

        {/* Sidebar */}
        <div className="w-[270px]">
          <Sidebar
            level={0}
            score={0}
            showNextPiece={false}
            onMenuClick={() => setCurrentScreen('menu')}
          />
        </div>
      </div>
    </div>
  );

  return (
    <div className="w-full h-full flex items-center justify-center overflow-auto">
      {currentScreen === 'menu' && renderMainMenu()}
      {currentScreen === 'gameplay' && renderGameplay()}
      {currentScreen === 'gameover' && renderGameOver()}
      {currentScreen === 'highscores' && renderHighScores()}
      {currentScreen === 'about' && renderAbout()}
    </div>
  );
}