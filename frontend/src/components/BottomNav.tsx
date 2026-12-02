import { NavLink } from 'react-router-dom';
import { Moon, Sun } from 'lucide-react';
import { bottomNavItems } from '../navigation/bottomNavItems';
import { useTheme } from '../contexts/ThemeContext';

export function BottomNav() {
  const { theme, toggleTheme } = useTheme();

  return (
    <nav className="bottom-nav">
      <div className="bottom-nav__content">
        {bottomNavItems.map(item => {
          const Icon = item.icon;

          return (
            <NavLink
              key={item.id}
              to={item.path}
              className={({ isActive }) =>
                `bottom-nav__item ${
                  isActive ? 'bottom-nav__item--active' : ''
                }`
              }
            >
              <Icon size={21} strokeWidth={1.8} />
              <span>{item.label}</span>
            </NavLink>
          );
        })}

        <button
          type="button"
          className="bottom-nav__theme"
          onClick={toggleTheme}
          aria-label={
            theme === 'dark'
              ? 'Включить светлую тему'
              : 'Включить тёмную тему'
          }
          title={
            theme === 'dark'
              ? 'Светлая тема'
              : 'Тёмная тема'
          }
        >
          {theme === 'dark' ? (
            <Sun size={21} strokeWidth={1.8} />
          ) : (
            <Moon size={21} strokeWidth={1.8} />
          )}
          <span>Тема</span>
        </button>
      </div>
    </nav>
  );
}