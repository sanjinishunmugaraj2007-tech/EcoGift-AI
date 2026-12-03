import {
  LayoutDashboard,
  ShoppingBag,
  Sparkles,
  Gift,
  FileText,
  Truck,
  UserCircle,
} from 'lucide-react';
import DashboardLayout from '../../components/layout/DashboardLayout';
import { useHamper } from '../../context/HamperContext';

const UserDashboardShell = ({ title, subtitle, children }) => {
  const { totalItemUnitsPerHamper } = useHamper();

  const navItems = [
    { to: '/dashboard', label: 'Overview', icon: LayoutDashboard, end: true },
    { to: '/dashboard/catalogue', label: 'Product Catalogue', icon: ShoppingBag },
    { to: '/dashboard/recommendations', label: 'AI Gift Recommendations', icon: Sparkles },
    {
      to: '/dashboard/hamper-builder',
      label: 'Create Custom Hamper',
      icon: Gift,
      badge: totalItemUnitsPerHamper,
    },
    { to: '/dashboard/quotations', label: 'My Quotations', icon: FileText },
    { to: '/dashboard/orders', label: 'My Orders', icon: Truck },
    { to: '/dashboard/profile', label: 'Profile', icon: UserCircle },
  ];

  return (
    <DashboardLayout title={title} subtitle={subtitle} navItems={navItems}>
      {children}
    </DashboardLayout>
  );
};

export default UserDashboardShell;
