import { Logo } from './Logo';
import { InfoDisplay } from './InfoDisplay';
import { MenuButton } from './MenuButton';
import { Block } from './Block';

interface SidebarProps {
  level: number;
  score: number;
  showNextPiece?: boolean;
  onMenuClick: () => void;
  dimmed?: boolean;
}

export function Sidebar({ level, score, showNextPiece = true, onMenuClick, dimmed = false }: SidebarProps) {
  return (
    <div 
      className={`
        w-full h-full flex flex-col rounded-[var(--radius-container)] p-4 md:p-6
        transition-opacity duration-200
        ${dimmed ? 'opacity-50' : 'opacity-100'}
      `}
      style={{
        background: 'linear-gradient(180deg, var(--metal-dark) 0%, var(--metal-shadow) 100%)',
        boxShadow: 'var(--shadow-container-glow)',
      }}
    >
      <Logo />
      
      <div className="flex-1 flex flex-col gap-6 mt-6">
        <InfoDisplay label="LEVEL" value={level} />
        <InfoDisplay label="SCORE" value={score} />
        
        {showNextPiece && (
          <InfoDisplay label="NEXT PIECE" value="" variant="large">
            <div className="flex gap-1">
              <Block color="cyan" size={20} />
              <Block color="cyan" size={20} />
              <Block color="cyan" size={20} />
            </div>
          </InfoDisplay>
        )}
      </div>
      
      <div className="mt-auto pt-6">
        <MenuButton onClick={onMenuClick}>M E N U</MenuButton>
      </div>
    </div>
  );
}
