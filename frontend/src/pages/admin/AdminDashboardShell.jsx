import {
  BarChart3,
  Boxes,
  FileText,
  FolderTree,
  LayoutDashboard,
  Package,
  Truck,
  Users,
} from 'lucide-react';
import DashboardLayout from '../../components/layout/DashboardLayout';

const ADMIN_NAV = [
  { to: '/admin', label: 'Dashboard', icon: LayoutDashboard, end: true },
  { to: '/admin/products', label: 'Products', icon: Package },
  { to: '/admin/categories', label: 'Categories', icon: FolderTree },
  { to: '/admin/inventory', label: 'Inventory', icon: Boxes },
  { to: '/admin/customers', label: 'Customers', icon: Users },
  { to: '/admin/orders', label: 'Orders', icon: Truck },
  { to: '/admin/quotations', label: 'Quotations', icon: FileText },
  { to: '/admin/reports', label: 'Reports & Analytics', icon: BarChart3 },
];

const AdminDashboardShell = ({ title, subtitle, children }) => (
  <DashboardLayout title={title} subtitle={subtitle} navItems={ADMIN_NAV}>
    {children}
  </DashboardLayout>
);

export default AdminDashboardShell;
