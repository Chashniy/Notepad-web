import { NavLink } from 'react-router-dom';
import { bottomNavItems } from '../navigation/bottomNavItems';

export function BottomNav() {
  return (
    <nav className="bottom-nav">
      {bottomNavItems.map(item => (
        <NavLink
          key={item.id}
          to={item.path}
          className={({ isActive }) =>
            `bottom-nav__item ${isActive ? 'bottom-nav__item--active' : ''}`
          }
        >
          <img src={item.icon} alt="" width={22} height={22} />
          <span>{item.label}</span>
        </NavLink>
      ))}
    </nav>
  );
}