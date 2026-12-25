import { LayoutDashboard, GraduationCap, Calendar, Columns3, Award, PartyPopper, Printer, Save, UserRound, Users } from 'lucide-react'

// `tab` marks what gets a place in the tab bar on phones
export const navItems = [
  { to: '/', label: 'Dashboard', icon: LayoutDashboard, end: true, tab: true },
  { to: '/colleges', label: 'Colleges', icon: GraduationCap, tab: true },
  { to: '/compare', label: 'Compare', icon: Columns3 },
  { to: '/timeline', label: 'Timeline', icon: Calendar, tab: true },
  { to: '/scholarships', label: 'Scholarships', icon: Award, tab: true },
  { to: '/recommenders', label: 'Recommenders', icon: Users },
  { to: '/offers', label: 'Offers', icon: PartyPopper },
  { to: '/profile', label: 'My profile', icon: UserRound },
  { to: '/summary', label: 'Print or share', icon: Printer },
  { to: '/backup', label: 'Backup', icon: Save },
]
